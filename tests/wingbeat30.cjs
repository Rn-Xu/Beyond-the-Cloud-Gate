// Compare the three real animated meshes at the actual LOD switches.
// The crop is read from the live drawing buffer before any scaling.
// A second pass samples the occlusion envelope for every flap phase.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check')
const label=(process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'wingbeat')+(mobile?'-m':'')
const folder='work/review/'+label
fs.mkdirSync(folder,{recursive:true})
require('./browser.cjs')(async p=>{
 const result=await p.evaluate(({mobile})=>{
   const {w,j,T,draw,pose}=dev
   j.start('play')
   const gl=w.renderer.getContext()
   const target=w.cranes.packs[0],body=new Set(),members=[]
   target.p.traverse(o=>{if(o.isMesh)body.add(o)})
   const levels=w.ranges.filter(r=>r.independent&&body.has(r.o))
   for(const o of body){
      const records=levels.filter(q=>q.o===o)
      const all=[o.geometry,...records.map(q=>q.far)]
      members.push({o,all})
   }
   const aim=new T.Vector3(190,199,103)
   const tests={outside:0,margin:999,bad:0,samples:0,vertices:0,faces:[0,0,0],total:0,shutter:[]}
   const v=new T.Vector3()
   for(const q of members)q.all.forEach((g,i)=>{
      tests.faces[i]+=g.index.count/3;tests.vertices+=g.attributes.position.count
      const P=g.attributes.position
      for(const k of g.index.array)if(k<0||k>=P.count)tests.bad++
   })
   // All ten performers use the same five rigid hierarchies. Check both
   // world scales, including the bank, wrist flex and rotations.
   for(let n=0;n<145;n++){
      w.cranes.pose(n*.0373+1,aim)
      for(const pack of [target,w.cranes.packs[3]]){
         pack.p.updateWorldMatrix(true,true)
         const nodes=[]
         pack.p.traverse(o=>{if(o.isMesh)nodes.push(o)})
         members.forEach(({all},k)=>{
            for(const g of all){
              const pos=g.attributes.position
              for(let i=0;i<pos.count;i++){
                v.fromBufferAttribute(pos,i).applyMatrix4(nodes[k].matrixWorld).sub(pack.p.position)
                const reserve=2.083-Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))
                tests.samples++
                tests.margin=Math.min(reserve,tests.margin)
                if(!(reserve>=0))tests.outside++
              }
            }
         })
      }
   }
   const scratch=document.createElement('canvas'),half=mobile?62:98,N=2*half
   scratch.width=N;scratch.height=N
   const ctx=scratch.getContext('2d',{willReadFrequently:true}),frames=[]
   const ranges=levels.map(r=>r.range)
   // Use real atmospheric scattering and a view slightly below the flock.
   for(let i=0;i<12;i++){
      const t=3.742+(i%6)*.219
      w.cranes.pose(t,aim)
      const c=target.p.position.clone(),u=new T.Vector3()
      const distance=(i<6?34:82.5)*(w.compact?.835:1)
      const a=({0:-1.177,6:-1.048,9:-1.363})[i]??1.468+i*1.073
      u.set(Math.cos(a),-.143,Math.sin(a)).normalize().multiplyScalar(distance).add(c)
      const H=Math.atan2(c.x-u.x,u.z-c.z),V=Math.atan2(c.y-u.y,Math.hypot(c.x-u.x,c.z-u.z))
      const pixels=[]
      for(let side of [0,1]){
        levels.forEach((r,n)=>r.range=ranges[n]+(side?-2:2))
        pose(...u.toArray(),H,V,t,0,0)
        const screen=w.renderer.domElement
        ctx.drawImage(screen,(screen.width>>1)-half,(screen.height>>1)-half,N,N,0,0,N,N)
        frames.push([i+'-'+side,scratch.toDataURL('image/jpeg',.993).split(',')[1]])
        pixels.push(ctx.getImageData(0,0,N,N).data)
        tests.bad+=gl.getError()
      }
      let count=0,energy=0,peak=0
      for(let k=0;k<pixels[0].length;k+=4){
        const d=Math.max(...[0,1,2].map(channel=>Math.abs(pixels[0][k+channel]-pixels[1][k+channel])))
        energy+=d
        peak=Math.max(peak,d)
        if(d>12)count++
      }
      tests.shutter.push({i,t,count,energy,peak})
   }
   levels.forEach((r,i)=>r.range=ranges[i])
   tests.total=levels.length
   return {tests,frames}
 },{mobile})
 const {frames,tests}=result
 for(const [name,image] of frames)fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(image,'base64'))
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(tests,null,2))
 console.log(label,tests)
 if(check){
    assert(!tests.bad&&tests.margin>.015&&!tests.outside&&tests.vertices>0)
    assert.equal(tests.samples,tests.vertices*2*145)
    assert.equal(tests.total,10)
    assert(tests.faces[2]<tests.faces[1]&&tests.faces[1]<tests.faces[0])
    assert(tests.shutter.some(q=>q.count>0))
 }
},{mobile,width:mobile?393:1920,height:mobile?852:1080})
