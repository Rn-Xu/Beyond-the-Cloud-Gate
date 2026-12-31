// Sample in the local coordinates of every emitter. Shot once per art
// revision, never in the player's frame loop.
const fs=require('node:fs')
const tag=process.argv.includes('--compact')?'compact':'full'
require('./browser.cjs')(async page=>{
 const report=await page.evaluate(()=>{
    const {w,T}=dev,out=[],v=new T.Vector3(),d=new T.Vector3(),walls=w.collision
    w.scene.updateMatrixWorld(true)
    w.scene.traverse(o=>{
       const u=o.material?.uniforms
       if(!u?.front||!u?.seed||o.isPoints)return
       const width=u.width.value,H=u.H.value
       const plane=(x,y)=>{
         v.set(x,y,10.61).applyMatrix4(o.matrixWorld)
         d.set(0,0,-1).transformDirection(o.matrixWorld).multiplyScalar(17.61)
         return 10.61-17.61*walls.cast(v.x,v.y,v.z,d,1,0)
       }
       const heights=[1.2,.7,.41,.23,.14,.079,.03,0,-.037,-.09,-.16,-.29,-.52,-.76,-1,-1.3,-1.7,-2,-2.4,-3,-4,-6,-9,-12,-17.4,-22]
       const sample=heights.map(h=>{
          const row=Array.from({length:33},(_,i)=>plane((i-16)*width/32,h))
          return {h,mid:row[16],max:Math.max(...row),min:Math.min(...row),row}
       })
       const around=Array.from({length:28},(_,i)=>{
          const x=(i-14)*.38
          let peak=-7,high=-7,level=-7,low=-7,deep=-7
          for(let l=0;l<=84;l++){
             const y=4-l*.184,z=plane(x,y)
             if(y>1)peak=Math.max(peak,z)
             else if(y>.18)high=Math.max(high,z)
             else if(y>-.8)level=Math.max(level,z)
             else if(y>-3)low=Math.max(low,z)
             else deep=Math.max(deep,z)
          }
          return [x,peak,high,level,low,deep]
       })
       out.push({around,site:o.parent.name,pos:o.position.toArray(),yaw:o.rotation.y,width,H,sample})
    })
    return out
 })
 for(const [i,{site,pos,width,H,sample}] of report.entries()){
   const fmt=q=>q.map(x=>x<-5.9?' .':x.toFixed(1)).join(' ')
   console.log(i,site,pos[0],width,'mid',fmt([2,5,7,10,12,16,19].map(i=>sample[i].mid)),'max',fmt([2,5,7,10,12,16,19,21,23].map(i=>sample[i].max)))
 }
 fs.writeFileSync('work/remaster/river-'+tag+'.json',JSON.stringify(report,null,1))
},{file:process.env.REVIEW_BUILD||'work/lab.html',width:920,height:532,mobile:tag==='compact'})
