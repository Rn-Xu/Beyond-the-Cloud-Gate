'use strict'
// Repeatable in-engine study. All props and actual shading remain enabled.
// Close poses are model inspection points. Record body clearance separately.
const fs=require('node:fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr')
const file=process.env.LAB_FILE||'work/lab.html'
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
const hash=q=>require('node:crypto').createHash('sha256').update(q).digest('hex')
const dest='work/review/'+label
assert(!fs.existsSync(dest)&&/^[A-Za-z0-9_-]+$/.test(label||''))
fs.mkdirSync(dest,{recursive:true})
const W=xr?2016:mobile?393:1920,H=xr?1104:mobile?852:1080
// Outside the table edge. Twelve additional viewpoints of the served
// fruit, the rim binding, the celadon relief and the raised lid.
// Magnification is for monitor inspection only. Both IWER projections
// remain native throughout. The player walk is recorded separately.
const counter=[["herbs",-0.828,1.857,1.458,2.002,1.419,-0.021,1,1,0],["stand",0.168,1.854,0.647,2.06,1.375,0.034,1,1,0],["tray",0.994,1.79,0.904,1.997,1.235,0.461,1.62,1.1,0],["weft",0.9,1.496,0.556,1.975,1.233,0.491,2.95,1.47,0],["rim",1.112,1.492,1.032,1.965,1.179,0.599,4.11,1.943,0],["stalk",1.246,1.636,0.557,1.997,1.338,0.485,4.29,2.237,0],["skin",1.198,1.491,0.218,1.998,1.327,0.487,5.33,2.57,0],["slope",1.158,1.63,0.032,2.022,1.226,0.489,2.309,1.279,0],["kettle",1.087,1.54,-0.202,2.078,1.404,-0.521,1.709,1.055,0],["incise",1.181,1.523,-0.625,2.075,1.467,-0.524,2.208,1.392,0],["lid",1.302,1.779,-0.815,2.061,1.628,-0.515,3.112,1.604,0],["steam",0.093,1.753,-0.395,2.063,1.502,-0.138,1.417,1,1]].map(([key,x,y,z,X,Y,Z,big,small,night])=>
 [key,Math.atan2(x-X,z-Z),Math.hypot(x-X,z-Z),y,Y,night,X,Z,xr?1:mobile?small:big])
