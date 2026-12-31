'use strict'
// Repeatable fly-through at walking height. Drive only the inspection
// camera in the lab. Use real browser frame callbacks, never a synthetic
// wall clock. No screenshots, pixel reads or GPU fences during the timed
// section. Public-page walking and pinch tests are reported separately.
const fs=require('node:fs'),assert=require('node:assert/strict')
const hash=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const digest=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex')
const arg=k=>process.argv.find(s=>s.startsWith('--'+k+'='))?.slice(k.length+3)
const tag=arg('label'),old=arg('old'),current=process.env.LAB_FILE||'work/lab.html'
assert(/^[a-zA-Z0-9_-]+$/.test(tag||'')&&fs.existsSync(old)&&fs.existsSync(current))
const dest='work/reports/'+tag+'.json'
fs.mkdirSync('work/reports',{recursive:true})
assert(!fs.existsSync(dest),'Supply a fresh --label')
const run=require('./browser.cjs'),rig=require('./rig.cjs')
const sizes={desktop:[1920,1080],portrait:[393,852],stereo:[2016,1104]}
const blocks=[['enter',80],['lamp',92],['pan',60],['pear',92],['door',60],['exit',80]]
const steps=blocks.reduce((v,b)=>v+b[1],0)
const rounds=process.argv.includes('--single')?1:2
const seq=process.argv.includes('--single')?[1]:[0,1,1,0]
const mode=arg('view')||'all'
const stats=v=>{
 assert(v.length&&v.every(d=>Number.isFinite(d)&&d>0))
 const q=v.slice().sort((a,b)=>a-b),total=v.reduce((a,b)=>a+b,0)
 return {n:v.length,ms:total,hz:1000*v.length/total,median:q[Math.floor(.5*(q.length-1))],
     p95:q[Math.floor(.95*(q.length-1))],max:q.at(-1),slow:q.filter(x=>x>50).length}
}
const result={driver:hash(__filename),reader:hash('tests/browser.cjs'),rig:hash('tests/rig.cjs'),
  page:[hash(old),hash(current)],sequence:seq,rounds,blocks,
  method:(rounds===2?'Two local lab pages, two laps per window. ':'Single local lab page and lap. ')+
    'Walking-height camera follows a fixed route. Wall-clock milliseconds sampled at consecutive browser callbacks, with the game time advancing by 25 ms per sample. No shader timers, screenshot calls or readback inside the measured intervals. Stereo uses simulated hands and two eye views in IWER. This measures render cadence, not interactive locomotion, display frame rate or headset timing.',
  layout:['lap','step','section','intervalMs','calls','triangles','eyeSeparation','targetError','dim'],
  runs:[],groups:{},ok:false}
