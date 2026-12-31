// Send joint input through the emulated optical tracker. Do not inject casts.
const assert=require('node:assert/strict')
module.exports=async(p,release,shot)=>{
 const wait=ms=>p.waitForTimeout(ms)
 const check=async(fn,x=null,ms=6700)=>{
   if(!release)try{await p.waitForFunction(fn,x,{timeout:ms})}
   catch(e){console.error(await p.evaluate(()=>({state:dev.w.vr.state,focus:dev.w.realm.focus()?.key,pos:dev.j.pos.toArray(),saved:[...dev.j.saved],cast:dev.w.realm.casting?.type,ink:dev.w.ink.count,t:dev.j.t})));throw e}
 }
 const pinch=v=>p.evaluate(v=>device.hands.left.updatePinchValue(v),v)
 const travel=async(key,id)=>{
   await wait(176);await pinch(1)
   if(release)await wait(1680)
   else await check(k=>dev.w.vr.state.skip&&dev.w.realm.focus()?.key===k,key)
   await pinch(0);await wait(205)
   if(!release){
     const landing=await p.evaluate(()=>({site:dev.j.lastSite,overlap:!!dev.blocked(dev.w,...dev.j.pos.toArray(),true),fade:dev.w.vr.state.dim}))
     assert.equal(landing.site,id)
     assert.equal(landing.overlap,false,key)
     assert.ok(landing.fade<.04,key+' fade')
   }
 }
 const touch=async()=>{await wait(211);await pinch(1);await wait(226);await pinch(0);await wait(178)}
 const line=(key,t)=>key==='cut'?[-.119+t*.416,1.275+.265*t]:key==='circle'?[.115+.172*Math.cos(t*2*Math.PI),1.416+.149*Math.sin(t*2*Math.PI)]:[-.122+t*.421,1.235+.294*(1-Math.abs(t*2-1))]
 const spell=async key=>{
    const n=key==='cut'?14:key==='wind'?28:45
    await p.evaluate(([x,y])=>{device.hands.right.position.set(x,y,-.514);device.hands.left.updatePinchValue(1);device.hands.right.updatePinchValue(1)},line(key,0))
    await wait(95)
    for(let i=1;i<=n;i++){
      await p.evaluate(([x,y])=>device.hands.right.position.set(x,y,-.514),line(key,i/n))
      await wait(28)
    }
    await shot('trace-'+key)
    await p.evaluate(()=>{device.hands.left.updatePinchValue(0);device.hands.right.updatePinchValue(0)})
    await check(s=>dev.w.realm.casting?.type===s,key)
    await wait(key==='cut'?803:1180)
    await p.evaluate(()=>device.hands.right.position.set(.19,1.36,-.428))
 }
 for(let [id,first,rune,second] of [[4,'ward','cut'],[2,'fish','circle','clam'],[3,'cloud-stair','wind','pole-star'],[1,'bell']]){
    await travel(first,id)
    if(rune){
      await touch()
      if(!release)assert.equal(await p.evaluate(n=>dev.j.saved.has(n),id),false)
      await spell(rune)
      console.log('Drew '+rune+' at site '+id)
    }
    if(second){
      if(!release)assert.equal(await p.evaluate(n=>dev.j.saved.has(n),id),false)
      await shot('seek-'+second)
      await travel(second,id)
      await shot(second)
    }
    if(!rune||second)await touch()
    await check(n=>dev.j.saved.has(n),id)
    await shot('realm'+id)
 }
}