const only=process.argv.includes('--counter-only')
const path=only?counter:[
// id, angle, distance, eye elevation, aim elevation, night
 ['entrance',0,4.39,1.856,2.277,0],
 ['table',-.72,2.064,1.854,2.413,0],
 ['look',.209,1.416,1.854,3.094,0],
 ['nook',1.018,1.227,2.791,3.061,1],
 ['front',0,1.286,3.04,3.04,0],
 ['quiet',-.207,1.375,2.817,3.066,1],
 ['crown',1.176,.769,3.483,3.334,0],
 ['thread',.26,.644,2.602,2.655,1],
 ['silk',-.044,.601,3.088,3.136,0],
 ['leaf',.73,.612,3.157,3.126,1],
 ['rear',Math.PI,1.122,3.056,3.051,1],
 ['under',1.32,.454,1.854,2.99,0],
 ['side',Math.PI*.5,1.117,3.051,3.087,0],
 ['dusk',Math.PI*1.508,1.275,2.88,3.03,1],
 ['bridge',.296,2.606,1.854,2.628,1],
 ['panel',.266,.511,3.146,3.146,0],
 ...Array.from({length:16},(_,i)=>['round'+i,i*Math.PI/8,1.245,3.01,3.03,0]),...counter
]
require('./browser.cjs')(async p=>{
 const facts=await p.evaluate(()=>{dev.j.start('play');return dev.w.stag.s.bore.toArray()})
 if(xr){
    await p.waitForFunction(()=>document.body.dataset.xr==='ready')
    await p.evaluate(()=>{
       device.position.set(0,1.62,0);device.primaryInputMode='hand'
       device.hands.left.position.set(-.226,1.281,-.369);device.hands.right.position.set(.23,1.294,-.439)
    })
    await p.locator('#vrBtn').click()
    await p.waitForFunction(()=>document.body.classList.contains('vr'))
 }
 await p.evaluate(({xr})=>{
   const {w,T,draw,j,blocked}=dev
   const gl=w.renderer.getContext(),s=w.stag.s.bore
   let pending=null
   function view(ms,frame){
      if(!pending)return
      const it=pending
      try{
       if(xr&&(!frame||!w.vr.collect(frame,1/40)||!j.vr))return
       const [label,a,r,y,h,night]=it.q
       j.pos.set(s.x+(it.q[6]||0)+r*Math.sin(a),s.y+y,s.z+(it.q[7]||0)+r*Math.cos(a))
       if(!xr){w.eye.zoom=it.q[8]||1;w.eye.updateProjectionMatrix()}
       j.yaw=j.goalYaw=-a
       j.pitch=j.goalPitch=Math.atan2(h-y,r)
       j.t=xr&&it.tick<2?2.318+it.tick:12.318
       j.flight=j.arm=0;j.fly=false
       w.sky.set(!!night,0)
       if(xr&&!it.tick)w.vr.realign(j.yaw)
       const stat=draw()
       if(++it.tick<(xr?4:2)){
          if(!xr)requestAnimationFrame(view)
          return
       }
       const cams=xr?w.renderer.xr.getCamera().cameras:[w.eye]
       const xyz=j.pos.toArray(),eyes=cams.map(c=>({world:c.matrixWorld.toArray(),projection:c.projectionMatrix.toArray()}))
       const r0={label,xyz,zoom:xr?1:w.eye.zoom,caption:xr&&w.vr.state.hint,at:[j.yaw,j.pitch],t:j.t,night:w.dark.value,eyes,dim:xr?w.vr.state.dim:0,blocked:!!blocked(w,...xyz,true),
          space:w.collision.body(...xyz,false,true,.22),W:gl.drawingBufferWidth,H:gl.drawingBufferHeight,calls:stat.calls,triangles:stat.triangles,
          error:gl.getError(),jpeg:w.renderer.domElement.toDataURL('image/jpeg',.961).split(',')[1]}
       pending=null;it.resolve(r0)
      }catch(e){pending=null;it.reject(e)}
   }
   window.surveyLamp=q=>new Promise((resolve,reject)=>{
      pending={q,tick:0,resolve,reject}
      if(!xr)requestAnimationFrame(view)
      else{
         const pitch=.5*Math.atan2(q[4]-q[3],q[2])
         device.quaternion.set(Math.sin(pitch),0,0,Math.cos(pitch))
      }
   })
   if(xr)w.renderer.setAnimationLoop(view)
 },{xr})
 const rows=[]
 for(const q of path){
    const {jpeg,...row}=await p.evaluate(q=>window.surveyLamp(q),q)
    const data=Buffer.from(jpeg,'base64')
    assert(data.length>5000&&!row.error&&row.eyes.length===(xr?2:1)&&row.W===W&&row.H===H&&row.night===q[5])
    fs.writeFileSync(dest+'/'+row.label+'.jpg',data,{flag:'wx'})
    row.sha=hash(data);rows.push(row)
 }
 const log=xr?await p.evaluate(()=>window.xrLog):[]
 if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
 const result={page:hash(fs.readFileSync(file)),driver:hash(fs.readFileSync(__filename)),mobile,xr,W,H,origin:facts,rows,log}
 fs.writeFileSync(dest+'/report.json',JSON.stringify(result),{flag:'wx'})
 assert(rows.length===(only?12:44)&&!log.length)
 console.log('Tree lantern',rows.length,W,H,'blocked',rows.filter(q=>q.blocked||q.dim>.002).map(q=>q.label),'minimum',Math.min(...rows.map(q=>q.space)))
},{file,mobile,width:W,height:H,secure:xr,init:xr?require('./rig.cjs'):''}).catch(e=>{console.error(e);process.exitCode=1})
