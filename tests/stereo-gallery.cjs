// Deterministic photography inside a real immersive-vr session, with IWER
// supplying the head and joint transforms. Leave the two projection matrices,
// the safety veil, the renderer and the normal sky/geometry pipeline intact.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const file=process.env.REVIEW_BUILD||'work/lab.html'
const out=process.env.REVIEW||'work/remaster/stereo'
const bench=Number(process.env.STEPS||0),width=Number(process.env.W||(bench?1600:2400)),height=Number(process.env.H||Math.round(width*9/16))
const ref=JSON.parse(fs.readFileSync(process.env.CAMERA_RIG||'tests/viewpoints.json','utf-8'))
Object.assign(ref,require('./hand-views.cjs')(ref))
for(const key of ['cliffWind','seaward','gate','skyWell','cliffShadow','range']){
 for(const r of [-35,22,90])ref[key+'Roll'+r]={...ref[key],roll:r*Math.PI/180}
}
const names=process.argv.slice(2).filter(n=>!n.startsWith('--'))
if(!names.length)names.push('hero','front','profile','rear','scale','bridge','tree','lotus','bronze','bell','moon','gate','range','night')
fs.mkdirSync(out,{recursive:true})
const mobile=process.argv.includes('--compact')
require('./browser.cjs')(async (page,errors)=>{
 await page.waitForFunction(()=>!!window.dev&&document.body.dataset.xr==='ready')
 await page.evaluate(()=>{
   device.position.set(0,1.62,0)
   device.controllers.left.position.set(-.22,1.323,-.406)
   device.controllers.right.position.set(.22,1.323,-.406)
 })
 await page.click('#vrBtn')
 await page.waitForFunction(()=>document.body.classList.contains('vr'))
 const gpu=await page.evaluate(({bench,hands,pixels,detail,warm,inspect})=>{
    const {w,T,j,draw}=dev,{renderer:r}=w,canvas=r.domElement,xr=r.xr,gl=r.getContext()
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    let work=null,first=true
    const pixel=new Uint8Array(4)
    Object.assign(j,{yaw:0,goalYaw:0,pitch:0,goalPitch:0})
    const pending=()=>new Promise((resolve,reject)=>{work={resolve,reject}})
    function setup(v){
      j.resetEvents()
      j.pos.set(...v.position)
      Object.assign(j,{t:v.t-10,speed:0,flight:0,arm:0,dock:-1,stow:1,motion:'',fly:false,actionTime:-500,dragon:-1000})
      j.saved=new Set([0,1,2,3,4])
      w.sky.set(v.night>.5,0)
      const quat=new T.Quaternion().setFromEuler(new T.Euler(v.pitch,-v.yaw,v.roll||0,'YXZ'))
      device.quaternion.set(...quat.toArray())
      const yaw=new T.Quaternion().setFromEuler(new T.Euler(0,-v.yaw,0,'YXZ'))
      for(const [d,side] of [[1,'right'],[-1,'left']]){
         // Visible hands rest near the lower periphery, with no input held.
         const target=hands?device.hands[side]:device.controllers[side]
         const wrist=v.hands?.[side]
         const p=wrist?new T.Vector3(wrist.x*d,wrist.y,wrist.z):new T.Vector3(.224*d,-.317,-.398)
         p.applyQuaternion(yaw)
         target.position.set(p.x,1.62+p.y,p.z)
         const rotation=yaw.clone()
         if(wrist)rotation.multiply(new T.Quaternion().setFromEuler(new T.Euler(wrist.tilt,wrist.yaw*d,wrist.roll*d,'YXZ')))
         target.quaternion.set(...rotation.toArray())
         if(hands)target.updatePinchValue(wrist?.pinch||0)
      }
    }
    window.shot=async v=>{
       if(first){
          await pending()
          if(hands)device.primaryInputMode='hand'
          first=false
       }
       // Advancing between unrelated photographic times must not leave a
       // late location label attached to an earlier view. Trigger and let the
       // normal hint timeout expire for every pose, with the real UI enabled.
       j.t=v.t-19;j.saved.clear()
       await pending()
       setup(v)
       await pending()
       j.t=v.t;j.dragon=v.dragon
       for(const n of w.nodes)if(n){
          n.when=v.events[n.id]??-100
          n.active=n.when>=0
          n.accents=n.active&&v.t-n.when<6?[n.when]:[]
       }
       j.flight=j.arm=v.ride?1:0;j.stow=v.ride?0:1;j.fly=!!v.ride
       const total=bench?warm:2
       for(let i=0;i<total;i++)await pending()
       if(!bench)return await new Promise((resolve,reject)=>{work={resolve,reject,save:true}})
       const profile={}
       if(inspect){
          const sets=new Map(),counts={},samples=[]
          const {root,head}=w.dragonProps
          w.scene.traverse(o=>{
             if(!o.isMesh&&!o.isPoints&&!o.isSprite)return
             let top=o
             while(top.parent&&top.parent!==w.scene)top=top.parent
             const group=top===root?'body':top===head?'face':o===w.skyDome?'sky':o.geometry.attributes.salt?'cards':o.geometry.attributes.settings?'haze':
             o.material===w.pal.mountainPine||o.material===w.pal.highland?'mountain':
             o.material===w.pal.sculpt?'ornament':o.material===w.pal.leaf?'plant':o.material===w.pal.arch?'arch':o.material?.uniforms?.front?'fall':'other'
             if(!sets.has(group))sets.set(group,[])
             const f=o.onBeforeRender
             o.onBeforeRender=(r,s,c,g,...args)=>{
                f.call(o,r,s,c,g,...args)
                if(!g)return
                const name=group+' '+(o.name||top.name||'unlabelled')
                counts[name]=(counts[name]||0)+Math.min(g.drawRange.count,(g.index||g.attributes.position).count)/3*(o.isInstancedMesh?o.count:1)
             }
             sets.get(group).push([o,o.layers.mask,f])
          })
          await pending()
          for(const list of sets.values())for(const [o,mask,f] of list)o.onBeforeRender=f
          const times={}
          for(const key of ['all','cards','mountain','sky','haze','arch','body','face','plant','ornament','fall','other','again']){
             if(sets.has(key))for(const [o] of sets.get(key))o.layers.mask=0
             const ms=[]
             let count
             for(let k=0;k<12;k++){
                const [_,stat]=await new Promise((resolve,reject)=>{work={resolve,reject,measure:true}})
                if(k>2)ms.push(stat.elapsed)
                count=stat.triangles
             }
             times[key]=[ms.sort((a,b)=>a-b)[4],count]
             if(sets.has(key))for(const [o,mask]of sets.get(key))o.layers.mask=mask
          }
          profile.times=times
          profile.counts=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,30)
       }
       const samples=[]
       for(let i=0;i<bench;i++)samples.push(await new Promise((resolve,reject)=>{work={resolve,reject,measure:true}}))
       return [null,{...samples.at(-1)[1],profile,samples:samples.map(q=>q[1].elapsed),interval:samples.slice(1).map((q,i)=>q[1].stamp-samples[i][1].stamp)}]
    }
    function comparePixels(width,height){
       const grab=()=>{
          const bytes=new Uint8Array(width*height*4)
          gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
          return bytes
       }
       const difference=(a,b)=>{
          let left=0,right=0,max=0,sum=0,large=0
          for(let i=0;i<a.length;i+=4){
            const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
            if(d){if((i>>2)%width<width/2)left++;else right++}
            if(d>16)large++
            max=Math.max(max,d);sum+=d
          }
          return {left,right,max,large,mean:sum/(width*height)}
       }
       const a=grab(),{box,sphere}=w.eyeVolume
       let b,all
       try{
          w.eyeVolume.box=w.eyeVolume.sphere=()=>true
          all=w.lens.picture()
          b=grab()
       }finally{
          w.eyeVolume.box=box;w.eyeVolume.sphere=sphere
       }
       const noCull=difference(a,b)
       let depthPass=null
       if(w.ridgeDepth?.length){
          const saved=w.ridgeDepth
          try{
             w.ridgeDepth=[]
             w.lens.picture()
             depthPass=difference(a,grab())
          }finally{w.ridgeDepth=saved}
       }
       const selector=w.armourLod,list=w.ranges.splice(0)
       try{
          w.armourLod=null
          const full=w.lens.picture(),c=grab()
          return {noCull,depthPass,tris:all.triangles,full:full.triangles,maxDetail:difference(a,c)}
       }finally{
          w.armourLod=selector;w.ranges.push(...list)
       }
    }
    r.setAnimationLoop((ms,frame)=>{
      if(!frame||!work)return
      const {resolve,reject,save,measure}=work
      try{
         const start=performance.now(),input=w.vr.collect(frame,1/60)
         if(!input)return
         const stat=draw()
         if(measure)gl.readPixels(canvas.width>>1,canvas.height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
         const end=performance.now()
         const pose=frame.getViewerPose(xr.getReferenceSpace()),cams=xr.getCamera().cameras
         const eyes=cams.map(c=>({position:new T.Vector3().setFromMatrixPosition(c.matrixWorld).toArray(),
            direction:new T.Vector3(0,0,-1).transformDirection(c.matrixWorld).toArray(),viewport:c.viewport.toArray()}))
         const width=canvas.width,height=canvas.height
         const data=save?canvas.toDataURL('image/jpeg',.986).split(',')[1]:null
         const check=save&&pixels?comparePixels(width,height):undefined
         const report={width,height,check,stamp:ms,elapsed:end-start,stereo:pose.views.map(v=>v.eye),presenting:xr.isPresenting,
           post:w.pal.mode.value,draws:stat.calls,triangles:stat.triangles,compact:w.compact,t:j.t,night:w.dark.value,
           yaw:j.yaw,pitch:j.pitch,eyes,dragon:w.dragonProps.root.visible,
           joints:detail?Object.values(w.cursors).map(c=>c.hand.joints.map(q=>q.toArray())):undefined,
           wrist:w.cursors?Object.values(w.cursors).map(c=>[c.hand.root.visible,c.pinch,c.hand.joints[9].distanceTo(c.hand.joints[4])]):[],
           hands:[...xr.getSession().inputSources].filter(k=>k.hand).length,...w.vr.state,gl:gl.getError()}
         resolve([data,report])
      }catch(err){reject(err.stack||err.message)}
      work=null
    })
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 },{bench,inspect:process.argv.includes('--profile'),warm:+process.env.PREHEAT||7,detail:process.argv.includes('--inspect-hand'),hands:!process.argv.includes('--controllers'),pixels:process.argv.includes('--pixels')})
 console.log(gpu)
 const report={gpu,file,bench,views:{}}
 for(const name of names){
    assert(ref[name],name)
    const v={...ref[name],ride:['gate','night','dawn','dusk'].includes(name.split('Roll')[0])}
    const [data,stats]=await page.evaluate(v=>Promise.race([shot(v),new Promise((_,reject)=>setTimeout(()=>reject(new Error('XR pose timed out')),60000))]),v)
    const {eyes}=stats
    const ipd=Math.hypot(...eyes[0].position.map((p,i)=>p-eyes[1].position[i]))
    const err=Math.hypot(...eyes[0].position.map((p,i)=>(p+eyes[1].position[i])*.5-v.position[i]))
    const vec=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),-Math.cos(v.yaw)*Math.cos(v.pitch)]
    const axis=Math.hypot(...eyes[0].direction.map((p,i)=>p-vec[i]))
    const avg=bench?(stats.samples.reduce((a,b)=>a+b)/bench).toFixed(2)+' ms':''
    console.log(name,stats.width,stats.height,stats.draws,stats.triangles,'IPD',ipd.toFixed(4),'pos',err.toFixed(5),'axis',axis.toFixed(5),'dim',stats.dim,'hands',stats.hands,avg)
    if(stats.check){
       const {noCull,maxDetail,tris,full}=stats.check
       console.log('pixel',name,'cull',noCull.left,noCull.right,noCull.max,'depth',stats.check.depthPass?.max,'LOD',maxDetail.mean.toFixed(3),maxDetail.large,'triangles',tris,full)
    }
    report.views[name]={...stats,ipd,positionError:err,directionError:axis}
    fs.writeFileSync(path.join(out,'stereo.json'),JSON.stringify(report,null,2))
    if(!bench){
       const jpg=Buffer.from(data,'base64')
       if(jpg.length<10570)throw Error('Empty eye buffers')
       fs.writeFileSync(path.join(out,name+'.jpg'),jpg)
    }
    assert.deepEqual(stats.stereo,['left','right'])
    assert(stats.presenting&&stats.post===0&&stats.gl===0)
    assert(ipd>.05&&ipd<.08&&err<.0001&&axis<.0001)
    if(process.argv.includes('--check'))assert(stats.dim<.001,name+' safety dimming')
    if(process.argv.includes('--verify-pixels'))assert.equal(stats.check.noCull.max,0,'visible loss on '+name)
     if(process.argv.includes('--verify-pixels')&&stats.check.depthPass)assert.equal(stats.check.depthPass.max,0,'depth pass drift on '+name)
    if(errors.length)throw Error(errors[0])
 }
 const log=await page.evaluate(async()=>{await dev.w.renderer.xr.getSession().end();return window.xrLog})
 assert.equal(log.length,0)
},{file,width,height,init:require('./rig.cjs'),secure:true,mobile})
