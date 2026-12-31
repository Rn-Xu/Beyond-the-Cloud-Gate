const assert=require('node:assert/strict'),fs=require('fs'),run=require('./browser.cjs')
const mobile=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
module.exports=(folder,fn,opts={})=>run(async p=>{
 let origin=[-84,26,97]
 const at=(x=0,y=0,z=0)=>{origin=[x,y,z]}
 const root='work/review/'+folder+(mobile?'-mobile':'')
 if(capture)fs.mkdirSync(root,{recursive:true})
 const snap=async(name,hud=false)=>{
   if(!capture)return
   const path=root+'/'+name+'.jpg'
   if(hud)return p.screenshot({path,quality:96})
   fs.writeFileSync(path,Buffer.from(await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.98).split(',')[1]),'base64'))
 }
 const tick=t=>p.evaluate(s=>{dev.advance(s)},t)
 const tap=async(id,k)=>{if(mobile)await p.locator(id).tap({timeout:4000});else await p.keyboard.press(k);await tick(.094)}
 const interact=()=>tap('#act','KeyF'),cast=()=>tap('#ink','KeyQ')
 const {width,height}=p.viewportSize(),m=Math.min(width,height)
 const c=mobile?await p.context().newCDPSession(p):null
 const stroke=async(name,func,num=50,sample=null,settle=.12)=>{
   for(let i=0;i<=num;i++){
      const [u,v]=func(i/num),x=width*.5+m*u,y=height*.5+m*v
      if(c)await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else{await p.mouse.move(x,y);if(!i)await p.mouse.down()}
      if(sample)await sample(i,num)
   }
   await tick(.021);if(name)await snap(name,true)
   if(c)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   else await p.mouse.up()
   await tick(settle)
 }
 const state=()=>p.evaluate(()=>{
   const {w,j,blocked}=dev,r=w.realm
   return {key:r.focus()?.key,blocked:w.borrow?.on?!w.borrow.smallFree(j.pos.x,w.borrow.floorY,j.pos.z):!!blocked(w,...j.pos.toArray(),true),fly:j.fly,position:j.pos.toArray(),stencil:document.querySelector('#gesture')?.dataset.stencil,marks:[...r.marks.keys()]}
 })
 const walk=async(...steps)=>{
  const trace=await p.evaluate(({pts,origin:[X,_,Z]})=>{
    const {j,w,blocked}=dev,P=j.pos,points=[]
    for(let [x,z] of pts){
       let via=0,collision=0,stall=0,prev=1e4,failed=false
       for(;via<712;via++){
           const dx=x+X-P.x,dz=z+Z-P.z,R=Math.hypot(dx,dz)
           if(R<.075)break
           if(prev-R<.001)stall++
           else stall=0
           if(stall>23)break
           prev=R
           j.yaw=j.goalYaw=Math.atan2(dx,-dz)
           j.advance(1/60,{f:Math.min(1,R*2.51)})
           if(j.fly)failed=true
           if(w.borrow?.on?!w.borrow.smallFree(P.x,w.borrow.floorY,P.z):!!blocked(w,P.x,P.y,P.z,true))collision++
       }
       for(let i=0;i<20;i++)j.advance(1/60,{})
       if(Math.hypot(P.x-X-x,P.z-Z-z)>.218)failed=true
       points.push({x,z,via,failed,collision,pos:P.toArray()})
       if(failed)break
    }
    dev.draw()
    return points
  },{pts:steps,origin})
  assert(trace.every(x=>!x.failed&&!x.collision),JSON.stringify(trace))
  console.log('Walk',steps.at(-1),trace.reduce((s,k)=>s+k.via,0),'steps')
 }
 const look=(x,y,z)=>p.evaluate(([x,y,z,X,Y,Z])=>{
   const {j}=dev,dx=x+X-j.pos.x,dz=z+Z-j.pos.z
   j.yaw=j.goalYaw=Math.atan2(dx,-dz)
   j.pitch=j.goalPitch=Math.atan2(y+Y-j.pos.y,Math.hypot(dx,dz));dev.advance(.194)
 },[x,y,z,...origin])
 const market=async ()=>{
   await p.evaluate(()=>{dev.j.start('explore');dev.advance(.21)})
   await tap('#atlas','KeyM');await p.locator('[data-market]').click()
   await tick(.23)
   const a=await state()
   assert(!a.blocked&&!a.fly&&Math.abs(a.position[0]+84)<.01,JSON.stringify(a))
 }
 await fn({p,at,root,mobile,capture,snap,tick,tap,interact,cast,stroke,state,walk,look,market})
},{mobile,width:mobile?393:1440,height:mobile?852:810,...opts})
