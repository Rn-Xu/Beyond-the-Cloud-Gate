const assert=require('node:assert/strict')
require('./game30.cjs')('nest',async({p,mobile,at,walk,tick,interact,look,state,snap,tap,stroke,cast})=>{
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
 const click=async sel=>{
    const item=p.locator(sel)
    if(mobile)await item.tap({timeout:3500})
    else await item.click({timeout:3500})
    await tick(.23)
 }
 const book=()=>tap('#goal','KeyJ')
 await book();await snap('journal',true)
 const h=await p.locator('[data-seal]').count()
 assert.equal(h,8)
 await click('[data-seal="0"]')
 await tick(.443)
 await gaze(-11,.85,3.61)
 const old=(await inspect()).ghost[3]
 await tap('#ride','KeyX')
 assert.equal((await inspect()).ghost[3],(old+1)%24)
 await cast();await tick(.288)
 assert(!(await inspect()).ghost)
 await book();await click('[data-sample]')
 await tick(.215);await snap('overview')
 const status=()=>p.evaluate(()=>{
   const {w,j,blocked}=dev,h=w.cot?.house
   return {m:[...w.realm.marks.keys()],n:w.edition.plan.length,pos:[32.813-j.pos.x,j.pos.y-10.774,92.485-j.pos.z],site:j.floor?.site,hit:!!blocked(w,...j.pos.toArray(),true),key:w.realm.focus()?.key,bird:w.cot?.tea?.bird.root.visible,angle:h?.pot.rotation.z}
 })
 const pre=await status()
 console.log('Plan',pre)
 assert.equal(pre.n,12)
 await to([-4.27,10.235],[-9.831,10.211],[-9.731,5.733])
 await gaze(-9.73,3.046,1.67)
 await snap('front')
 await to([-9.73,2.491],[-10.172,1.918])
 await see('teawisp');await tick(.334);await snap('before')
 await interact();await tick(.166)
 for(let t of [.36,1.696,2.75,3.651,4.99,6.32,7.189]){
    const prev=await p.evaluate(()=>dev.w.realm.elapsed('teawisp'))
    await tick(Math.max(.017,t-prev))
    await snap('cup'+Math.floor(t*10))
    const a=await status()
    console.log('Pour',t,a.bird,a.angle)
    assert(!a.hit&&a.site===-7)
    assert.equal(a.bird,t>3.132)
 }
 await see('homebird')
 await interact();await tick(.555);await snap('feather',true)
 assert((await status()).m.includes('homebird'))
 await tap('#atlas','KeyM');await click('[data-visit="2"]');await tick(.321)
 assert.equal((await status()).site,2)
 const go=async()=>{
    await book()
    await snap('home',true)
    await click('[data-homing]')
    await tick(.39);await snap('veil')
    await tick(.78);await snap('return')
    const a=await status()
    console.log('Home',a)
    assert(!a.hit&&a.site===-7&&Math.abs(a.pos[0]+9.657)<.05)
 }
 await go()
 await to([-9.721,5.154],[-12.31,5.242],[-13.511,5.254],[-13.766,1.652])
 await see('crossmoon-0');await snap('portal')
 await interact();await tick(1.184)
 const other=await status()
 console.log('Through',other)
 assert(!other.hit&&other.pos[0]>12&&other.m.includes('twinmoons'))
 await to([12.887,1.711],[11.147,1.716])
 await see('armillary');await snap('moon')
 await interact();await tick(4.617);await snap('night')
 assert((await status()).m.includes('armillary'))
 await p.evaluate(()=>{dev.j.start('explore');dev.advance(.83)})
 await go()
 await book();await snap('all',true)
 await click('[data-last-print]')
 assert.equal((await status()).n,11)
 console.log('OK',await status())
})
