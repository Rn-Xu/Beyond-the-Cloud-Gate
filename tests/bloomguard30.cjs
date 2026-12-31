// Low-level approaches to a real, moving lotus. No islands or helpers to
// catch the sword here. The foreground is the three levels of petalMirror.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),es=require('esbuild')
const flag=k=>process.argv.includes('--'+k),label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'bloomguard'
const src=`import {T,vec} from './src/base'
import {buildClearance} from './src/clearspace'
import {Journey,blocked} from './src/flight'
import {brushRoute} from './src/inkroad'
const w={scene:new T.Scene(),maps:{glow:null},time:{value:0},dark:{value:1},actors:[],floors:[],blocks:[],nodes:[],sound:{event(){}}}
const j=w.journey=new Journey(w)
const r=w.realm={message(){},has:k=>k==='awaken',tick(){},obtain(){},save(){},draft:-200}
w.collision=buildClearance(w)
const road=brushRoute(w)
const path=Array.from({length:49},(_,i)=>[Math.round(127.5+122*Math.sin(i*Math.PI/24)),Math.round(127.5-37*Math.sin(i*Math.PI/16))])
const root=road.art.nodes[0]
function start(top=1){
   j.at(0);j.t+=91;j.mode='play';j.yaw=j.goalYaw=j.pitch=j.goalPitch=0;j.arm=j.flight=1;j.fly=true;j.vel.set(0,0,0)
   j.floor=null;j.vr=false;j.liftAt=-80
   r.openSky=top;r.routeInk=path.slice();road.sync()
}
export {T,w,j,r,road,root,start,blocked,buildClearance}`
const f=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}}).outputFiles[0].text
const mod={};Function('module','require',f)(mod,require)
const {T,w,j,r,road,root,start,blocked,buildClearance}=mod.exports
const long=flag('long')
const {sin,cos,min,max,hypot,PI}=Math,A=root.pos,P=j.pos,last=P.clone()
const info={rides:0,through:0,stuck:0,wrong:0,stopped:0,inside:0,launch:0,frames:0,skirt:0,
    openBelow:0,passed:0,peak:0,jump:0,fallThrough:0,steps:0,probes:0,margin:1,rays:0,hull:0,disk:0,shade:0,bad:[]}
