'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
const views={
 palace:[0,7,36,0,6.37,-2],
 front:[0,8.983,5.213,0,8.665,.83],
 entrance:[.005,10.944,2.546,0,10.84,-6.9],
 threshold:[.005,10.949,1.393,0,10.25,-4.37],
 room:[.073,10.917,-.139,.037,10.444,-4.37],
 book:[.00539,10.92237,-2.13013,.00539,10.16,-4.16],
 unroll:[-.179,10.667,-3.126,.124,10.12,-4.13],
 ink:[.49,10.436,-3.59,.299,10.127,-4.146],
 plum:[-1.264,10.993,-2.992,-1.417,10.99,-4.235],
 branch:[-1.645,11.232,-3.498,-1.504,11.191,-4.173],
 anther:[-1.356,11.101,-3.866,-1.405,11.135,-4.171],
 pot:[-1.342,10.537,-3.544,-1.363,10.448,-4.225],
 bronze:[1.196,10.51,-3.564,1.437,10.306,-4.254],
 shoulder:[1.972,10.353,-3.964,1.437,10.351,-4.254],
 wick:[1.403,10.711,-3.943,1.437,10.387,-4.254],
 thread:[1.343,10.732,-3.24,1.437,10.56,-4.254],
 screen:[1.733,10.844,-2.397,-1.744,10.733,-5.818],
 west:[-2.246,10.931,-5.65,-2.246,10.958,-7.891],
 east:[2.246,10.931,-5.65,2.246,10.958,-7.891],
 behind:[-.496,10.91,-6.12,0,10.365,-4.112],
 kneel:[-.602,10.127,-2.164,-.46,10.234,-4.192],
 seat:[-.768,10.282,-2.274,-.55,9.415,-2.901],
 cushion:[.404,9.884,-2.532,.59,9.409,-2.917],
 return:[.17,10.922,-1.39,0,10.912,1.37],
}
const paper=process.argv.includes('--paper')
if(paper){
 for(const k of Object.keys(views))delete views[k]
 const read=[.293,10.484,-3.458,.295,10.246,-4.156]
 const left=[-.346,10.648,-3.675,.292,10.234,-4.245]
 const right=[.893,10.39,-3.602,.291,10.261,-4.207]
 const live=[.00539,10.92237,-2.13013,.00539,10.245,-4.16]
 const on=[[0,'cold',2.81],[1,'spring',3.471],[3,'west',4.051],[7,'autumn',5.144],[15,'lit',5.612]]
 for(let[m,k,e]of on){
    views[k]=[...read,m,e];views[k+'Walk']=[...live,m,e]
    if(!m||m===15)for(let[tag,x]of Object.entries({Left:left,Right:right,Above:[.285,10.695,-3.941,.293,10.24,-4.161],
       Rear:[.301,10.6,-4.813,.295,10.281,-4.159],Summer:[.11,10.354,-3.885,.133,10.279,-4.176],
       Table:[-.254,10.663,-2.871,.144,10.29,-4.156]}))views[k+tag]=[...x,m,e]
 }
 for(let e of [.012,.254,.45,.712,.925,1.117,1.37,1.68,1.996,2.273,8.87,9.31,9.96,10.52])views['t'+Math.round(e*1000)]=[...read,9,e]
}
if(process.argv.includes('--orbit')){
 for(let [tag,x,h,z,R,up]of [['jade',-1.363,10.927,-4.225,1.26,.126],['smoke',1.437,10.328,-4.254,.685,.196]]){
   for(let k=0;k<12;k++){
      let a=Math.PI*k/6
      views[tag+'Turn'+k]=[x+R*Math.sin(a),h+up,z+R*Math.cos(a),x,h,z]
   }
 }
}
const trace=process.argv.includes('--trace'),specific=process.argv.find(v=>v.startsWith('--pick='))?.slice(7).split(',')
const repeat=process.argv.includes('--repeat')
const scan=process.argv.includes('--sweep'),surface=process.argv.includes('--surface')
if(scan){
 let k=0
 for(let [u,h,z]of [[.07,10.97,-3],[.134,10.88,-7.59],[.137,10.94,.366],[8.161,10.544,-3.71],[-8.001,10.975,-3.97],[6.48,10.86,-.845],[5.286,10.672,-1],[.163,9.513,-1.39],[1.74,12.038,-4.19]]){
   for(let j=0;j<7;j++){
     const yaw=j*2*Math.PI/7,drop=[-1,0,-.54,-2.874,.24,-.722,-4.01][j]
     views['probe'+k++]=[u,h,z,u+Math.sin(yaw),h+drop,z-Math.cos(yaw)]
   }
 }
 for(let i=0;i<20;i++){
    const v=(i+.5)/20
    views['lift'+i]=[6.48,8.532+v*3.46,-.845,5.53,7.109,-1.1]
    views['in'+i]=[.039,10.86,2.47-v*5.81,.0,9.16,4]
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
    const C=Math.cos(.265),S=Math.sin(.265)
    let plan
    function arm(ms,frame){
      if(!plan)return
      const {tr,n,resolve,reject}=plan
      try{
        if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
        const [u,h,v,tx,ty,tz]=tr
        j.t=51.32+(tr[7]||0);w.sky.set(n,0)
        j.pos.set(32+C*u-S*v,33+h,-91+S*u+C*v)
        j.yaw=j.goalYaw=.265+Math.atan2(tx-u,v-tz)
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
        const mask=w.lowerEaves.hits
        const total=stat.triangles
        take(a)
        w.disableLowerEaves=true
        // Resubmit the very same state. draw() also updates the pose and
        // re-samples actors even when time is constant.
        list=second
        const baseline=w.lens.picture().triangles
        list=null
        const omitted=trace?Object.entries(second).filter(([i,r])=>first[i]?.n!==r.n).map(([i,r])=>[i,{...r,saved:r.n-(first[i]?.n||0)}]):[]
        take(b)
        w.disableLowerEaves=false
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
           w.disableLowerEaves=true;w.lens.picture();take(a);w.disableLowerEaves=false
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
              w.disableLowerEaves=disabled
              const count=w.lens.picture().triangles
              if(count!==(disabled?baseline:total))throw Error('unstable geometry')
              take(a)
              w.disableLowerEaves=false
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
          if(!window.studySeed){
             w.realm.obtain('annals');window.studySeed=true
          }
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
   if(lite&&!['room','book','branch','plum','bronze','wick','seat','west','east','kneel','unroll'].includes(k))continue
   let v=k+(n?'':'Day')
   const {bytes,...frame}=await p.evaluate(args=>take(args),[tr,n])
   if(paper&&frame.study.active)assert(Math.abs(frame.study.e-tr[7])<.00001&&frame.study.mask===tr[6])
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
