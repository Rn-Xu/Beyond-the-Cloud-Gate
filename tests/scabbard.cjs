const assert=require('node:assert/strict'),fs=require('node:fs')
const browser=require('./browser.cjs')
async function regress(){
 await browser(async p=>{
   const report=await p.evaluate(()=>{
    const {j,w,T}=dev,{o,carrier,sheath}=w.blade,old=w.lens.picture
    w.lens.picture=()=>({})
    const errors=[],events=[],notify=j.notify
    j.notify=(name,n)=>{if(['seat','slide','summon','sheathed','landed'].includes(name))events.push(name);notify(name,n)}
    const expect=(ok,msg)=>{if(!ok&&errors.length<14)errors.push([msg,j.lastSite,+j.t.toFixed(4),j.motion,j.dock,j.stow])}
    const q=new T.Quaternion(),offset=new T.Vector3(),tip=new T.Vector3(),before=new T.Vector3()
    let seatCount=0,slides=0,checked=0,peakAngle=0,peakStep=0,worstFrame=null
    function hidden(){
      expect(!j.arm&&!j.fly&&j.dock===-1&&!j.motion&&!j.flight,'unexpected state on foot')
      expect(!carrier.visible&&!sheath.visible&&!w.wakeProps.fronts.some(f=>f.r.o.visible||f.r2.o.visible),'residual sword / trails')
    }
    function advance(input={},dt=1/60){
      const seen=carrier.visible,previous=j.motion
      q.copy(o.quaternion)
      before.set(0,0,-5.66).multiply(o.scale).applyQuaternion(o.quaternion).add(o.position)
      j.advance(dt,input)
      w.blade.sync(j)
      expect(Number.isFinite(carrier.scale.x+o.scale.x+o.position.y+j.flight),'NaN')
      if(seen&&carrier.visible&&dt===1/60){
       const step=tip.set(0,0,-5.66).multiply(o.scale).applyQuaternion(o.quaternion).add(o.position).distanceTo(before)
       if(step>peakStep){peakStep=step;worstFrame=[j.lastSite,j.motion,j.stow,j.dock]}
       peakAngle=Math.max(peakAngle,o.quaternion.angleTo(q))
      }
      if(j.motion){
       checked++
       expect(carrier.visible&&sheath.visible,'blade or case missing')
       if(j.stow>=.423){
        slides++
        offset.subVectors(o.position,sheath.position).applyQuaternion(q.copy(sheath.quaternion).invert()).divideScalar(sheath.scale.x)
        expect(o.quaternion.angleTo(sheath.quaternion)<1e-6&&Math.hypot(offset.x,offset.y)<1e-6,'misaligned case')
        expect(Math.abs(o.scale.x-sheath.scale.x)<1e-7,'different scale')
        expect(offset.z>=.55399&&offset.z<=6.04001,'outside stroke')
        if(j.stow>.772){
          seatCount++
          expect(Math.abs(offset.z-.554)<.00001&&offset.z-5.66> -5.24,'tip through cap')
        }
       }
      }else{
       expect(!sheath.visible,'case left behind')
       if(previous==='sheathe')expect(!carrier.visible&&j.stow===1,'lost blade before seating')
      }
      expect(o===w.blade.o,'duplicate blade')
    }
    function run(count,input,dt){for(let i=0;i<count;i++)advance(input,dt)}
    function ready(site){j.warp(site);dev.draw();hidden()}
    function mount(){
     j.rideAction();run(158);expect(j.fly&&j.flight>.99&&j.dock<0&&carrier.visible,'flight')
    }
    const cycles=[]
    for(const vr of [false,true]){
     j.vr=vr
     for(const id of [0,4,2,3,1]){
      ready(id)
      events.length=0;mount()
      j.rideAction()
      let circled=false,atFoot=0,floating=false
      for(let i=0;i<360;i++){
       advance()
       if(j.dock>0&&j.dock<.95)circled=true
       if(j.dock===1&&!j.motion&&!j.fly)atFoot++
       if(j.motion==='sheathe')floating=true
       if(!j.arm)break
      }
      expect(circled&&atFoot>=9&&floating,'missing return or settle')
      expect(events.join(',')==='summon,landed,slide,seat,sheathed','event order '+events.join())
      dev.draw();hidden()
      const start=j.pos.clone()
      run(35,{f:1});dev.draw();hidden()
      expect(start.distanceTo(j.pos)>.42,'walking')
      cycles.push({vr,id,atFoot})
     }
    }
    j.vr=false
    // Keep walking pressed throughout the landing. The rider may turn, but
    // must not take a step with a sword fixed to the soles of their feet.
    ready(2);mount();j.rideAction()
    const walkingFrom=j.pos.clone()
    for(let i=0;i<317;i++){
      advance({f:1})
      if(!j.fly&&j.arm&&(!j.motion||j.stow<.136)){
        expect(Math.hypot(j.pos.x-walkingFrom.x,j.pos.z-walkingFrom.z)<.0001,'walked before the catch')
      }
    }
    dev.draw();hidden()
    expect(j.pos.distanceTo(walkingFrom)>2,'walk input lost after landing')
    for(let method of ['step','stow','lift']){
     ready(0);mount()
     run(234,{up:-1})
     expect(!j.fly&&j.dock===1&&!j.stowOnCatch&&!j.motion&&carrier.visible,'C should catch without sheathing')
     if(method==='lift'){
       j.takeoff();run(97);expect(j.fly&&j.dock<0&&j.flight>.99,'relaunch')
     }else{
       if(method==='stow')j.rideAction()
       run(138,method==='step'?{right:.25}:{})
       dev.draw();hidden()
     }
    }
    // A rapid second press reverses motion without restarting the clip or
    // teleporting either mesh, including during axial contact.
    for(const n of [1,10,22,33,44,59,71,77,85,101,118,138]){
      ready(2);j.rideAction();run(n)
      const k=j.stow
      j.rideAction()
      if(k>0)expect(j.motion==='sheathe'&&j.stow===k,'draw reversal')
      run(354);dev.draw();hidden()
    }
    ready(4);mount();j.rideAction()
    for(let i=0;i<362&&j.stow<.58;i++)advance()
    const undo=j.stow
    j.rideAction();expect(j.motion==='draw'&&j.stow===undo,'sheathing reversal')
    run(152);expect(j.fly&&j.flight>.99,'reversed draw failed')
    j.rideAction();run(16);ready(1)
    j.rideAction();run(24);ready(2)
    j.rideAction();run(34);j.title();j.start('play');dev.draw();hidden()
    j.approach();expect(j.land(true)===false&&!j.stowOnCatch&&j.fly,'invalid landing')
    for(let rate of [13,24,30,72,90]){
      ready(0);j.rideAction();run(Math.ceil(rate*3),{},1/rate)
      j.rideAction();run(Math.ceil(rate*6),{},1/rate);dev.draw();hidden()
    }
    j.title();w.lens.picture=old;dev.draw()
    return {errors,checked,slides,seatCount,cycles,peakStep,peakAngle,worstFrame}
   })
   fs.writeFileSync('work/scabbard.json',JSON.stringify(report,null,2))
   console.log(report)
   assert.deepEqual(report.errors,[])
   assert.ok(report.seatCount>0&&report.slides>100&&report.peakAngle<.21&&report.peakStep<.75)
   await p.click('#enter')
   const step=async(d,expected)=>assert.deepEqual(await p.evaluate(d=>{
     const {w,j}=dev
     dev.advance(d,w.controls.sample())
     return [j.fly,w.blade.carrier.visible,w.blade.sheath.visible,document.querySelector('#ride').textContent]
   },d),expected)
   await p.keyboard.press('e')
   await step(.44,[true,true,true,'E收剑'])
   await step(2.08,[true,true,false,'E收剑'])
   await p.keyboard.press('e')
   await step(3.45,[false,true,true,'E召剑'])
   await step(1.22,[false,false,false,'E召剑'])
   await p.keyboard.down('w');await step(.43,[false,false,false,'E召剑']);await p.keyboard.up('w')
   await p.keyboard.press('Space')
   await step(2.41,[true,true,false,'E收剑'])
   await p.keyboard.down('c')
   await step(3.54,[false,true,false,'E收剑']);await p.keyboard.up('c')
   await p.keyboard.press('e')
   await step(1.98,[false,false,false,'E召剑'])
   console.log('E / W / Space / C verified')
 },{width:1280,height:720})
 await browser(async p=>{
   await p.tap('#enter');await p.tap('#ride')
   const step=d=>p.evaluate(d=>{
     dev.advance(d,dev.w.controls.sample())
     const {w,j}=dev
     return [j.fly,w.blade.sheath.visible,w.blade.carrier.visible,document.querySelector('#ride').textContent]
   },d)
   assert.deepEqual(await step(.472),[true,true,true,'收剑'])
   assert.deepEqual(await step(2.34),[true,false,true,'收剑'])
   await p.tap('#ride')
   assert.deepEqual(await step(3.43),[false,true,true,'召剑'])
   assert.deepEqual(await step(1.25),[false,false,false,'召剑'])
   await p.tap('#ride')
   assert.deepEqual(await step(.37),[true,true,true,'收剑'])
   await p.tap('#ride');assert.deepEqual(await step(1),[false,false,false,'召剑'])
   console.log('Touch draw, sheathe and reversal verified')
 },{mobile:true,width:393,height:852})
}
regress()

