// Cross-check the observed tip distances directly on the two exported
// GLBs. No dependency on Three or on the in-game mesh intersection tree.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
function unpack(bytes){
   assert.equal(bytes.toString('ascii',0,4),'glTF')
   const i=20+bytes.readUInt32LE(12)
   const gl=JSON.parse(bytes.toString('utf8',20,i))
   const buffer=(a,k)=>{
      const item=gl.accessors[a],v=gl.bufferViews[item.bufferView]
      const off=i+8+(item.byteOffset||0)+(v.byteOffset||0)
      assert(!v.byteStride&&item.componentType===(k===3?5126:5125))
      return bytes.subarray(off,off+4*k*item.count)
   }
   return gl.meshes.map(mesh=>{
      const q=mesh.primitives[0],xyz=buffer(q.attributes.POSITION,3),ids=buffer(q.indices,1)
      return {name:mesh.name,xyz,ids,verts:xyz.length/12,tris:ids.length/12,positions:hash(xyz),indices:hash(ids)}
   })
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const add=(p,a,v)=>[p[0]+a[0]*v,p[1]+a[1]*v,p[2]+a[2]*v]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
function length(a,b){const v=sub(a,b);return Math.sqrt(dot(v,v))}
function measure(wood){
   const triangles=[]
   for(const {name,xyz,ids}of wood){
      if(!['limbs','roots'].includes(name))continue
      const read=k=>{
          const i=ids.readUInt32LE(4*k)*12
          return [xyz.readFloatLE(i),xyz.readFloatLE(i+4),xyz.readFloatLE(i+8)]
      }
      for(let j=0;j<ids.length/4;j+=3){
         const a=read(j),b=read(j+1),c=read(j+2)
         const lo=a.map((x,k)=>Math.min(x,b[k],c[k])),hi=a.map((x,k)=>Math.max(x,b[k],c[k]))
         triangles.push({a,b,c,lo,hi})
      }
   }
   assert(triangles.length>0)
   return p=>{
      let point=null,d2=Infinity
      function visit(q){
         const v=sub(q,p),k=dot(v,v)
         if(k<d2){point=q;d2=k}
      }
      function edge(a,b){
         const ab=sub(b,a),l=dot(ab,ab)
         visit(l?add(a,ab,Math.min(1,Math.max(0,dot(ab,sub(p,a))/l))):a)
      }
      for(const {a,b,c,lo,hi} of triangles){
         // Early rejection by a world-space box. Intersect the projected
         // point with the triangle interior, or minimize on the boundary.
         let limit=0
         for(let i=0;i<3;i++)limit+=Math.max(0,lo[i]-p[i],p[i]-hi[i])**2
         if(limit>d2)continue
         const e=sub(b,a),f=sub(c,a),dx=sub(p,a)
         const ee=dot(e,e),ef=dot(e,f),ff=dot(f,f),de=dot(dx,e),df=dot(dx,f)
         const det=ee*ff-ef*ef
         if(det>1e-24){
            const u=(ff*de-ef*df)/det,v=(ee*df-ef*de)/det
            if(u>=0&&v>=0&&u+v<=1){visit(add(add(a,e,u),f,v));continue}
         }
         edge(a,b);edge(b,c);edge(c,a)
      }
      return {point,gap:Math.sqrt(d2)}
   }
}
function bladeTip(m){return [0,1,2].map(i=>m[12+i]-5.66*m[8+i])}
function animation(blade,wood,track){
   const end=20+blade.readUInt32LE(12),start=end+8
   const g=JSON.parse(blade.subarray(20,end))
   const rest=wood.subarray(28+wood.readUInt32LE(12))
   assert.equal(hash(blade.subarray(start,start+rest.length)),hash(rest))
   const {channels,samplers,extras}=g.animations[0]
   assert.equal(g.animations.length,1);assert.equal(channels.length,21)
   assert.equal(g.nodes[0].extras.source,JSON.parse(wood.subarray(20,20+wood.readUInt32LE(12))).nodes[0].extras.source)
   assert.equal(extras.source,track.lab)
   assert.equal(extras.closest,track.closest)
   assert.equal(extras.start,track.sequence[0].step)
   const offset=g.nodes[0].translation
   assert.deepEqual(offset,[102,-26,-46])
   const data=k=>{
      const a=g.accessors[k],v=g.bufferViews[a.bufferView]
      const off=start+(v.byteOffset||0)+(a.byteOffset||0)
      const count=a.count*({SCALAR:1,VEC3:3,VEC4:4}[a.type])
      assert(!v.byteStride&&a.componentType===5126&&a.count===track.sequence.length)
      return Array.from({length:count},(_,i)=>blade.readFloatLE(off+i*4))
   }
   let eps=0
   for(const [i,p] of track.parts.entries()){
      const node=g.nodes.findIndex(n=>n.name==='Arc'+p.name)
      assert(node>=0&&g.scenes[0].nodes.includes(node))
      assert.equal(g.meshes[g.nodes[node].mesh].name,p.name)
      const cols={}
      for(const {sampler,target}of channels.filter(v=>v.target.node===node)){
          const s=samplers[sampler]
          assert.equal(s.interpolation,'STEP')
          const time=data(s.input)
          assert(time.every((x,j)=>x===Math.fround(j/60)))
          cols[target.path]=data(s.output)
      }
      for(let j=0;j<track.sequence.length;j++){
         const [x,y,z,w]=cols.rotation.slice(4*j,4*j+4)
         const [a,b,c]=cols.scale.slice(3*j,3*j+3)
         const v=cols.translation.slice(3*j,3*j+3).map((n,k)=>n-offset[k])
         const rebuilt=[(1-2*(y*y+z*z))*a,2*(x*y+w*z)*a,2*(x*z-w*y)*a,0,
             2*(x*y-w*z)*b,(1-2*(x*x+z*z))*b,2*(y*z+w*x)*b,0,
             2*(x*z+w*y)*c,2*(y*z-w*x)*c,(1-2*(x*x+y*y))*c,0,...v,1]
         const original=track.sequence[j].m[i]
         for(let k=0;k<16;k++)eps=Math.max(eps,Math.abs(rebuilt[k]-original[k]))
      }
   }
   assert(eps<1e-6,'Movement mismatch '+eps)
   return eps
}
function verify(track,wood,blade,observed){
   const {sequence,parts}=track
   assert.equal(track.treeHash,hash(wood));assert.equal(track.swordHash,hash(blade))
   const combined=unpack(blade),forest=unpack(wood)
   const sword=combined.slice(forest.length),nearest=measure(forest)
   assert.equal(sword.length,7)
   forest.forEach(({positions,indices},i)=>{
      assert.equal(combined[i].positions,positions);assert.equal(combined[i].indices,indices)
   })
   const eps=animation(blade,wood,track)
   assert.deepEqual(parts,sword.map(({xyz,ids,...info})=>info))
   assert.equal(parts[0].name,'Steel')
   assert(sequence.length>200&&track.hz===60)
   let near=sequence[0],maxDelta=0
   const timber=observed&&observed.mesh.fixed.findIndex(t=>t[0].includes('松干'))
   if(observed){
      const read=k=>observed.frames.find(f=>f.name===k).step
      assert.equal(read('fall'),sequence[0].step)
      assert.equal(read('land'),sequence.at(-1).step)
      assert.equal(read('circle'),track.circle)
      assert(timber>=0&&!observed.mesh.hits&&observed.mesh.skipped.length===0)
   }
   for(const [i,row]of sequence.entries()){
      const {m,step,tip,eye,projection,point,gap}=row
      assert.equal(step,sequence[0].step+i)
      assert.equal(m.length,parts.length)
      for(const a of [eye,projection,...m])assert(a.length===16&&a.every(Number.isFinite))
      assert(length(tip,bladeTip(m[0]))<1e-8)
      const other=nearest(tip)
      assert(Math.abs(other.gap-gap)<1e-8&&gap>0&&length(point,other.point)<1e-8)
      if(observed){
         const measured=observed.mesh.gaps.find(v=>v[0]===step)[1+timber]
         maxDelta=Math.max(maxDelta,Math.abs(gap-measured))
         assert(maxDelta<.000002,'Timber reading differs at '+step+' by '+maxDelta+' m')
      }
      if(gap<near.gap)near=row
   }
   assert.equal(track.closest,near.step)
   return {eps,frames:sequence.length,step:near.step,gap:near.gap,circle:sequence.find(v=>v.step===track.circle).gap,maxDelta}
}
function check(root){
   const bytes=p=>fs.readFileSync(path.join(root,p))
   const book=bytes(fs.existsSync(path.join(root,'松峰近观.html'))?'松峰近观.html':'Grove.html').toString()
   const raw=bytes('Grove/Return.json'),blade=bytes('Grove/Return.glb'),track=JSON.parse(raw)
   const data=id=>book.split('id="'+id+'">')[1].split('</script>')[0]
   assert.equal(hash(Buffer.from(data('return-model'),'base64')),hash(blade))
   assert.equal(hash(data('return-data')),hash(raw))
   const screen=book.match(/id="take" src="data:image\/jpeg;base64,([^"]+)"/)
   assert(screen)
   const frameHash=hash(Buffer.from(screen[1],'base64'))
   assert.equal(frameHash,'231946e3dc620b187fd1fbe79df3710a1020fe09badc234301d4bba6f8ea992e')
   const frameFile=path.join(root,'Gallery/Trial/pathMountain32/circle.jpg')
   if(fs.existsSync(frameFile))assert.equal(frameHash,hash(fs.readFileSync(frameFile)))
   const record=path.join(root,'Records/pathMountain32-path.json')
   const info=verify(track,bytes('Grove/Pine-H32.glb'),blade,fs.existsSync(record)?JSON.parse(fs.readFileSync(record)):null)
   console.log('Sword return verified',info)
   return {info,lab:track.lab}
}
module.exports={unpack,verify,measure,hash,bladeTip,check}
if(require.main===module)check(process.env.EDITION_PATH||process.argv[2]||(fs.existsSync('../松峰近观.html')?'..':'production'))
