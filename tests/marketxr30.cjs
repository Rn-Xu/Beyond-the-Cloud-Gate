// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const handArc=process.argv.includes('--hand-arc')
const gift=process.argv.includes('--gift'),profile=process.argv.includes('--profile'),tag=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
const parcel=process.argv.includes('--parcel')
const capture=process.argv.includes('--capture'),dir='work/review/'+(tag||(gift?'stargift':'handfair'))
if(capture)fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.dataset.xr==='ready')
 await p.evaluate(()=>{
    device.position.set(0,1.62,0)
    device.primaryInputMode='hand'
    device.hands.left.position.set(-.226,1.313,-.357)
    device.hands.right.position.set(.226,1.353,-.458)
 })
 if(gift){
    await p.locator('#festival').click()
    assert(await p.evaluate(()=>dev.w.festival?.attending&&dev.j.mode==='play'&&!dev.w.realm.marks.size))
 }
 await p.locator('#vrBtn').click()
 await p.waitForFunction(()=>document.body.classList.contains('vr'))
 const begin=await p.evaluate(()=>new Promise((resolve,reject)=>{
   const {w,j,draw,blocked}=dev
   let request=null,start=false,clips=0
   window.timings=[]
   const gl=w.renderer.getContext(),pixel=new Uint8Array(4)
   const ext=gl.getExtension('WEBGL_debug_renderer_info')
   window.gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
   window.handstep=(n=1)=>new Promise((resolve,reject)=>{
      request={n,resolve,reject}
   })
   w.renderer.setAnimationLoop((ms,frame)=>{
     if(!frame||(!request&&start))return
     // A capture requests zero simulation steps. Advance exactly once on
     // the next input frame to retain every sampled wrist and hilt position.
     const N=request?.n??1,began=performance.now()
     try{
       for(let i=0;i<N;i++){
          const input=w.vr.collect(frame,1/60)
          if(!input||!w.cursors.left.hand.root.visible)return
          j.advance(1/60,input)
          if(blocked(w,...j.pos.toArray(),true))clips++
       }
       draw()
       if(window.measure&&N===1){
          gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const elapsed=performance.now()-began
          const eyes=w.renderer.xr.getCamera().cameras
          window.timings.push({section:window.measure,t:j.t,ms:elapsed,calls:w.renderer.info.render.calls,faces:w.renderer.info.render.triangles,eyes:eyes.length,error:gl.getError()})
       }
       if(window.needCapture){
           window.xrImage=w.renderer.domElement.toDataURL('image/jpeg',.981).split(',')[1]
           window.needCapture=false
       }
       const r={...w.vr.state,age:w.realm.elapsed('awaken'),phase:w.verse?.phase,arrival:w.ferry?.visit?.age,exchange:w.ferry?.visit?.exchange,object:w.blade.carrier.visible,inscribed:w.ferry?.visit?.letter.heart.visible,eye:w.renderer.xr.getCamera().cameras.length,clips,t:j.t,x:j.pos.x,y:j.pos.y,z:j.pos.z,sky:j.fly,site:j.lastSite,focus:w.realm.focus()?.key,cast:w.realm.casting?.type}
       if(!start){start=true;resolve(r);return}
       request.resolve(r);request=null
     }catch(e){(request?.reject||reject)(e.stack)}
   })
 }))
 if(handArc)await p.evaluate(require('./handarc30.cjs'),process.argv.includes('--rest'))
 let progressGift
 const move=async(x=0,y=0,z=0,n=1,left=1,right=0)=>p.evaluate(({x,y,z,n,left,right})=>{
    device.hands.left.position.set(-.226+x,1.313+y,-.357+z)
    device.hands.left.updatePinchValue(left);device.hands.right.updatePinchValue(right)
    return handstep(n)
 },{x,y,z,n,left,right})
 const release=async(n=18)=>move(0,0,0,n,0)
 async function shot(name){
    if(!capture)return
    const b=Buffer.from(await p.evaluate(async()=>{window.needCapture=true;await handstep(0);return window.xrImage}),'base64')
    assert.ok(b.length>56000,'black frame '+b.length)
    fs.writeFileSync(dir+'/'+name+'.jpg',b)
 }
 const holds=[]
 async function plate(name,settled=false){
    const result=await p.evaluate(()=>{
       const {w,T,j}=dev,bag=w.marketRite.carry,{leaf}=bag
       const palm=new T.Vector3()
       const tracked=w.vr.servingPoint(palm)
       const gl=w.renderer.getContext()
       const project=(a,c)=>a.clone().project(c).toArray().map(v=>+v.toFixed(4))
       const points=w.marketRite.cakes.map(a=>a.localToWorld(new T.Vector3(0,.105,0)))
       return {time:j.t,buns:w.realm.elapsed('buns'),gift:w.realm.has('offering')?w.realm.elapsed('offering'):-1,visible:leaf.visible,
          tracked,used:bag.tracked,weight:bag.weight,error:gl.getError(),
          gap:tracked&&leaf.visible?leaf.position.distanceTo(palm):-1,shift:bag.frame.p.distanceTo(leaf.position),
          leaf:leaf.position.toArray(),palm:palm.toArray(),head:w.vr.viewpoint.toArray(),points:points.map(p=>p.toArray()),
          eyes:w.renderer.xr.getCamera().cameras.map(c=>points.map(a=>project(a,c)))}
    })
    holds.push({name,...result})
    console.log('palm',name,result.visible,result.tracked,result.gap,result.shift,result.weight)
    if(capture)fs.writeFileSync(dir+'/hand.json',JSON.stringify(holds,null,1))
    await shot(name)
    assert(!result.error&&result.eyes.length===2)
    if(settled)assert(result.visible&&result.used&&result.tracked&&result.gap<.0001&&result.shift<.0001&&result.eyes.every(e=>e.every(v=>v.every(a=>Math.abs(a)<1))),JSON.stringify(result))
 }
 const gaze=async(x,y,z)=>p.evaluate(async({x,y,z})=>{
   const {T,j}=dev
   const v=new T.Vector3(-84+x,26+y,97+z).sub(j.pos).normalize()
   const q=new T.Quaternion().setFromEuler(new T.Euler(Math.asin(v.y),Math.atan2(-v.x,-v.z),0,'YXZ'))
   device.quaternion.set(q.x,q.y,q.z,q.w)
   return handstep(5)
 },{x,y,z})
 const faceNorth=()=>p.evaluate(()=>{device.quaternion.set(0,0,0,1);return handstep(3)})
 const stroll=async(...points)=>{
    await release(11)
    let here=await faceNorth()
    for(let [x,z] of points){
       let delta=1e4
       for(let i=0;i<5;i++){
          const dx=x-84-here.x,dz=z+97-here.z,d=Math.hypot(dx,dz)
          if(d<.188)break
          await move(0,0,0,3)
          const a=await move(.185*dx/d,0,.185*dz/d,Math.max(3,Math.round(d/1.83*60)))
          assert(a.walking&&!a.sky&&!a.skip&&!a.clips,JSON.stringify({x,z,d,a}))
          here=await release(24)
          if(d>delta)break
          delta=d
       }
       assert(Math.hypot(x-84-here.x,z+97-here.z)<.22,JSON.stringify({x,z,here}))
    }
    console.log('walk',here.x,here.y,here.z,here.clips)
    return here
 }
 const tap=async(n=18)=>{await move(0,0,0,6);return release(n)}
 const state=()=>p.evaluate(()=>{const {w,j}=dev,r=w.realm;return {open:r.openSky,auto:w.inkroad.piloting,marks:[...r.marks.keys()],cast:w.ink.count,focus:r.focus()?.key,dye:r.dye,stage:r.draftDye}})
 async function stroke(type){
    const n=type==='press'?14:type==='route'?70:80
    const loom=type==='star'&&process.argv.includes('--loom')
    const trail=await p.evaluate(async({type,n,loom})=>{
       const trace=[]
       const pts=[[0,.168],[.098,-.135],[-.159,.052],[.159,.052],[-.098,-.135],[0,.168]]
       device.hands.left.updatePinchValue(1);device.hands.right.updatePinchValue(1)
       const {T,j}=dev,axis=new T.Vector3(Math.cos(j.yaw),0,Math.sin(j.yaw))
       const front=new T.Vector3(Math.sin(j.yaw),0,-Math.cos(j.yaw))
       for(let k=0;k<=n;k++){
          const s=k/n,i=Math.min(4,Math.floor(5*s)),q=5*s-i
          let x=0,y=0
          if(type==='star'){
             x=pts[i][0]*(1-q)+pts[i+1][0]*q;y=pts[i][1]*(1-q)+pts[i+1][1]*q
          }else if(type==='route'){
             x=.233*Math.sin(6.283*s);y=.153*Math.sin(12.566*s)
          }else y=.141-.319*s
          const pos=axis.clone().multiplyScalar(x+.084).addScaledVector(front,.446)
          device.hands.right.position.set(pos.x,1.511+y,pos.z)
          const sample=await handstep(1)
          if(loom){
             const {w}=dev,chart=w.marketRite.sigil,disks=w.marketRite.stars
             const centre=chart.getWorldPosition(new T.Vector3()),p=disks.geometry.attributes.position
             const stereo=w.renderer.xr.getCamera().cameras.map(c=>centre.clone().project(c).toArray())
             const q=new T.Vector3(),eye=w.renderer.xr.getCamera().getWorldPosition(new T.Vector3())
             let low=Infinity,near=10
             for(let i=0;i<p.count;i++){
                q.fromBufferAttribute(p,i).applyMatrix4(disks.matrixWorld)
                low=Math.min(low,q.y);near=Math.min(near,q.distanceTo(eye))
             }
             const cakes=new T.Box3()
             for(const o of w.marketRite.cakes)cakes.expandByObject(o,true)
             trace.push({k,stereo,low,near,gap:low-cakes.max.y,mode:w.ink.symbol,bar:w.ink.cadence,
                         tilt:chart.quaternion.toArray(),at:centre.toArray(),view:sample.eye,clips:sample.clips,
                         live:chart.visible&&!w.realm.has('awaken')})
          }
       }
       return trace
    },{type,n,loom})
    if(loom){
       if(capture)fs.writeFileSync(dir+'/weave.json',JSON.stringify(trail,null,1))
       const gap=Math.min(...trail.map(q=>q.gap)),near=Math.min(...trail.map(q=>q.near))
       const outside=trail.filter(q=>q.stereo.some(a=>a.some(x=>Math.abs(x)>1)))
       console.log('stereo knots',trail.length,gap,near,outside.length,trail.at(-1).bar,trail.at(-1).mode)
       assert(trail.every(q=>q.live&&q.view===2&&!q.clips))
       assert(!outside.length&&gap>0&&near>.376&&trail.at(-1).bar>4.25)
    }
    console.log('trace',type,(await state()).cast)
    await shot(type)
    return release(11)
 }
 await release()
 if(!gift)await p.evaluate(()=>{dev.w.memory.market();return handstep(15)})
 await shot('fair')
 await stroll([0,5.497],[0,.914],[-4.521,.813])
 const next=await gaze(-6.126,1.446,.816)
 console.log('mortar',next.focus);assert.equal(next.focus,'mortar')
 await shot('kitchen')
 await stroke('press')
 assert((await state()).marks.includes('press-a'))
 await release(49)
 await tap(61);await tap(178)
 await stroll([-4.736,-.811])
 const basket=await gaze(-5.98,1.613,-.802)
 assert.equal(basket.focus,'basket');await shot('taste')
 await tap()
 assert((await state()).marks.includes('buns'))
 if(parcel){
    await plate('lift')
    await release(16);await plate('drift')
    await release(24);await plate('settle')
    await faceNorth();await release(36)
    await plate('periphery')
    await move(.105,0,-.114,8,0)
    await plate('palm',true)
    for(let i=0;i<19;i++){
       const a=i*Math.PI/18
       await move(.105+.059*Math.sin(a),.072*Math.sin(a),-.114-.066*Math.sin(a),1,0)
       if(i===9)await plate('palmRise',true)
    }
    await plate('palmRest',true)
 }
 await stroll([-.027,-.742],[4.427,-.442])
 const bowl=await gaze(5.713,1.265,-.811)
 console.log('bowl',bowl.focus)
 assert.equal(bowl.focus,'inkpot-1');await tap(128)
 assert.equal((await state()).stage,1)
 await shot('lantern')
 const fish=await gaze(6.23,1.932,-.453)
 assert.equal(fish.focus,'fish-tie')
 await tap(105)
 assert.equal((await state()).dye,1)
 await stroll([2.778,-1.586],[.027,-5.996])
 const altar=await gaze(0,1.492,-8.218)
 assert.equal(altar.focus,'altar')
 if(parcel){
    await move(.103,0,-.118,8,0)
    await plate('palmAltar',true)
    await release(7)
    await plate('releaseFrom')
    await tap(9);await plate('unfold')
    await release(14);await plate('cloud')
    await release(17);await plate('falling')
    await release(27);await plate('arrived')
    await release(48)
    if(process.argv.includes('--parcel-only')){
       await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
       return
    }
 }else await tap(115)
 const star=await gaze(0,1.802,-8.218)
 assert.equal(star.focus,'pentagram')
 await shot('guide')
 await stroke('star')
 assert((await state()).marks.includes('awaken'))
 const wristDown=process.argv.includes('--rest')
 if(wristDown){
    await p.evaluate(async()=>{
       const hand=device.hands.right,at=hand.position
       const x=at.x,y=at.y,z=at.z
       for(let i=1;i<=42;i++){
          const u=i/42,s=u*u*(3-2*u)
          hand.position.set(x+(.239-x)*s+.019*Math.sin(u*Math.PI),y+(1.237-y)*s,z+(-.35-z)*s)
          await handstep(1)
       }
    })
    await release(61)
 }else await release(103)
 await shot('light')
 if(process.argv.includes('--loom-only')){
    await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
    return
 }
 if(gift){
    await faceNorth()
    assert((await state()).marks.includes('five-blade'))
    let at=await release(1)
    const progress=async(field,value,name)=>{
       if(profile)await p.evaluate(s=>{window.measure=s},field)
       let last=at
       while(at[field]<value-.008){
          const n=profile||handArc?1:Math.max(1,Math.min(13,Math.round((value-at[field])*60)))
          if(handArc)await p.evaluate(([key,t])=>trackWrist(key,t),[field,at[field]+1/60])
          at=await release(n)
          if(handArc)await p.evaluate(([key,t])=>sampleWrist(key,t),[field,at[field]])
          assert(at[field]>last[field]&&at.eye===2&&!at.clips,JSON.stringify(at))
          last=at
       }
       if(profile)await p.evaluate(()=>{window.measure=null})
       if(name){
       await shot(name)
       if(['catch','seal','bent','give','marked'].includes(name)){
          const details=await p.evaluate(()=>{
             const {w,T}=dev,root=w.verse.seal.root
             const pt=new T.Vector3(),palm=new T.Vector3(),near=w.verse.seal.near
             const cameras=w.renderer.xr.getCamera().cameras
             const h=w.blade.o.localToWorld(new T.Vector3(0,0,.851))
             const hand=w.vr.gripPoint(palm,'right')
             const mounts=[root.getWorldPosition(pt.clone()),h,w.blade.o.getWorldPosition(pt.clone())]
             const spaces=mounts.map(v=>cameras.map(o=>v.clone().project(o).toArray().map(x=>+x.toFixed(3))))
             return {visible:near.visible,spaces,separation:hand?palm.distanceTo(h):null}
          })
          console.log(name,JSON.stringify(details))
       }
    }
       return at
    }
    if(process.argv.includes('--blossom')){
       const report=[]
       for(let i=0;i<=54;i++){
          const value=2.22+i/60
          const q=await progress('age',value,({0:'rise',11:'over',28:'trace',42:'flower',47:'flowerEnd',54:'fading'})[i])
          const v=await p.evaluate(()=>{
             const {w,T}=dev,L=w.marketRite.lights,C=w.renderer.xr.getCamera().cameras
             let misses=0,maxSide=0,high=-1,above=0,checked=0,occluded=0,petals=0,covered=0,viewport=0
             const hands=[],ray=new T.Raycaster(),origin=new T.Vector3(),direction=origin.clone()
             ray.layers.enableAll()
             for(const side of ['left','right'])w.cursors[side].hand.root.traverseVisible(o=>{
                if(o.isMesh&&o.material?.visible!==false&&o.material?.opacity>=.22){
                   // A tracked glove is a deforming mesh. Discard its
                   // previous frame's broad phase bounds before casting.
                   o.geometry.computeBoundingSphere()
                   if(o.geometry.boundingBox)o.geometry.computeBoundingBox()
                   hands.push(o)
                }
             })
             const petal=new T.Vector3()
             for(const l of L){
                const pt=l.spark.getWorldPosition(new T.Vector3())
                for(const camera of C){
                   const p=pt.clone().project(camera)
                   checked++
                   ray.camera=camera
                   origin.setFromMatrixPosition(camera.matrixWorld)
                   direction.subVectors(pt,origin)
                   ray.near=.018;ray.far=direction.length()-.229*l.spark.scale.x
                   ray.set(origin,direction.normalize())
                   if(ray.intersectObjects(hands,false).length)occluded++
                   const g=l.jewel.geometry
                   for(let leaf=1;leaf<11;leaf+=2){
                      // Outer rolled lip, facing the viewer. Use the
                      // actual morph weight and not a projected disc.
                      l.jewel.getVertexPosition(g.partStarts[leaf],petal)
                      petal.applyMatrix4(l.jewel.matrixWorld)
                      direction.subVectors(petal,origin)
                      ray.far=direction.length()-.012
                      ray.set(origin,direction.normalize())
                      petals++
                      if(ray.intersectObjects(hands,false).length)covered++
                      petal.project(camera)
                      if(Math.max(Math.abs(petal.x),Math.abs(petal.y),Math.abs(petal.z))>1)viewport++
                   }
                   if(Math.abs(p.x)>1||Math.abs(p.y)>1||p.z>1)misses++
                   maxSide=Math.max(maxSide,Math.abs(p.x))
                   high=Math.max(high,p.y)
                   if(p.y>1)above++
                }
             }
             return {misses,above,checked,maxSide,high,occluded,solids:hands.length,petals,covered,viewport,hud:w.vr.state.hint,arrow:w.vr.state.pointer,shown:w.marketRite.letter.root.visible,age:w.realm.elapsed('awaken')}
          })
          assert(q.eye===2&&!q.clips)
          report.push(v)
       }
       const sum=k=>report.reduce((s,q)=>s+q[k],0)
       console.log('stereo lamps',report.length,sum('checked'),sum('misses'),sum('above'),sum('shown'),Math.max(...report.map(q=>q.high)),Math.max(...report.map(q=>q.maxSide)))
       if(capture)fs.writeFileSync(dir+'/bloom.json',JSON.stringify(report,null,1))
       console.log('occluded by hands',sum('occluded'),'label frames',sum('hud'),'rested',wristDown)
       assert(!sum('misses')&&!sum('hud')&&sum('shown')>29)
       console.log('petals',sum('petals'),'beyond',sum('viewport'),'behind',sum('covered'),'solids',Math.min(...report.map(q=>q.solids)),'arrow',sum('arrow'))
       assert(report.every(q=>q.solids>=2)&&!sum('viewport')&&!sum('arrow'))
       if(wristDown)assert(!sum('occluded')&&!sum('covered'))
       if(process.argv.includes('--blossom-only')){
          await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
          return
       }
    }
    for(let [t,key] of [[3.81,'circuit'],[5.51,'catch'],[6.343,'seal'],[7.336,'steel'],[8.535,'stow'],[9.741,'forward']]){
       const q=await progress('age',t,key)
       assert.equal(q.object,t>4.3&&t<9.064)
    }
    console.log('Two-eye ceremony',at)
    progressGift=async v=>{at=v;return progress}
 }
 await stroll([1.54,-6.221],[1.617,-9.371],[.001,-13.449],[.001,-20.118],[.001,-27.471])
 const brow=await gaze(0,10.07,-57.647)
 console.log('brow',brow.focus);assert.equal(brow.focus,'road-draw')
 await stroke('route')
 assert((await state()).marks.includes('skyline'))
 await release(134);await shot('sky')
 await tap(142)
 const underway=await state();assert(underway.auto)
 await shot('aboard')
 let last
 for(let i=0;i<26;i++){
    last=await release(173)
    if(!(await state()).auto)break
 }
 const result=await state()
 console.log('Finished',result,last)
 assert.equal(result.open,7)
 assert(!result.auto&&!last.clips&&last.eye===2)
 if(gift){
    await faceNorth()
    const progress=await progressGift(await release(63))
    const arr=await progress('arrival',8.848,'welcome')
    assert.equal(arr.focus,'kun-gift')
    const st=await tap(18)
    assert(st.exchange>=0&&st.exchange<1)
    await progressGift(st)
    for(let [t,key] of [[1.825,'bent'],[2.742,'give'],[3.225,'bow'],[3.754,'marked'],[5.298,'read'],[6.636,'thanks'],[10.472,'farewell']]){
       const q=await progress('exchange',t,key)
       assert.equal(q.inscribed,t>=3.574)
    }
    const h=await p.evaluate(()=>{
       const {w,j}=dev,{realm:r}=w
       const xr=w.renderer.xr.getCamera().cameras
       return {t:j.t,mark:!!r.kunMark&&JSON.stringify(r.kunMark)===JSON.stringify(r.fiveMark),dye:r.kunDye,bond:r.has('starfriend'),beads:w.starRoute.value,eyes:xr.map(k=>[k.position.toArray(),k.viewport.toArray()]),log:xrLog}
    })
    console.log('Award',h)
    assert(h.bond&&h.mark&&h.dye===1&&h.beads>7.65&&!h.log.length&&h.eyes.length===2)
    const turn=await gaze(0,1.8,-9.432)
    assert.equal(turn.focus,'road-back')
    await shot('high')
    await tap(144)
    assert((await state()).auto)
    let back
    for(let i=0;i<36;i++){
       back=await release(173)
       if(!(await state()).auto)break
    }
    const home=await release(378)
    assert(!home.clips&&!home.sky&&!home.object&&home.eye===2&&Math.abs(home.z-69.41)<.48,JSON.stringify(home))
    await shot('home')
    const data=await p.evaluate(()=>({gpu,timings,memory:performance.memory?.usedJSHeapSize,errors:xrLog}))
    assert(!data.errors.length)
    if(profile){
       const times=data.timings.map(r=>r.ms).sort((a,b)=>a-b)
       assert(times.length>=600&&data.timings.every(r=>!r.error&&r.eyes===2))
       console.log('IWER render timings',data.gpu,'N',times.length,'p50/95/99/max',[.5,.95,.99,.999999].map(x=>times[Math.floor(times.length*x)]))
       fs.writeFileSync('work/reports/'+(tag||'stargift')+'-profile.json',JSON.stringify(data))
    }
    if(handArc){
       const wrist=await p.evaluate(()=>wristStats)
       if(wrist.held)wrist.average/=wrist.held
       fs.writeFileSync('work/reports/'+(tag||'stargift')+'-wrist.json',JSON.stringify(wrist))
       console.log('Wrist',JSON.stringify(wrist))
       assert.equal(wrist.endpoints.length,2,'Gap in tracked wrist path')
       assert(wrist.held>260&&wrist.transition>240&&wrist.aligned>=160&&Object.values(wrist.arcs).every(n=>n>=38)&&wrist.step<.205&&wrist.tip<.33&&wrist.lateral<.0001&&wrist.axis<.0001&&wrist.angle<.0001&&!wrist.missing&&wrist.view>160&&!wrist.block&&!wrist.off&&wrist.gap<.04&&wrist.average<.012)
    }
    console.log('Flight home',home)
 }else{
    await release(283)
    await gaze(0,1.8,-9.432);await shot('high')
 }
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
