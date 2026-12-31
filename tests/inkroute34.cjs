// An additional route through the actual HTML. Only queued frame timestamps
// are stepped by the harness. Navigation, flying, lifts and drawing use
// keyboard and pointer events. No journal writes or world setters.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),run=require('./browser.cjs')
const arg=k=>process.argv.find(q=>q.startsWith('--'+k+'='))?.split('=')[1]
const rehearsal=process.argv.includes('--rehearse')
const label=arg('label')||'inkJourney'
assert(/^[a-z0-9_-]{1,30}$/i.test(label))
const root='work/review/'+label
assert(!fs.existsSync(root+'/story.json'),'Use a fresh label')
const file=rehearsal?process.env.LAB_FILE||'work/lab.html':process.env.PROD_FILE||'production/index.html'
fs.mkdirSync(root,{recursive:true})
const report={sha:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),rehearsal,frames:0,seconds:0,steps:[],states:[],complete:false}
const keep=()=>fs.writeFileSync(root+'/story.json',JSON.stringify(report,null,1))
run(async(p,errors)=>{
   const begin=await p.evaluate(async()=>{
     const native=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window)
     const buffer=new Map()
     let id=-17,stamp=0
     window.requestAnimationFrame=fn=>{buffer.set(--id,fn);return id}
     window.cancelAnimationFrame=i=>buffer.delete(i)||cancel(i)
     await new Promise(res=>native(t=>{stamp=t;res()}))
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
   async function wait(dt){
     if(!dt)return
     const n=Math.ceil(dt*24)
     report.frames+=n;report.seconds+=dt
     assert(await p.evaluate(([d,n])=>window.stepFrames(d,n),[dt,n])>0)
   }
   const key=async(k,t=.16)=>{
     report.steps.push(['press',k,report.seconds,t])
     await p.keyboard.press(k)
     await wait(t)
   }
   const hold=async(k,sec,rest=.481)=>{
     report.steps.push(['hold',k,report.seconds,sec,rest])
     await p.keyboard.down(k)
     try{await wait(sec)}finally{await p.keyboard.up(k)}
     await wait(rest)
   }
   const walk=(k,m)=>hold(k,m/3.341)
   async function look(x,y){
     if(x)await hold(x>0?'ArrowRight':'ArrowLeft',Math.abs(x)/1.783,.284)
     if(y)await hold(y>0?'ArrowUp':'ArrowDown',Math.abs(y)/1.282,.297)
   }
   const read=()=>p.evaluate(()=>{
     const value=k=>{const el=document.getElementById(k);return el&&!el.hidden?el.textContent.trim():''}
     const marks=JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}').marks||[]
     return {region:value('region'),act:value('act'),ride:value('ride'),next:value('next'),flying:document.body.classList.contains('flying'),marks}
   })
   const shot=async(name,save=true)=>{
     const q={name,t:+report.seconds.toFixed(3),frame:report.frames,...await read()}
     if(rehearsal)q.diagnostic=await p.evaluate(()=>{
       const {w,j}=dev,c=Math.cos(.265),s=Math.sin(.265),x=j.pos.x-32,z=j.pos.z+91
       const xyz=j.lastSite===1?[c*x+s*z,j.pos.y-33,c*z-s*x]:[j.pos.x-89,j.pos.y-22,j.pos.z+30]
       return {position:[...xyz,j.yaw,j.pitch].map(n=>+n.toFixed(4)),focus:w.realm.focus()?.key,trip:w.ferry.trip()?.type}
     })
     report.states.push(q);keep()
     console.log(name,q.t,q.region,q.act,q.ride,q.marks.slice(-2).join('/'),q.diagnostic?JSON.stringify(q.diagnostic):'')
     if(save)await p.screenshot({path:root+'/'+name+'.jpg',quality:96,timeout:12500})
     return q
   }
   const visit=async i=>{
      await key('m')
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
      await key('e',2.987)
      if(n===0)assert((await shot('draw')).flying)
      await hold('Space',.694,.904)
      if(!n||rehearsal)await shot('arch'+n)
      await hold('w',.827,.911)
      if(!n||rehearsal)await shot('loft'+n)
      await p.keyboard.down('c')
      try{
        for(let k=0;k<21&&(await read()).flying;k++)await wait(.127)
      }finally{await p.keyboard.up('c')}
      const land=await shot('land'+n,n===0)
      assert(!land.flying&&land.ride.includes('收剑'))
      await wait(2.437);await key('e',1.88)
      const rest=await shot('sheathed'+n,n===0)
      assert(!rest.flying&&rest.ride.includes('召剑'))
      await walk('w',1.84)
      await look(.217,-.596)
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
      await visit(3)
      if(!east)assert.equal((await shot('pond')).region,'摘星楼')
      // The central armillary sweeps close to eye level. Stay on the outer
      // stone ledge, then take the straight bridge into the pavilion.
      const radius=4.418,delta=Math.PI/12,turn=east?-1:1
      await walk('w',10.73-radius)
      await shot(name+'Bridge',!east)
      for(let i=0;i<6;i++){
         await look(turn*delta*(i?1:.5),0)
         await walk(dir,2*radius*Math.sin(delta*.5))
         if(rehearsal)await shot(name+'Rim'+i,false)
      }
      await look(-turn*delta*5.5,0)
      await walk('s',.811)
      await walk(dir,10.85-radius)
      await look(0,-.328)
      const lift=await shot(name+'Lift')
      assert(lift.act.includes('上二层'))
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
      await shot(name+'Ground',false)
   }
   async function circle(){
      await key('f',.175)
      const {width,height}=p.viewportSize(),radius=Math.min(width,height)*.179
      report.steps.push(['circle',report.seconds,radius])
      for(let i=0;i<=38;i++){
         const a=i*Math.PI/19
         await p.mouse.move(width/2+radius*Math.sin(a),height/2+radius*Math.cos(a))
         if(!i)await p.mouse.down()
         await wait(.043)
      }
      await p.mouse.up()
      await wait(.28)
   }
   async function voyage(){
      await visit(3)
      await look(Math.PI,-.208)
      await walk('w',6.812)
      const pier=await shot('call')
      assert(pier.marks.includes('year')&&pier.act.includes('画圆唤鲲'))
      await circle()
      await wait(2.149);await shot('rising')
      await wait(2.7)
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
      assert((await shot('circleHome')).act.includes('画圆唤鲲'))
      await circle();await wait(4.94)
      assert((await shot('return')).act.includes('乘鲲回摘星楼'))
      await key('f',8.998);await shot('homebound')
      await wait(11.836)
      const home=await shot('home')
      assert(home.marks.includes('return-kun')&&!home.flying)
   }
   try{
      await wait(.317)
      await key('Space',.885)
      const porch=await shot('porch',false)
      assert(porch.region==='浮生院'&&!porch.flying&&porch.ride.includes('召剑'))
      await scroll(0)
      await tower(false)
      await scroll(2)
      await tower(true)
      await scroll(4)
      await voyage()
      assert.deepEqual(errors,[])
      report.complete=true;keep()
      console.log('PASS',label,report.frames,report.seconds,report.states.length,report.sha)
   }catch(e){await shot('failure');throw e}
},{file,width:1600,height:900,locale:'zh-CN',q:''}).catch(e=>{console.error(e);process.exitCode=1})
