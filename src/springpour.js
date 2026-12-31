// The ewer emits an unbroken thread. Each section moves from the nozzle
// at its own release time. Its speed increases under gravity, narrowing
// the strand and determining when its volume reaches the tea bowl.
import {T,PI,tau,half,sin,cos,abs,sqrt,min,max,floor,lerp,clamp,smooth,vec} from './base'
import {receiving as cup,kettleAt as home,inner,teaRadius,bowlLip} from './springtray'
import {nozzle} from './springpot'
export const pourStart=.969,pourEnd=2.614,rest=3.742
const g=9.81,N=384,span=(pourEnd-pourStart)/N
export const bottom=cup.y+inner[0][0],full=cup.y+.0816
export function capacity(y){
 let V=0
 for(let i=1;i<inner.length&&y>inner[i-1][0]+cup.y;i++){
   const [ya,r]=inner[i-1],h=min(y,inner[i][0]+cup.y)
   const l=teaRadius(h)
   V+=PI*(r*r+l*l+r*l)*(h-ya-cup.y)/3
 }
 return V
}
const capacityFull=capacity(full)
function height(V){
 let y=bottom,h=full
 for(let k=0;k<21;k++){
   const t=.5*(y+h)
   if(capacity(t)<V)y=t
   else h=t
 }
 return .5*(y+h)
}
const velocity=t=>.946-.119*smooth(t,1.46,2.67)+.018*sin(8.83*t)
const flux=t=>smooth(t,pourStart,1.143)*(1-smooth(t,2.368,pourEnd))*(1.+.024*sin(t*14.3))
function trajectory(out,t){
 const tilt=(.864+.164*smooth(t,.836,2.71))*smooth(t,.462,1.045)*(1.-smooth(t,2.599,3.086))
 const C=cos(tilt),S=sin(tilt),co=cos(tilt+nozzle.phi),si=sin(tilt+nozzle.phi)
 const m=smooth(t,.061,.824)*(1-smooth(t,2.763,rest))
 const rise=smooth(t,.018,.713)*(1-smooth(t,2.874,rest))
 const h=.373+.049*smooth(t,1.001,2.742)+.0081*sin(t*6.379)
 const X=lerp(.398,.351,smooth(t,.998,2.653))+.006*sin(t*8.639)
 const adjust=smooth(t,.726,pourStart)*(1.-smooth(t,pourEnd,2.899))
 const motion=smooth(t,pourStart,1.319)
 const u=clamp((t-pourStart)/span,0,N),k=floor(u)
 const height=k===N?full:lerp(fillAt[k],fillAt[k+1],u-k)
 const delta=nozzle.x*C-nozzle.y*S,dy=h+nozzle.y*C+nozzle.x*S-height
 const vy=velocity(t)*si,travel=(vy+sqrt(vy*vy+2*g*max(0,dy)))/g
 const aim=cup.x-co*velocity(t)*travel-delta+.0073*sin(7.623*t)*motion
 out.x=lerp(home.x,lerp(X,aim,adjust),m)
 out.y=lerp(home.y,h,rise);out.z=lerp(home.z,cup.z+.0062*sin(t*6.213)*motion,m)
 out.a=tilt
 out.px=out.x+nozzle.x*C-nozzle.y*S
 out.py=out.y+nozzle.y*C+nozzle.x*S
 out.pz=out.z
 out.vx=co*velocity(t);out.vy=si*velocity(t)
 return out
}
const e={},packet=new Float64Array(N+1),splashAt=new Float64Array(N+1)
const fillAt=new Float64Array(N+1)
for(let k=0;k<N;k++){
 const t=pourStart+(k+.5)*span
 packet[k+1]=packet[k]+span*velocity(t)*flux(t)*PI
}
const radiusSquared=capacityFull/packet[N]
for(let k=0;k<=N;k++){
 packet[k]*=radiusSquared
 fillAt[k]=height(packet[k])
}
fillAt[0]=bottom
for(let k=0;k<=N;k++){
 const t=pourStart+k*span,y=fillAt[k]
 trajectory(e,t)
 splashAt[k]=t+(e.vy+sqrt(e.vy*e.vy+2*g*(e.py-y)))/g
}
export const teaReady=splashAt[N]
export const volumeML=capacityFull*1e6
function first(t){
 let a=0,b=N
 if(t<splashAt[0])return 0
 if(t>=splashAt[N])return N
 while(b-a>1){
   const k=(a+b)>>1
   if(splashAt[k]>t)b=k
   else a=k
 }
 return a+clamp((t-splashAt[a])/(splashAt[b]-splashAt[a]))
}
export function fill(t){
 const k=first(t),i=floor(k)
 return k>=N?full:lerp(fillAt[i],fillAt[i+1],k-i)
}
export function pouring(t,out={}){
 trajectory(out,t)
 const k=first(t)
 out.h=fill(t)
 out.flow=t>=pourStart&&t<teaReady
 out.touch=t>=splashAt[0]&&t<teaReady
 out.oldest=pourStart+k*span
 out.youngest=min(pourEnd,t)
 return out
}
export function particle(b,t,r={}){
 trajectory(r,b)
 const life=max(0,t-b),vy=r.vy-g*life
 const speed=sqrt(vy*vy+r.vx*r.vx)
 r.wx=r.px+life*r.vx;r.wy=r.py+life*(r.vy-.5*g*life);r.wz=r.pz
 r.tx=r.vx/speed;r.ty=vy/speed
 r.radius=sqrt(radiusSquared*flux(b)*velocity(b)/speed)
 return r
}
export function teaAudit(){
 let last=0,worst=0,margins=[],monotonic=0,entrance=1,px=1
 for(let i=0;i<=N;i++){
    const t=pourStart+i*span,hit=splashAt[i],p=particle(t,hit)
    const d=Math.hypot(p.wx-cup.x,p.wz-cup.z)
    worst=max(worst,d)
    margins.push(teaRadius(fillAt[i])-p.radius-d)
    if(last>hit)monotonic++
    last=hit
    const top=t+(p.vy+sqrt(p.vy*p.vy+2*g*(p.py-bowlLip)))/g
    const a=particle(t,top)
    entrance=min(entrance,teaRadius(bowlLip)-a.radius-Math.hypot(a.wx-cup.x,a.wz-cup.z))
    px=min(px,nozzle.r-sqrt(radiusSquared*flux(t)))
 }
 return {monotonic,worst,inside:min(...margins),entrance,px,capacity:volumeML,first:splashAt[0],last:splashAt[N],clear:bowlLip-full}
}
