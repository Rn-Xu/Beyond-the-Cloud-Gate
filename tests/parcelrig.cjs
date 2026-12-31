// Geometry harness. Canvas painting is stubbed; dynamic topology, bearings,
// object matrices and clocks use the same functions as the interactive app.
const es=require('esbuild')
const source=`import {T,Batch,vec,group,PI} from './src/base'
import {sightAngle} from './src/bowview'
import {ritual} from './src/constellation'
import {steamer} from './src/kilnware'
import {riceBatch} from './src/mooncakes'
import {spiritHand} from './src/hands'
export function stage(compact){
 const scene=new T.Group(),times={},pos=vec(0,2.048,-6.2)
 const eye=new T.PerspectiveCamera(compact?78:61,compact?.46:1.775,.052,875)
 const j={pos,zoom:0,mode:'play',pitch:-.193,yaw:0,t:0}
 const w={scene,journey:j,eye,actors:[],ao:{stations:Array.from({length:5},(_,i)=>vec(i,1,-11))},masonry:[],compact,time:{value:0},maps:{glow:null},dark:{value:1},sound:{event(){}}}
 const r=w.realm={message(){},has:k=>times[k]!=null,elapsed:k=>times[k]==null?1e4:j.t-times[k],obtain:k=>{times[k]=j.t}}
 const arm=spiritHand(scene,false);w.keeper={hand:{arm}}
 const s={w,p:scene,b:new Batch(),pad(){},solid(){},data:{id:-4}}
 s.b.detail=new Batch();s.b.contact=()=>{}
 const p=group(scene,-7.406,.231,.318)
 p.rotation.y=PI/2
 const food=riceBatch(w,p),cage=steamer(p,w)
 w.kitchen={p,food,cage}
 ritual(s)
 const {carry}=w.marketRite
 const offer=w.interests.find(a=>a.key==='altar')
 const grip=vec()
 w.vr={active:true,viewpoint:pos,servingPoint:o=>{o.copy(grip);return true}}
 function tick(t){
    w.time.value=j.t=t;eye.position.copy(pos)
    eye.rotation.set(j.pitch,-j.yaw,0,'YXZ');eye.updateMatrixWorld()
    arm.root.visible=false
    for(let f of w.actors)f({t,pos,eye})
    food.bake(4,4,r.has('buns')?r.elapsed('buns'):0,3)
    cage.open(4)
    carry.draw({t,pos})
    scene.updateMatrixWorld(true)
 }
 function basket(phi=0,d=1.559,vr=false){
    times.buns=times.offering=null
    j.vr=vr
    pos.copy(carry.origin).add(vec(d*Math.cos(phi),.475,d*Math.sin(phi)))
    j.yaw=-PI/2+phi;j.pitch=-.21;tick(-.1)
    grip.copy(pos).add(vec(-.323,-.336,.141))
    times.buns=0
    tick(0)
 }
 function altar(phi=0,d=2,vr=false,dy=-.355,aim=null){
    times.buns=0;times.offering=null
    j.vr=vr
    j.yaw=-phi;j.pitch=-.21
    pos.set(d*Math.sin(phi),aim?.eye??2.053,-8.218+d*Math.cos(phi))
    if(aim){j.yaw+=aim.yaw||0;j.pitch=Math.atan2(aim.level-pos.y,d)+(aim.pitch||0)}
    grip.set(-.17,dy,-.22).applyAxisAngle(vec(0,1,0),phi).add(pos)
    tick(10)
    offer.use(r,j)
 }
 return {T,w,j,r,pos,scene,cage,food,grip,arm,basket,altar,tick,sightAngle}
}`
const bundle=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const document={createElement:()=>({getContext:()=>new Proxy({},{get:(s,p)=>p.toString().includes('Gradient')?()=>({addColorStop(){}}):()=>{}})})}
const scope={}
Function('module','document','Path2D',bundle)(scope,document,class{})
module.exports=scope.exports.stage
