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
const label=arg('label')||'paperWalk35'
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
       const {w,j}=dev
       const xyz=[j.pos.x+84,j.pos.y-26,j.pos.z-97]
       const shows=w.shadowShows.map(a=>({arm:+a.arm.rotation.z.toFixed(4),joint:+a.joint.rotation.z.toFixed(4),color:a.dye.value.getHexString(),light:+a.light.value.toFixed(4)}))
       return {position:[...xyz,j.yaw,j.pitch].map(n=>+n.toFixed(4)),focus:w.realm.focus()?.key,shows}
     })
     report.states.push(q);keep()
     console.log(name,q.t,q.region,q.act,q.ride,q.marks.slice(-2).join('/'),q.diagnostic?JSON.stringify(q.diagnostic):'')
     if(save)await p.screenshot({path:root+'/'+name+'.jpg',quality:96,timeout:12500})
     return q
   }
   const beside=async (d,name)=>{
        await walk(d<0?'a':'d',9.317)
        const near=await shot(name+'Turn')
        await walk('w',.867)
        await look(0,d<0?.312:.414)
        const front=await shot(name+'Window')
        await look(0,d<0?-.312:-.414)
        await walk('s',.867)
        await walk(d<0?'d':'a',9.317)
        const back=await shot(name+'Back')
        return front
   }
   try{
      await wait(.214)
      await p.locator('#festival').click()
      await wait(.661)
      await shot('enter')
      await walk('w',8.186)
      await shot('cross')
      const head=await beside(-1,'hare')
      await walk('w',6.344)
      await walk('a',4.55)
      await look(-Math.PI/2,-.338)
      const lip=await shot('bowl')
      assert(lip.act.includes('捣'))
      for(let i=0;i<3;i++){
          await key('f',.183)
          const a=await shot('pull'+i)
          await wait(.226)
          const b=await shot('falls'+i)
          await wait(.233)
          const c=await shot('rest'+i)
          assert(c.marks.includes(['press-a','press-b','press-c'][i]))
          if(rehearsal){
             const angle=q=>q.diagnostic.shows[0].arm
             assert(angle(b)<angle(a)-.258&&angle(c)>angle(b)+.062)
          }
          await wait(.276)
      }
      await wait(1.73)
      await walk('d',1.663)
      const bag=await shot('treat')
      await key('f',.481)
      const done=await shot('made')
      assert(done.marks.includes('buns'))
      await look(Math.PI/2,.338)
      await walk('d',4.55)
      await walk('s',.38)
      await walk('d',4.427)
      await look(1.2915,-.566)
      const pot=await shot('dye')
      assert(pot.act.includes('石青'))
      await key('f',1.141)
      const dye=await shot('wet')
      assert(dye.marks.includes('paint'))
      await look(.2732,.46)
      assert((await shot('knot')).act.includes('结穗'))
      await key('f',1.315)
      const blue=await shot('tail')
      assert(blue.marks.includes('fishlamp'))
      await look(-1.5647,.106)
      await walk('a',4.427)
      await walk('s',7.586)
      const named=await beside(1,'azure')
      if(rehearsal){
          const a=head.diagnostic.shows[1],b=named.diagnostic.shows[1]
          assert.notEqual(a.color,b.color)
          assert.equal(b.color,'046e98')
          assert.equal(head.diagnostic.shows.length,2)
          for(let [q,d] of [[head,-1],[named,1]]){
             const [x,y,z]=q.diagnostic.position
             assert(Math.abs(x-9.317*d)<.084&&y>1.51&&y<2.1&&Math.abs(z-6.322)<.222)
          }
      }
      await walk('s',8.186)
      await shot('back')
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
