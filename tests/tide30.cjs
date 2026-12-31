// Traverse both levels on the same XZ coordinates. No teleportation after spawn.
const assert=require('node:assert/strict'),fs=require('fs'),run=require('./browser.cjs')
const capture=process.argv.includes('--capture'),mobile=process.argv.includes('--mobile')
const root='work/review/tide'+(mobile?'phone':'')
if(capture)fs.mkdirSync(root,{recursive:true})
run(async p=>{
 const snap=async(name,hud=false)=>{
   if(!capture)return
   const path=root+'/'+name+'.jpg'
   if(hud)return p.screenshot({path,quality:96})
   fs.writeFileSync(path,Buffer.from(await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.982).split(',')[1]),'base64'))
 }
 const tick=(t=.26)=>p.evaluate(s=>{dev.advance(s)},t)
 const act=async()=>{if(mobile)await p.locator('#act').tap();else await p.keyboard.press('KeyF');await tick(.24)}
 const setup=await p.evaluate(()=>{
    const {w,j,blocked,platform,advance}=dev
    const round=n=>Math.round(n*1000)/1000
    let clips=0,airborne=0,steps=0
    j.start('play');j.warp(2);w.realm.obtain('shoal')
    j.pos.set(-86,7.945,-57.833)
    advance(5.12)
    const pos=j.pos
    window.walkto=(x,z,angle=0,pitch=-.133)=>{
       let miss=false
       let n=0,last=230,stuck=0
       for(;n<540;n++){
          const a=x-86-pos.x,b=z-54-pos.z,d=Math.hypot(a,b)
          if(d<.063)break
          stuck=d>=last-.00001?stuck+1:0
          if(stuck>22)break
          last=d
          j.goalYaw=j.yaw=Math.atan2(a,-b);j.goalPitch=j.pitch=0
          j.advance(1/60,{f:Math.min(1,d*3.1)})
          if(blocked(w,pos.x,pos.y,pos.z,true))clips++
          if(j.fly)airborne++
          steps++
       }
       j.goalPitch=j.pitch=pitch;j.goalYaw=j.yaw=angle
       advance(.453)
       const remain=Math.hypot(x-86-pos.x,z-54-pos.z),err=remain>.191
       let obstacle
       if(err){
          const u=pos.x+(x-86-pos.x)/remain*.061,v=pos.z+(z-54-pos.z)/remain*.061
          const support=platform(w,u,v,pos.y-1.175)
          obstacle={kind:support?.site,surface:support?.y,hero:blocked(w,u,(support?.y??(pos.y-1.65))+1.65,v,true)}
       }
       return {x:round(pos.x+86),y:round(pos.y-6),z:round(pos.z+54),miss:err,clips,airborne,steps,depth:round(j.depth),key:w.realm.focus()?.key,obstacle}
    }
    const levels=[-8.68,-9.39,-10.22,-11.11,-12.31].map(z=>{
       const top=platform(w,-86,-54+z,7),bottom=platform(w,-86,-54+z,3.74)
       return [z,round(top?.y),round(bottom?.y),blocked(w,-86,(bottom?.y||3)+1.65,z-54,true)?.kind||'ok']
    })
    return {closed:blocked(w,-86,4.591,-62.274,true)?.kind,levels}
 })
 console.log('Levels',setup)
 assert(setup.closed)
 assert(setup.levels.every(([z,y,b])=>b<3.19&&y>=5.61))
 const walk=async(x,z,yaw=0,pitch=-.173,log=true)=>{
    const a=await p.evaluate(args=>walkto(...args),[x,z,yaw,pitch])
    if(log)console.log([a.x,a.y,a.z],a.key,a.airborne,a.clips,a.depth)
    if(a.miss)console.log('Blocked',a.obstacle)
    assert(!a.miss);assert(!a.airborne)
    return a
 }
 const g=await walk(0,-6.335,0,-.56)
 assert.equal(g.key,'clam');await snap('pearl')
 await act();await tick(.967);await snap('slide')
 await tick(2.645)
 const door=await p.evaluate(()=>dev.w.tides.doors.map(v=>v.amount))
 console.log('Clearance',door);assert(door.every(n=>n>.99))
 await snap('open')
 await walk(0,-7.741);await snap('enter')
 await walk(0,-10.257);await snap('inside')
 const west=await walk(-2.798,-10.698,.024,-.189);await snap('west')
 assert.equal(west.key,'tide-west')
 for(let i=0;i<3;i++){await act();await tick(.62)}
 await snap('moon')
 assert(await p.evaluate(()=>dev.w.realm.has('tide-west')&&!dev.w.realm.has('seamoon')))
 const east=await walk(2.811,-10.774,-.041,-.183);await snap('east')
 assert.equal(east.key,'tide-east')
 await act();await tick(.66);await act()
 assert(await p.evaluate(()=>dev.w.realm.has('seamoon')))
 await walk(.452,-10.239,-.283,-.078);await snap('release')
 await tick(1.372);await snap('glide')
 await walk(-1.037,-10.834,Math.PI*.818);await snap('bloom')
 await walk(0,-10.911,Math.PI);await snap('exit')
 await walk(0,-7.667,Math.PI)
 await walk(0,-6.052,Math.PI)
 const dry=await walk(0,-3.804,Math.PI,.076)
 console.log('Returned on foot',dry)
 await p.evaluate(()=>{dev.j.yaw=dev.j.goalYaw=0;dev.j.pitch=dev.j.goalPitch=-.227;dev.advance(.17)})
 await snap('lights')
 assert(dry.depth===0&&dry.clips===0)
},{mobile,width:mobile?412:1440,height:mobile?858:810})
