const assert=require('node:assert/strict'),fs=require('fs'),run=require('./browser.cjs')
const mobile=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
const root='work/review/wishes'+(mobile?'phone':'')
if(capture)fs.mkdirSync(root,{recursive:true})
run(async p=>{
 const snap=async(name,hud=false)=>{
   if(!capture)return
   const path=root+'/'+name+'.jpg'
   if(hud)return p.screenshot({path,quality:96})
   fs.writeFileSync(path,Buffer.from(await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.982).split(',')[1]),'base64'))
 }
 const tick=t=>p.evaluate(s=>{dev.advance(s)},t)
 const key=async k=>{await p.keyboard.press(k);await tick(.192)}
 const start=await p.evaluate(()=>{
    const {j,w,blocked,draw}=dev
    j.start('play');j.warp(3)
    j.pos.set(89,55.832,83.275);j.goalYaw=j.yaw=Math.PI;j.pitch=j.goalPitch=.018
    let hits=0
    for(let i=0;i<318;i++){
       j.advance(1/60,{f:i<284?1:0})
       if(blocked(w,...j.pos.toArray(),true))hits++
    }
    draw()
    return {hits,pos:j.pos.toArray(),key:w.realm.focus()?.key}
 })
 console.log(start)
 assert.equal(start.hits,0)
 assert.equal(start.key,'wish-paper')
 await snap('before',true)
 if(mobile)await p.locator('#act').tap()
 else await key('KeyF')
 await tick(.207)
 assert.ok(await p.locator('#wishguide').isVisible())
 await snap('prompt',true)
 const {width,height}=p.viewportSize(),m=Math.min(width,height)
 const c=mobile?await p.context().newCDPSession(p):null
 for(let i=0;i<=84;i++){
    const a=i*Math.PI/42,x=width*.5+m*.206*Math.pow(Math.sin(a),3)
    const y=height*.489-m*.013*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))
    if(c)await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
    else{await p.mouse.move(x,y);if(!i)await p.mouse.down()}
 }
 await tick(.011)
 await snap('stroke',true)
 if(c){await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
 else await p.mouse.up()
 await tick(.679)
 const mark=await p.evaluate(()=>dev.w.realm.glyph)
 console.log('mark',mark?.length,mark?.[0])
 assert.equal(mark?.length,49)
 assert.ok(mark[11][0]>200&&mark[36][0]<50&&mark[24][1]>207)
 await snap('signed')
 await p.evaluate(()=>{dev.j.goalPitch=.19;dev.advance(2.304)})
 await snap('lift')
 await p.evaluate(()=>{dev.j.goalPitch=.763;dev.advance(1.481)})
 await snap('stars')
 await p.evaluate(()=>{dev.j.home();dev.advance(.234)})
 await snap('porch')
 const original=await p.evaluate(()=>{
   const {w,j,advance}=dev
   w.realm.obtain('tea');w.realm.obtain('shelf');w.realm.obtain('crane')
   w.realm.temper=2;w.realm.pb=23.44;w.realm.foxRest=true;j.saved.add(4);w.nodes[4].active=true;w.realm.save()
   j.start('watch');advance(2)
   return {changed:w.realm.has('wish'),home:w.wish.home.visible}
 })
 assert.deepEqual(original,{changed:false,home:false})
 await p.reload({waitUntil:'load'})
 await p.waitForFunction(()=>!!window.dev,null,{timeout:45000})
 await p.locator('#enter').click()
 await tick(.172)
 const restored=await p.evaluate(()=>{
    const {w,j}=dev
    return {mark:w.realm.glyph,house:w.wish.home.visible,marks:[...w.realm.marks.keys()],saved:[...j.saved],
       record:w.realm.pb,tint:w.realm.temper,isResting:w.realm.foxRest,door:w.nodes[4].active}
 })
 assert.deepEqual(restored,{mark,house:true,marks:['landfall','wish','tea','shelf','crane'],saved:[4],record:23.44,tint:2,isResting:true,door:true})
 await p.evaluate(()=>{dev.pose(1.531,2.219,31.836,2.695,.058,1,0,0)})
 await snap('restored')
 await key('KeyJ')
 await p.locator('[data-restart]').click()
 assert.ok(await p.evaluate(()=>dev.w.realm.has('wish')))
 await p.locator('[data-restart]').click()
 await tick(.138)
 assert.ok(await p.evaluate(()=>!dev.w.wish.home.visible&&!dev.w.realm.glyph&&dev.w.realm.marks.size===0&&dev.j.saved.size===0))
 console.log('Persistence, tour isolation and reset passed')
},{mobile,width:mobile?412:1440,height:mobile?882:810})
