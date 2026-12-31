'use strict'
// Diagnostic for small depth gaps. The camera stays at the same point. Only its near
// clip distance changes in reference mode. Omit the post-pass in BOTH diagnostic
// renders, since its depth reconstruction assumes the normal clip range. Also save
// real, unmodified game frames independently of the measurement.
const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const name=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
assert(/^[\w-]+$/.test(name))
const mobile=process.argv.includes('--mobile'),file=process.env.LAB_FILE||'work/lab.html'
fs.mkdirSync('work/reports',{recursive:true})
const dir='work/review/'+name
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.locator('#festival').click()
 const ready=await p.evaluate(()=>{
   const {w,T,j}=dev,gl=w.renderer.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info')
   const eye=w.eye
   return {gpu:gl.getParameter(ex.UNMASKED_RENDERER_WEBGL),canvas:[gl.drawingBufferWidth,gl.drawingBufferHeight],lens:w.lens.enabled,near:eye.near,far:eye.far,night:w.dark.value}
 })
 console.log(ready)
 const samples=[]
 for(const f of [10.4,17,27,40,...Array.from({length:62},(_,i)=>54+i*1.75),174,192,207,-2,-1]){
  const capture=[10.4,17,27,40,54,68,82,96,110,124,138,152,174,192,207,-1,-2].includes(f)
  const r=await p.evaluate(({f,capture})=>{
    const {w,T,j,draw}=dev,eye=w.eye,gl=w.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
    const F=.265,C=Math.cos(F),S=Math.sin(F),lens=w.lens.enabled,near=eye.near
    let x=32-S*f,y=41.87,z=-91+C*f,pitch=0,yaw=F
    if(f<0){
      [x,y,z]=f===-1?[17,33,-14]:[25,39,60]
      yaw=Math.atan2(32-x,z+91);pitch=Math.atan2(39-y,Math.hypot(x-32,z+91))
    }
    j.t=51.32;j.pos.set(x,y,z);j.yaw=j.goalYaw=yaw;j.pitch=j.goalPitch=pitch;j.arm=0;j.flight=0
    draw();draw()
    const image=capture?w.renderer.domElement.toDataURL('image/png').split(',')[1]:null
    function lab(n){
       w.lens.enabled=false;eye.near=n;eye.updateProjectionMatrix();draw()
       const out=[0,0,0,0]
       function proj(u,h,v){
         return new T.Vector3(32+C*u-S*v,h,-91+S*u+C*v).project(eye)
       }
       function sample(a,b,c,halfWidth,halfHeight){
         const center=proj(a,b,c),test=proj(a+halfWidth,b+halfHeight,c)
         const x=(center.x*.5+.5)*W,y=(center.y*.5+.5)*H
         const dx=Math.max(.66,Math.abs(test.x-center.x)*W/2),dy=Math.max(.66,Math.abs(test.y-center.y)*H/2)
         const X=Math.round(x-dx),Y=Math.round(y-dy),rw=Math.max(1,Math.round(x+dx)-X),rh=Math.max(1,Math.round(y+dy)-Y)
         if(X<0||Y<0||X+rw>W||Y+rh>H)return null
         const bytes=new Uint8Array(rw*rh*4)
         gl.readPixels(X,Y,rw,rh,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
         let red=0,green=0,blue=0,cnt=bytes.length/4,max=0
         for(let i=0;i<bytes.length;i+=4){red+=bytes[i];green+=bytes[i+1];blue+=bytes[i+2];max=Math.max(max,bytes[i])}
         return {r:red/cnt,g:green/cnt,b:blue/cnt,max,rect:[X,H-Y-rh,rw,rh]}
       }
       const dx=18.931*.901/5,hh=33+1.814+5.36+.06+9.72*.269*.679+.263+(3.149*.345+.089+3.149-.118)*.5
       const windows=[-2.25,-1.75,-1.25,-.75,.75,1.25,1.75,2.25].map(m=>sample(dx*m,hh,-3.742+.901*9.72*.5+.009,.542,.671))
       const sign=sample(0,39.476,1.477+.168*1.197,1.52,.403)
       return {windows,sign,eye:eye.position.toArray(),error:gl.getError()}
    }
    const live=lab(near),ref=lab(1.46)
    eye.near=near;eye.updateProjectionMatrix();w.lens.enabled=lens
    return {f,image,live,ref}
  },{f,capture})
  assert(!r.live.error&&!r.ref.error)
  if(r.image)fs.writeFileSync(dir+'/'+(f===-1?'court':f===-2?'spire':'range'+f)+'.png',Buffer.from(r.image,'base64'))
  delete r.image
  samples.push(r)
  console.log(f,r.live.sign?.g.toFixed(0),r.ref.sign?.g.toFixed(0),r.live.windows.map((k,i)=>!k?'-':Math.round(k.r-r.ref.windows[i].r)).join(','))
 }
 fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify({sha:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),ready,samples},null,1))
},{file,mobile,width:mobile?393:1920,height:mobile?852:1080}).catch(e=>{console.error(e);process.exitCode=1})
