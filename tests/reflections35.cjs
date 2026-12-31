'use strict'
// Re-submit a reflected view while the court-only visibility mask and the
// same oblique camera are still live. The comparison is of the entire
// unfiltered render target, including parts not sampled on the lake.
const fs=require('node:fs'),assert=require('node:assert/strict')
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)
assert(/^[a-z0-9_]+$/i.test(label))
const file=process.env.LAB_FILE||'work/lab.html',long=process.argv.includes('--long')
const check=process.argv.includes('--check')
fs.mkdirSync('work/reports',{recursive:true})
require('./browser.cjs')(async p=>{
 await p.locator('#festival').click()
 const info=await p.evaluate(()=>{
   const {w,j,T,draw}=dev,renderer=w.renderer,gl=renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info')
   j.warp(3)
   const waters=[]
   w.scene.traverse(o=>{
      if(o.isMesh&&o.material?.uniforms?.projectWater){
         const u=o.getWorldPosition(new T.Vector3())
         waters.push({id:o.id,name:o.name||o.parent.name,pt:u.toArray(),radius:o.geometry.parameters?.radius||4.3})
      }
   })
   const render=renderer.render.bind(renderer)
   const large=new Uint8Array(4*624*352),old=large.slice(),confirm=large.slice()
   let call=null,target=0
   renderer.render=(scene,cam)=>{
      const rt=renderer.getRenderTarget()
      if(!rt?.texture?.name?.endsWith('倒影')||!target)return render(scene,cam)
      if(call)throw Error('Two pools active in the same test shot')
      const {width,height}=rt,np=width*height
      const pass=out=>{
         render(scene,cam)
         const n=renderer.info.render.triangles
         gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,out)
         return n
      }
      const submitted=pass(large)
      w.waterReset()
      const baseline=pass(old)
      if(submitted>baseline)throw Error('Index count grew when clipping')
      let diff=0,peak=0,on=0,stable=0,worst=0
      for(let i=0;i<4*np;i+=4){
         let d=0
         for(let k=0;k<4;k++)d=Math.max(d,Math.abs(large[i+k]-old[i+k]))
         if(d>0)diff++
         if(old[i]||old[i+1]||old[i+2])on++
         peak=Math.max(peak,d)
      }
      if(diff){
         pass(confirm)
         for(let i=0;i<4*np;i++){
            const d=Math.abs(large[i]-old[i])
            if(d>0&&old[i]===confirm[i]){stable++;worst=Math.max(worst,d)}
         }
      }
      call={submitted,baseline,np,on,diff,peak,stable,worst,width,height}
   }
   window.mirrorSample=([id,k,x,y,z,ax,ay,az,night,zoom])=>{
      target=id;call=null
      j.t=32.381+.271*k;j.zoom=zoom
      w.sky.set(night,0)
      j.pos.set(x,y,z)
      j.yaw=j.goalYaw=Math.atan2(ax-x,z-az)
      j.pitch=j.goalPitch=Math.atan2(ay-y,Math.hypot(ax-x,az-z))
      j.arm=j.flight=0
      draw()
      target=0
      return {id,k,x,y,z,ax,ay,az,night,zoom,call,err:gl.getError()}
   }
   return {waters,active:w.lens.enabled,gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),cam:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
 })
 console.log(info)
 assert.equal(info.waters.length,3)
 const list=[],stats=[]
 for(let {id,name,pt:[x,y,z],radius:r} of info.waters){
    const slots=long?17:6
    const all=[]
    for(let [i,[h,rad,aim]] of [[1.73,.853,.021],[.079,.7,-.16],[.748,.4,-.151],[5.615,1.622,.66],[1.761,.21,-.987],[-1.371,.416,-.144],[-.108,.741,.37],[-3.651,.141,.868]].entries()){
       if(r<5&&h<0)continue
       for(let j=0;j<slots;j++){
          const a=(j+.138*i)*Math.PI*2/slots,u=Math.sin(a),v=Math.cos(a)
          const n=all.length
          const args=[id,n,x+u*r*rad,y+h,z+v*r*rad,x+r*.272*v,y+aim,z-r*.356*u,!!((i+j)%2),j%5===3?.926:0]
          const f=await p.evaluate(a=>mirrorSample(a),args)
          assert(!f.err)
          all.push(f)
       }
    }
    list.push(...all)
    const shots=all.filter(f=>f.call).map(f=>f.call)
    const total=k=>shots.reduce((v,q)=>v+q[k],0)
    const max=k=>Math.max(0,...shots.map(f=>f[k]))
    const data={id,name,at:[x,y,z],r,tried:all.length,renders:shots.length,px:total('np'),coloured:total('on'),old:total('baseline'),new:total('submitted'),changed:total('diff'),peak:max('peak'),repeat:total('stable'),residual:max('worst')}
    console.log(JSON.stringify(data))
    stats.push(data)
 }
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify({sha:require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),info,stats,list}))
 if(check){
    assert(stats.every(t=>t.renders>=t.tried*.29&&t.coloured>t.px*.073&&t.old>=t.new&&t.residual<=1))
    assert(stats.some(t=>t.new<t.old*.957))
 }
},{file,width:1920,height:1080}).catch(e=>{console.error(e);process.exitCode=1})
