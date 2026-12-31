'use strict'
// Fixed starting approach above the eastern terrace. After establishing
// the start and issuing the landing request, use only normal game steps.
// Includes the complete turn, catch, alignment in the case and empty walk.
const fs=require('node:fs'),assert=require('node:assert/strict')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const file=process.env.LAB_FILE||'work/lab.html'
const key=k=>process.argv.find(v=>v.startsWith('--'+k+'='))?.slice(k.length+3)
const label=key('label'),out='work/review/'+label,film=process.argv.includes('--movie')
assert(/^[A-Za-z0-9_-]+$/.test(label||'')&&!fs.existsSync(out))
fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.dataset.xr==='ready')
 await p.evaluate(require('./bladevolume351.cjs'))
 await p.evaluate(require('./cuevolume352.cjs'))
 await p.evaluate(()=>{
   device.position.set(0,1.62,0)
   device.primaryInputMode='hand'
   device.hands.left.position.set(-.226,1.313,-.357)
   device.hands.right.position.set(.226,1.353,-.458)
 })
 await p.locator('#vrBtn').click()
 await p.waitForFunction(()=>document.body.classList.contains('vr'))
 const data=await p.evaluate(film=>new Promise((resolve,reject)=>{
    const {w,j,T,draw,blocked}=dev,r=w.renderer
    const gl=r.getContext()
    const {o,carrier,sheath}=w.blade
    const point=new T.Vector3(),prev=new T.Vector3(),inspect=window.measureBlade351(T)
    const rows=[],photos={}
    if(film)window.railFrames352=[]
    const timeout=setTimeout(()=>reject(Error('Return timed out')),166000)
    let i=-1,begun=false,start,h,previous=false
    const shot=()=>r.domElement.toDataURL('image/jpeg',.95).split(',')[1]
    r.setAnimationLoop((stamp,frame)=>{
      if(!frame||i>=218)return
      try{
         if(!w.vr.collect(frame,1/31)||!j.vr)return
         if(!begun){
            if(!w.cursors.left.hand.root.visible)return
            j.warp(3);j.t=24
            j.yaw=j.goalYaw+=20*Math.PI/12
            w.vr.realign(j.yaw)
            start=j.pos.toArray();h=j.pos.y
            for(let d=0;d<=5;d+=.136){
               if(blocked(w,start[0],start[1]+d,start[2]))break
               h=start[1]+d
            }
            j.pos.y=h;j.fly=true;j.arm=j.flight=1;j.actionTime=-1000
            begun=true
            draw()
            return
         }
         if(i<0){
            if(!j.land(true))throw Error('Cannot land on selected terrace')
            i=0
         }
         // Hold forward while the seated sword finishes moving to the hip.
         // The last 22 samples are after the authored travel to rest.
         j.advance(1/31,i<185?{}:{f:.34})
         const stats=draw()
         const live=carrier.visible,centre=j.pos
         point.set(0,0,.86).applyMatrix4(o.matrixWorld)
         const handle=live?point.toArray():null
         const drift=previous&&live?prev.distanceTo(point):null
         previous=live;prev.copy(point)
         const eyes=r.xr.getCamera().cameras.map(c=>{
            const head=new T.Vector3().setFromMatrixPosition(c.matrixWorld)
            const q=point.clone().project(c)
            const test=inspect(c,carrier,o,sheath)
            return {cue:window.coverage352(c,carrier,o,sheath),head:head.toArray(),ndc:live?q.toArray():null,near:test.near,tri:test.triangles,cuts:test.cross+test.lost}
         })
         if(eyes.length!==2)throw Error('Missing camera')
         const row={i,t:j.t,dock:j.dock,pos:j.pos.toArray(),yaw:j.yaw,pitch:j.pitch,arm:j.arm,flight:j.flight,fly:j.fly,
           motion:j.motion,stow:j.stow,case:live&&sheath.visible,live,handle,drift,reach:carrier.scale.x,eyes,
           delta:live?Math.abs(eyes[0].ndc[0]-eyes[1].ndc[0])*504:null,
           blocked:!!blocked(w,...j.pos.toArray(),true),gl:gl.getError(),calls:stats.calls}
         rows.push(row)
         if([46,66,83,90,96,97,98,99,100,103,111,120,131,146,171,183,185,191,195,196,203,217].includes(i))photos['at'+i]=shot()
         if(film)window.railFrames352.push(photos['at'+i]||shot())
         if(++i===218){
           clearTimeout(timeout)
           resolve({rows,photos,start,h,logs:window.xrLog,view:[gl.drawingBufferWidth,gl.drawingBufferHeight]})
         }
      }catch(e){i=218;clearTimeout(timeout);reject(e)}
    })
 }),film)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
 if(film)data.movie=await require('./railfilm352.cjs')(p,data.view,out,31,218)
 for(const [name,value]of Object.entries(data.photos)){
    const b=Buffer.from(value,'base64')
    assert(b.length>10000)
    data.photos[name]=hash(b);fs.writeFileSync(out+'/'+name+'.jpg',b,{flag:'wx'})
 }
 const {rows:r}=data
 const active=r.filter(v=>v.dock>=0&&v.dock<1&&v.live)
 const inside=e=>e.ndc&&e.ndc.every(v=>Math.abs(v)<1)
 const peak=(q,key)=>q.reduce((a,b)=>a[key]>b[key]?a:b)
 const max=peak(active,'drift')
 const focus=active.filter(q=>q.eyes.every(inside)&&r[q.i-1]?.eyes.every(inside)).map(q=>({i:q.i,change:Math.abs(q.delta-r[q.i-1].delta)}))
 const top=peak(focus,'change')
 const labels=r.flatMap(q=>q.eyes.map(e=>e.cue)).filter(Boolean)
 const summary={cues:labels.length,covers:labels.filter(q=>q.intersections).length,turn:active.length,catch:r.find(v=>v.dock===1)?.i,seat:r.find(v=>v.stow>=.764)?.i,
   last:r.filter(q=>q.live).at(-1)?.i,walk:r.filter(v=>!v.live&&v.i>=185).length,both:focus.length,peakMetres:max.drift,peakFrame:max.i,
   shiftPixels:top.change,shiftAt:top.i,cuts:r.flatMap(q=>q.eyes).reduce((x,y)=>x+y.cuts,0),
   blocked:r.filter(q=>q.blocked).length,emptyMotion:r.at(-1).motion,travel:Math.hypot(...r.at(-1).pos.map((x,k)=>x-r[196].pos[k]))}
 Object.assign(data,{summary,page:hash(fs.readFileSync(file)),driver:hash(fs.readFileSync(__filename)),projection:hash(fs.readFileSync('tests/cuevolume352.cjs')),rig:hash(fs.readFileSync('tests/rig.cjs')),volume:hash(fs.readFileSync('tests/bladevolume351.cjs'))})
 fs.writeFileSync(out+'/report.json',JSON.stringify(data),{flag:'wx'})
 console.log('Return',JSON.stringify(summary))
 assert(!data.logs.length&&r.length===218&&r.every(t=>t.eyes.length===2&&!t.gl&&t.calls>0))
 assert(summary.turn>79&&summary.both>25&&summary.catch>2&&summary.seat>summary.catch&&summary.last>=summary.seat)
 assert(r.slice(196).every(v=>!v.live&&!v.arm&&!v.motion&&!v.fly))
 assert(r.slice(185,196).every(v=>v.motion==='sheathe'&&v.stow>.764&&v.case))
 assert(summary.walk===22&&!summary.emptyMotion&&summary.travel>.1&&!summary.cuts&&!summary.blocked)
 assert(r.every(v=>v.i<=summary.last?v.live:!v.live))
},{file,width:2016,height:1104,secure:true,init:require('./rig.cjs')}).catch(e=>{console.error(e);process.exitCode=1})
