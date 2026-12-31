const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async p=>{
 const out=await p.evaluate(step=>{
   const {w,T,tour}=dev,{body,head,root,orb,pose,hide}=w.dragonProps
   hide(true)
   pose(4.156)
   const groups=[],v=new T.Vector3(),E=v.clone(),Q=v.clone(),L=v.clone()
   for(let part of [head,root,orb])part.traverse(o=>{
      if(!o.isMesh)return
      const g=o.geometry,pos=g.attributes.position
      const points=[],seen=new Set(),k=o.isSkinnedMesh?3.28:6.36
      for(let i=0;i<pos.count;i++){
        const id=Math.floor(k*pos.getX(i))*262144+Math.floor(k*pos.getY(i))*512+Math.floor(k*pos.getZ(i))
        if(seen.has(id))continue
        points.push(i);seen.add(id)
      }
      groups.push({o,points,pos})
   })
   const times=[],hits=[],names={}
   let min=99,at='',total=0
   for(let t=.25;t<108.83;t+=step){
     pose(t)
     head.updateMatrixWorld(true);root.updateMatrixWorld(true);orb.updateMatrixWorld(true)
     if(t<21.83){const q=tour(90.15+t);E.set(q.x,q.y,q.z)}
     let n=0
     for(let {o,points,pos} of groups){
        const a=o.geometry.attributes,skin=o.isSkinnedMesh
        const bones=body.bones,stepZ=84/(bones.length-1)
        for(let i of points){
           if(o.morphTargetInfluences?.length)o.getVertexPosition(i,v)
           else v.fromBufferAttribute(pos,i)
           if(skin){
             const k=a.skinIndex.getX(i),u=a.skinWeight.getY(i)
             Q.copy(v);v.z-=k*stepZ;Q.z-=(k+1)*stepZ
             v.applyMatrix4(bones[k].matrixWorld)
             Q.applyMatrix4(bones[k+1].matrixWorld)
             v.lerp(Q,u)
           }else v.applyMatrix4(o.matrixWorld)
           total++
           if(t<21.83){
             const dist=E.distanceToSquared(v)
             if(dist<min*min){min=Math.sqrt(dist);at=o.name+' '+t.toFixed(2)}
           }
           if(v.y>50||v.y< -25||!w.collision.body(v.x,v.y,v.z,true,true))continue
           if(!names[o.name])names[o.name]=0
           names[o.name]++
           if(++n===1)hits.push([+t.toFixed(2),o.name,...v.toArray().map(x=>+x.toFixed(2))])
        }
     }
     if(n)times.push([t,n])
   }
   return {total,min,at,names,times,hits}
 },Number(process.env.STEP||.117))
 fs.writeFileSync(process.argv.includes('--compact')?'work/soar-compact.json':'work/soar.json',JSON.stringify(out,null,2))
 console.log('Testing',out.total,'surface samples, closest camera',out.min,out.at,'contacts',out.names)
 const spans=[]
 for(let i=0;i<out.hits.length;i++){
   let [t,...info]=out.hits[i],prev=spans.at(-1)
   if(!prev||t-prev.end>.231)spans.push({t,end:t,info})
   else prev.end=t
 }
 console.log('Contact spans',JSON.stringify(spans.slice(0,12)))
 if(process.argv.includes('--check')){
    assert(out.min>.35)
    assert.deepEqual(out.names,{})
 }
},{width:1024,height:576,mobile:process.argv.includes('--compact')})
