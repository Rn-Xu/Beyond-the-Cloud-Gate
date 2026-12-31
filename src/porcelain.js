// Profiles are ordered from foot to lip, measured in units of vessel height.
// The flat bottoms and doubled walls are deliberately visible when held aloft.
import {PI,tau,half,sin,cos,max,min,abs,lerp,smooth,col,vec,WHITE,Batch} from './base'
import {gilt,bronze,wire,malachite,pair,leafRelief,turn} from './craft'
const blue=0x19436c,indigo=0x132e50,milk=0xfff7ce,celadon=0x57c8b3
const initial=[.178,.24,.309,.364,.386,.375,.319,.209,.135,.105,.098,.115,.16]
export const preset=Array.from({length:25},(_,i)=>i%2===0?initial[i/2]:.5*(initial[(i-1)/2]+initial[(i+1)/2]))
export function isPot(profile){
 return Array.isArray(profile)&&profile.length===25&&profile.every(r=>Number.isFinite(r)&&r>=.088&&r<=.469)
}
// Project on the user's vertical writing plane. Neither the drawing speed,
// world coordinates nor a desktop/XR device ID are persisted.
export function contour(points,plane,vr=false,eye=null){
 if(points.length<3)return null
 const rt=vec(-plane.z,0,plane.x).normalize(),up=rt.clone().cross(plane).normalize()
 const a=points.map(p=>[rt.dot(p),up.dot(p)])
 const x=a.map(p=>p[0]),y=a.map(p=>p[1]),width=max(...x)-min(...x),base=min(...y),height=max(...y)-base
 if(!Number.isFinite(width+height)||height<(vr?.076:.31)||width>height*1.687||abs(y.at(-1)-y[0])<height*.692)return null
 if(y.at(-1)<y[0])a.reverse()
 // Both left and right profiles are allowed. Orient the radius using the
 // screen centre. Concave strokes must remain concave, even on a narrow jar.
 const center=(min(...x)+max(...x))*.5,side=eye?center-eye.dot(rt):1
 const sign=side<-.001?-1:1
 let travel=0
 for(let i=1;i<a.length;i++)travel+=abs(a[i][1]-a[i-1][1])
 if(travel>2.03*height)return null
 const range=max(width,.301*height)
 const raw=Array.from({length:25},(_,i)=>{
   const h=base+height*i/24
   let X=a[0][0],gap=Infinity
   for(let s=1;s<a.length;s++){
      const [l,b]=a[s-1],[r,t]=a[s]
      if(t>=h&&b<=h&&t>b){X=lerp(l,r,(h-b)/(t-b));break}
      if(abs(h-t)<gap){X=r;gap=abs(h-t)}
   }
   const normalized=(X-center)*sign/range
   return max(.093,min(.458,.272+.347*normalized))
 })
 // A soft clay tool has a finite width. It smooths corners instead of
 // producing unstable inversions or folded surfaces from hand tremor.
 let profile=raw
 for(let s=0;s<3;s++)profile=profile.map((r,i)=>i===0||i===24?r*.77+profile[i===0?1:23]*.23:r*.418+.291*(profile[i-1]+profile[i+1]))
 return profile.map(r=>Math.round(r*1000)/1000)
}
function radiusAt(profile,h){
 let u=profile[0]
 for(let i=1;i<profile.length;i++){
    const v=profile[i]
    if(h<=v[0]&&v[0]>u[0])return lerp(u[1],v[1],max(0,(h-u[0])/(v[0]-u[0])))
    u=v
 }
 return u[1]
}
// Cobalt curling stems are laid flush to the actual fired section. The
// folded enamel catches a narrow highlight over the cobalt underpainting.
export function brocade(f,rows,h=.365,wide=false,rich=true,ink=blue){
 const rad=y=>radiusAt(rows,y)
 const at=(a,y,w=0)=>{
    const r=rad(y)+w+.0023
    return [r*sin(a),y,r*cos(a)]
 }
 const bloom=wide?.137:.125
 const N=wide?6:4
 const c=ink===blue?indigo:malachite
 for(let i=0;i<N;i++){
   const A=tau*i/N
   const paint=(a,v,z)=>at(A+a*tau/N,h+v*bloom,z)
   if(!rich){
      leafRelief(f,paint,[-.27,-.43],[.27,.46],.097,[ink,c,milk],.092,7,.008)
      leafRelief(f,paint,[.041,-.096],[-.182,.487],.074,[ink,c,wire],.074,6,.006)
      continue
   }
   const bud=i%2===0
   leafRelief(f,paint,[0,-.404],[0,bud?.941:.595],.087,[ink,c,milk],0,11,.013)
   for(const d of pair){
     const side=(u,v,q)=>paint(d*u,v,q)
     leafRelief(f,side,[.007,-.318],[.224,bud?.588:.771],.063,[ink,indigo,0x628fb2],.044,9,.01)
     leafRelief(f,side,[.021,-.316],[.286,.139],.059,[ink,c,milk],-.043,8,.008)
     leafRelief(f,side,[.068,-.617],[.419,-.279],.051,[ink,indigo,wire],.166,8,.008)
     const path=[[.0,-.428],[.132,-.714],[.294,-.628],[.388,.102],[.461,.497],[.526,.346],[.527,.087],[.482,.011]]
     if(d===1)f.tube(c,path.map(([a,v])=>side(a,v,.004)),.009,16,5,.003)
     else f.tube(ink,path.slice(0,5).map(([a,v])=>side(a,v,.003)),.006,9,4,.003)
   }
   f.egg(gilt,...paint(0,-.277,.012),.022,.025,.022,0,8)
 }
 if(!rich)return
 for(let [y,C,w] of [[h-bloom-.012,ink,.008],[h-bloom+.013,gilt,.005],[h+bloom+.021,ink,.009],[h+bloom+.041,wire,.0035]]){
   f.ring(C,0,y,0,rad(y),w,half,0,0,46,5)
 }
}
export function ears(f,rows){
 for(const d of pair){
   const rim=radiusAt(rows,.833),shoulder=radiusAt(rows,.504)
   const join=(x,y)=>[d*x,y,0]
   const cloud=[join(rim-.016,.832),join(.173,.817),join(.232,.873),join(.289,.865),join(.316,.788),join(.28,.683),join(shoulder-.014,.51)]
   f.tube(gilt,cloud,.024,21,7,.036)
   f.tube(blue,cloud.map(([a,b])=>[a,b,.021]),.007,15,5,.007)
   f.ring(gilt,d*.294,.662,0,.081,.013,0,half,0,23,6)
   f.egg(malachite,d*.238,.82,0,.046,.052,.041,0,11)
   f.egg(celadon,d*.238,.832,.022,.036,.038,.029,0,10)
 }
}
export function handThrown(shape,palette=0){
 const B=new Batch()
 const [glaze,white,ink]=[[0x208e8d,0xbdece4,blue],[0x335c96,0x9cc6d9,0x834427],[0xa14e25,0xf9b966,0x5c2323],[0x88302a,0xf8bf94,0x193040]][palette]||[0x208e8d,0xbdece4,blue]
 const bottom=shape[0],lip=shape.at(-1)
 const r=[[.0,0,malachite],[.0,bottom*.877,malachite],[.022,bottom*.993,gilt],[.04,bottom*.958,wire]]
 const rows=shape.map((x,i)=>[.061+.873*i/(shape.length-1),x,col(glaze).lerp(col(white),.142+.751*sin(i*PI/(shape.length-1))**2)])
 turn(B,0,0,0,[...r,...rows,[.961,lip+.012,glaze],[.971,lip+.02,gilt],[.996,lip+.014,wire],[1,lip-.021,white],[.979,lip-.026,glaze],...rows.slice().reverse().map(([h,r])=>[h+.002,r-.029,col(glaze).multiplyScalar(.396)]),[.063,0,malachite]],48)
 brocade(B,rows,.421,true,true,ink)
 const R=h=>radiusAt(rows,h)
 for(let h of [.15,.187,.741,.826,.861]){
    B.ring(h===.187||h===.826?wire:ink,0,h,0,R(h)+.001,.008,half,0,0,54,5)
 }
 for(let k=0;k<16;k++){
    const at=(u,v,z)=>{
       const a=tau*k/16+u/(R(v)+.004),r=R(v)+z+.004
       return [sin(a)*r,v,r*cos(a)]
    }
    const W=min(.041,R(.678)*.167)
    leafRelief(B,at,[0,.585],[0,.732],W,[ink,bronze,wire],.008,9,.009)
 }
 return B.geo()
}
