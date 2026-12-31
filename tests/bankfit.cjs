// Render the two banks independently from the *same* world-space pupil.
// A quarter roll permits one-to-one pixel comparison without resampling.
// Also compare yaw/pitch reprojections with bilinear image reconstruction.
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.env.REVIEW_BUILD||'work/lab.html'
const out=process.env.BANK_LOG||'work/remaster/cloud-pose.json'
const keys=['cliffWind','starShore','seaward','cliffShadow','rootIsland','gate','range','skyWell']
const views=require('./viewpoints.json')
require('./browser.cjs')(async page=>{
 const stats=await page.evaluate(poses=>{
   const {w,j,T}=dev,r=w.renderer,n=512
   const rt=new T.WebGLRenderTarget(n,n,{depthBuffer:false,stencilBuffer:false,colorSpace:T.SRGBColorSpace})
   const cam=new T.PerspectiveCamera(70,1,.05,900)
   const stage=new T.Scene()
   const banks=w.scene.children.filter(o=>o.geometry?.attributes?.salt&&o.renderOrder===-60||o.geometry?.attributes?.settings&&o.renderOrder===-4)
   if(banks.length!==2)throw Error('Expected cloud banks')
   const basis=new T.Quaternion(),extra=new T.Quaternion()
   const v=new T.Vector3()
   function draw(yaw,pitch,roll){
     const data=new Uint8Array(n*n*4)
     cam.quaternion.copy(basis).multiply(extra.setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')))
     cam.updateMatrixWorld(true)
     const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
     r.setRenderTarget(rt);r.setClearColor(0,0);r.clear()
     r.render(stage,cam)
     r.readRenderTargetPixels(rt,0,0,n,n,data)
     r.setRenderTarget(null)
     return {data,vp}
   }
   function compare(a,b){
     let active=0,total=0,large=0,worst=0,tested=0
     const matrix=b.vp.clone().multiply(a.vp.clone().invert())
     for(let i=0;i<n*n;i++){
       const x=i%n,y=Math.floor(i/n)
       v.set((x+.5)*2/n-1,(y+.5)*2/n-1,.2).applyMatrix4(matrix)
       const u=(v.x+1)*n*.5-.5,t=(v.y+1)*n*.5-.5
       if(u<0||u>n-1.001||t<0||t>n-1.001)continue
       const m=Math.floor(u),k=Math.floor(t),s=u-m,h=t-k
       let diff=0,weight=0
       for(let j=0;j<4;j++){
         const p=(m+k*n)*4+j
         let val=(1-h)*(b.data[p]*(1-s)+b.data[p+4]*s)+h*(b.data[p+4*n]*(1-s)+b.data[p+4*n+4]*s)
         diff=Math.max(diff,Math.abs(a.data[i*4+j]-val))
         weight=Math.max(weight,val,a.data[i*4+j])
       }
       tested++
       if(weight<3)continue
       active++;total+=diff;worst=Math.max(worst,diff);if(diff>12)large++
     }
     return {tested,active,large,mean:total/Math.max(1,active),worst}
   }
   const report={}
   j.start('play')
   for(const [key,p] of Object.entries(poses)){
      dev.look(...p.position,p.position[0]+Math.sin(p.yaw)*Math.cos(p.pitch),p.position[1]+Math.sin(p.pitch),p.position[2]-Math.cos(p.yaw)*Math.cos(p.pitch),p.t)
      stage.clear()
      for(const bank of banks)stage.add(bank.clone())
      cam.position.set(...p.position)
      basis.setFromEuler(new T.Euler(p.pitch,-p.yaw,0,'YXZ'))
      const a=draw(0,0,0)
      report[key]={roll:compare(a,draw(0,0,Math.PI*.5)),turn:compare(a,draw(.176,-.15,.34))}
   }
   rt.dispose()
   return report
 },Object.fromEntries(keys.map(k=>[k,views[k]])))
 fs.writeFileSync(out,JSON.stringify(stats,null,2))
 for(const [k,{roll,turn}] of Object.entries(stats)){
   console.log(k,roll.active,'roll mean',roll.mean.toFixed(4),'turn mean',turn.mean.toFixed(4),'outliers',roll.large,turn.large)
   if(process.argv.includes('--check')){
      assert(roll.active>2000&&turn.active>2000,k+' empty')
      assert(roll.mean<.2&&roll.large/roll.active<.0005,k+' roll')
      assert(turn.mean<2.8&&turn.large/turn.active<.034,k+' turn')
   }
 }
},{file,width:840,height:672})
