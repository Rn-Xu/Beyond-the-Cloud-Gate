// Walking paths. Distances are in metres, measured along the arc of
// each path. Every flagstone is closed, bevelled and follows the terrain.
import {T,vec,PI,tau,abs,cos,sin,hypot,sqrt,pow,max,min,smooth,clamp,floor,lerp,col,tint,Batch,surface,rng,WHITE} from './base'
import {stagSteps} from './stagpath'
import {weld} from './craft'
import {hollow,linden,lake,area,walkmesh} from './valleystone'
export const paths=[
 [[16.05,-1.13],[14.551,-1.113],[13.036,-.561],[11.635,.002],[9.697,.227],[8.356,.103],[6.331,-.314],[4.678,-.386],[3.037,-.365],[1.024,-.277],[-.652,-.329],[-2.257,-.464],[-3.446,-.797],[-4.106,-1.51],[-4.214,-2.421]],
 [[1.421,.66],[.662,-.034],[.297,-.769],[.161,-1.811],[-.254,-2.957],[-.495,-3.733]],
 [[-4.154,-1.637],[-4.214,-.367],[-4.263,1.535],[-3.82,3.126],[-2.042,5.031],[.774,6.161],[4.922,6.234],[7.724,4.28],[9.626,2.443],[10.066,.19]],
 [[-4.217,-9.497],[-4.138,-11.154],[-4.611,-12.246],[-7.296,-12.091],[-9.437,-9.373],[-10.316,-4.875],[-8.419,-1.097],[-5.661,-.293],[-3.93,.29]]
]
export function belt(points){
 const path=new T.CatmullRomCurve3(points.map(([x,z])=>vec(x,0,z)))
 path.arcLengthDivisions=304
 const length=path.getLength()
 const A=vec(),B=vec()
 function at(d,offset=0){
    const frac=clamp(d/length)
    const spot=path.getPointAt(frac)
    path.getPointAt(clamp(frac-.003),A);path.getPointAt(clamp(frac+.003),B)
    const yaw=Math.atan2(B.x-A.x,B.z-A.z)
    return {x:spot.x+offset*cos(yaw),z:spot.z-offset*sin(yaw),yaw}
 }
 const P=path.getSpacedPoints(Math.ceil(length*5))
 function gap(x,z){
    let distance=4096
    for(let q of P){
       const d=(q.x-x)**2+(q.z-z)**2
       if(d<distance)distance=d
    }
    return sqrt(distance)
 }
 return {P,at,gap,length,path}
}
function bedMap(s){
 // One four-channel terrain field in the local XZ plane. No standalone
 // decal floats over the slope when it is viewed from a grazing angle.
 const size=s.w.compact?768:1280
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#000';ctx.fillRect(0,0,size,size)
 const unit=size/40
 ctx.setTransform(unit,0,0,unit,size/2,size/2)
 ctx.globalCompositeOperation='lighter'
 const texture=new T.CanvasTexture(canvas)
 texture.flipY=false;texture.colorSpace=T.NoColorSpace
 texture.anisotropy=4
 ctx.lineCap=ctx.lineJoin='round'
 function trail(points,width,factor){
    ctx.beginPath()
    ctx.moveTo(points[0].x,points[0].z)
    for(let p of points.slice(1))ctx.lineTo(p.x,p.z)
    for(let i=0;i<11;i++){
       ctx.lineWidth=width*(1.57-.106*i)
       ctx.strokeStyle='rgb('+Math.round(factor*(i<5?14:29))+',0,0)'
       ctx.stroke()
    }
 }
 function soot(points,fade=1,h=.03){
    ctx.beginPath()
    ctx.moveTo(...points[0])
    for(let p of points.slice(1))ctx.lineTo(...p)
    ctx.closePath()
    for(let j=0;j<4;j++){
       ctx.strokeStyle='rgb(0,'+Math.round(49*fade)+',0)'
       ctx.lineWidth=h*(j+1)
       ctx.stroke()
    }
    ctx.fillStyle='rgb(0,'+Math.round(116*fade)+',0)';ctx.fill()
 }
 function ink(x,z,rx,rz,k,channel=2,a=0){
    ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.scale(rx,rz)
    const field=ctx.createRadialGradient(0,0,.01,0,0,1)
    for(let [d,n] of [[0,1],[.287,.971],[.538,.677],[.874,.079],[1,0]]){
       const c=[0,0,0];c[channel]=Math.round(255*n*k)
       field.addColorStop(d,'rgb('+c.join(',')+')')
    }
    ctx.fillStyle=field;ctx.fillRect(-1,-1,2,2)
    ctx.restore()
 }
 const tracks=paths.map(belt)
 tracks.forEach(({P},i)=>trail(P,[1.618,1.319,1.376,1.161][i],[1,.944,.481,.694][i]))
 for(let [x,z,a,h,k] of [[-4.213,-6.179,6.256,5.737,.917],[10.337,-5.859,4.625,3.763,.677],[6.481,-7.98,6.171,2.83,.791]])ink(x,z,a,h,k)
 return {texture,tracks,soot,ink}
}
const shape=(x,h)=>x<0?-pow(-x,h):pow(x,h)
const slates=[0xaca698,0xd5ba94,0xb4b6a6,0x969a8c,0xbab296,0xc1bbab]
function apart(a,b,gap){
 if(abs(a.x-b.x)>1.56||abs(a.z-b.z)>1.56)return true
 for(let shape of [a,b])for(let i=0;i<shape.border.length;i++){
    const [x,z]=shape.border[i],[q,v]=shape.border[(i+1)%shape.border.length]
    const X=z-v,Z=q-x
    let low1=1e3,low2=1e3,high1=-1e3,high2=-1e3
    for(let p of a.border){const k=p[0]*X+p[1]*Z;low1=min(low1,k);high1=max(high1,k)}
    for(let p of b.border){const k=p[0]*X+p[1]*Z;low2=min(low2,k);high2=max(high2,k)}
    if(max(low1-high2,low2-high1)>gap*hypot(X,Z))return true
 }
 return false
}
function flag(s,b,point,width,length,seed,fragment=false){
 const {x,z,yaw}=point
 const rnd=rng(seed)
 const N=fragment?9:18,c=cos(yaw),q=sin(yaw),border=[]
 const power=rnd(.423,.748),lean=rnd(-.097,.096),sides=rnd(-.071,.092)
 const stone=col(slates[floor(rnd(0,slates.length))])
 const profile=[[-.061,.891],[-.012,1.012],[.016,.997],[.034,.973],[.045,.919],[.047,.613],[.048,.226],[.05,0]]
 const points=Array.from({length:N},(_,i)=>[tau*(i+rnd(-.169,.169))/N,rnd(.918,1.039),rnd(-.009,.007)])
 const k=fragment?.628:1
 const ring=surface(N,profile.length-1,(u,v,i,j)=>{
    const [a,f,rough]=points[i%N],[e,r]=profile[j]
    const rad=r*f
    const dx=width*rad*shape(sin(a),power)
    const dz=length*rad*shape(cos(a),power)+lean*dx
    const X=x+c*dx+q*dz,Z=z-q*dx+c*dz
    const Y=s.elevation(X,Z)+(e+rad*rough+sides*dz*.221)*k
    const stain=.86+.17*sin(4.23*X+2.31*Z)+.043*cos(11*Z-9.72*X)
    const lift=[.318,.497,.619,.83,1.092,.923,.894,.918][j]
    if(j===2&&i<N)border.push([X,Z])
    return [X,Y,Z,u,v,stone.clone().multiplyScalar(stain*lift)]
 })
 const flag={x,z,yaw,width,length,border,fragment}
 if(s.soil.slates.some(other=>!apart(other,flag,.012)))return
 if(s.soil.track.gap(x,z)<1.755&&border.some(([X,Z])=>s.soil.track.gap(X,Z)<.886))return
 b.add(weld(ring,N),WHITE,22)
 s.soil.soot(border,fragment?.626:1,fragment?.018:.031)
 s.soil.slates.push(flag)
}
export function summerPath(s){
 const land=bedMap(s),{tracks}=land,roll=rng(6294)
 s.soil=land;land.slates=[]
 land.track=belt([...stagSteps,stagSteps[0]])
 const chips=[]
 const b=new Batch(),small=s.b.detail
 for(let k of [0,1,3]){
    const route=tracks[k],main=k===0
    let d=main?.655:k===3?1.662:1.617
    for(let i=0;i<61;i++){
       const l=roll(.432,.746)*(main?1:.853)
       if(d+l*.5>route.length-(main?.963:k===1?.711:2.56))break
       const {x,z,yaw}=route.at(d)
       const w=roll(.756,1.182)*(main?1:.795)
       const a=yaw+roll(-.081,.087)
       const count=i%5===1||i%7===3?2:1
       const left=roll(-.26,.146)
       const lane=roll(-.094,.114)
       for(let j=0;j<count;j++){
          const t=count===1?0:j?.243+left*.489:-.243+left*.489
          const offset=w*t+lane
          const span=w*(count===1?.451:j?.219-left*.47:.219+left*.47)
          const peg={x:x+cos(a)*offset,z:z-sin(a)*offset,yaw:a}
          if(k!==3||area(peg.x,peg.z)>5.34)flag(s,b,peg,span,l*.418,roll(110,89923))
       }
       if(roll()<.793){
          const edge=roll()<.5?-1:1
          for(let j=0;j<3;j++){
             const p=route.at(d+roll(-.18,.175),edge*(w*.531+roll(.113,.37)))
             if(area(p.x,p.z)<4.19||lake(p.x,p.z)<4.547)continue
             p.yaw+=roll(0,tau)
             const r=roll(.031,.104)
             chips.push([p,r,r*roll(.627,1.089),roll(100,9913)])
          }
       }
       d+=l+roll(.019,.16)
    }
 }
 for(let chip of chips)flag(s,small,...chip,true)
 land.mesh=walkmesh(s,b,'入林径 · 旧青石')
 land.texture.needsUpdate=true
}
