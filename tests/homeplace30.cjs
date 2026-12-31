const assert=require('node:assert/strict')
require('./game30.cjs')('place',async({p,mobile,at,walk,tick,interact,look,state,snap,tap,stroke,cast})=>{
 at(32.813,10.774,92.485)
 assert(await p.evaluate(pattern=>{
    const {w,j}=dev;j.start('explore');const d=w.dream,r=w.realm
    r.marks.set('silkwake',-199);r.marks.set('landscape',-147);r.marks.set('intopaper',-89)
    r.painting=Array.from({length:49},(_,i)=>{
       const t=i/48
       const q=({triple:110+48*Math.cos(t*6*Math.PI)+19*Math.cos(3*Math.PI*t)+13*Math.sin(13*Math.PI*t),
          needle:179*Math.abs(t-.61),ridge:181-128*t,sun:87+111*Math.abs(.5-t)*2,
          steps:138+69*Math.sin(t*17)*Math.sin(13*t+1.34),
          origin:162-112*Math.exp(-41*(t-.337)**2)-52*Math.exp(-159*(t-.747)**2)})[pattern]
       return [Math.round(251*t+2),Math.round(q)]
    })
    d.rebuild(r)
    d.visit(true);r.save()
    return d.enter()
 },'triple'))
 await tick(3.26)
 const to=(...ps)=>walk(...ps.map(([x,z])=>[-x,-z]))
 const gaze=(x,y,z)=>look(-x,y,-z)
 const inspect=()=>p.evaluate(()=>{
    const {w,j}=dev,r=w.realm,h=w.edition.held
    return {key:r.focus()?.key,layout:r.layout,ghost:h?.chosen?.tile,error:h?.chosen?.issue,reason:h?.chosen?.cancel,
       p:[32.813-j.pos.x,j.pos.y-10.774,92.485-j.pos.z],tris:w.dream.field.placed?.triangles}
 })
 const see=async key=>{
    const [x,y,z]=await p.evaluate(key=>{
       const {w}=dev,q=w.sightsByName.get(key)
       return w.dream.scroll.worldToLocal(q.parent.localToWorld(q.at.clone())).toArray()
    },key)
    await gaze(x,y,z)
    const a=await inspect()
    assert.equal(a.key,key,JSON.stringify(a))
 }
 await snap('start',true)
 await to([-3.196,10.14],[-5.943,9.986])
 for(let k=0;k<4;k++)await see('pick-'+k)
 await see('pick-0')
 await tick(.27)
 await snap('case',true)
 await interact()
 console.log('Held',await inspect())
 await to([-8.523,9.282],[-10.633,8.817])
 await gaze(-10.633,.86,2.566)
 await tick(.468)
 await snap('ghost',true)
 console.log('Ghost',await inspect())
 let a=await inspect()
 assert(a.ghost&&a.ghost[0]===0&&a.ghost[3]===0&&!a.error,JSON.stringify(a))
 await interact();await tick(.44)
 a=await inspect();console.log('Placed',a)
 await snap('hut')
 assert.equal(a.layout.length,1)
 const [,xx,zz]=a.layout[0],x=xx/100,z=zz/100
 const inside=async()=>{
   await to([x,z+3.015],[x,z+1.187],[x,z+.019])
   await gaze(x-1.506,1.838,z-.061);await snap('tea')
   await gaze(x+1.66,1.904,z+.047);await snap('study')
   await to([x,z-2.81],[x,z+.43],[x,z+3.047])
 }
 await inside()
 await see('move-0');await interact()
 assert((await inspect()).ghost)
 await cast()
 assert(!(await inspect()).ghost)
 await to([-8.411,6.312],[-7.257,7.273],[-7.147,9.467],[-5.788,9.993])
 await see('pick-2');await interact()
 await to([-7.487,8.972],[-7.387,4.394])
 await gaze(.1,.749,4.323)
 await snap('bridgeGhost')
 console.log('Bridge',await inspect())
 await interact();await tick(.229)
 a=await inspect()
 assert.equal(a.layout.length,2,JSON.stringify(a))
 const U=a.layout[1][2]*.01
 await to([-5.512,U],[0,U]);await snap('crown')
 await to([5.91,U],[7.242,6.344],[6.966,9.79],[4.323,10.192])
 for(let k=4;k<8;k++)await see('pick-'+k)
 await see('pick-4');await interact()
 await gaze(10.102,.91,9.012)
 await interact();await tick(.24)
 a=await inspect()
 console.log('Garden',a)
 assert.equal(a.layout.length,3,JSON.stringify(a))
 assert(await p.evaluate(()=>{
    const {w,j}=dev
    j.start('explore')
    w.dream.visit(true);dev.advance(.193)
    return w.edition.plan.length===3
 }))
 await snap('model')
 console.log('Restored',await inspect())
 await interact();await tick(3.16)
 await to([-1.231,9.974],[-7.47,9.975],[-10.714,8.622])
 await inside()
 await see('move-0');await interact()
 await gaze(x,.312,z+3.019);await tick(.288)
 assert((await inspect()).key.includes('Remove'))
 await interact();await tick(.419)
 a=await inspect();console.log('Recall',a)
 assert.deepEqual(a.layout.map(a=>a[0]),[2,4])
 assert(!(await state()).blocked)
})