async function visit(id,edition){
 const [width,height]=sizes[id],file=edition?current:old,xr=id==='stereo',mobile=id==='portrait'
 const then=Date.now()
 let record
 await run(async p=>{
    await p.waitForFunction(()=>document.body.classList.contains('ready'))
    const loaded=Date.now()-then
    await p.evaluate(()=>dev.j.start('play'))
    if(xr){
       await p.waitForFunction(()=>document.body.dataset.xr==='ready')
       await p.evaluate(()=>{
          device.position.set(0,1.62,0)
          device.primaryInputMode='hand'
          device.hands.left.position.set(-.226,1.281,-.369)
          device.hands.right.position.set(.23,1.294,-.439)
       })
       await p.locator('#vrBtn').click()
       await p.waitForFunction(()=>document.body.classList.contains('vr'))
    }
    const measured=await p.evaluate(({xr,blocks,steps,rounds})=>new Promise((resolve,reject)=>{
       const {w,T,j,draw,blocked}=dev
       const s=w.stag.s.bore,r=w.renderer,gl=r.getContext()
       const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
       const warm=36
       const turns=new T.Euler(),orientation=new T.Quaternion(),target=new T.Vector3(),eyeRay=new T.Vector3()
       const left=new T.Vector3(),right=new T.Vector3(),view=new T.Vector3()
       const rows=[],path=[],error=[],projections=[]
       const pi=Math.PI,blend=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t
       // The return wraps continuously (2 pi to 0) at the front arch.
       const marks=[
          [0,4.38,0,.022],[0,1.32,0,.184],[0,1.32,.138,.747],
          [.491,.96,1.303,-.251],[.778,.667,1.618,-.356],[.021,1.321,pi,.028],
          [0,4.38,2*pi,.022]]
       function at(n){
          if(n<0)return {x:0,z:4.38,yaw:0,pitch:.022,step:-1,index:-1}
          const step=n%steps
          let q=step,index=0
          while(q>=blocks[index][1])q-=blocks[index++][1]
          const len=blocks[index][1],u=(q+1)/len,v=blend(u)
          const [x,z,yaw,pitch]=marks[index].map((a,k)=>mix(a,marks[index+1][k],v))
          const nod=Math.sin(2*pi*u)*Math.sin(pi*u)
          return {x,z,yaw:yaw+(index===1?.178:index===3?.155:0)*nod,pitch:pitch+(index===1?.147:index===3?.113:0)*nod,step,index}
       }
       const point=t=>{
          orientation.setFromEuler(turns.set(t.pitch,-t.yaw,0,'YXZ'))
          if(xr)device.quaternion.set(orientation.x,orientation.y,orientation.z,orientation.w)
       }
       let n=-warm,prior=null,tail=null,active=false
       const timeout=setTimeout(()=>{
          const k=n
          n=steps*rounds+1
          reject(Error('Missing frame callback or excessive delay at step '+k))
       },720000)
       function frame(ms,session){
          if(n>steps*rounds)return
          const stamp=performance.now()
          try{
             if(xr){
                if(!session)throw Error('XR session supplied no frame at step '+n)
                if(!j.vr)throw Error('Not presenting at step '+n)
                if(!w.vr.collect(session,1/40))throw Error('XR viewer pose missing at step '+n)
             }
             if(!active){active=true;if(xr)w.vr.realign(0)}
             if(tail)tail[3]=stamp-prior
             if(n===steps*rounds){
                n++
                const e=gl.getError()
                if(e||gl.isContextLost())throw Error('GL error '+e)
                const obstructions=[]
                for(let k=0;k<steps;k++){
                  const t=at(k)
                  if(blocked(w,s.x+t.x,s.y+1.854,s.z+t.z,true))obstructions.push(k)
                }
                clearTimeout(timeout)
                resolve({W,H,path,rows,error,projections,obstructions,xrLog:window.xrLog||[]})
                return
             }
             const t=at(n)
             j.pos.set(s.x+t.x,s.y+1.854,s.z+t.z)
             j.t=17.5+n*.025
             j.yaw=j.goalYaw=t.yaw
             j.pitch=j.goalPitch=t.pitch
             j.speed=j.step=j.arm=j.flight=0;j.fly=false
             if(!xr)point(t)
             const state=draw()
             if(n>=0){
                const eyes=xr?r.xr.getCamera().cameras:[w.eye]
                if(eyes.length!==(xr?2:1))throw Error('Missing projection')
                let ipd=0
                left.setFromMatrixPosition(eyes[0].matrixWorld)
                right.setFromMatrixPosition(eyes.at(-1).matrixWorld)
                if(xr)ipd=left.distanceTo(right)
                view.lerpVectors(left,right,.5)
                target.set(0,0,-1).applyQuaternion(orientation)
                eyeRay.set(0,0,-1).transformDirection(eyes[0].matrixWorld)
                const err=eyeRay.distanceTo(target)
                const dim=xr?w.vr.state.dim:0
                if(err>.002||view.distanceTo(j.pos)>.0001||dim>.002||xr&&Math.abs(ipd-.063)>.00002)error.push([n,err,view.distanceTo(j.pos),dim,ipd])
                const lap=Math.floor(n/steps)
                if(n===0)for(const e of eyes)projections.push(e.projectionMatrix.toArray())
                if(n<steps)path.push([t.x,t.z,t.yaw,t.pitch,...eyes.flatMap(e=>e.matrixWorld.toArray())].map(x=>Math.round(x*1e5)))
                tail=[lap,t.step,t.index,0,state.calls,state.triangles,ipd,err,dim]
                rows.push(tail)
                prior=stamp
             }
             ++n
             point(at(n))
             if(!xr)requestAnimationFrame(frame)
          }catch(e){clearTimeout(timeout);n=steps*rounds+1;reject(e)}
       }
       // The session is already open. Renderer.setAnimationLoop would
       // also start a window RAF callback without an XRFrame. Subscribe
       // only to the active XR manager, keeping every real session frame.
       if(xr)r.xr.setAnimationLoop(frame)
       else requestAnimationFrame(frame)
    }),{xr,blocks,steps,rounds})
    if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
    record={id,edition,loaded,hash:hash(file),...measured,track:digest(measured.path)}
    if(!result.runs.some(q=>q.id===id))result.groups[id]={path:measured.path}
    delete record.path
    result.runs.push(record)
    save()
    assert.equal(record.track,digest(result.groups[id].path),'Different camera transform history')
    assert.equal(record.W,width);assert.equal(record.H,height)
    assert.equal(record.rows.length,steps*rounds)
    assert(!record.error.length,JSON.stringify(record.error.slice(0,4)))
    assert(!record.xrLog.length)
    assert(!record.obstructions.length,JSON.stringify(record.obstructions.slice(0,6)))
    assert(record.rows.every(v=>v[4]>0&&v[5]>0&&v[3]>0))
    record.all=stats(record.rows.map(t=>t[3]))
    console.log('Tree walk',id,edition,record.track.slice(0,9),record.rows.length,record.all.hz.toFixed(2)+' Hz',record.all.p95.toFixed(1)+' ms P95')
 },{file,width,height,mobile,secure:xr,init:xr?rig:''})
 assert.equal(result.page[edition],hash(file))
 return record
}
const save=()=>fs.writeFileSync(dest,JSON.stringify(result))
async function main(){
 assert(mode==='all'||Object.hasOwn(sizes,mode))
 for(const name of mode==='all'?Object.keys(sizes):[mode]){
    for(const k of seq)await visit(name,k)
    const cases=result.runs.filter(v=>v.id===name),group=result.groups[name]
    group.editions=[]
    for(const k of [...new Set(seq)]){
       const sub=cases.filter(q=>q.edition===k)
       assert(sub.length===rounds)
       for(const v of sub)assert.deepEqual(v.projections,cases[0].projections)
       const all=sub.flatMap(q=>q.rows)
       const laps=Array.from({length:rounds},(_,i)=>stats(all.filter(a=>a[0]===i).map(v=>v[3])))
       const separate=blocks.map(([scene],i)=>{
          const t=all.filter(q=>q[2]===i)
          return {scene,...stats(t.map(q=>q[3])),callMax:Math.max(...t.map(v=>v[4])),triMax:Math.max(...t.map(v=>v[5]))}
       })
       group.editions.push({edition:k,all:stats(all.map(v=>v[3])),laps,separate})
    }
    save()
    console.log('Camera path',name,digest(group.path),group.editions.map(w=>w.all.hz))
 }
 result.ok=true
 save()
}
main().catch(e=>{save();console.error(e);process.exitCode=1})
