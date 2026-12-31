// Independent of rendering. For both orientations, stroke across the
// parametric facial sections, sampling the full hand including fingertips.
// This is a geometric approximation, not a headset test.
const es=require('esbuild')
globalThis.grid={}
Function('window',require('./contact-grid.cjs'))(globalThis.grid)
globalThis.Path2D=class{}; const context=new Proxy({}, {get:(obj,name)=>name in obj?obj[name]:()=>{}});globalThis.document={createElement:()=>({getContext:()=>context})}; 
const contents=`import * as T from 'three';import {vec} from './src/base';

import {roam} from './src/roam';import {immortalStag} from './src/jiuqiu';import {fallow} from './src/stagpath';import {meadow} from './src/valleystone';import {cheek} from './src/doeface';import {orchardHand} from './src/begift'
const p=new T.Group(),j={mode:'play',t:10.13,pos:vec(-3.872,2.034,.527),vel:vec(),arm:0,speed:0,pitch:0,yaw:0,step:0},pos=j.pos
const w={journey:j,scene:p,sight:()=>1,collision:{body:()=>1},eye:{aspect:1.78}},s={elevation:meadow,w,p},model=immortalStag()
p.add(model.root);model.root.scale.setScalar(.001)
const path=fallow(s,model),life={phase:'nuzzle',elapsed:0,bond:true,held:false,throwTime:1.044,restock:false,greeting:.471}
const stag={s,model,path,life,counter:{picked:new T.Group(),home:vec()}}
const {guard:g,profile:a,move}=stag.driver=roam(stag)
Object.assign(a,{d:24.94,trail:24.94,turn:-.738,nod:.237,eat:0})
const hands=orchardHand(stag)
const touch=hands.arm,geo=touch.geo,posB=geo.attributes.position,cap=touch.sleeve.base,inv=new T.Matrix4(),v=vec()
const f=n=>+n.toFixed(3),fmt=v=>v.toArray().map(f).join(' ')
const step=(dt=.02,look=true)=>{j.t+=dt;life.elapsed+=dt;move(pos,dt);if(look){v.subVectors(g.crown,pos);j.yaw=Math.atan2(v.x,-v.z);j.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))}hands.draw({pos,t:j.t,vr:false});inv.copy(model.mask.head.matrixWorld).invert()}

const report=[],nearest=vec(),nearestAxis=vec()
const initial=vec(-4.215,1.986,.211)
let total=0,deep=0,across=0,close=0,worst=-9999
for(let i=0;i<36;i++){
  Object.assign(a,{d:24.94,trail:24.94,turn:-.738,nod:.237,eat:0})
  pos.copy(initial);life.phase='nuzzle';life.elapsed=0
  const sign=i>=18?-1:1
  a.sign=sign
  if(sign<0) {a.d=28;a.turn=.7}
  step(.022)
  const t=i%18/17*2.014-1.007
  const P=g.crown.clone()
  const theta=Math.atan2(pos.x-P.x,pos.z-P.z)+t
  pos.set(P.x+.632*Math.sin(theta),0,P.z+.632*Math.cos(theta))
  pos.y=meadow(pos.x,pos.z)+1.65
  life.phase='free'
  if(g.test(pos.x,pos.y,pos.z,true))continue
  for(let k=0;k<23;k++)step(.024)
  if(g.crown.distanceTo(pos)>.868||Math.abs(stag.driver.decision.bearing)>1.901||g.test(pos.x,pos.y,pos.z,true))continue
  life.phase='nuzzle';life.greeting=.471+.246*T.MathUtils.smoothstep(stag.driver.decision.range,1.396,1.96);life.elapsed=0
  let gap=150,contact=180,bare=0,work=0,worstTime=0
  for(let q=0;q<38;q++){
    step(.059)
    if(!touch.root.visible)continue
    let min=999,dist
    for(let k=0;k<cap;k++){
      v.fromBufferAttribute(posB,k).applyMatrix4(inv)
      if(v.z< -136||v.z>366||v.y>128||v.y< -119)continue
      dist=Math.abs(v.x)-cheek(v.y,v.z)
      if(dist<min){min=dist;nearest.copy(v)}
    }
    if(min<gap){gap=min;worstTime=life.elapsed;nearestAxis.copy(nearest)}
    if(life.elapsed>.603&&life.elapsed<1.792){contact=Math.min(contact,min);if(min>13)bare++;work++}
  }
  total++;if(gap< -.6)deep++
  if(bare)across++;if(contact<4)close++
  report.push([i,f(gap),f(contact),bare,work,f(worstTime),fmt(nearestAxis)])
}
console.log(JSON.stringify({total,deep,across,close,range:report.map(v=>v[2]).sort((a,b)=>a-b).filter((_,i)=>i===0||i===report.length-1),smallest:report.sort((a,b)=>a[1]-b[1]).slice(0,4)}))
if(total!==36||deep||across||close!==36)throw Error("Hand failed to follow the moving muzzle")`
const out=es.buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,loader:{'.skin':'binary'},write:false,platform:'node',define:{__DEBUG__:'true'}}).outputFiles[0].text
Function(out)()
