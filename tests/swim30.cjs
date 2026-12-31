const assert=require('node:assert/strict')
require('./game30.cjs')('swim',async({p,at,walk,tap,state,snap,tick,look,mobile})=>{
 at(89,22,-30)
 await p.evaluate(()=>{const {j}=dev;j.start('play');j.warp(3);dev.advance(.353)})
 await walk([0,8.23],[3.46,8.23],[3.46,2.638])
 const key=()=>tap('#ride','KeyE')
 const on=()=>p.evaluate(()=>dev.j.dive.on)
 await key()
 assert(await on())
 await look(3.46,-6.391,-.065);await snap('swimming',true)
 const swim=async(name,pts)=>{
    const stats=await p.evaluate(pts=>{
       const {j,w,T,blocked}=dev,p=j.pos
       const records=[]
       for(let [x,y,z] of pts){
         let frames=0,clips=0,sword=0,stall=0,gap=200,stopped=false
         const end=new T.Vector3(x+89,y+22,z-30),q=new T.Vector3()
         for(;frames<480;frames++){
           q.subVectors(end,p)
           let d=q.length()
           if(d<.108)break
           if(gap-d<.0001)stall++;else stall=0
           if(stall>36||!j.dive.on){stopped=true;break}
           gap=d;j.yaw=j.goalYaw=Math.atan2(q.x,-q.z);j.pitch=j.goalPitch=Math.atan2(q.y,Math.hypot(q.x,q.z))
           j.advance(1/60,{f:Math.min(1,d*1.1)})
           if(j.arm||j.fly)sword++
           if(blocked(w,...p.toArray(),true))clips++
         }
         j.vel.set(0,0,0)
         records.push({frames,sword,clips,stopped,pos:[p.x-89,p.y-22,p.z+30].map(k=>+k.toFixed(3)),gap:+gap.toFixed(3)})
         if(stopped)break
       }
       dev.draw()
       return records
    },pts)
    console.log(name,JSON.stringify(stats))
    assert(stats.length===pts.length&&stats.every(v=>v.frames<480&&!v.clips&&!v.sword&&!v.stopped))
 }
 await swim('Entry and descent',[[3.46,-3.648,1.113],[3.46,-4.57,-.549],[1.561,-5.124,-.425],[.269,-5.172,.917]])
 await snap('hover')
 await swim('Pass under stairs',[[.296,-6.199,4.506],[-3.568,-6.323,4.53],[-5.443,-6.173,4.276],[-5.551,-5.716,.388],[-5.313,-4.433,-1.173]])
 await look(-1.01,-5.394,-1.22);await snap('cave')
 await key();await tick(2)
 assert(!await on())
 const floor=await state()
 console.log('Floor',floor.position)
 assert(!floor.fly&&!floor.blocked&&floor.position[1]<15.68)
 await key();await tick(.4)
 await swim('Return to opposite steps',[[-5.428,-4.172,-.876],[-3.462,-4.389,-.491],[-3.462,-3.516,1.71]])
 await key();await tick(1.39)
 assert(!await on())
 await walk([-3.466,8.241],[0,8.24])
 const s=await state()
 assert(!s.fly&&!s.blocked&&s.position[1]>23.65)
 console.log('Settled, returned on foot',mobile)
})
