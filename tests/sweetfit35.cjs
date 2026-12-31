'use strict'
// Seating test in the actual triangles of the moving liquid, including all
// loose petals. Rigid swept props use their render meshes in counter space.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {load,scan}=require('./incense34.cjs')
const {pairs,precompute}=require('./movingclearance30.cjs')
const long=process.argv.includes('--long'),verify=process.argv.includes('--check')
const {T,sweetJar,cassiaClay,syrupDisc,floatingCassia,riceBatch,steamer,poundBowl,mallet,strikeMotion}=load({
   base:'T',sweetjar:'sweetJar,cassiaClay,syrupDisc,floatingCassia',
   mooncakes:'riceBatch',kilnware:'steamer,poundBowl',haremill:'mallet',harearm:'strikeMotion'
})
// Index the actual, piecewise-planar heights of the disc in its rest XZ.
function surface(g){
   const p=g.attributes.position,ix=g.index.array,cache=new Map()
   const zone=x=>Math.floor(x*192)
   for(let j=0;j<ix.length;j+=3){
      const a=ix[j],b=ix[j+1],c=ix[j+2]
      const ax=p.getX(a),az=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c)
      const u=bx-ax,v=cx-ax,h=bz-az,w=cz-az,d=u*w-v*h
      assert(d<0)
      for(let i=zone(Math.min(ax,bx,cx));i<=zone(Math.max(ax,bx,cx));i++)
      for(let k=zone(Math.min(az,bz,cz));k<=zone(Math.max(az,bz,cz));k++){
          const tag=128*i+k
          if(!cache.has(tag))cache.set(tag,[])
          cache.get(tag).push([a,b,c,ax,az,u,v,h,w,d])
      }
   }
   return (x,z)=>{
      const choices=cache.get(128*zone(x)+zone(z))
      if(choices)for(let s of choices){
         const r=((x-s[3])*s[8]-(z-s[4])*s[6])/s[9],q=(s[5]*(z-s[4])-s[7]*(x-s[3]))/s[9]
         if(r>=-1e-6&&q>=-1e-6&&r+q<=1.000001)return (1-r-q)*p.getY(s[0])+r*p.getY(s[1])+q*p.getY(s[2])
      }
      throw Error('no nectar at '+[x,z])
   }
}
function check(compact){
   const {vessel,n,rows}=cassiaClay(compact),brew=syrupDisc(compact),petals=floatingCassia(compact)
   const pot=scan(vessel),gel=scan(brew.g)
   assert.deepEqual([pot.unpaired,pot.badWinding,pot.flat,pot.chi,pot.lo[1]],[0,0,0,2,0])
   assert.deepEqual([gel.unpaired,gel.badWinding,gel.flat,gel.chi],[n,0,0,1])
   const m=rows.findIndex(([h,r])=>h===433&&r===96)*(n+1)
   let gap=0,ripple=0
   const at=surface(brew.g),Q=petals.g.attributes.position,P=brew.g.attributes.position,wall=vessel.attributes.position
   const time=long?512:96,spans=petals.spans
   const contact=spans.map(()=>({lowestTop:1,highestFoot:-1,above:0,under:0}))
   let dry=0,sunk=0,checks=0
   for(let k=0;k<=time;k++){
      const t=1.344*k/time
      brew.levels(t);petals.drift(t)
      for(let i=0;i<=n;i++){
         const l=brew.m*(n+1)+i
         gap=Math.max(gap,Math.hypot(P.getX(l)-wall.getX(m+i),P.getZ(l)-wall.getZ(m+i)))
      }
      for(let j=0;j<P.count;j++)ripple=Math.max(ripple,Math.abs(P.getY(j)-.433))
      for(let f=0;f<spans.length;f++){
         const [i,end]=spans[f],q=contact[f]
         let lo=10,hi=-10
         for(let j=i;j<end;j++){
            const height=Q.getY(j)-at(Q.getX(j),Q.getZ(j))
            lo=Math.min(height,lo);hi=Math.max(height,hi);checks++
         }
         q.highestFoot=Math.max(q.highestFoot,lo)
         q.lowestTop=Math.min(q.lowestTop,hi)
         if(lo>=0){q.above++;dry++}
         if(hi<=0){q.under++;sunk++}
      }
   }
   const scene=new T.Scene(),w={compact,scene,maps:{},time:{value:0},dark:{value:0}}
   const guard=new T.Group();guard.position.set(-1.052,.217,-.066);guard.rotation.y=.422;scene.add(guard)
   const jar=sweetJar(scene,w),food=riceBatch(w,scene),kit={cloth:new T.MeshPhongMaterial(),metal:new T.MeshPhongMaterial()}
   const {tool,core,ferrule,wrap}=mallet(w,guard,kit),put=strikeMotion(tool)
   const bowl=poundBowl(scene,w),cage=steamer(scene,w)
   scene.updateMatrixWorld(true)
   const tree=precompute(vessel)
   let bounds=0,tests=0,intersections=0
   const where=[],ids=new Map()
   const distance={}
   const checkMesh=o=>{
      if(!o.visible||!o.geometry)return
      if(!ids.has(o))ids.set(o,precompute(o.geometry))
      const mesh=ids.get(o),a=new T.Box3().copy(tree.node.bounds).applyMatrix4(jar.body.matrixWorld)
      const b=new T.Box3().copy(mesh.node.bounds).applyMatrix4(o.matrixWorld)
      const d=Math.hypot(...['x','y','z'].map(k=>Math.max(a.min[k]-b.max[k],b.min[k]-a.max[k],0)))
      distance[o.name]=Math.min(distance[o.name]??99,d)
      bounds++
      if(!a.intersectsBox(b))return
      const hit=pairs(tree,jar.body.matrixWorld,mesh,o.matrixWorld,null,1)
      tests+=hit.tested
      if(hit.hits){
         intersections++
         if(where.length<8)where.push([o.name,hit.hits,hit.where])
      }
   }
   bowl.base.traverse(checkMesh)
   const count=long?768:136
   for(let i=0;i<=count;i++){
      const phase=3.033*i/count,done=phase,t=phase+51.07
      put(t,phase,done);food.bake(phase,done,0,Infinity);cage.open(done)
      scene.updateMatrixWorld(true)
      for(let o of [core,wrap,ferrule,...food.items])checkMesh(o)
      if(i%4===0)cage.base.traverse(checkMesh)
   }
   const result={compact,pot,gel,checks,strokeSamples:time+1,spacing:gap,ripple,contact,dry,sunk,bounds,tests,intersections,where,distance}
   console.log('jar',compact,checks,'edge',gap,'wave',ripple,'hover',dry,'sunk',sunk,'collision',intersections,'clearances',distance)
   console.log('foot',contact.map(p=>+(p.highestFoot*1000).toFixed(3)))
   return result
}
const data=[check(false),check(true)]
fs.mkdirSync('work/reports',{recursive:true})
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'sugarfit35'
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(data,null,2))
if(verify)for(let rec of data){
 assert(rec.spacing<1e-7&&rec.ripple>.00324&&rec.ripple<.009)
 assert.equal(rec.dry+rec.sunk+rec.intersections,0)
}
