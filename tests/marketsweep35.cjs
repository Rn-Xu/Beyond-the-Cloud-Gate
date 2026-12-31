'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
// World positions use Ao's deck coordinates (-84,26,97). Reuse one
// completed frame for each A/B. Do not advance actors between passes.
const views={
  gate:[0,1.739,15.375,0,1.739,5], high:[0,1.739,15.375,2.16,3,9.51],
  east:[0,1.739,15.375,4,1.421,10.03],west:[0,1.739,15.375,-4,1.421,10.03],
  range:[0,1.85,13,0,1.28,-4.2],turn:[1.931,1.897,8.02,0,1.33,12.03],
  shop:[-1.331,1.946,.866,-7,1.712,.698],silk:[3.362,1.902,2.619,10,2.297,1.78],
  offering:[0,2.074,-4.409,0,1.531,-7.983],altar:[0,2.063,-6.069,0,2.813,-15.18],
  vista:[2.1,3.521,-1.92,22,4.06,-44],pier:[2.33,.41,10.91,0,5,-1],
  side:[12.76,1.726,3,10.33,2.081,.485],dusk:[-12.907,1.78,.34,-10.023,2.17,-1.96]
}
const trace=process.argv.includes('--trace'),specific=process.argv.find(v=>v.startsWith('--pick='))?.slice(7).split(',')
const repeat=process.argv.includes('--repeat'),surface=process.argv.includes('--surface')
if(process.argv.includes('--sweep')){
 let n=0
 for(let d of [-1,1]){
    for(let [x,h,z] of [[.37,1.74,13.288],[7.6,1.864,8.2],[1.981,1.932,8.169],[.5,1.921,-5.62],[4.765,1.814,-3.7],[9.31,2.4,1.91],[10,2.65,2.32],[10.584,1.21,-1.366],[13.071,.581,.309],[14.897,-1.116,-.831],[6.23,4.94,-7.431],[18.196,4.828,13.417]]){
       for(let j=0;j<5;j++){
          const a=j*2*Math.PI/5+.21*(n%3),dy=[-.041,.682,-2.85,.043,-.44][j]
          views['wall'+n++]=[x*d,h,z,x*d+Math.sin(a),h+dy,z-Math.cos(a)]
       }
    }
    for(let j=0;j<18;j++){
       const t=(j+.5)/18,a=d*(.33+t*1.9),z=15.73-26.3*t
       const x=d*(.62+3.558*t)
       views['street'+n++]=[x,1.836,z,8.603*d,1.951,1.673]
       views['flight'+n++]=[Math.sin(a)*19.33,10.133-12.315*t,Math.cos(a)*20.92,0,1.428,-3.61]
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
    if(!w.marketScreen)throw Error('market test hooks absent')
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
        j.pos.set(-84+u,26+h,97+v)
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
        const mask=w.marketScreen.hits
        const total=stat.triangles
        take(a)
        w.disableFairScreen=true
        // Resubmit the very same state. draw() also updates the pose and
        // re-samples actors even when time is constant.
        list=second
        const baseline=w.lens.picture().triangles
        list=null
        const omitted=trace?Object.entries(second).filter(([i,r])=>first[i]?.n!==r.n).map(([i,r])=>[i,{...r,saved:r.n-(first[i]?.n||0)}]):[]
        take(b)
        w.disableFairScreen=false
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
           w.disableFairScreen=true;w.lens.picture();take(a);w.disableFairScreen=false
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
              w.disableFairScreen=disabled
              const count=w.lens.picture().triangles
              if(count!==(disabled?baseline:total))throw Error('unstable geometry')
              take(a)
              w.disableFairScreen=false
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
       if(xr){const [u,h,v,tx,ty,tz]=tr,a=.5*Math.atan2(ty-h,Math.hypot(u-tx,v-tz));device.quaternion.set(Math.sin(a),0,0,Math.cos(a))}plan={tr,n,resolve,reject,count:3};if(!xr)requestAnimationFrame(arm)})
    return {gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),compact:w.compact,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,blocks:w.blocks.length,floors:w.floors.length}
 },{xr,surface,repeat,trace})
 const poses={}
 for(let n of [true,false])for(const [k,tr]of Object.entries(views)){
   if(specific&&!specific.includes(k))continue
   if(lite&&!['gate','west','high','range','shop','silk','altar','vista','side'].includes(k))continue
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
