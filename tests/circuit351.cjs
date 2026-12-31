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
const width=mobile?393:1600,height=mobile?852:900
const dir='work/review/'+tag+(mobile?'-mobile':'')+(en?'-en':'')
assert(/^[a-zA-Z0-9_-]+$/.test(tag)&&!fs.existsSync(dir),'Select a new --label')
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

         await (async()=>{
           const root=dir+'/long',harvest=true,route=null,active=k=>true
           fs.mkdirSync(root,{recursive:true})
  const tick=async s=>{
     const done=await p.evaluate(s=>window.stepFrames(s,Math.max(1,Math.ceil(s*34))),s)
     assert(done[1]>0)
  }
  const wait=async t=>{while(t>=1){await tick(1);t-=1}if(t>.00001)await tick(t)}
  const frames=[]
  const state=()=>p.evaluate(()=>{
     const t=id=>{const el=document.getElementById(id);return el&&!el.hidden?el.textContent.trim():''}
     const saved=JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}')
     return {region:t('region'),ride:t('ride'),act:t('act'),goal:t('next'),marks:saved.marks||[],flying:document.body.classList.contains('flying')}
  })
  const snap=async key=>{
     const row={key,...await state()}
     frames.push(row)
     fs.writeFileSync(root+'/steps.json',JSON.stringify(frames,null,1))
     console.log(key,row.region,row.ride,row.act,row.marks.slice(-2))
     await p.screenshot({path:root+'/'+key+'.jpg',quality:95,timeout:8000})
     return row
  }
  const key=async(k,t=.128)=>{await p.keyboard.press(k);await wait(t)}
  const hold=async(k,seconds,rest=.483)=>{
     await p.keyboard.down(k)
     try{await wait(seconds)}finally{await p.keyboard.up(k)}
     await wait(rest)
  }
  const walk=(k,meters)=>hold(k,Math.abs(meters)/3.341)
  const look=async(x,y)=>{
     if(x)await hold(x>0?'ArrowRight':'ArrowLeft',Math.abs(x)/1.783,.284)
     if(y)await hold(y>0?'ArrowUp':'ArrowDown',Math.abs(y)/1.282,.297)
  }
  const visit=async i=>{
     await key('m')
     const el=p.locator('[data-visit="'+i+'"]')
     const b=await el.boundingBox()
     assert(b&&b.width&&b.height)
     await el.click({timeout:3800})
     await wait(.941)
  }
  try{
     await tick(.317)
     await key('m');await p.locator('[data-house]').click({timeout:6500});await wait(.96)
     const start=await state()
     assert(!start.flying&&start.ride.includes('召剑'),'Atlas must arrive at the porch on foot')
     if(active('house')){
        assert.equal((await snap('porch')).region,'浮生院')
        await walk('w',4.23);await snap('door')
        await walk('w',5.586);await snap('room')
        await walk('d',2.399)
        await look(.752,-.508)
        const at=await snap('table')
        assert(at.act.includes('煮')||at.act.includes('茶'),'tea action not in focus')
        await key('f',1.48)
        const tea=await snap('tea')
        assert(tea.marks.includes('tea-home'))
        await wait(2.498);await snap('tea-set')
        await look(-.752,.508)
        await walk('a',2.39);await walk('s',8.633)
        assert(!(await snap('outside')).flying)
     }
     if(active('pond')){
        await visit(2)
        assert.equal((await snap('pond')).region,'照花汀')
        await walk('w',6.035)
        await walk('d',2.77)
        await walk('d',1.58)
        await look(0,-.49)
        await snap('shore')
        await p.keyboard.down('c')
        try{
           await tick(.83)
           assert(!(await snap('lean')).flying)
           await hold('w',.545)
           await snap('carp')
           await hold('s',.55)
        }finally{await p.keyboard.up('c')}
        await tick(.85)
        await snap('stand')
        await walk('a',4.411);await snap('bridge')
     }
     if(active('blade')){
        // Re-enter the marked bridge in normal walking mode. C allows
        // a rest underfoot. E slides it home and reverses during the slide.
        await visit(2)
        assert((await snap('bridge-on-foot')).ride.includes('召剑'))
        await key('e',.591);assert((await snap('unsheathe')).flying)
        await wait(2.04);assert((await snap('aloft')).flying)
        await p.keyboard.down('c')
        try{for(let i=0;i<32&&(await state()).flying;i++)await tick(.124)}
        finally{await p.keyboard.up('c')}
        const land=await snap('touch')
        assert(!land.flying&&land.ride.includes('收剑'))
        await wait(.684);await snap('outward')
        await wait(.524);await snap('turn')
        await wait(1.18);await look(0,-.371)
        const rest=await snap('feet')
        assert(!rest.flying&&rest.ride.includes('收剑'))
        await look(0,.371)
        await key('e',.911)
        const half=await snap('sheathe')
        assert(!half.flying&&half.ride.includes('召剑'))
        await key('e',.26)
        assert((await snap('reverse')).flying)
        await wait(2.25)
        await key('e',.174)
        for(let i=0;i<28&&(await state()).flying;i++)await tick(.149)
        await wait(1.17);await snap('circle')
        await wait(1.997);await snap('sheathe-two')
        await wait(1.372);const empty=await snap('clear')
        assert(!empty.flying&&empty.ride.includes('召剑'))
        await walk('w',1.347)
        await look(0,-.938)
        const bare=await snap('walk')
        assert(!bare.flying&&bare.ride.includes('召剑'))
     }
     if(active('reef')){
        await visit(3)
        assert.equal((await snap('tower')).region,'摘星楼')
        await walk('w',1.76);await walk('d',3.469)
        await look(0,-.691)
        await snap('arch')
        await p.keyboard.down('w')
        try{
           for(let i=0;i<21;i++){
              await tick(.18)
              if((await state()).ride.includes('潜游'))break
           }
        }finally{await p.keyboard.up('w')}
        await wait(.49)
        const deep=await snap('deep')
        assert(deep.ride.includes('潜游'))
        await hold('w',.656)
        const enter=await snap('stairs')
        assert(enter.ride.includes('潜游'))
        await key('e',.55)
        assert((await snap('swim')).ride.includes('落底'))
        await hold('w',1.12)
        const low=await snap('under')
        assert(low.marks.includes('bubbles')&&low.region==='蜃汐海'&&low.ride.includes('落底'))
        if(harvest){
           // Keep swimming past the second gold arch. Once clear of the
           // steps, look toward the keeper, settle and receive the sea seeds.
           await look(0,.237);await hold('w',1.299)
           await look(-.86,.145);await snap('friend')
           await key('e',3.018);await look(0,.295)
           const floor=await snap('floor')
           assert(!floor.flying&&floor.ride.includes('潜游'))
           await hold('w',.407)
           const hand=await snap('near')
           assert(hand.act.includes('接下海种'),'Hold the keeper in view')
           await key('f',1.022)
           const pearl=await snap('seed')
           assert(pearl.marks.includes('seed'))
           await hold('s',.405)
           await look(.86,-.677)
           await hold('s',6.248)
        }else{
           await look(-.733,.346)
           await snap('friend')
           await key('e',3.029)
           const floor=await snap('floor')
           assert(!floor.flying&&floor.ride.includes('潜游'))
           await look(.733,-.346)
           await hold('s',5.062)
        }
        const up=await snap('steps')
        assert(!up.flying&&up.region==='摘星楼')
        await look(0,.38);await snap('sky')
     }
     console.log('PASS public ramble',route||'all',frames.length)
  }catch(e){await snap('failure');throw e}

         })()
         const travel=await view('long-finish')
         for(const k of ['starfriend','tea-home','seed','bubbles'])assert(travel.marks.includes(k),k+' missing after free walk')
         assert.deepEqual(travel.star,changed.star);assert.deepEqual(travel.gift,bond.gift)
         await press('#goal','KeyJ');await p.waitForTimeout(481)
         await press('[data-festival]');await tick(.97)
         const returning=await view('long-return')
         assert.equal(returning.region,'鳌背集')
         assert.deepEqual(returning.star,changed.star);assert.deepEqual(returning.gift,bond.gift)
         console.log('Remained in one browser session throughout the main route, second tracing, tea, wading, sheathing, diving and returning to the altar.')
         await p.reload()
         await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:80000})
         await p.locator('#festival').click()
         await p.waitForTimeout(1430)
         const restored=await view('restored')
         assert.deepEqual(restored.star,changed.star);assert.deepEqual(restored.gift,bond.gift)
         assert.equal(restored.sky,7)
         assert.equal(restored.goal,en?'Find the star altar':'走到双角前的星台')

         for(const k of ['starfriend','tea-home','seed','bubbles'])assert(restored.marks.includes(k),'reload lost '+k)
         console.log('Two distinct signatures preserved through a page reload')
       }
    }
    console.log('PASS public roundtrip',file,mobile,en)
  }catch(e){await view('failure',true);throw e}
},{width,height,mobile,file,locale:en?'en-US':'zh-CN',q:''})
