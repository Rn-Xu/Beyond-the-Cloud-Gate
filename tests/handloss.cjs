// Remove one tracked joint from otherwise real IWER frames at a time.
// Missing samples must never be treated as a tap, cast, or fresh press.
const strict=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async page=>{
 await page.waitForFunction(()=>document.body.dataset.xr==='ready')
 await page.evaluate(()=>{
   device.position.set(0,1.62,0)
   device.hands.left.position.set(-.231,1.42,-.391)
   device.hands.right.position.set(.231,1.42,-.391)
 })
 await page.click('#vrBtn')
 await page.waitForFunction(()=>document.body.classList.contains('vr'))
 const report=await page.evaluate(async()=>{
    const {w,j}=dev
    const errors=[],states=[]
    let pending
    const request=(key,joint,dt=1/60)=>new Promise((resolve,reject)=>pending={key,joint,dt,resolve,reject})
    device.primaryInputMode='hand'
    w.renderer.setAnimationLoop((ms,frame)=>{
       if(!frame||!pending)return
       const {key,joint,dt,resolve,reject}=pending
       try{
          const source=Array.from(w.renderer.xr.getSession().inputSources).find(o=>o.handedness===key&&o.hand)
          if(!source)return
          const missing=joint&&joint!=='ray'?source.hand.get(joint):null
          if(joint&&joint!=='ray'&&!missing)throw Error('unknown joint '+joint)
          const wrapper={
             getViewerPose:x=>frame.getViewerPose(x),
             getPose:(x,r)=>joint==='ray'&&source.targetRaySpace===x?null:frame.getPose(x,r),
             getJointPose:(x,r)=>x===missing?null:frame.getJointPose(x,r)
          }
          const input=w.vr.collect(wrapper,dt)
          if(!input)return
          const {hand,rearm,pinch,down,valid}=w.cursors[key]
          const row={key,joint:joint||'',visible:hand.root.visible,valid,down,pinch,rearm:!!rearm,
            handled:w.vr.state.handled,ink:w.ink.visible,fly:j.fly,site:j.lastSite}
          states.push(row);pending=null;resolve(row)
       }catch(e){pending=null;reject(e.stack)}
    })
    const verify=(cond,label)=>{if(!cond)errors.push([label,states.length-1])}
    const press=(key,x)=>device.hands[key].updatePinchValue(x)
    await request('left');await request('right')
    for(const key of ['left','right']){
       for(const joint of ['index-finger-tip','thumb-tip','wrist','ring-finger-phalanx-distal','ray']){
          press(key,0)
          const open=await request(key)
          verify(open.visible&&open.valid&&!open.down&&!open.rearm,'open')
          press(key,1)
          const held=await request(key)
          verify(held.pinch&&held.down&&held.visible,'closed')
          const drop=await request(key,joint)
          verify(!drop.visible&&!drop.valid&&!drop.down&&drop.rearm,'suspend')
          verify(held.handled===drop.handled,'no phantom release')
          let restored
          for(let i=0;i<7;i++)restored=await request(key,null,.171)
          verify(restored.visible&&restored.rearm&&!restored.down,'closed reacquisition')
          verify(restored.handled===held.handled&&restored.site===held.site,'no repeated action')
          press(key,0)
          const release=await request(key)
          verify(release.visible&&!release.rearm&&!release.down,'rearmed')
          verify(release.handled===held.handled,'no delayed action')
       }
    }
    press('left',1);press('right',1)
    const drawing=await request('right')
    const drop=await request('right','thumb-tip')
    verify(!drop.ink&&!drop.down&&!drop.valid,'cancel on lost pinch')
    press('left',0);press('right',0)
    await request('right')
    const end=await request('left')
    verify(!end.down&&!end.rearm&&end.handled===drawing.handled,'cancelled gesture did not become a cast')
    return {states,errors}
 })
 fs.writeFileSync('work/remaster/handloss.json',JSON.stringify(report,null,2))
 console.log('Pose loss and reacquisition',report.states.length,report.errors)
 strict.deepEqual(report.errors,[])
 await page.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:1080,height:608,init:require('./rig.cjs'),secure:true})
