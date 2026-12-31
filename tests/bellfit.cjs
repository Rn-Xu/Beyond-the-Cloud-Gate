const fs=require('node:fs'),assert=require('node:assert/strict')
const compact=process.argv.includes('--compact')
require('./browser.cjs')(async page=>{
 await page.evaluate(require('./geometry.cjs'))
 const report=await page.evaluate(()=>{
  const {w,T,j}=dev,{moving,clapper,castings,axle,animate,peal,echo}=w.bellProps
  const position=clapper.position,hammer=clapper.children[0]
  let deflect=0,body=0,abrupt=0,change=0,quiet=0
  const sample=(dt,prev,clock)=>{
    animate(dt,.6,prev,clock)
    const a=moving.rotation.z,b=clapper.rotation.z
    deflect=Math.max(deflect,Math.abs(b));body=Math.max(body,Math.abs(a))
    if(dt===9)quiet=Math.max(quiet,Math.abs(a),Math.abs(b))
    return [a,b,peal.rotation.z]
  }
  let past,count=0
  for(let i=0;i<=1080;i++){
    const pose=sample(i/120,100,i/120)
    if(i)for(let k=0;k<2;k++)change=Math.max(change,Math.abs(pose[k]-past[k]))
    past=pose;count++
  }
  const gaps=[1.401,1.58,2.116,2.32,3.277,4.642,5.741,6.25,7.119,8.75]
  for(const s of gaps){
    j.t=57;j.resetEvents();j.wake(1);j.t+=s
    const before=sample(s,100,j.t)
    j.wake(1)
    const old=w.nodes[1].previousStrike
    if(old!==57)throw Error('previous peal was discarded')
    const after=sample(0,j.t-old,j.t)
    for(let k=0;k<3;k++)abrupt=Math.max(abrupt,Math.abs(before[k]-after[k]))
    for(let i=1;i<=180;i++){sample(i/120,s+i/120,j.t+i/120);count++}
  }
  // A high-resolution bound at the analytic first extremum of the damped
  // sine. A convex crossfade of successive peals cannot exceed either one.
  for(const hz of [3.263,4.012])sample(Math.atan(hz/.596)/hz,100,0)
  function rotate(fixed,rotor,offset,peak,limit){
     const sweep=measureTriangles(fixed,rotor),M=new T.Matrix4()
     let closest=Infinity,contact,angle,collisions=0,samples=0,bound=Infinity
     const dist=x=>{
       M.makeRotationZ(x).setPosition(offset)
       const result=sweep.at(M,limit)
       if(result.distance<closest){closest=result.distance;contact=result.met;angle=x}
       collisions+=result.hits;samples++
       return result.distance
     }
     dist(peak);dist(-peak)
     // Every point moves by <= radius * angular step. Certify an interval
     // only if its farthest possible movement is smaller than the observed
     // separation from the other mesh. Stop immediately on a surface cut.
     function visit(x,h){
       if(collisions||samples>700)return
       const gap=dist(x),margin=gap-h*sweep.radius
       if(margin>.00015||h<.000005){bound=Math.min(bound,margin);return}
       visit(x-h*.5,h*.5);visit(x+h*.5,h*.5)
     }
     visit(0,peak)
     return {...sweep.stats(),closest,angle,contact,samples,bound,collisions}
  }
  const envelope=Object.values(castings)
  const y=p=>p.bb.max.y
  const striker=rotate(envelope.map(mesh=>({mesh,allow:p=>p.bb.min.y<-.73})),
     [{mesh:hammer,allow:p=>p.bb.min.y<=-.229}],position,deflect,.073)
  const eye=rotate(envelope.map(mesh=>({mesh,allow:p=>y(p)>-1.045&&p.bb.min.y<-.316})),
     [{mesh:hammer,allow:p=>y(p)>=-.229}],position,deflect,.018)
  const bearing=rotate([{mesh:axle}],envelope.map(mesh=>({mesh,allow:p=>y(p)>-.648})),
      new T.Vector3(),body,.012)
  return {deflect,body,abrupt,change,quiet,count,gaps,striker,eye,bearing}
 })
 const save='work/remaster/bellfit'+(compact?'-compact':'')+'.json'
 fs.writeFileSync(save,JSON.stringify(report,null,2))
 for(const [part,row] of Object.entries(report))console.log(part,JSON.stringify(row))
 if(process.argv.includes('--check')){
    for(const name of ['striker','eye','bearing']){
       const r=report[name]
       assert(r.closest>.0004&&!r.collisions&&r.bound>0&&r.samples<=700,name)
    }
    assert(report.abrupt<.0001&&report.change<.018&&report.quiet<1e-6,'peal transition')
 }
},{width:940,height:606,mobile:compact})
