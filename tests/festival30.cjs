'use strict'
// No supplied quest marks. New browser storage, real mouse/key or touch
// interactions and the same Journey update used by the normal renderer.
// Walk headings are steered at 60 Hz. Every shot saves its camera and clock.
const fs=require('node:fs'), assert=require('node:assert/strict')
const has=k=>process.argv.includes('--'+k)
const baseline=has('baseline'),mobile=has('mobile'),direct=has('direct'),day=has('day')
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'festival'
require('./game30.cjs')(label,async({p,snap,root,market,walk,look,tick,interact,state,stroke,cast})=>{
 const record={}
 const frame=async(name,ui=false)=>{
    const a=await p.evaluate(()=>{
       const {w,j,T}=dev,r=w.realm,q=w.renderer.info.render
       const b=w.blade.o,x=new T.Vector3(),t=r.elapsed('awaken')
       return {eye:[...w.eye.position.toArray(),...w.eye.quaternion.toArray(),w.eye.fov],time:j.t,night:w.dark.value,age:t>999?null:t,
          near:r.focus()?.key,sky:r.openSky,pos:j.pos.toArray(),arm:j.arm,object:w.blade.carrier.visible,tip:b.localToWorld(x.set(0,0,-5.59)).toArray(),
          alloy:w.verse?.phase,state:w.verse?.phase,kun:w.kun.visible,arrival:w.ferry?.visit?.age,nod:w.ferry?.visit?.exchange,inscribed:w.ferry?.visit?.letter?.heart.visible,stats:[q.calls,q.triangles],target:document.querySelector('#next').textContent}
    })
    record[name]=a
    console.log(name,...a.pos.map(v=>+v.toFixed(2)),+(a.age??0).toFixed(3),a.near||'-',a.target,a.sky,a.object?'sword':'')
    await snap(name,ui)
    if(has('capture'))fs.writeFileSync(root+'/frames.json',JSON.stringify(record,null,1))
    return a
 }
 const touch=async key=>{
    assert.equal((await state()).key,key)
    await interact()
 }
 if(direct){
    await p.waitForFunction(()=>document.body.classList.contains('ready'))
    await p.evaluate(()=>{dev.draw()})
    await snap('title',true)
    const b=p.locator('#festival')
    if(mobile)await b.tap();else await b.click()
    await tick(.21);await tick(.094);await tick(.23)
 }else{
    await market()
    await p.evaluate(day=>{dev.w.sky.set(!day,0);dev.draw()},day)
 }
 const start=await frame('street',true)
 assert.equal((await state()).marks.length,0)
 assert(!start.object&&!start.arm)
 await walk([0,5.497],[0,.914],[-4.521,.813])
 await look(-6.126,1.446,.816);await frame('cook',true)
 for(let i=0;i<3;i++){
    await touch('mortar');await tick(.341);if(i===1)await frame('pound')
    await tick(.611)
 }
 await tick(1.644);await walk([-4.736,-.811]);await look(-5.98,1.613,-.802)
 await frame('treat');await touch('basket')
 assert((await state()).marks.includes('buns'))
 if(has('dye')){
    await walk([-.027,-.742],[4.427,-.442]);await look(5.713,1.265,-.811)
    await touch('inkpot-1');await tick(2.14)
    await look(6.23,1.932,-.453);await touch('fish-tie');await tick(1.813);await frame('tie')
    await walk([2.778,-1.586],[.027,-5.996])
 }else await walk([-3.951,-.817],[-1.501,-4.648],[-.074,-6.232])
 await look(0,1.524,-8.218)
 await frame('offering',true)
 await touch('altar');await tick(.392);await frame('arrival')
 await tick(1.432);await frame('platter')
 await touch('pentagram')
 await frame('stencil',true)
 if(has('wrong')){
    await stroke('wrong',t=>[.2*Math.sin(t*Math.PI*2),-.2*Math.cos(t*Math.PI*2)],90)
    assert(!(await state()).marks.includes('awaken'))
    await tick(1.553);await cast()
    assert.equal((await state()).stencil,'constellation')
 }
 const star=[[.01,-.44],[.26,.36],[-.42,-.13],[.42,-.13],[-.26,.36],[.01,-.44]]
 await stroke('written',s=>{
    const v=s*5,i=Math.min(4,Math.floor(v))
    return star[i].map((n,k)=>(n+(star[i+1][k]-n)*(v-i))*.46+.02*k)
 },110,has('cadence')?async(i,num)=>{
    if(!i||i%(num/5))return
    const rung=i*5/num
    // Chromium may coalesce the last touchmove across two RPCs. Inspect the
    // CPU state and its matching material uniform in the same rendered tick.
    const step=await p.evaluate(()=>{
       dev.advance(.029)
       return [dev.w.ink.cadence,dev.w.marketRite.plinth.signal.value.x,dev.w.realm.has('awaken'),dev.w.ink.active]
    })
    console.log('traced',rung,step)
    assert(step[3]&&!step[2]&&step[0]===step[1]&&step[0]>rung-.491&&step[0]<rung+.056)
    await snap('ink'+rung,true)
 }:null)
 assert((await state()).marks.includes('awaken'))
 const advanceTo=async(age)=>{
    const status=await p.evaluate(({age,all})=>{
       const {w,j,draw,blocked,T}=dev,r=w.realm
       let n=0,clips=0,draws=0
       const count=Math.round((age-r.elapsed('awaken'))*60)
       for(;n<count&&n<1000;n++){
          j.advance(1/60,{})
          if(blocked(w,...j.pos.toArray(),true))clips++
          if(all||n%5===0||n===count-1){draw();draws++}
       }
       return {n,clips,draws}
    },{age,all:has('all')})
    assert.equal(status.clips,0)
 }
 const aim=async(n,pitch)=>{
   await p.evaluate(([n,pitch])=>{const {j}=dev;j.goalPitch=pitch;j.goalYaw=n},[n,pitch])
 }
 await advanceTo(.416);await frame('pulse')
 if(!has('fixed'))await aim(.008,.052)
 for(let [s,n] of [[1.121,'rise'],[1.78,'crown'],[2.664,'outgoing'],[3.9,'circuit'],[4.267,'answer'],[4.717,'unsheath'],[5.028,'turn'],[5.453,'catch'],[5.929,'trail'],[6.334,'detail'],[6.75,'cross'],[7.122,'heart'],[7.693,'release'],[8.187,'fold'],[8.938,'sleeve'],[9.61,'glow']]){
    await advanceTo(s);await frame(n)
 }
 await frame('next',true)
 if(!baseline){
    const a=await state();assert(a.marks.includes('five-blade'))
    assert(!record.glow.object,'walking with blade')
 }
 if(has('short'))return
 await walk([1.544,-6.763],[1.543,-9.479],[.533,-11.613],[0,-15.7])
 await look(0,.524,-28.701);await frame('toBrow')
 await walk([0,-19.106],[0,-23.663],[0,-27.384])
 await look(0,11.375,-57.413);await frame('forehead',true)
 await touch('road-draw')
 await stroke('ink',s=>[.214*Math.sin(s*6.283),-.164*Math.sin(s*12.566)],126)
 await tick(2.31);await frame('line')
 await touch('road-go')
 const cruise=async(stop,back=false)=>{
    const stat=await p.evaluate(({stop,back,all})=>{
      const {w,j,draw,blocked}=dev,r=w.realm
      let ticks=0,draws=0,clips=0,peak=0,travel=0
      const P=j.pos.clone()
      for(;ticks<4800;ticks++){
         const state=r.openSky
         P.copy(j.pos);j.advance(1/60,{})
         if(blocked(w,...j.pos.toArray(),!j.fly))clips++
         peak=Math.max(peak,j.vel.length());travel+=P.distanceTo(j.pos)
         if(all||ticks%7===0){draw();draws++}
         if(stop===8?!w.inkroad.piloting:r.openSky>=stop)break
      }
      draw()
      return {ticks,draws,clips,peak,travel,fly:j.fly,petal:j.floor?.petal}
    },{stop,back,all:has('all')})
    console.log('Leg',stop,JSON.stringify(stat))
    assert(stat.ticks<4800&&!stat.clips&&stat.peak<13)
 }
 await tick(2.057);await frame('launch')
 for(let i=1;i<=7;i++){await cruise(i);await frame('orb'+i)}
 await cruise(8)
 await aim(0,.053)
 if(has('invite')||has('withdraw')){
    for(let i=0;i<44&&(await state()).key!=='kun-invite';i++)await tick(.086)
    await frame('early',true)
    await touch('kun-invite')
    assert(await p.evaluate(()=>dev.w.ferry.visit.invited))
    await frame('call',true)
    if(has('withdraw')){
       await aim(Math.PI,.057);await tick(.769)
       const cancel=await frame('withdraw',true)
       assert.equal(cancel.near,'road-back')
       assert(await p.evaluate(()=>!dev.w.ferry.visit.invited&&!dev.w.realm.has('starfriend')&&!dev.w.verse.active))
       await aim(0,.053);await tick(.772)
    }
    if(has('invite')&&!has('withdraw')){
       for(let i=0;i<120;i++){
          if(await p.evaluate(()=>dev.w.ferry.visit.exchange>=0))break
          await tick(.0625)
       }
       const entered=await frame('invited')
       assert(entered.nod>=0&&entered.nod<.22&&Math.abs(entered.arrival-entered.nod-5.33)<.077)
    }else await tick(4.99)
 }else for(let k=0;k<7;k++){await tick(1.133);await frame('shore'+k)}
 const a=await state();assert(a.marks.includes('inkroad'));assert(!a.fly)
 await frame('island',true)
 if(has('gift')){
    if(!has('invite')||has('withdraw'))await touch('kun-gift')
    for(const [t,name] of [[.413,'hello'],[1.31,'bending'],[1.86,'bow'],[2.22,'give'],[2.81,'signal'],[3.28,'receiving'],[3.67,'accept'],[4.327,'eye'],[5.28,'play'],[5.986,'rising'],[6.25,'lift'],[7.867,'turning'],[9.614,'leap'],[10.82,'swim'],[12.792,'rest']]){
       const status=await p.evaluate(({t,all,step})=>{
          const {w,j,draw,blocked}=dev
          const v=w.ferry.visit,center=w.inkroad.points.at(-1)
          let n=0,draws=0,clips=0,wrong=0,peak=0,lit=0
          const count=Math.round((t-v.exchange)*60)
          for(;n<count&&n<1000;n++){
             // Cross the old 1.13 square metre trigger during the
             // transfer. The script must remain present until contact.
             const age=v.exchange
             const right=step?(age>=.529&&age<1.03?.858:age>2.273&&age<=2.773?-.858:0):0
             j.advance(1/60,{right})
             peak=Math.max(peak,Math.hypot(j.pos.x-center.x,j.pos.z-center.z))
             if(blocked(w,...j.pos.toArray(),true))clips++
             if(all||step||n%4===0||n===count-1){
                draw();draws++
                const phase=v.exchange-.397
                if((v.exchange>=3.574)!==w.realm.has('starfriend'))wrong++
                if(phase>1.456&&phase<3.172&&(!v.letter.script.visible||Math.abs(w.verse.phase-phase)>.0002))wrong++
                if(v.exchange>3.597&&v.exchange<7.554&&!(w.kunLight.value.w>0))wrong++
                if(w.kunLight.value.w>0)lit++
             }
          }
          return {n,draws,clips,wrong,peak,lit,look:w.kunEye.value.toArray(),visible:w.kun.visible,age:v.exchange,received:w.realm.has('starfriend'),mark:!!w.realm.kunMark&&w.realm.kunMark!==w.realm.fiveMark&&JSON.stringify(w.realm.kunMark)===JSON.stringify(w.realm.fiveMark),beads:v.beads}
       },{t,all:has('all'),step:has('sidewalk')})
       if(has('sidewalk'))console.log('drift',name,status.peak.toFixed(3),status.lit,...status.look.map(a=>+a.toFixed(3)))
       if(has('sidewalk')&&name==='bow')assert(status.peak>1.089)
       assert(!status.wrong,JSON.stringify(status))
       assert(status.visible&&status.n>0&&status.clips===0,JSON.stringify(status))
       assert.equal(status.received,t>=3.574)
       assert.equal(status.mark,status.received)
       if(t>6.4)assert(status.beads>7.5)
       const q=await frame(name)
       if(t>=3.6)assert(q.inscribed)
       if(name==='accept')await frame('bond',true)
    }
    console.log('Star offered, inscription and constellation OK')
 }
 await aim(Math.PI,-.198);await tick(1.224);await frame('outlook')
 await touch('road-back')
 await tick(3.13);await frame('back')
 await cruise(8,true);await tick(4.538)
 const ret=await state()
 assert(!ret.blocked&&!ret.fly&&ret.key==='road-face')
 await frame('home',true)
 console.log('Round trip OK',ret.marks)
 if(has('reload')){
    await p.reload();await p.waitForFunction(()=>window.dev)
    await market()
    const marks=(await state()).marks
    assert(marks.includes('inkroad')&&marks.includes('five-blade'))
    assert.equal(await p.evaluate(()=>dev.w.realm.openSky),7)
    if(has('gift')){
       const check=await p.evaluate(()=>{const r=dev.w.realm;return [r.has('starfriend'),!!r.kunMark,JSON.stringify(r.kunMark)===JSON.stringify(r.fiveMark),r.dye===r.kunDye]})
       assert(check.every(Boolean),JSON.stringify(check))
    }
    console.log('Reload OK')
 }
},{width:mobile?393:1920,height:mobile?852:1080})
