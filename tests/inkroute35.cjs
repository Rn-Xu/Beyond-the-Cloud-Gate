// An additional route through the actual HTML. Only queued frame timestamps
// are stepped by the harness. Navigation, flying, lifts and drawing use
// keyboard and pointer events. No journal writes or world setters.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),run=require('./browser.cjs')
const arg=k=>process.argv.find(q=>q.startsWith('--'+k+'='))?.split('=')[1]
const rehearsal=process.argv.includes('--rehearse')
const gifted=process.argv.includes('--gift')
const observeWell=process.argv.includes('--well')
const foot=process.argv.includes('--on-foot'),hallOnly=process.argv.includes('--hall-only')
if(hallOnly&&!rehearsal)throw Error('Use --hall-only only during rehearsal')
const through=process.argv.includes('--through'),dial=process.argv.includes('--dial')
const wind=process.argv.includes('--sky'),hd=process.argv.includes('--hd')
const mobile=process.argv.includes('--mobile')
const label=arg('label')||'inkJourney35'
assert(/^[a-z0-9_-]{1,30}$/i.test(label))
const root='work/review/'+label
assert(!fs.existsSync(root+'/story.json'),'Use a fresh label')
const file=rehearsal?process.env.LAB_FILE||'work/lab.html':process.env.PROD_FILE||'production/index.html'
fs.mkdirSync(root,{recursive:true})
const report={foot,hallOnly,gifted,templates:[],replies:[],courtyard:[],through,dial,wind,hd,mobile,sha:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),rehearsal,frames:0,seconds:0,steps:[],states:[],complete:false}
const keep=()=>fs.writeFileSync(root+'/story.json',JSON.stringify(report,null,1))
run(async(p,errors)=>{
   await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:55000})
   const begin=await p.evaluate(async()=>{
     const native=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window)
     const buffer=new Map()
     let id=-17,stamp=0
     window.requestAnimationFrame=fn=>{buffer.set(--id,fn);return id}
     window.cancelAnimationFrame=i=>buffer.delete(i)||cancel(i)
     for(let frame=0;frame<80&&!buffer.size;frame++)await new Promise(res=>native(t=>{stamp=t;res()}))
     window.stepFrames=(time,n)=>{
       for(let k=0;k<n;k++){
          stamp+=time*1000/n
          const list=Array.from(buffer)
          for(const [index,fn] of list)if(buffer.delete(index))fn(stamp)
       }
       return buffer.size
     }
     return [typeof window.dev,localStorage.getItem('cloudgate.v3.journal'),buffer.size]
   })
   report.entry=begin
   assert.equal(begin[0],rehearsal?'object':'undefined')
   assert.equal(begin[1],null)
   assert(begin[2]>0)
   async function wait(dt,hz=24){
     if(!dt)return
     const n=Math.max(1,Math.ceil(dt*hz))
     report.frames+=n;report.seconds+=dt
     assert(await p.evaluate(([d,n])=>window.stepFrames(d,n),[dt,n])>0)
   }
   const pointer=mobile?await p.context().newCDPSession(p):null
   const touch=(type,x,y)=>pointer.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
   const target=async sel=>p.evaluate(sel=>{
      const q=document.querySelector(sel)
      if(!q||q.hidden)throw Error('No such visible control '+sel)
      if(sel[0]==='[')q.scrollIntoView({block:'center',behavior:'instant'})
      const a=q.getBoundingClientRect(),x=a.x+a.width*.5,y=a.y+a.height*.5
      if(!q.contains(document.elementFromPoint(x,y)))throw Error(sel+' obstructed by '+document.elementFromPoint(x,y)?.id)
      return {x,y,w:a.width}
   },sel)
   const press=async key=>{
      if(!mobile)return p.keyboard.press(key)
      const sel=({f:'#act',m:'#atlas',e:'#ride',Space:'#enter'})[key]
      const {x,y}=await target(sel)
      await p.touchscreen.tap(x,y)
   }
   const down=async key=>{
      if(!mobile)return p.keyboard.down(key)
      const height=key==='Space'||key==='c'
      const {x,y,w}=await target(height?(key==='Space'?'#up':'#down'):'#pad')
      await touch('touchStart',x+(key==='a'?-.442:key==='d'?.442:0)*w,y+(key==='w'?-.442:key==='s'?.442:0)*w)
   }
   const up=async key=>mobile?touch('touchEnd'):p.keyboard.up(key)
   const angle=async(dx,dy)=>{
      const k=2.757/512,n=Math.max(1,Math.ceil(Math.abs(dx/k)/261))
      const width=p.viewportSize().width,height=p.viewportSize().height
      report.steps.push(['look',dx,dy,report.seconds,n])
      for(let i=0;i<n;i++){
         const x=-dx/k/n,y=dy/k/.821/n,cx=width*.5,cy=height*.513
         await touch('touchStart',cx-x*.5,cy-y*.5)
         for(let j=1;j<=6;j++)await touch('touchMove',cx+x*(j/6-.5),cy+y*(j/6-.5))
         await touch('touchEnd')
      }
      await wait(.536)
   }
   const key=async(k,t=.16)=>{
     report.steps.push(['press',k,report.seconds,t])
     await press(k)
     await wait(t)
   }
   const hold=async(k,sec,rest=.481)=>{
     report.steps.push(['hold',k,report.seconds,sec,rest])
     await down(k)
     try{await wait(sec)}finally{await up(k)}
     await wait(rest)
   }
   const walk=(k,m)=>hold(k,m/3.341)
   async function look(x,y){
     if(mobile)return angle(x,y)
     if(x)await hold(x>0?'ArrowRight':'ArrowLeft',Math.abs(x)/1.783,.284)
     if(y)await hold(y>0?'ArrowUp':'ArrowDown',Math.abs(y)/1.282,.297)
   }
   const read=()=>p.evaluate(()=>{
     const value=k=>{const el=document.getElementById(k);return el&&!el.hidden?el.textContent.trim():''}
     const marks=JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}').marks||[]
     return {notice:value('hint'),night:document.body.dataset.night==='true',region:value('region'),act:value('act'),ride:value('ride'),next:value('next'),flying:document.body.classList.contains('flying'),marks}
   })
   const shot=async(name,save=true)=>{
     const q={name,t:+report.seconds.toFixed(3),frame:report.frames,...await read()}
     if(rehearsal)q.diagnostic=await p.evaluate(()=>{
       const {w,j}=dev,c=Math.cos(.265),s=Math.sin(.265),x=j.pos.x-32,z=j.pos.z+91
       const xyz=j.lastSite===1?[c*x+s*z,j.pos.y-33,c*z-s*x]:[j.pos.x-89,j.pos.y-22,j.pos.z+30]
       return {position:[...xyz,j.yaw,j.pitch].map(n=>+n.toFixed(4)),focus:w.realm.focus()?.key,lift:w.starPassage?.height,trip:w.ferry.trip()?.type}
     })
     report.states.push(q);keep()
     console.log(name,q.t,q.region,q.act,q.ride,q.marks.slice(-2).join('/'),q.diagnostic?JSON.stringify(q.diagnostic):'')
     if(save)await p.screenshot({path:root+'/'+name+'.jpg',quality:96,timeout:12500})
     return q
   }
   const visit=async i=>{
      await key('m')
      if(mobile){const v=await target('[data-visit="'+i+'"]');await p.touchscreen.tap(v.x,v.y);report.steps.push(['map',i,report.seconds]);return wait(.932)}
      const b=await p.locator('[data-visit="'+i+'"]').boundingBox()
      assert(b&&b.width>0&&b.height>0)
      report.steps.push(['map',i,report.seconds])
      await p.mouse.click(b.x+b.width/2,b.y+b.height/2)
      await wait(.932)
   }
   async function scroll(n){
      await visit(1)
      if(n===0)assert.equal((await shot('palace')).region,'天阙宫')
      await look(0,-.072)
      if(foot){
        await walk('w',8.904)
        const foyer=await shot('foyer'+n)
        assert(!foyer.flying&&foyer.ride.includes('召剑'))
        assert(foyer.act.includes('叩响天钟'))
        if(gifted&&!n)assert(foyer.next.includes('右侧有莲台'))
        await walk('d',6.473)
        await look(0,-.409)
        const edge=await shot('lip'+n)
        if(gifted&&!n){
           assert(!edge.act.includes('叩响天钟'))
           assert(edge.next.includes('乘莲台上二层'))
        }
        if(edge.act.includes('唤回莲台')){
           await key('f',5.31)
           await shot('fetched'+n)
        }
        await walk('w',1.223)
        const call=await shot('board'+n)
        assert(call.act.includes('乘莲台上二层')&&!call.flying)
        if(observeWell&&!n){
           await key('f',.843)
           for(let i=0;i<=28;i++){
              await shot('rise'+String(i).padStart(2,'0'))
              if(i<28)await wait(.097)
           }
           await wait(2.043)
        }else{
           await key('f',2.238)
           await shot('shaft'+n)
           await wait(3.364)
        }
        const library=await shot('study'+n)
        assert(library.act.includes('莲台回一层')&&!library.flying)
        if(gifted&&!n)assert(library.next.includes('书案'))
        await walk('a',6.48)
        const gallery=await shot('upper'+n)
        assert(!gallery.flying&&gallery.ride.includes('召剑'))
        await walk('w',2.128)
        await look(.217,-.187)
      }else{
      await key('e',2.987)
      if(n===0)assert((await shot('draw')).flying)
      await hold('Space',.694,.904)
      if(!n||rehearsal)await shot('arch'+n)
      await hold('w',.827,.911)
      if(!n||rehearsal)await shot('loft'+n)
      await down('c')
      try{
        for(let k=0;k<21&&(await read()).flying;k++)await wait(.127)
      }finally{await up('c')}
      const land=await shot('land'+n,n===0)
      assert(!land.flying&&land.ride.includes('收剑'))
      await wait(2.437);await key('e',1.88)
      const rest=await shot('sheathed'+n,n===0)
      assert(!rest.flying&&rest.ride.includes('召剑'))
      await walk('w',1.84)
      await look(.217,-.596)
      }
      const at=await shot('ready'+n)
      assert(at.act.includes('天门志'))
      await key('f',.857)
      if(!n)await shot('ink')
      await wait(3.696)
      const paper=await shot('paper'+n)
      assert(paper.marks.includes('annals')&&!paper.act.includes('天门志'))
      assert.equal(paper.marks.filter(k=>k.startsWith('season-')).length,n)
      await wait(6.3)
      assert((await read()).act.includes('天门志'))
   }
   async function tower(east){
      const dir=east?'d':'a',name=east?'east':'west',base=east?2:0
      if(!through||!east){
         await visit(3)
         if(!east){
            const pond=await shot('pond')
            assert.equal(pond.region,'摘星楼')
            assert(!pond.act.includes('借风'))
            if(wind){
               await look(0,.454)
               const tilt=await shot('tilt')
               assert(tilt.act.includes('借风架桥'))
               await look(0,-.454)
               assert(!(await shot('low')).act.includes('借风'))
            }
         }
         const approach=async()=>{
            await down('w')
            try{
              await wait(.99);await shot(name+'Rising')
              await wait(.817);await shot(name+'Bridge')
              await wait(9.91/3.341-1.807)
            }finally{await up('w')}
            await wait(.482)
         }
         await approach();const center=await shot(name+'Center')
         assert(!center.flying&&!center.act.includes('借风'))
         if(rehearsal)assert(center.diagnostic.lift>3.25)
         await walk(dir,10.85)
         await look(0,-.328)
      }else{
         await walk('d',10.85);const center=await shot('across')
         assert(!center.flying)
         await walk('d',10.85)
      }
      const lift=await shot(name+'Lift')
      assert(lift.act.includes('上二层'))
      if(!east&&dial){
         await walk('w',.68)
         const stone=await shot('stone')
         assert(stone.act.includes('小浑仪'))
         await key('f',.974);await shot('turning')
         await wait(3.181)
         const moon=await shot('moonstone')
         assert(moon.night!==stone.night&&moon.marks.includes('compass')&&!moon.marks.includes('incense'))
         await key('f',1.731);await shot('hours')
         await wait(2.297)
         const sun=await shot('sunstone')
         assert(sun.night===stone.night&&sun.marks.includes('compass'))
         await walk('s',.68)
         assert((await shot('offDial')).act.includes('上二层'))
      }
      for(let i=0;i<2;i++){
         await key('f',3.815)
         const floor=await shot(name+'Floor'+i)
         assert(floor.act.includes('点亮'+'春夏秋冬'[base+i]+'灯'))
         await key('f',1.87)
         const lit=await shot('season'+(base+i))
         assert(lit.marks.includes('season-'+(base+i)))
         if(!i)assert(lit.act.includes('上三层'))
      }
      assert((await read()).act.includes('回一层'))
      await key('f',5.84)
      assert((await read()).act.includes('上二层'))
      await shot(name+'Ground',true)
   }
   async function circle(){
      await key('f',.175)
      const {width,height}=p.viewportSize(),radius=Math.min(width,height)*.179
      report.steps.push(['circle',report.seconds,radius])
      for(let i=0;i<=38;i++){
         const a=i*Math.PI/19
         const x=width/2+radius*Math.sin(a),y=height/2+radius*Math.cos(a)
         if(mobile)await touch(i?'touchMove':'touchStart',x,y)
         else{await p.mouse.move(x,y);if(!i)await p.mouse.down()}
         await wait(.043)
      }
      if(mobile)await touch('touchEnd')
      else await p.mouse.up()
      await wait(.28)
   }
   async function invite(id){
      await key('f',.179)
      const proof=await p.evaluate(()=>{
         const art=document.getElementById('starreply')
         const bar=document.getElementById('gesture')
         return {shape:art.getAttribute('d'),expected:bar.dataset.stencil,show:!bar.hidden&&!!art.getClientRects().length}
      })
      const path='M'+report.promise.gift.map(([x,y])=>[(8+x*84/255).toFixed(2),(8+y*84/255).toFixed(2)]).join('L')
      assert.deepEqual(proof,{shape:path,expected:'recall',show:true})
      report.templates.push(proof);await shot('echoGuide'+id)
      const {width,height}=p.viewportSize(),span=Math.min(width,height)*.234
      const count=65
      for(let i=0;i<=count;i++){
         const u=i/count*5,k=Math.floor(u),v=u-k,turn=id?-.279:.046
         const at=f=>span*((1-v)*f(k*Math.PI*.8+turn)+v*f((k+1)*Math.PI*.8+turn))
         let x=width*.5+(id?-1:1)*at(Math.sin),y=height*.518-at(Math.cos)
         if(mobile)await touch(i?'touchMove':'touchStart',x,y)
         else{await p.mouse.move(x,y);if(!i)await p.mouse.down()}
         if(i%2===0)await wait(.044)
      }
      await shot('newWriting'+id)
      if(mobile)await touch('touchEnd')
      else await p.mouse.up()
      let elapsed=0
      for(const [key,t] of [['call',.379],['glide',1.497],['rise',2.183],['signal',2.984],['nod',3.983],['message',4.667],['turn',5.947],['tail',7.121],['still',8.096]]){
         await wait(t-elapsed);elapsed=t
         const q=await shot('echo'+id+'-'+key)
         if(key==='call')assert(q.notice.includes('以星为信'),q.notice)
         if(key==='message')assert(q.notice.includes('游衡认得你'),q.notice)
         if(key==='signal'&&rehearsal){
            const real=await p.evaluate(()=>{
               const a=dev.w.ferry.reply
               return {shown:a?.hand.visible,stamp:a?.mark,bends:a?.bends,hidden:!dev.w.ferry.visit.letter.glyph.visible}
            })
            assert(real.shown&&real.hidden&&real.bends.length===5)
            assert.deepEqual(real.stamp,report.promise.gift)
            report.replies.push(real)
         }
      }
      const last=await p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')))
      assert.deepEqual(last.kunMark,report.promise.gift)
      assert.deepEqual(last.fiveMark,report.promise.star)
   }
   async function voyage(){
      if(through){
         await walk('a',10.85);await shot('finalCross')
         await look(Math.PI,.120)
         await walk('w',16.725)
      }else{
         await visit(3)
         await look(Math.PI,-.208)
         await walk('w',6.812)
      }
      const pier=await shot('call')
      assert(pier.marks.includes('year')&&pier.act.includes(gifted?'画星唤游衡':'画圆唤鲲'))
      if(gifted){
         if(!through)await look(0,.232)
         await invite(0)
      }else{
         await circle()
         await wait(2.149);await shot('rising')
         await wait(2.7)
      }
      const board=await shot('board')
      assert(board.act.includes('乘鲲去长明洲'))
      await key('f',1.324);await shot('aboard')
      await wait(7.97);await shot('cloud')
      await wait(5.38);await shot('down')
      await wait(5.66)
      const isle=await shot('isle')
      assert(isle.marks.includes('voyage')&&!isle.flying)
      await walk('w',8.9);await shot('shore')
      await look(-Math.PI,0)
      await walk('w',8.9);await wait(1.365)
      assert((await shot('circleHome')).act.includes(gifted?'画星唤游衡':'画圆唤鲲'))
      if(gifted)await invite(1)
      else{await circle();await wait(4.94)}
      assert((await shot('return')).act.includes('乘鲲回摘星楼'))
      await key('f',8.998);await shot('homebound')
      await wait(11.836)
      const home=await shot('home')
      assert(home.marks.includes('return-kun')&&!home.flying)
   }
   try{
      if(gifted){
         report.promise=await require('./giftinput35.cjs')(p,pointer,mobile,root+'/market',report.courtyard,s=>wait(s,22))
         keep()
      }else{
         await wait(.317)
         await key('Space',.885)
         const porch=await shot('porch',false)
         assert(porch.region==='浮生院'&&!porch.flying&&porch.ride.includes('召剑'))
      }
      await scroll(0)
      if(hallOnly){console.log("HALL READ",label);return}
      await tower(false)
      if(!through)await scroll(2)
      await tower(true)
      if(!through)await scroll(4)
      await voyage()
      const bridges=report.states.filter(t=>/Rising|Bridge|Center|Cross|across/.test(t.name))
      assert(bridges.length>=4)
      for(const q of bridges)assert(!q.act.includes('借风')&&!q.flying,q.name)
      assert.deepEqual(errors,[])
      if(gifted){
         assert.equal(report.templates.length,2)
         await p.reload()
         await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:120000})
         await p.locator('#festival').click()
         await p.waitForFunction(()=>document.querySelector('#next')?.textContent?.includes('走到双角'),null,{timeout:12000})
         const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')))
         assert.deepEqual(saved.fiveMark,report.promise.star)
         assert.deepEqual(saved.kunMark,report.promise.gift)
         for(const key of ['inkroad','starfriend','annals','year','voyage','return-kun'])assert(saved.marks.includes(key),key+' lost on reload')
         assert.equal(saved.openSky,7)
         await shot('restored')
         console.log('Reloaded star gift, sword, four lights, outward and return sailings')
      }
      assert.deepEqual(errors,[])
      report.complete=true;keep()
      console.log('PASS',label,report.frames,report.seconds,report.states.length,report.sha)
   }catch(e){await shot('failure');throw e}
},{file,mobile,width:mobile?393:hd?1920:1600,height:mobile?852:hd?1080:900,locale:'zh-CN',q:''}).catch(e=>{console.error(e);process.exitCode=1})
