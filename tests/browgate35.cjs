'use strict'
// Enter from the public gate and earn the five stars. Compare the task
// label and the real action at the brow. Stationary grid probes use the
// lab avatar. The two walks and first seven-lotus flight use ordinary
// collision integration. The separate public runs have no test rig.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const has=k=>process.argv.includes('--'+k)
const baseline=has('baseline'),mobile=has('mobile'),en=has('en')
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'browgate'
assert(/^[a-z0-9_-]+$/i.test(label))
require('./game30.cjs')(label,async({p,snap,root,walk,look,tick,interact,state,stroke})=>{
 const touch=async key=>{assert.equal((await state()).key,key);await interact()}
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 assert.equal(await p.evaluate(()=>dev.w.ui.en),en)
 await p.evaluate(()=>{dev.draw()})
 if(mobile)await p.locator('#festival').tap();else await p.locator('#festival').click()
 await tick(.21);await tick(.094);await tick(.23)
 assert(!(await state()).marks.length)
 await walk([0,5.497],[0,.914],[-4.521,.813]);await look(-6.126,1.446,.816)
 for(let i=0;i<3;i++){await touch('mortar');await tick(.341);await tick(.611)}
 await tick(1.644);await walk([-4.736,-.811]);await look(-5.98,1.613,-.802)
 await touch('basket');await walk([-3.951,-.817],[-1.501,-4.648],[-.074,-6.232])
 await look(0,1.524,-8.218);await touch('altar');await tick(.392);await tick(1.432);await touch('pentagram')
 const star=[[.01,-.44],[.26,.36],[-.42,-.13],[.42,-.13],[-.26,.36],[.01,-.44]]
 await stroke(null,s=>{
    const v=s*5,i=Math.min(4,Math.floor(v))
    return star[i].map((n,k)=>(n+(star[i+1][k]-n)*(v-i))*.46+.02*k)
 },85)
 assert((await state()).marks.includes('five-blade'))
 await tick(5.8);await tick(4.2);await tick(.35)
 const path='work/reports/'+label+'.json'
 fs.mkdirSync('work/reports',{recursive:true})
 assert(!fs.existsSync(path),'Pick a new test name')
 const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
 const lab=hash(fs.readFileSync(process.env.LAB_FILE||'work/lab.html'))
 const doc={lab,label,baseline,mobile,en,scene:{},checks:0}
 const keep=()=>fs.writeFileSync(path,JSON.stringify(doc,null,1))
 const read=async name=>{
   const q=await p.evaluate(()=>{
      const {j,w,blocked}=dev,b=document.querySelector('#act')
      const rect=b.getBoundingClientRect()
      return {pos:j.pos.toArray(),yaw:j.yaw,pitch:j.pitch,clock:j.t,
        goal:document.querySelector('#next').textContent,action:b.hidden?'':b.textContent,
        hit:!b.hidden&&b.contains(document.elementFromPoint(rect.x+rect.width*.5,rect.y+rect.height*.5)),
        contact:!!blocked(w,...j.pos.toArray(),true),ready:w.inkroad.canDraw(),
        floor:j.floor?.site,petal:j.floor?.petal,id:w.realm.focus()?.key||'',
        error:w.renderer.getContext().getError()}
   })
   if(has('capture')){
      await snap(name,true)
      q.hash=hash(fs.readFileSync(root+'/'+name+'.jpg'))
   }
   doc.scene[name]=q;keep()
   assert(!q.contact&&!q.error,name)
   console.log('Prompt',name,q.goal,q.id,q.pos.map(t=>+t.toFixed(2)))
   return q
 }
 await walk([1.76,-6.24],[1.76,-11.55],[.27,-22.53],[.21,-23.56])
 await look(0,7,-46.2)
 const a=await read('approach')
 await walk([.22,-24.54]);await look(0,7,-46.2)
 const b=await read('enter')
 await look(0,3.1,-7.26)
 const c=await read('turn')
 await walk([-1.32,-24.02],[-1.31,-21.07],[-1.21,-14.87],[-1.74,-10.92],[-1.74,-6.251],[-.15,-6.21])
 await walk([-1.74,-6.28],[-1.78,-11.18],[-1.1,-20.71],[-.32,-23.86])
 await look(0,6.41,-42.2)
 const d=await read('left')
 await walk([-.41,-25.27],[.06,-27.04]);await look(0,6.41,-42.2)
 const e=await read('center')
 const grid=await p.evaluate(()=>{
    const {j,w,platform,blocked}=dev
    const pos=j.pos.clone(),floor=j.floor,yaw=j.yaw
    const g={points:0,ignored:0,checks:0,mismatch:0,action:{},examples:[]}
    const eps=.00001,delta=Math.acos(.413)
    const X=[-4.13,-3.716-eps,-3.716,-3.716+eps,-2.18,-.5,0,.5,2.18,3.716-eps,3.716,3.716+eps,4.13]
    const Z=[64.41,65.69,67.24,68.84,69.41,70.7,71.2,72.39,72.74-eps,72.74,72.74+eps,73.03,73.5,73.79,74.63]
    for(let x of X)for(let z of Z){
       const h=platform(w,x-84,z,27.12)
       if(h?.site!==-4||blocked(w,x-84,h.y+j.eyeH,z,true)){g.ignored++;continue}
       j.pos.set(x-84,h.y+j.eyeH,z)
       j.floor=h
       g.points++
       for(let alpha of [0,.8,-.8,delta-eps,delta+eps,-delta+eps,-delta-eps,Math.PI,Math.PI*2]){
          j.yaw=alpha
          const goal=w.festival.goal(),f=w.realm.focus()?.key||'none',draw=w.inkroad.canDraw()
          const expected=f==='road-draw'?'朝云海画一条路':f==='road-face'?'背向集市，望向云海':'走到双角之间'
          g.checks++;g.action[f]=(g.action[f]||0)+1
          if(goal.zh!==expected||draw!==(f==='road-draw')){
             g.mismatch++
             if(g.examples.length<14)g.examples.push([x,z,alpha,f,goal.zh])
          }
       }
    }
    j.floor=floor;j.yaw=yaw;j.pos.copy(pos)
    return g
 })
 doc.grid=grid;doc.checks+=grid.checks;keep()
 console.log('Brow grid',JSON.stringify(grid.action),grid.mismatch,grid.checks)
 assert(grid.checks>500&&grid.action.none>100&&grid.action['road-face']>50&&grid.action['road-draw']>50)
 if(!baseline){
    assert.equal(grid.mismatch,0)
    assert([a,d].every(q=>!q.action&&!q.ready&&q.goal===(en?'Reach the brow':'走到双角之间')))
    assert([b,e].every(q=>q.hit&&q.id==='road-draw'&&q.ready&&q.goal===(en?'Draw a sky path':'朝云海画一条路')))
    assert(c.hit&&c.id==='road-face'&&!c.ready&&c.goal===(en?'Face away from the market':'背向集市，望向云海'))
 }
 await touch('road-draw')
 await stroke(null,s=>[.18*Math.sin(s*6.283),-.13*Math.sin(s*9.425)],95)
 await tick(2.236)
 assert((await state()).marks.includes('skyline'))
 await touch('road-go')
 let landed=false
 for(let i=0;i<95&&!landed;i++){
    await tick(.46)
    landed=await p.evaluate(()=>!dev.j.fly&&dev.j.floor?.petal===6)
 }
 assert(landed,'no landing')
 await tick(6.9)
 await lookAtKun()
 async function lookAtKun(){await p.evaluate(()=>{const {j}=dev;j.yaw=j.goalYaw=0;j.pitch=j.goalPitch=-.016;dev.advance(.24)})}
 const gift=await read('invite')
 assert(gift.hit&&gift.id==='kun-gift')
 await interact()
 await tick(3.941)
 const wait=await read('glow')
 await tick(2.119)
 const home=await read('back')
 assert((await state()).marks.includes('starfriend'))
 if(!baseline){
    assert(wait.id==='kun-wait'&&!wait.hit&&wait.goal===(en?'Watch your mark settle':'看星纹落在额心'))
    assert(home.id==='road-back'&&home.hit)
 }
 // After the same seven flowers opened and the gift completed, inspect
 // each earlier landing pad separately. No playthrough claims from probes.
 const pads=await p.evaluate(()=>{
    const {j,w,blocked}=dev
    const a=w.inkroad.art.nodes,prior=j.pos.clone(),f=j.floor,rows=[]
    for(const n of a.slice(0,-1)){
       j.floor=n.disc;j.pos.copy(n.pos)
       let q=w.festival.goal()
       rows.push({pad:j.floor.petal,off:j.floor.off,key:w.realm.focus()?.key,
          zh:q?.zh,en:q?.en,clip:!!blocked(w,...j.pos.toArray(),true),target:q?.pos?.distanceTo(a.at(-1).pos)})
    }
    j.floor=f;j.pos.copy(prior)
    return rows
 })
 doc.pads=pads
 doc.checks+=pads.length
 doc.mark=await p.evaluate(()=>{const {kunMark,fiveMark}=dev.w.realm;return kunMark?.length===49&&JSON.stringify(kunMark)===JSON.stringify(fiveMark)})
 doc.misses=pads.filter(a=>a.key!=='road-join'||a.zh!=='循灯前往第七莲'||!a.en||a.off||a.clip||a.target>1e-5)
 keep()
 assert(doc.mark)
 console.log('Other landings',doc.misses.length,'wrong',pads.map(q=>q.key))
 if(!baseline)assert.equal(doc.misses.length,0,JSON.stringify(doc.misses))
 doc.complete=true;keep()
},{width:mobile?393:1920,height:mobile?852:1080,locale:en?'en-US':'zh-CN'})
