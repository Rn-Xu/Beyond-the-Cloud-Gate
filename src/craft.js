import {T,PI,tau,half,sin,cos,abs,sqrt,lerp,clamp,vec,tint,col,surface,WHITE,WOOD,PAVE} from './base'

// The same family of warm metal, aged bronze, glazed celadon and deep lacquer
// is used in the five courts, from a wrist-sized clasp to the giant moon gate.
export const gilt=0xe4a655,wire=0xffdb89,bronze=0x90532b,teal=0x146566,
 malachite=0x103f49,umber=0x4a2021,cinnabar=0xc74b2e,cream=0xffedcb
export const pair=[-1,1]
// Turn a section defined in (height,radius,tint) around Y. Hollow profiles
// continue back to the inside of the rim. Weld only the meridian.
export function turn(b,x,y,z,profile,n=16,ripple=null){
 if(b.lod&&!ripple)b.lod.push([b.a.length/3,n,profile.length-1,'lathe'])
 const g=surface(n,profile.length-1,(u,v,i,k)=>{
    const [h,r,c]=profile[k],a=tau*u,rad=r*(ripple?1+ripple(a,v,k):1)
    return [x+sin(a)*rad,y+h,z+cos(a)*rad,u,v,c]
 })
 return b.add(weld(g,n),WHITE)
}
export function weld(g,n,rows){
 const q=g.attributes.normal,p=vec(),r=vec()
 for(let i=0;i+n<q.count&&(rows===undefined||i<=rows*(n+1));i+=n+1){
   p.fromBufferAttribute(q,i).add(r.fromBufferAttribute(q,i+n)).normalize()
   q.setXYZ(i,p.x,p.y,p.z);q.setXYZ(i+n,p.x,p.y,p.z)
 }
 return g
}
// Keep trim in its parent coordinate frame even on a rotated bridge or gate.
export function fine(b,fn){
 const d=b.detail||b,prev=d.matrix
 d.matrix=b.matrix
 fn(d)
 d.matrix=prev
}
// Tapered ridge on a plane. The centre fold catches a separate specular edge.
// map() also lets this same inlay follow a bell, an arch or a column.
export function leafRelief(b,map,a,z,width,colors,curve=0,steps=8,depth=.026){
 const [x0,y0]=a,[x1,y1]=z,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1
 const gold=col(colors[0]),shade=col(colors[1]),bright=col(colors[2]??wire)
 b.add(surface(2,steps,(u,v)=>{
   const h=sin(PI*v),p=u*2-1
   const drift=(p*width*(1-.21*v)+curve)*h
   const x=x0+dx*v+drift*dy/L,y=y0+dy*v-drift*dx/L
   const color=(p<0?shade:p===0?bright:gold).clone().multiplyScalar(.69+.34*v)
   return [...map(x,y,(1-abs(p))*(.31+.69*h)*depth),u,v,color]
 }),WHITE)
}
export function flourish(b,map,w=.015,base=0xeaaf61,edge=wire){
 // A hooked lingzhi head with a pair of tapering, cut-out leaves.
 const points=[[0,0],[.19,.055],[.398,.226],[.573,.321],[.754,.294],[.841,.173],[.814,.04],[.694,.006],[.63,.082],[.688,.153]]
 b.tube(base,points.map(([x,y])=>map(x,y,0)),w,15,5,w*.32)
 leafRelief(b,map,[.023,-.016],[.567,.083],.049,[base,bronze,edge],.075,7,w)
 leafRelief(b,map,[.328,.107],[.967,-.102],.061,[teal,malachite,base],-.067,7,w*1.35)
}
export function jewel(b,x,y,z,r,face,orientation=0){
 b.frame(x,y,z,orientation,b=>{
    const d=4
    b.rod(bronze,[0,0,-.168*r],[0,0,.09*r],r,.93*r,0,8)
    b.rod(wire,[0,0,.09*r],[0,0,.21*r],.93*r,.81*r,0,8)
    b.rod(face,[0,0,.2*r],[0,0,.358*r],.74*r,.363*r,0,8)
    b.box(cream,0,0,.368*r,.26*r,.26*r,.034*r,0,0,0,PI/d)
 })
}
export function lotusBoss(b,x,y,z,r,orientation=0,n=8){
 b.frame(x,y,z,orientation,b=>{
   const map=(u,v,h)=>[u*r,v*r,h*r]
   for(let j=0;j<n;j++){
     let a=j*tau/n,s=sin(a),c=cos(a)
     leafRelief(b,map,[s*.091,c*.091],[s,c],.267,[gilt,bronze,wire],0,6,.18)
   }
   jewel(b,0,0,.052*r,.33*r,teal)
 })
}
// A turned lotus base, with fitted metal shoes rather than intersecting cubes.
export function plinth(b,x,y,z,r,rich){
 const K=r/.198
 const p=[[.008,1.57,0x897367],[.043,1.61,0xb39f89],[.101,1.61,0xe5cfaf],
 [.125,1.49,0xffebc9],[.152,1.272,0xa89070],[.188,1.255,0x8c7361],
 [.227,1.408,0xffe8bd],[.304,1.37,0xdbbc94],[.362,1.177,0xa48465],[.394,1.113,bronze],
 [.418,1.124,gilt],[.431,1.061,wire],[.438,.94,bronze]]
 turn(b,x,y,z,p.map(([h,u,c])=>[h,u*r,c]),rich?20:12)
 if(!rich)return
 fine(b,f=>{
   for(let j=0;j<12;j++){
     const a=j*PI/6
     leafRelief(f,(u,v,h)=>{
       const theta=a+u*.28,dist=r*(1.34+.09*sin(v*PI)-.152*v*v)+h
       return [x+sin(theta)*dist,y+.22+.144*v,z+cos(theta)*dist]
     },[0,0],[0,1],.92,[0xe6c497,0x9f7f5c,0xffedcc],0,5,K*.023)
   }
   f.cyl(malachite,x,y+.491,z,r*1.038,.107,r*1.014,0,18)
   for(const h of [.448,.543])f.cyl(gilt,x,y+h,z,r*1.059,.019,r*1.062,0,18)
   for(let j=0;j<8;j++)f.box(wire,x+sin(j*PI/4)*r*1.032,y+.493,z+cos(j*PI/4)*r*1.032,.038,.038,.014,0,0,j*PI/4,PI*.25)
 })
}
// A repeating bracket frame with recessed panels and two stepped cantilevers.
export function corbel(b,x,y,z,k,yaw=0){
 b.frame(x,y,z,yaw,()=>{
   const D=k*.146
   for(let i=0;i<3;i++){
    const u=(.52+i*.226)*k,v=i*.105*k
    b.box(i===1?teal:0xb44a29,0,v,0,u,.111*k,D,WOOD)
    for(const d of pair){
      b.box(i===1?cinnabar:malachite,d*u*.391,v+.066*k,0,k*.134,k*.067,D*1.17)
      b.box(gilt,d*u*.395,v,0,.036*k,.111*k,D*1.054)
    }
   }
   b.box(0xf4b668,0,.301*k,0,1.071*k,.039*k,D*1.46)
   b.box(0x61401c,0,-.079*k,0,k*.232,k*.071,D*1.25)
 })
}
