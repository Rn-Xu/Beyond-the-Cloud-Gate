// Local entrance starts for the three rooms. All subsequent motion uses
// player movement, lifts and real F / touch interactions. No season flags
// are written here. The continuous approach from the map is in palacexr34.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)
assert(/^[A-Za-z0-9_]+$/.test(label))
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check'),root='work/review/'+label,file=process.env.LAB_FILE||'work/lab.html'
fs.mkdirSync(root,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(()=>{
    const {w,j,draw,T,blocked}=dev
    j.start('play')
    const A=.265,C=Math.cos(A),S=Math.sin(A),floor=9.27236772
    const global=(x,y,z)=>new T.Vector3(32+C*x-S*z,33+y,-91+S*x+C*z)
    const local=()=>{const x=j.pos.x-32,z=j.pos.z+91;return [x*C+z*S,j.pos.y-33,z*C-x*S]}
    const log=window.audit={steps:0,clips:0,air:0,errors:[],furthest:0,peaks:[],visit:[],dropped:0,samples:0}
    const gl=w.renderer.getContext()
    window.startDesk=()=>{
       j.warp(1);j.pos.copy(global(0,floor+j.eyeH,.13))
       j.yaw=j.goalYaw=A;j.pitch=j.goalPitch=-.106
       return meter(12)
    }
    window.meter=(frames,f=0,right=0,render=true)=>{
       for(let i=0;i<frames;i++){
          const old=j.pos.clone()
          j.advance(1/60,{f,right})
          const d=old.distanceTo(j.pos)
          log.steps++;log.furthest=Math.max(log.furthest,d)
          if(blocked(w,...j.pos.toArray(),true)){
             log.clips++;if(log.errors.length<10)log.errors.push(['clip',log.steps,local()])
          }
          if(j.fly||j.arm>.001)log.air++
       }
       let stat
       if(render){
          stat=draw()
          if(gl.getError())log.errors.push(['gl',log.steps])
          log.samples++
       }
       return {xyz:local(),standing:!j.fly,focus:w.realm.focus()?.key,dt:j.t,mark:w.realm.elapsed('annals'),state:w.readStudy.inspect(),faces:stat?.triangles}
    }
    window.stepTo=(x,z)=>{
       let k=0,d=999
       for(;k<273;k++){
          const [u,y,v]=local(),dx=x-u,dz=z-v
          d=Math.hypot(dx,dz)
          if(d<.021)break
          const s=Math.min(.727,Math.max(.123,2.87*d))/d
          meter(1,-dz*s,dx*s,k%15===0)
       }
       const q=meter(21)
       const error=Math.hypot(q.xyz[0]-x,q.xyz[2]-z)
       log.visit.push({x,z,k,error,at:q.xyz})
       if(error>.11)log.errors.push(['miss',x,z,q.xyz,k,error])
       return [x,z,...q.xyz.map(a=>+a.toFixed(4)),q.focus,+error.toFixed(3)]
    }
    // Probe only the actual hard material. The rays cross the empty gap
    // above a roll and between the two uprights as negative controls.
    const probes=[]
    for(const [label,x,h,z0,z1,solid]of [
       ['celadon',-1.363,.209,-3.638,-4.561,true],
       ['lamp',-.941,.306,-3.638,-4.694,true],
       ['rail',-.615,.414,-3.638,-4.644,true],
       ['empty',-.4,.287,-3.638,-4.751,false],
       ['censer',1.437,.168,-3.638,-4.577,true],
       ['paper',.271,.151,-3.638,-4.472,false],
       ['vapour',1.437,.617,-3.638,-4.761,false],
       ['overcup',-1.363,1.075,-3.638,-4.719,false]
    ]){
       const v=global(x,floor+.844+h,z0),d=global(x,floor+.844+h,z1).sub(v)
       probes.push({label,solid,t:w.collision.cast(v.x,v.y,v.z,d,1,0)})
    }
    return {probes,shells:w.masonry.filter(o=>/案上|掌灯/.test(o.name)).map(m=>[m.name,m.geometry.index.count/3]),
       compact:w.compact,platforms:w.lifts.filter(k=>k.key.startsWith('stars')).map(k=>[k.key,k.levels]),collision:w.collision.stats}
 })
 console.log(JSON.stringify(data))
 const interact=async()=>{if(mobile)await p.locator('#act').tap();else await p.keyboard.press('KeyF')}
 const shot=async name=>{
    const bytes=await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.977).split(',')[1])
    fs.writeFileSync(root+'/'+name+'.jpg',Buffer.from(bytes,'base64'))
 }
 const steps=[],books=[],lit=[]
 const step=async(x,z)=>{
    const m=await p.evaluate(([x,z])=>stepTo(x,z),[x,z])
    console.log('STEP',...m);steps.push(m)
 }
 async function read(want){
    let g=await p.evaluate(()=>{
       const {j}=dev
       j.goalPitch=j.pitch=-.596
       j.goalYaw=j.yaw=.482
       return meter(3)
    })
    console.log('prompt',g.xyz,g.focus,g.mark)
    await shot('prompt'+want)
    if(g.focus!=='chronicle')throw Error('Not at desk '+g.focus)
    await interact()
    const records=await p.evaluate(()=>{
       const {j,w}=dev,frames=[]
       for(let i=0;i<60;i++){
          const q=meter(5)
          frames.push({t:q.dt,e:q.mark,focus:q.focus,model:q.state})
       }
       return {frames,marks:[...w.realm.marks.keys()]}
    })
    await shot('model'+want)
    const m=records.frames.at(-1).model
    console.log('read',want,m.mask,m.next,m.ink,m.grain)
    const finish=await p.evaluate(()=>{
       const {j,w}=dev,frames=[]
       for(let i=0;i<68;i++){
          const q=meter(5)
          frames.push({t:q.dt,e:q.mark,focus:q.focus,model:q.state})
       }
       j.goalPitch=j.pitch=-.146;j.yaw=j.goalYaw=.265
       return frames
    })
    records.frames.push(...finish);books.push(records)
    if(check){
       assert(m.mask===want&&m.active&&m.ink===1&&m.open===1)
       assert(m.next===({0:0,3:2,15:4})[want]&&m.pier===(want===15))
       assert(!finish.at(-1).model.active&&finish.at(-1).focus==='chronicle')
       assert(records.frames.slice(4,106).every(q=>q.model.active&&q.model.mask===want))
    }
 }
 async function desk(mask){
    await p.evaluate(()=>startDesk())
    if(!mask)await shot('entry')
    await step(0,-2.914)
    await read(mask)
    if(!mask){
       // Approach from the front until the real board prevents a further step.
       await step(.295,-3.146)
       const bump=await p.evaluate(()=>{meter(23,.625);return meter(26)})
       console.log('stop',bump.xyz)
       if(check)assert(bump.xyz[2]>-3.415&&bump.xyz[2]<-3.239)
       await shot('edge')
       await step(0,-2.844)
       for(let [x,z]of [[-2.373,-2.844],[-2.373,-5.581],[-.053,-5.581],[2.338,-5.581],[2.338,-2.84],[.083,-2.84]]){
          await step(x,z)
       }
       await step(0,.1)
    }
 }
 async function tower(id,offset){
    let q=await p.evaluate(id=>{
       const {w,j,T}=dev,k=w.lifts.find(l=>l.key===id)
       j.warp(3)
       j.pos.copy(k.p.localToWorld(new T.Vector3(k.X,k.levels[0]+j.eyeH,k.Z+1.15)))
       j.goalYaw=j.yaw=-k.p.rotation.y;j.goalPitch=j.pitch=-.493
       return meter(42,.493)
    },id)
    for(let i=0;i<3;i++){
       assert(q.focus==='lift-'+id+'-'+i,JSON.stringify(q))
       await interact()
       q=await p.evaluate(()=>{dev.j.goalPitch=-.211;return meter(351)})
       if(i===2)break
       const target='season-'+(offset+i)
       assert(q.focus===target,JSON.stringify(q))
       await interact()
       q=await p.evaluate(()=>meter(101))
       await shot(target)
       lit.push({id,target,real:await p.evaluate(k=>dev.w.realm.has(k),target)})
       await p.evaluate(()=>{meter(40,0,.594);meter(26);meter(40,0,-.594)})
       q=await p.evaluate(()=>meter(27))
    }
    console.log('tower',id,lit)
 }
 await desk(0);await tower('starsW',0);await desk(3);await tower('starsE',2);await desk(15)
 if(process.argv.includes('--again')){
    const see=async frames=>p.evaluate(count=>{const r=meter(count);r.hidden=document.getElementById('act').hidden;return r},frames)
    await p.evaluate(()=>{const j=dev.j;j.goalPitch=j.pitch=-.596;j.goalYaw=j.yaw=.482;meter(3)})
    const before=await see(1)
    assert.equal(before.focus,'chronicle')
    await interact()
    const last=await see(602)
    assert(last.mark>=9.96&&last.mark<=10.21&&last.state.active&&last.state.mask===15)
    // A real F press here used to restart the scroll in mid-fold. On
    // touch, the activation button itself should remain off the screen.
    const allow=!mobile||!last.hidden
    if(allow)await interact()
    const pressed=await see(3),restored=await see(24)
    if(restored.focus==='chronicle')await interact()
    const next=await see(128)
    const spin={before,last,allow,pressed,restored,next}
    fs.writeFileSync('work/reports/'+label+'-reopen.json',JSON.stringify(spin,null,1))
    console.log('FOLD',last.mark,last.focus,allow,pressed.mark,restored.focus,next.state.mask)
    if(check){
       assert(last.focus!=='chronicle'&&(!mobile||last.hidden))
       assert(pressed.mark>last.mark&&pressed.state.active)
       assert(restored.focus==='chronicle'&&!restored.state.active)
       assert(next.mark<2.23&&next.state.active&&next.state.pier&&next.state.mask===15)
    }
 }
 const audit=await p.evaluate(()=>({...window.audit,year:dev.w.realm.has('year')}))
 const sha=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify({sha,mobile,data,steps,lit,books,audit}))
 console.log('FINISH',JSON.stringify({...audit,visit:audit.visit.length}))
 if(check){
    assert(audit.year&&lit.every(k=>k.real))
    assert(audit.errors.length===0&&!audit.air&&audit.furthest<.064)
    assert(data.probes.every(({solid,t})=>solid?t<1:t===1))
 }
},{file,mobile,width:mobile?393:1920,height:mobile?852:1080}).catch(e=>{console.error(e);process.exitCode=1})
