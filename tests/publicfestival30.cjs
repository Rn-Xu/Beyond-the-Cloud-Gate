// Public build, unmodified. No debug globals, state writes, movement hooks,
// camera setters or synthetic saves. The browser dispatches all inputs.
// The test supplies RAF timestamps after load so key travel is independent
// of the trace recorder's overhead. This is not a timing benchmark.
'use strict'
const fs=require('fs'),assert=require('node:assert/strict'),run=require('./browser.cjs')
const has=k=>process.argv.includes('--'+k)
const mobile=has('mobile'),en=has('en'),again=has('again')
const tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'launch'
const file=process.env.PROD_FILE||'production/index.html'
const width=mobile?393:1440,height=mobile?852:810
const dir='work/review/'+tag+(mobile?'-mobile':'')+(en?'-en':'')
fs.mkdirSync(dir,{recursive:true})
run(async p=>{
  const c=mobile?await p.context().newCDPSession(p):null
  const log=[]
  const init=await p.evaluate(async()=>{
    const native=window.requestAnimationFrame.bind(window)
    const raw=window.cancelAnimationFrame.bind(window)
    const buffer=new Map()
    let id=-17,stamp=0
    window.requestAnimationFrame=f=>{buffer.set(--id,f);return id}
    window.cancelAnimationFrame=i=>buffer.delete(i)||raw(i)
    await new Promise(res=>native(t=>{stamp=t;res()}))
    window.stepFrames=(seconds,n)=>{
       for(let k=0;k<n;k++){
          stamp+=seconds*1000/n
          const list=Array.from(buffer)
          for(const [index,fn] of list)if(buffer.delete(index))fn(stamp)
       }
       return [stamp,buffer.size]
    }
    return [typeof window.dev,localStorage.getItem('cloudgate.v3.journal'),buffer.size]
  })
  console.log('App',init)
  assert.equal(init[0],'undefined');assert.equal(init[1],null);assert(init[2]>0)
  const tick=async s=>{
     const done=await p.evaluate(s=>window.stepFrames(s,Math.max(1,Math.ceil(s*22))),s)
     assert(done[1]>0)
  }
  const wait=async t=>{while(t>=1){await tick(1);t-=1}if(t>.00001)await tick(t)}
  const view=async(name,photo=has('capture'))=>{
      const a=await p.evaluate(()=>{
        const txt=k=>document.querySelector('#'+k).textContent
        const saved=JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}')
        return {region:txt('region'),goal:txt('next'),act:document.querySelector('#act').hidden?'':txt('act'),count:document.querySelectorAll('#seals i.on').length,
           stencil:document.querySelector('#gesture').dataset.stencil,marks:saved.marks||[],sky:saved.openSky,gift:saved.kunMark,star:saved.fiveMark}
      })
      console.log(name,a.region,a.goal,'|',a.act||'-',a.count,a.stencil||'',a.sky||0,a.marks.slice(-2))
      log.push({name,...a})
      fs.writeFileSync(dir+'/frames.json',JSON.stringify(log,null,1))
      if(photo)await p.screenshot({path:dir+'/'+name+'.jpg',quality:94,timeout:6000})
      return a
  }
  const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const centre=async(sel,scroll=false)=>{
    const a=await p.evaluate(([sel,scroll])=>{
       const el=document.querySelector(sel)
       if(!el)return {}
       if(scroll)el.scrollIntoView({block:'center',behavior:'instant'})
       const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2
       const focus=document.elementFromPoint(x,y)
       return {x,y,w:b.width,ok:!el.hidden&&el.contains(focus),blocked:focus?.id}
    },[sel,scroll])
    assert(a.ok,sel+' not operable '+JSON.stringify(a))
    return a
  }
  const press=async(sel,key)=>{
     if(!mobile&&key)await p.keyboard.press(key)
     else{
       const {x,y}=await centre(sel,sel[0]==='[')
       if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
     }
     await tick(.112)
  }
  const action=()=>press('#act','KeyF')
  const timeKey=async(key,s)=>{
     await p.keyboard.down(key);await wait(s);await p.keyboard.up(key)
  }
  const walk=async(x,z)=>{
      assert(!x||!z)
      const t=Math.hypot(x,z)/3.341
      if(mobile){
        const pad=await centre('#pad')
        await touch('touchStart',pad.x+Math.sign(x)*pad.w*.44,pad.y+Math.sign(z)*pad.w*.44)
        await wait(t);await touch('touchEnd')
      }else await timeKey(x?x>0?'d':'a':z>0?'s':'w',t)
      await tick(.551)
  }
  const point=async(dx,dy)=>{
      if(mobile){
         const k=2.757/512
         const n=Math.max(1,Math.ceil(Math.abs(dx/k)/273))
         for(let i=0;i<n;i++){
            const x=-dx/k/n,y=dy/k/.821/n,cx=width*.5,cy=height*.513
            await touch('touchStart',cx-x*.5,cy-y*.5)
            for(let q=1;q<=6;q++)await touch('touchMove',cx+x*(q/6-.5),cy+y*(q/6-.5))
            await touch('touchEnd')
         }
      }else{
         if(dx)await timeKey(dx>0?'ArrowRight':'ArrowLeft',Math.abs(dx)/1.783)
         if(dy)await timeKey(dy>0?'ArrowUp':'ArrowDown',Math.abs(dy)/1.282)
      }
      await tick(.383)
  }
  const draw=async(kind,photoName=kind+'-draw',tilt=false)=>{
      const nodes=[[0,-.199],[.118,.161],[-.19,-.061],[.19,-.061],[-.118,.161],[0,-.199]]
      for(let i=0;i<=95;i++){
         const s=i/95,m=Math.min(4,Math.floor(5*s)),f=s*5-m
         const [dx,dy]=kind==='star'?nodes[m].map((v,k)=>v+(nodes[m+1][k]-v)*f):[.18*Math.sin(s*6.283),-.13*Math.sin(s*9.425)]
         // A second, visibly different signature. Trace the five tips in reverse,
         // tilt and compress the star, letting each side have a slight bow.
         const u=tilt?(-dx*.816+dy*.274+.006*Math.sin(s*10*Math.PI)):dx
         const v=tilt?(dx*.334+dy*1.023+.009*Math.sin(s*6*Math.PI)):dy
         const x=width*.5+u*Math.min(width,height),y=height*.5+v*Math.min(width,height)
         if(c)await touch(i?'touchMove':'touchStart',x,y)
         else {await p.mouse.move(x,y);if(!i)await p.mouse.down()}
         if(i%3===0)await tick(.052)
      }
      await tick(.084);await view(photoName)
      if(c)await touch('touchEnd');else await p.mouse.up()
      await tick(.166)
  }
  const verify=async(name,mark,count)=>{
      const q=await view(name)
      assert(q.marks.includes(mark),'Missing '+mark)
      if(count!=null)assert.equal(q.count,count)
      return q
  }
  try{
    await tick(.169);await p.waitForTimeout(590);await view('title')
    await press('#festival');await tick(.54)
    const start=await view('gate')
    assert.equal(start.goal,en?'Enter and turn left':'进牌楼，去左边桂月坊')
    assert.equal(start.marks.length,0);assert.equal(start.count,0)
    await walk(0,-14.53);await walk(-4.55,0);await point(-Math.PI/2,-.338)
    await view('mortar')
    for(let i=0;i<3;i++){
       await action();await tick(.857)
       await verify('pestle'+i,['press-a','press-b','press-c'][i],0)
    }
    await wait(1.74)
    await walk(1.663,0);await view('basket');await action();await verify('treat','buns',1)
    await point(Math.PI/2,.051)
    await walk(4.526,0);await walk(0,-5.368)
    await view('approach')
    await action();await wait(1.312);await verify('dish','offering',2)
    await action();assert.equal((await view('stencil')).stencil,'constellation')
    await draw('star');await verify('light','five-blade',3)
    await point(0,.216);await wait(5.42);await view('receive');await wait(3.84)
    const next=await view('go')
    assert.equal(next.act,'')
    await walk(1.484,0);await walk(0,-5.042);await walk(-1.461,0)
    await walk(0,-16.061);await point(0,.211)
    await view('brow');await action()
    assert.equal((await view('route')).stencil,'skylane')
    await draw('path');await wait(2.234);await verify('ink','skyline',3)
    await action();await wait(3.439);await view('fly')
    for(let i=0;i<32;i++){
       if((await p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')).openSky))===7)break
       await tick(1)
    }
    await point(0,-.195);await wait(9)
    const end=await verify('kun','inkroad',4)
    assert.equal(end.sky,7);assert(end.act.includes(en?'Gift':'赠星'))
    await action();await wait(3.17);const early=await view('bow')
    assert(!early.marks.includes('starfriend'))
    await tick(.882)
    const bond=await verify('gift','starfriend',5)
    assert.equal(bond.gift.length,49);assert.deepEqual(bond.star,bond.gift)
    await wait(3.18);await point(Math.PI,-.279);await view('turn');await action()
    await wait(3.21);await view('homebound')
    let back
    for(let i=0;i<32;i++){
      await tick(1)
      if((await p.locator('#next').textContent()).includes(en?'Gift received':'星鲲留纹')){back=true;break}
    }
    await tick(.831);await verify('home','starfriend',5);assert(back)
    await wait(7.846);await view('free')
    if(again){
       await press('#goal','KeyJ');await p.waitForTimeout(421)
       await press('[data-festival]');await tick(.436)
       const replay=await verify('revisit','starfriend')
       assert.equal(replay.goal,en?'Find the star altar':'走到双角前的星台')
       assert.deepEqual(replay.gift,bond.gift)
       if(has('signature')){
         // No save editing and no position setters. Return to the altar
         // on foot. Redrawing the sword mark must leave the gift alone.
         await walk(0,-22.742);await point(0,-.287)
         const againAt=await view('altar-again')
         assert(againAt.act&&againAt.goal===(en?'Trace a new star':'再画一笔五曜'))
         await action();assert.equal((await view('ready-again')).stencil,'constellation')
         await draw('star','slanted',true)
         const changed=await view('second')
         assert.deepEqual(changed.gift,bond.gift)
         assert.notDeepEqual(changed.star,bond.star)
         assert.equal(changed.star?.length,49)
         await point(0,.216);await wait(2.47);await view('cloud-two')
         await wait(3.011);const received=await view('new-blade')
         assert.deepEqual(received.star,changed.star)
         assert.deepEqual(received.gift,bond.gift)
         await wait(4.37)
         await p.reload()
         await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:80000})
         await p.locator('#festival').click()
         await p.waitForTimeout(1430)
         const restored=await view('restored')
         assert.deepEqual(restored.star,changed.star);assert.deepEqual(restored.gift,bond.gift)
         assert.equal(restored.sky,7)
         assert.equal(restored.goal,en?'Find the star altar':'走到双角前的星台')
         console.log('Two distinct signatures preserved through a page reload')
       }
    }
    console.log('PASS public roundtrip',file,mobile,en)
  }catch(e){await view('failure',true);throw e}
},{width,height,mobile,file,locale:en?'en-US':'zh-CN',q:''})
