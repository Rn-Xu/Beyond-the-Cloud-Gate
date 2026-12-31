// Integrate Journey with its real sword, InkRoad and petals. Isolate the
// generated seven-disc corridor from the rest of the mountain, so impacts
// can be attributed to a specific flower. Full-world runs are separate.
'use strict'
const fs=require('fs'),es=require('esbuild'),assert=require('node:assert/strict')
const name=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'petalride'
const flag=k=>process.argv.includes('--'+k)
const source=`
import {T,vec} from './src/base'
import {Journey} from './src/flight'
import {brushRoute} from './src/inkroad'
import {paperMark} from './src/wish'
import {buildClearance} from './src/clearspace'
const w={scene:new T.Scene(),maps:{glow:null},time:{value:0},dark:{value:1},actors:[],floors:[],blocks:[],nodes:[],sound:{event(){}}}
const j=w.journey=new Journey(w)
const r=w.realm={guide:'',message(){},has:k=>k==='awaken'||k==='inkroad',tick(){},save(){},obtain(){},draft:-100}
if(${flag('shell')})w.collision=buildClearance(w)
const road=brushRoute(w)
const base={site:-4,x:-84,z:69.49,rx:3.721,rz:3.24,y:26.56}
w.floors.push(base)
function mark(line){
 const nodes=line.map(([x,y])=>vec(x*4,-y*4,0))
 const clean=nodes.map((p,i)=>!i||i===nodes.length-1?p:p.clone().multiplyScalar(.48).addScaledVector(nodes[i-1],.26).addScaledVector(nodes[i+1],.26))
 return paperMark(clean,vec(0,0,-1),false)
}
function begin(data,vr,replay=false){
 j.at(0);j.t+=56;j.mode='play';j.aim(0,0);j.pitch=j.goalPitch=0;j.yaw=j.goalYaw=0
 j.pos.set(-84,28.21,69.448);j.floor=base;j.vr=vr;j.arm=j.flight=0;j.fly=false
 r.openSky=replay?7:0;r.routeInk=data.map(a=>a.slice());road.sync()
 road.focus().use(r,j)
}
export {w,j,r,road,mark,begin,base}
`
const js=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',define:{__DEBUG__:'true'},loader:{'.png':'dataurl','.skin':'binary'}}).outputFiles[0].text
const lib={};Function('module','require',js)(lib,require)
const {w,j,r,road,mark,begin,base}=lib.exports
const {sin,cos,abs,PI,hypot,max,min}=Math
const routes=[s=>[.187*sin(2*PI*s),-.132*sin(3*PI*s)],s=>[.214*sin(6.283*s),-.164*sin(12.566*s)],
   s=>[0,s-.5],s=>[0,.5-s],s=>[s-.5,0],s=>[.27*cos(2*PI*s),.27*sin(2*PI*s)],
   s=>[.592*s-.293,.691*abs(s-.5)-.179],s=>[.08*sin(2*PI*s),.32*sin(4*PI*s+.63)]]
if(flag('long')){
   for(let i=1;i<=14;i++)routes.push(s=>[.161*sin((1+i%4)*PI*s+.961*i),.185*cos((2+i%6)*PI*s+1.83*i)])
}
if(flag('stress'))for(let i=2;i<=16;i++)routes.push(s=>[.006*sin(PI*s*2),.364*cos(i*PI*s+.583*i)])
const stats=[]
function travel(vr,hz,id,replay,nodes){
 begin(nodes,vr,replay)
 const result={vr,hz,id,replay,n:0,length:0,peak:0,jump:0,jolts:0,clip:0,fail:[],minHeight:99,peakAt:null,steps:[]}
 const P=j.pos.clone(),A=P.clone(),V=P.clone()
 const next=()=>hz===0?[.043,.033,.011,.063,.016,.081,.057,.017][result.n%8]:1/hz
 for(let way=0;way<2;way++){
    if(way){
       const f=road.focus()
       if(f?.key!=='road-back'){result.fail.push(f?.key||'no-return');break}
       f.use(r,j)
    }
    const t0=j.t
    for(let k=0;k<50000;k++){
       P.copy(j.pos);V.copy(j.vel)
       const dt=next(),last=r.openSky
       j.advance(dt,{})
       const d=j.pos.distanceTo(P),speed=d/dt
       result.n++;result.length+=d
       if(last!==r.openSky)result.steps.push([r.openSky,j.t-t0])
       const h=j.floor
       const impact=abs(j.pos.y-P.y-j.vel.y*dt)
       if(j.fly&&road.piloting&&impact>.007&&h?.site===-5)result.jolts++
       if(j.fly&&road.piloting&&h?.site===-5){
          const gap=j.pos.y-h.y-1.65
          result.minHeight=min(result.minHeight,gap)
          if(gap<-.017)result.clip++
          result.jump=max(result.jump,impact)
       }
       if(speed>result.peak){
          result.peak=speed;result.peakAt={way,k,t:j.t-t0,index:road.cursor,flower:h?.petal,step:d,impact,from:P.toArray(),to:j.pos.toArray(),vel:j.vel.y,old:V.y}
       }
       if(!j.fly&&!j.arm&&!j.motion&&!road.piloting)break
       if(j.t-t0>200){result.fail.push('timeout'+way);result.endState={p:j.pos.toArray(),v:j.vel.toArray(),dock:j.dock,fly:j.fly,landing:j.landing,leg:road.cursor,goal:road.points[road.cursor]?.toArray(),petal:road.art.nodes.map(q=>q.pos.toArray())};break}
    }
    if(way===0){
       if(r.openSky!==7||j.floor?.petal!==6||j.fly||road.piloting)result.fail.push('missed')
       result.outbound=j.t-t0
    }else {
       if(j.floor!==base||j.fly||road.piloting)result.fail.push('not-home')
       result.return=j.t-t0
    }
    if(result.fail.length)break
 }
 stats.push(result)
}
for(let id=0;id<routes.length;id++){
 const n=id===0?80:126
 const data=mark(Array.from({length:n+1},(_,i)=>routes[id](i/n)))
 for(let vr of [false,true])for(let hz of flag('long')?[60,90,30,15,0]:[60])for(let replay of (flag('replay')?[false,true]:[false])){
    travel(vr,hz,id,replay,data)
 }
}
fs.mkdirSync('work/reports',{recursive:true});fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify(stats,null,1))
for(let vr of [false,true]){
 const arr=stats.filter(q=>q.vr===vr)
 const worst=arr.reduce((x,y)=>x.peak>y.peak?x:y)
 const bad=arr.filter(q=>q.fail.length||q.clip||q.jolts||q.jump>.007||q.peak>(vr?4.9:10.3))
 const total=k=>arr.reduce((n,i)=>n+i[k],0)
 console.log(JSON.stringify({vr,runs:arr.length,steps:total('n'),peak:worst.peak,theater:arr[0].peakAt,largest:worst.peakAt,maxGap:max(...arr.map(q=>q.jump)),jolts:total('jolts'),clips:total('clip'),bad:bad.length,examples:bad.slice(0,4).map(q=>[q.id,q.hz,q.peak,q.clip,q.fail])}))
 if(flag('check'))assert(!bad.length)
}
