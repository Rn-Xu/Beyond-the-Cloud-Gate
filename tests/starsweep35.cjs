'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
const local=[
 ['bay',-13.218,11.03,23.3,0,3.48,0],['stair',0,1.811,10,0,3.67,-.73],['down',3.494,1.173,7.399,3.464,-.431,5.171],
 ['pearl',3.371,1.757,6.938,3.462,1.849,6.095],['rising',.51,1.811,5.78,0,5.17,-.73,false,1.12],['under',.181,1.91,1.143,0,6.331,-.73,false,3],
 ['west',-.1,1.91,.128,-8.8,1.47,-.183,false,3],['bridge',-5.233,1.807,-.12,-10.857,1.95,-.428,false,3],
 ['small',-10.857,1.869,.091,-10.857,1.46,-1.583,false,3],['dial',-10.537,1.77,-.142,-10.857,1.56,-1.583,true,3],
 ['pin',-10.983,1.893,-.824,-10.857,1.674,-1.583,true,3],['floor',-10.857,1.61,.188,-10.857,.219,.086,false,3],
 ['spring',-10.857,6.04342,.09,-11.008,5.76242,-1.521,false,0,0],
 ['peach',-10.857,6.04342,.09,-11.008,5.76242,-1.521,false,0,1],
 ['vase',-10.129,5.51842,-.893,-10.18,5.35542,-1.467,false,0,1],
 ['summer',-10.857,9.85752,.09,-11.008,9.57652,-1.334,true,0,3],
 ['across',-4.42,1.807,-.43,10.857,1.02,-.339,false,3,3],
 ['east',10.857,1.869,.091,10.857,1.46,-1.684,false,3,3],
 ['book',11.187,1.44,-.693,11.118,1.028,-1.667,false,3,3],
 ['autumn',10.857,6.04342,.09,10.706,5.76242,-1.521,true,0,7],
 ['winter',10.857,9.85752,.09,10.706,9.57652,-1.334,true,0,15],
 ['south',.438,1.91,-1.213,0,1.02,9.888,true,3,15],
 ['home',.031,1.832,16.789,.014,3.697,-.16,true,0,15]
]
const world=(x,h,z)=>[89+x,22+h,-30+z]
const views=Object.fromEntries(local.map(([k,x,h,z,u,y,v,dark,t=0,mask=0])=>[k,[x,h,z,u,y,v,mask,t]]))
const trace=process.argv.includes('--trace'),specific=process.argv.find(v=>v.startsWith('--pick='))?.slice(7).split(',')
const repeat=process.argv.includes('--repeat'),surface=process.argv.includes('--surface')
if(process.argv.includes('--sweep')){
 let n=0
 for(let side of [-1,1]){
    const a=10.857*side
    const alt=side>0?3:0
    // Check the door, the circular window, both board seams, looking
    // through the lift, the four roofs, and each side of the moon arch.
    for(let [x,h,z]of [[.04,1.869,-.17],[.02,6.025,.087],[.031,9.84,.313],
       [.09,10.11,1.059],[1.15,5.884,-.27],[-1.232,9.631,.107],[.028,3.917,.168],
       [.055,7.812,.086],[.207,12.385,-.16],[.426,8.87,-2.264]]){
       for(let j=0;j<5;j++){
          let angle=j*2*Math.PI/5+.29*(n%3)
          const lift=[-.22,1.58,-1.73,.093,-.794][j]
          views['room'+n++]=[a+x,h,z,a+x+Math.sin(angle),h+lift,z-Math.cos(angle),alt>0?15:1,2]
       }
    }
    for(let j=0;j<15;j++){
       const t=(j+.5)/15
       views['well'+n++]=[a,.86+9.178*t,.087,a-.3,1.89+6.71*t,-1.26,alt,0]
       views['bridge'+n++]=[a*t,1.818,-.12,a,3.227-.065*j,-.731,alt,2.519]
    }
    for(let j=0;j<7;j++){
       const t=(j+.5)/7
       views['sea'+n++]=[side*3.463,1.79-5.73*t,7.89-5.83*t,side*3.781,1.33,6.095,5,0]
       views['flight'+n++]=[side*(7.78+4.213*t),12.733-11.518*t,-3.173,a,7.23-4*t,.113,15,1.17]
    }
 }
}
require('./browser.cjs')(async p=>{
 if(xr){
   await p.waitForFunction(()=>document.body.dataset.xr==='ready')
   await p.evaluate(()=>{
     device.position.set(0,1.62,0);device.primaryInputMode='hand'
     device.hands.left.position.set(-.327,.893,-.068);device.hands.right.position.set(.387,.98,-.106)
   })
 }
 await p.locator('#festival').click()
 if(xr){await p.locator('#vrBtn').click();await p.waitForFunction(()=>document.body.classList.contains('vr'))}
 const info=await p.evaluate(({xr,surface,repeat,trace})=>{
    const {T,j,draw,w,blocked}=dev,gl=w.renderer.getContext()
    j.warp(3)
    if(surface){
       const render=w.renderer.renderBufferDirect.bind(w.renderer)
       w.lens.enabled=false
       gl.disable(gl.DITHER)
       w.renderer.renderBufferDirect=(camera,scene,g,m,o,group)=>{
          surfaceProbe.value=m.depthWrite&&m.colorWrite?o.id+1:-1
          try{return render(camera,scene,g,m,o,group)}finally{surfaceProbe.value=0}
       }
    }
    let list=null
    if(trace){
       const record=w.renderer.renderBufferDirect.bind(w.renderer)
       w.renderer.renderBufferDirect=(c,s,g,m,o,r)=>{
          if(list){
             let node=o,label=''
             while(node){if(node.name)label=node.name+'/'+label;node=node.parent}
             const n=(g.index||g.attributes.position)?.count,t=list[o.id]??={label,n:0,depth:m.depthWrite,test:m.depthTest,trans:m.transparent,material:m.type,opacity:m.opacity,order:o.renderOrder}
             t.n+=Math.min(n||0,g.drawRange.count)*(o.isInstancedMesh?o.count:1)/3
          }
          return record(c,s,g,m,o,r)
       }
    }
    const e=gl.getExtension('WEBGL_debug_renderer_info')
    let plan
    function arm(ms,frame){
      if(!plan)return
      const {tr,n,resolve,reject}=plan
      try{
        if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
        const [u,h,v,tx,ty,tz]=tr
        j.t=51.32+(tr[7]||0);w.sky.set(n,0)
        j.pos.set(89+u,22+h,-30+v)
        j.yaw=j.goalYaw=Math.atan2(tx-u,v-tz)
        j.pitch=j.goalPitch=xr?0:Math.atan2(ty-h,Math.hypot(u-tx,v-tz))
        if(xr)w.vr.realign(j.yaw)
        j.arm=j.flight=0
        const first=trace&&plan.count===0?{}:null,second=trace?{}:null
        list=first
        const stat=draw()
        list=null
        if(plan.count-->0){if(!xr)requestAnimationFrame(arm);return}
        const target=w.renderer.getRenderTarget(),W=target?.width||gl.drawingBufferWidth,H=target?.height||gl.drawingBufferHeight
        if(!window.prevPixels){
           window.prevPixels=new Uint8Array(W*H*4)
           window.nowPixels=new Uint8Array(W*H*4)
        }
        const take=dst=>gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,dst)
        const a=window.prevPixels,b=window.nowPixels
        const mask=w.starScreen?.hits||0
        const total=stat.triangles
        take(a)
        w.disableStarScreen=true
        // Resubmit the very same state. draw() also updates the pose and
        // re-samples actors even when time is constant.
        list=second
        const baseline=w.lens.picture().triangles
        list=null
        const omitted=trace?Object.entries(second).filter(([i,r])=>first[i]?.n!==r.n).map(([i,r])=>[i,{...r,saved:r.n-(first[i]?.n||0)}]):[]
        take(b)
        w.disableStarScreen=false
        const variance=[]
        let diff=0,max=0,spots=0,hash=1,control=0,controlMax=0,run=0,longest=0,part=0,below=0
        for(let j=0;j<a.length;j+=4){
           if(a[j]||a[j+1]||a[j+2])spots++
           let d=Math.max(Math.abs(a[j]-b[j]),Math.abs(a[j+1]-b[j+1]),Math.abs(a[j+2]-b[j+2]),Math.abs(a[j+3]-b[j+3]))
           if(repeat&&d>0)for(let k=0;k<4;k++)if(a[j+k]!==b[j+k]){
              const i=j+k
              variance.push({i,k,l:a[i],r:a[i],m:b[i],n:b[i]})
           }
           if(d>0){diff++;max=Math.max(max,d);if(j%(W*4)===0)run=0;longest=Math.max(longest,++run);if(j%(4*W)<2*W)part++;if(d>1)below++}else run=0
           hash=Math.imul(hash^b[j]^(b[j+1]<<8)^(b[j+2]<<16),16777619)
        }
        if(diff||total<baseline){
           w.disableStarScreen=true;w.lens.picture();take(a);w.disableStarScreen=false
           for(let i=0;i<b.length;i+=4){
              const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]))
              if(d>0){control++;controlMax=Math.max(d,controlMax)}
           }
        }
        let stable=0,residual=0,unstable=0,locations=[]
        if(variance.length){
           const first=w.renderer.xr.getCamera().cameras.map(c=>[...c.matrixWorld.elements,...c.projectionMatrix.elements])
           for(const c of variance){c.m=Math.min(c.m,a[c.i]);c.n=Math.max(c.n,a[c.i])}
           // ABBA twice, plus a third reversal. Keep disjoint output
           // ranges at every channel that differed on the first AB frame.
           for(const disabled of [false,false,true,true,false,true,false,false,true]){
              w.disableStarScreen=disabled
              const count=w.lens.picture().triangles
              if(count!==(disabled?baseline:total))throw Error('unstable geometry')
              take(a)
              w.disableStarScreen=false
              if(xr&&w.renderer.xr.getCamera().cameras.some((c,i)=>[...c.matrixWorld.elements,...c.projectionMatrix.elements].some((v,j)=>v!==first[i][j])))throw Error('eye moved')
              for(const c of variance){
                  const v=a[c.i]
                  if(disabled){c.m=Math.min(c.m,v);c.n=Math.max(c.n,v)}
                  else {c.l=Math.min(c.l,v);c.r=Math.max(c.r,v)}
              }
           }
           for(let c of variance){
              const d=Math.max(0,c.m-c.r,c.l-c.n),v=Math.max(c.r-c.l,c.n-c.m)
              if(d>0){stable++;residual=Math.max(residual,d)}
              unstable=Math.max(unstable,v)
              const pos=c.i>>2
              if(locations.length<8||d>0)locations.push({x:pos%W,y:H-1-Math.floor(pos/W),d,v,...c})
           }
           locations.sort((a,b)=>b.d-a.d||b.v-a.v)
           locations.length=Math.min(locations.length,18)
        }
        const bytes=max>1?w.renderer.domElement.toDataURL('image/jpeg',.984).split(',')[1]:null
        const compare={mask,total,baseline,diff,max,spots,hash,control,controlMax,longest,part,below,W,H,stable,residual,unstable,locations,omitted,stamp:surface?{...surfaceProbe}:null}
        const eyes=xr?w.renderer.xr.getCamera().cameras.map(c=>c.matrixWorld.toArray()):[w.eye.matrixWorld.toArray()]
        plan=null
        resolve({bytes,compare,study:w.readStudy?.inspect(),at:j.pos.toArray(),eyes,dark:w.dark.value,t:j.t,near:w.eye.near,error:gl.getError(),hit:!!blocked(w,...j.pos.toArray(),true),tri:stat?.triangles})
      }catch(err){plan=null;reject(err.stack)}
    }
    if(xr)w.renderer.setAnimationLoop(arm)
    window.take=([tr,n])=>new Promise((resolve,reject)=>{
       if(tr.length>6){
          j.t=51.32
          w.realm.marks.set('annals',-555)
          if(tr[6]===15)w.realm.marks.set('year',-100)
          else w.realm.marks.delete('year')
          const f=w.starPassage.update,p=new T.Vector3(89,23.81,-21)
          f(p,0,true)
          for(let k=0;k<Math.round(tr[7]*120);k++)f(p,1/120,false)
          for(let k=0;k<4;k++){
             if(tr[6]&(1<<k))w.realm.marks.set('season-'+k,-100)
             else w.realm.marks.delete('season-'+k)
          }
       }
       if(xr){const [u,h,v,tx,ty,tz]=tr,a=.5*Math.atan2(ty-h,Math.hypot(u-tx,v-tz));device.quaternion.set(Math.sin(a),0,0,Math.cos(a))}plan={tr,n,resolve,reject,count:3};if(!xr)requestAnimationFrame(arm)})
    return {gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),compact:w.compact,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,blocks:w.blocks.length,floors:w.floors.length}
 },{xr,surface,repeat,trace})
 const poses={}
 for(let n of [true,false])for(const [k,tr]of Object.entries(views)){
   if(specific&&!specific.includes(k))continue
   if(lite&&!['bay','stair','east','book','pin','small','bridge','vase','peach','autumn','summer','down','home'].includes(k))continue
   let v=k+(n?'':'Day')
   const {bytes,...frame}=await p.evaluate(args=>take(args),[tr,n])

   assert(!frame.error&&frame.eyes.length===(xr?2:1)&&frame.dark===+n)
   if(surface)assert(frame.compare.stamp.calls>0&&!frame.compare.stamp.unmarked,JSON.stringify(frame.compare.stamp))
   if(bytes)fs.writeFileSync(root+'/'+v+'.jpg',Buffer.from(bytes,'base64'))
   poses[v]={tr,...frame}
   if(trace)console.log('Draws',v,frame.compare.omitted.length,frame.compare.omitted.filter(([id,r])=>r.trans||!r.test||!r.depth||frame.compare.omitted.length<6).slice(0,12))
   const {mask,baseline,total,diff,max,control,spots}=frame.compare;console.log(v,mask,baseline-total,diff,max,control,spots,frame.compare.stable,frame.compare.residual)
 }
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify({sha:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),info,poses},null,1))
 const frames=Object.values(poses).map(q=>q.compare)
 const hits=frames.filter(q=>q.total<q.baseline).length
 const out={frames:frames.length,hits,size:[frames[0].W,frames[0].H],pixels:frames.reduce((v,f)=>v+f.W*f.H,0),stable:frames.reduce((v,f)=>v+f.stable,0),residual:Math.max(...frames.map(f=>f.residual)),longest:Math.max(...frames.map(f=>f.longest)),controlMax:Math.max(...frames.map(f=>f.controlMax)),above1:frames.reduce((v,f)=>v+f.below,0),diff:frames.reduce((v,f)=>v+f.diff,0),biggest:Math.max(...frames.map(q=>q.max)),control:frames.reduce((v,f)=>v+f.control,0)}
 console.log(JSON.stringify(out))
 if(process.argv.includes('--check')){
   assert(hits>0)
   if(process.argv.includes('--rounded')){
      assert(out.biggest<=1&&out.longest<=3&&frames.every(f=>f.diff<=Math.max(64,f.W*f.H*.00015)))
   }else assert(out.diff===0)
   assert(frames.every(f=>f.spots>50000&&f.total<=f.baseline))
 }
 if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{file,mobile,width:xr?2016:mobile?393:1920,height:xr?1104:mobile?852:1080,secure:xr,init:(xr?require('./rig.cjs'):'')+';'+(surface?require('./surfacekey34.cjs'):'')}).catch(e=>{console.error(e);process.exitCode=1})
