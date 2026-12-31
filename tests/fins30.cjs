// Inspect four real dorsal surfaces under the player as well as their
// undersides. A ray sees the rendered mesh without using the gameplay solver.
const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const out=await p.evaluate(()=>{
    const {w,j,T,platform,blocked,draw}=dev
    j.start('play')
    const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),q=new T.Vector3()
    const result=[]
    for(const f of w.fins){
       const root=f.group,o=root.children[0],g=o.geometry,at=g.attributes.position
       const [w0,h0]=o.userData.divisions||[26,40]
       const vertex=(k,a)=>o.getVertexPosition(Math.round(h0*k/40)*(w0+1)+Math.round(w0*a/26),q).applyMatrix4(o.matrixWorld)
       const contacts=[];let n=0,err=0,miss=0,body=0,hit=0,a=0,blockedAbove=0
       for(let cycle=0;cycle<5;cycle++){
          for(let i=0;i<80;i++)j.advance(1/60,{})
          root.updateWorldMatrix(true,true)
          for(let k=14;k<=35;k++){ 
             vertex(k,3+((k*11+cycle*3)%8))
             q.x+=Math.sin(k*27.263+cycle)*.077;q.z+=Math.cos(k*3.143+cycle)*.067
             const x=q.x,z=q.z
             q.y=61;ray.set(q,down)
             const h=ray.intersectObjects(f.walk||[o],false)
             if(!h.length)throw Error('no surface')
             const y=f.shellY(x,z,true),r=f.shellY(x,z,false)
             n++
             if(y==null||r==null){miss++;continue}
             const de=Math.abs(y-h[0].point.y)
             a+=de;err=Math.max(err,de)
             const floor=platform(w,x,z,y+.35)
             if(!floor||floor.site!==-4)miss++
             const obstacle=blocked(w,x,y+1.65,z,true)
             if(obstacle){blockedAbove++;contacts.push({k,cycle,x,y,z,obstacle:{...obstacle},at:platform(w,x,z)?.y})}
             if(blocked(w,x,y,z))hit++
             if(blocked(w,x,r+.24,z))body++
          }
       }
       const hold=f.group.rotation.z
       vertex(28,6)
       const x=q.x,z=q.z,y=f.shellY(x,z,true)
       j.fly=false;j.pos.set(x,y+1.65,z);j.vel.set(0,0,0);j.floor=platform(w,x,z,y+.21)
       for(let i=0;i<125;i++)j.advance(1/60,{})
       const steady=Math.abs(hold-f.group.rotation.z)
       j.warp(0)
       result.push({name:o.name,n,avg:a/n,err,miss,contacts,blockedAbove,hit,body,steady})
    }
    const grid=[]
    for(let [x,z] of [[0,13],[12.2,0],[.01,-15],[0,-28.63],[0,-30.71],[-1.853,-27.191],[5.193,-10]]){
       const f=platform(w,x-84,z+97)
       grid.push({x,z,id:f?.site,height:f?.y,collision:!!f&&!!blocked(w,x-84,f.y+1.65,z+97,true)})
    }
    return {result,grid}
 })
 console.log(JSON.stringify(out,null,1))
 for(let f of out.result){
   assert(f.err<.086&&f.avg<.034&&f.steady<1e-5)
   assert.equal(f.hit,f.n);assert.equal(f.miss,0);assert.equal(f.blockedAbove,0)
 }
 assert(out.grid.every(i=>i.id===-4&&!i.collision))
},{mobile:process.argv.includes('--mobile'),width:process.argv.includes('--mobile')?393:1280,height:process.argv.includes('--mobile')?852:720})