const bad=(k,x)=>{if(info.bad.length<12)info.bad.push([k,...x]);info[k]++}
const hz=long?[30,60,90,15]:[60]
const num=long?12:4
const origin=P.clone(),v=P.clone()
const inside=()=>!!blocked(w,P.x,P.y,P.z,false)
start()
P.copy(A)
road.art.show({t:j.t,pos:P},0,true,1,1,0xffee22)
const shell=buildClearance({masonry:[root.bloom]}),look=new T.Vector3()
info.triangles=shell.stats.triangles
function checkBody(x,y,z){
   if(Math.abs(y-A.y+1.65)>3.8||Math.hypot(x-A.x,z-A.z)>3.88)return 1
   info.probes++
   return shell.body(x,y,z,false,false,.245)
}
for(const fps of hz)for(let i=0;i<num;i++){
 const a=PI*2*(i+.172)/num,c=cos(a),s=sin(a)
 for(let y of [-2.548,-2.316,-1.696,-.588,.114,1.682,-4.837]){
    start()
    origin.copy(A);origin.y-=1.65
    P.set(A.x+s*5.27,A.y+y,A.z+c*5.27)
    j.yaw=j.goalYaw=-a
    const dt=1/fps,boost=i%2===0
    let air=1,worst
    for(let k=0;k<fps*1.169;k++){
       last.copy(P);j.advance(dt,{f:1,boost})
       const speed=P.distanceTo(last)*fps
       info.frames++;info.peak=max(info.peak,speed)
       if(inside())bad('stuck',[y,i,k])
       // A path can slide underneath the rim or around the side, so the
       // endpoint alone cannot determine if a passage was through metal.
       const sub=Math.max(1,Math.ceil(last.distanceTo(P)/.091))
       for(let n=1;n<=sub;n++){
          look.lerpVectors(last,P,n/sub)
          const gap=checkBody(...look.toArray())
          if(gap<air){air=gap;worst=look.clone().sub(A).toArray()}
       }
       if(P.distanceTo(origin)<.156)info.inside++
       if(P.y<origin.y+.04&&P.y>origin.y-.39&&hypot(P.x-A.x,P.z-A.z)<2.213)info.fallThrough++
    }
    const dot=(P.x-A.x)*s+(P.z-A.z)*c
    info.margin=min(info.margin,air)
    if(air<.158)bad('through',[fps,i,y,air,worst])
    if(y>0||y< -4){
       if(dot>-.018)bad('wrong',[i,y,dot])
       else info.passed++
    }else if(dot<.11)info.skirt++
    else info.stopped++
    info.rides++
 }
 for(let y of [-3.165,-1.817,-1.107,-.766,-.304,.062,.516]){
    start(0)
    P.set(A.x+.18*s,A.y+y,A.z+.18*c)
    j.vel.set(0,0,0)
    j.advance(1/fps,{})
    if(y<-.27&&r.openSky)info.openBelow++
    for(let k=0;k<fps;k++){
       last.copy(P);j.advance(1/fps,{})
       if(inside())info.inside++
       info.jump=max(info.jump,P.distanceTo(last))
    }
    if(y>0){
       if(r.openSky===1&&!root.disc.off)info.launch++
       else bad('wrong',[i,y,r.openSky])
    }
    info.steps++
 }
}
start()
const prop={obj:new T.Object3D(),center:new T.Vector3(),radius:new T.Vector3(.034,.067,.023)}
for(let k=0;k<num;k++)for(let r0 of [0,.324,.967,1.566,2.025,2.261,3.801]){
 const a=k*PI*2/num,c=cos(a),s=sin(a)
 const x=A.x+r0*s,z=A.z+r0*c
 v.set(0,-4,0)
 const ratio=w.collision.cast(x,A.y,z,v,1,0)
 if(r0>3.76){if(ratio<1)info.shade++;continue}
 if(ratio>.42||ratio<.401)bad('disk',[k,r0,ratio])
 P.set(x,A.y,z)
 prop.obj.position.copy(P).add(v);prop.obj.updateMatrixWorld(true)
 const limit=w.collision.limitBox(P,prop,1)
 if(limit<.427&&limit>.249)info.hull++
 info.rays++
}
if(flag('rejoin')){
   info.rejoin=info.stall=info.peakTime=info.bump=0
   for(const vr of [false,true])for(const rate of long?[30,60,90]:[60])for(let i=0;i<num;i++)for(const offset of [0,1.736,3.498,4.291]){
      start()
      const a=2*PI*(i+.245)/num
      P.set(A.x+offset*sin(a),A.y-(offset===0?4.025:offset<2?3.587:2.872),A.z+offset*cos(a))
      j.vr=vr
      if(offset&&long)j.vel.set(-sin(a)*(vr?2:6),-.073,-cos(a)*(vr?2:6))
      const task=road.focus()
      assert(task?.key==='road-join',task?.key??'missing')
      task.use()
      let done=false,dt=1/rate,n=0
      for(;n<rate*14;n++){
         last.copy(P)
         j.advance(dt,{})
         if(inside())info.inside++
         if(r.openSky>=2){done=true;break}
         if(!road.piloting)break
         if(P.distanceTo(last)>dt*(vr?5.32:10.435))info.bump++
      }
      if(!done)bad('stall',[+vr,rate,i,offset,n,road.cursor,P.clone().sub(A).toArray().map(x=>+x.toFixed(3))])
      info.peakTime=max(n*dt,info.peakTime)
      info.rejoin++
   }
}
console.log(JSON.stringify(info))
fs.mkdirSync('work/reports',{recursive:true});fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(info,null,2))
if(flag('check'))assert(!info.stall&&!info.bump&&!info.wrong&&!info.stuck&&!info.through&&!info.disk&&!info.openBelow&&!info.inside&&!info.shade&&!info.fallThrough&&info.hull===info.rays&&info.jump<.028)
