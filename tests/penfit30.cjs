// Rotate, reverse and vary a real brush sample. Verify normalized shape,
// time order, world positions and the conservative limits of the flight.
'use strict'
const es=require('esbuild'),T=require('three'),fs=require('node:fs'),assert=require('node:assert/strict')
const contents=`export {tracePlan} from './src/penflight'
export {recogniseStar} from './src/gesture'
export {paperMark} from './src/wish'
export {bank,flightPoint,constellationPose,lampTip} from './src/lampflight'`
const out=es.buildSync({stdin:{contents,resolveDir:process.cwd()},platform:'node',format:'cjs',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true})
const mod={};Function('module','require',out.outputFiles[0].text)(mod,require)
const {tracePlan,recogniseStar,paperMark,bank,flightPoint,constellationPose,lampTip}=mod.exports
const full=process.argv.includes('--long')
const {max,min,cos,sin,PI,hypot}=Math,tau=2*PI
const summary={cases:0,rejected:0,accepted:0,flight:0,reoriented:0,rest:0,desk:0,fallback:0,shape:0,maxError:0,splayed:0,approach:0,align:0,peak:0}
const sample=v=>[sin(tau*v*.4),cos(tau*v*.4)]
const v=new T.Vector3(),z=new T.Vector3(),w=new T.Vector3()
const forward=new T.Vector3(0,0,-1)
for(let sign of [-1,1])for(let k=0;k<5;k++)for(let start of [0,.374]){
 for(let tilt=0;tilt<360;tilt+=full?11:47)for(let ratio of full?[.531,.726,.868,1,1.184,1.326,1.777]:[.588,1,1.102])for(const jitter of [0,.077]){
    const stroke=[]
    const theta=tilt*PI/180,c=cos(theta),s=sin(theta)
    for(let i=0;i<=120;i++){
       const v=start+sign*(i/24+.031*sin(i*tau/120))
       const j=Math.floor(v),q=v-j,a=sample(j+k),b=sample(j+k+1)
       const x=(1-q)*a[0]+q*b[0]+jitter*sin(i*.217)*cos(i*.05)
       const y=(1-q)*a[1]+q*b[1]+jitter*cos(i*.326)*sin(i*.041)
       stroke.push([(x*c-y*s)*ratio,x*s+y*c])
    }
    summary.cases++
    if(!recogniseStar(stroke)){summary.rejected++;continue}
    summary.accepted++
    const mark=paperMark(stroke.map(pair=>new T.Vector3(...pair,0)),forward,false)
    const old=JSON.stringify(mark)
    const plan=tracePlan(mark)
    const normal=ratio>=.849&&ratio<1.22
    if(normal)summary.desk++
    if(!plan){summary.rest++;if(normal)summary.fallback++;continue}
    summary.flight++
    if(plan.angle)summary.reoriented++
    if(plan.splay<1)summary.splayed++
    assert.equal(old,JSON.stringify(mark))
    let dilation=0
    for(let i=0;i<49;i++){
       const a=mark[i],b=mark[(i+11)%49],q=plan.points[i],r=plan.points[(i+11)%49]
       const d=hypot(b[0]-a[0],b[1]-a[1])
       if(!d)continue
       const k=hypot(q[0]-r[0],q[1]-r[1])/d
       if(!dilation)dilation=k
       summary.shape=max(summary.shape,Math.abs(dilation-k))
    }
    const matrix=new T.Matrix4(),dummy=new T.Object3D()
    for(let t=2.598;t<2.924;t+=.0805){
       const frame=constellationPose(t,{})
       dummy.position.set(0,frame.height,frame.z)
       dummy.rotation.set(bank,0,frame.rotation)
       dummy.scale.setScalar(frame.size)
       dummy.updateMatrix()
       for(let i=0;i<5;i++){
          const seed=tau*i*.4,target=lampTip(seed),tip=plan.tips[i]
          summary.peak=max(summary.peak,hypot(tip[0]-target[0],tip[1]-target[1]))
          summary.approach=max(summary.approach,hypot(tip[0]-target[0],tip[1]-target[1])*plan.splay)
          v.set(tip[0],tip[1],0).applyMatrix4(dummy.matrix)
          flightPoint({x:2.184*sin(seed),goal:z,seed,tip,splay:plan.splay},(t-.41-.12*i)/3.69,w)
          summary.align++
          summary.maxError=max(summary.maxError,w.distanceTo(v))
       }
    }
 }
}
const dest='work/reports/trace-response.json'
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync(dest,JSON.stringify(summary,null,1))
console.log(summary)
if(process.argv.includes('--check')){
   assert(summary.desk>100&&summary.fallback===0)
   assert(summary.reoriented>12&&!summary.rest&&summary.peak<=.512&&summary.approach<=.3400001&&summary.shape<1e-11&&summary.maxError<1e-9)
}
