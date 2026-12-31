// Use the game's plate and hand geometry, gesture state, time and gaze.
// Each visitor presses before the hares land. No extra press is injected.
'use strict'
const assert=require('node:assert/strict')
const prepare=require('./parcelrig.cjs')
for(const compact of [false,true]){
   const {j,w,r,pos,tick,altar}=prepare(compact)
   const rite=w.marketRite,eligible=rite.eligible
   const focus=w.interests.find(q=>q.key==='pentagram')
   const traces=[]
   w.ui={panel:''}
   w.festival={attending:true,guiding:false,lit(){this.guiding=true}}
   w.verse={active:false,begin(name){assert.equal(name,'five');this.active=true}}
   w.ink={armed:false,active:false,retry:false}
   r.trace=k=>{assert.equal(k,'constellation');traces.push(j.t)}
   let trials=0
   for(const mode of ['once','spam','turn','back','page','scene','air','switch','trace','busy','slow','tracked']){
      const valid=['once','spam'].includes(mode)
      j.startTrail=++trials
      traces.length=0
      altar(0,2,mode==='tracked')
      tick(10.241)
      assert(rite.settling()&&!eligible()&&!focus.when(),mode)
      assert(rite.request(),mode)
      if(mode==='spam')for(let i=0;i<7;i++)assert(rite.request())
      const spot=pos.clone()
      if(mode==='turn')j.yaw=Math.PI
      if(mode==='back')pos.z+=3
      if(mode==='page')w.ui.panel='map'
      if(mode==='scene')j.startTrail++
      if(mode==='air')j.fly=true
      if(mode==='switch')j.vr=true
      if(mode==='busy')w.ink.active=true
      if(mode==='trace')w.ink.armed=true
      tick(11.061)
      assert.equal(traces.length,0,mode+' early')
      pos.copy(spot);j.yaw=0;j.fly=false;w.ui.panel=''
      j.vr=mode==='tracked'
      tick(mode==='slow'?11.76:11.064)
      w.ink.armed=w.ink.active=false
      tick(11.81)
      assert.equal(traces.length,valid?1:0,mode+' late')
      assert(!rite.request(),mode)
      assert(eligible()&&focus.when(),mode)
   }
   j.vr=false
   assert(rite.ignite('five rings'))
   assert.equal(r.fiveMark,'five rings')
   assert(!focus.when()&&!eligible(),'no instant recast')
   tick(20);assert(!eligible(),'cannot draw over the transfer')
   w.verse.active=false
   assert(eligible()&&!focus.when(),'Q intentional, F quiet')
   w.ink.retry=true
   assert(focus.when(),'recover a failed redraw')
   w.ink.retry=false
   const spot=pos.clone()
   pos.z+=4;tick(20.01);pos.copy(spot);tick(20.02)
   assert(focus.when(),'return to the plate to repeat')
   console.log(compact?'compact':'desktop',trials,'timing / interruption tests plus focus and retry passed')
}
