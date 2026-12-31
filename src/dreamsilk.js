// A puffed silk counterpane, two gathered rolls and the moon-moth embroidery.
// All raised threads follow the bedding surface, including its sloping edges.
import {T,PI,tau,sin,cos,hypot,pow,max,min,abs,smooth,clamp,vec,lerp,col,tint,surface,WHITE} from './base'
import {weld,pair,bronze,cream,teal,wire,gilt,malachite} from './craft'
const apricot=0xffc08a,jade=0x5ae2cc,corn=0xfaf4ce
// A brocade applique laid on a curved patch. Detailing is in local metres.
// The same wing outlines are also the pattern for a living moth.
const loop=(a,b,c,d,t)=>{
 const f=1-t
 return a*f*f*f+3*b*f*f*t+3*c*f*t*t+d*t*t*t
}
export function wing(back,v,u=1){
 // Two distinct lobes and a long swallowtail.
 const p=back?v*.969+.02:v
 const root=back?[.047,-.035]:[.056,.193]
 const x=back?loop(.137,1.074,.792,.291,p):loop(.081,.382,1.263,.238,p)
 const y=back?loop(-.105,-.08,-.566,-.889,p):loop(.186,.762,.731,-.106,p)
 return [lerp(root[0],x,u),lerp(root[1],y,u)]
}
function stem(b,map,path,r,c,steps=12,tip=.37){
   const run=new T.CatmullRomCurve3(path.map(([x,z])=>vec(x,z,0)))
   const coords=run.getSpacedPoints(steps)
   b.tube(c,coords.map(p=>map(p.x,p.y,r*.48+.0023)),r,steps,5,tip*r)
   return t=>run.getPoint(t)
}
function stitch(b,map,a,d,r,base,side,turn=0){
 const dx=d[0]-a[0],dy=d[1]-a[1],l=hypot(dx,dy)
 const dark=tint(base,.624)
 b.add(surface(2,8,(u,v)=>{
    const h=sin(PI*v),v1=u*2-1,off=(r*v1+turn)*h
    return [...map(a[0]+v*dx+dy/l*off,a[1]+v*dy-dx/l*off,.0016+.004*(1-abs(v1))*h),u,v,u===0?dark:u===1?base:side]
 }),WHITE)
}
export function mothEmblem(b,map,L=1){
 for(let sign of pair){
    const p=(x,y,d=0)=>map(sign*x*L,y*L,d)
    for(let back of [true,false]){
       const patch=(u,v,d=0)=>p(...wing(back,v,u),.003+(back?0:.004)+d)
       b.add(surface(6,20,(u,v)=>{
          const c=col(u>.91?wire:back?0xe26556:jade)
          c.lerp(col(back?0xffda70:0x177782),smooth(1-u,0,.71)*.927)
          return [...patch(u,v),u,v,c.multiplyScalar(.87+.148*cos(tau*v*8))]
       }),WHITE)
       b.tube(wire,Array.from({length:16},(_,i)=>patch(1,i/15,.002)),.0037,17,5,.0017)
       for(let k=1;k<6;k++)b.tube(k===3?cream:gilt,[0,.33,.72,1].map(u=>patch(u,(k+.32*(1-u))/6,.0017)),.0023,6,4,.001)
    }
    stem(b,p,[[0,.185],[.067,.351],[.14,.437],[.192,.451]],.0045,wire)
    stem(b,p,[[.336,-.791],[.408,-.864],[.484,-.83],[.465,-.766]],.0039,wire)
    const spot=p(.464,.366,.013)
    b.egg(malachite,...spot,.036*L,.004,.049*L,0,9)
    spot[1]+=.0026
    b.egg(wire,...spot,.016*L,.004,.029*L,0,9)
 }
 stitch(b,map,[0,-.308*L],[0,.214*L],L*.062,bronze,wire)
}
export function mattress(b){
   b.box(0xefbc77,0,.519,0,2.568,.066,1.782)
   b.box(0xebb175,0,.561,0,2.506,.033,1.762)
   for(let s of pair)b.box(0xb64633,0,.535,.892*s,2.557,.019,.006)
}
function bolster(b,x,z,r,n){
 const w=.392,R=r
 const profile=[[-.372,.007],[-.371,.12],[-.338,.961],[-.294,.771],[-.262,.821],[-.248,.907],[-.227,.964],[-.16,1.061],[0,1.068]]
 profile.push(...profile.slice(0,-1).reverse().map(([d,r])=>[-d,r]))
 const at=(d,a,r)=>[x+cos(a)*r,.598+R+sin(a)*r*.946,z+d]
 const g=surface(n,profile.length-1,(u,v,i,j)=>{
   const [d,r]=profile[j],a=u*tau
   const shade=col([0xfdc397,0xe16b41,0xffce89,0xd98756,0xeeb758,0x8d1b25,0x882a29,0xf66545,0xb33728][min(j,profile.length-1-j)])
   const wave=cos(12*a+.53*sin(d*24))
   return [...at(d,a,R*r*(1+wave*(.022+.135*smooth(abs(d),.22,.34)))),u,v,shade.multiplyScalar(1+.204*wave)]
 })
 b.add(weld(g,n),WHITE)
 for(let s of pair){
   for(let d of [.284,.271])b.ring(wire,x,.598+R,z+s*d,.839*R,.006,0,0,0,22,5)
   b.egg(teal,x,.598+R,z+.369*s,.023,.023,.014,0,9)
   for(let k=0;k<4;k++){
      const d=k*.451+.116
      const roll=[.227,.091,.003,.091,.227].map((q,i)=>at(q*s,d+.239*sin(PI*i/4),R*(i===0||i===4?.965:i===2?1.091:1.066)))
      if(s===1)b.tube(wire,roll,.0029,8,4,.0014)
   }
 }
}
export function counterpane(b){
 const wave=(x,z)=>sin(35*x+1.171*sin(7*z))*.0044+.0037*cos(29*z+sin(5*x)+x*8)+.0137*sin(11*x+4*z)*cos(6*z-x)
 const quilt=(x,z,d=0)=>{
    const u=clamp((x-.287)/.901,-1,1),v=clamp(z/.856,-1,1)
    const puff=pow(max(0,(1-u**12)*(1-v**12)),.457)
    const fold=.052*smooth(-u,.546,.729)*(1-smooth(-u,.773,.924))
    return [x+.012*sin(v*7.53+.683*u)*u**4,.591+.073*puff+fold+wave(x,z)*puff+d,z+.014*sin(u*7.2+.73*v)*v**6]
 }
 const W=b.compact?32:52,H=b.compact?28:44
 // The finished edge is closed. A separate turned-down fold catches light.
 b.add(surface(W,H,(u,v)=>{
    const x=.287+(u*2-1)*.901,z=(v*2-1)*.856
    const edge=min(u,1-u,v,1-v)
    const shade=edge<.019?0xffce8f:edge<.042?0xc24d2b:u<.164?0xf39d6f:u<.172?0xf2ae4a:0x167081
    const dye=tint(shade,.9+.138*cos(PI*16*u)*cos(PI*16*v)+.071*cos(13*v+7*u))
    return [...quilt(x,z),u,v,dye]
 },true),WHITE)
 for(let side of pair){
   for(let X of [false,true]){
     function onEdge(a,t){
       const p=quilt(.287+.901*(X?side:a),.856*(X?a:side))
       p[1]-=.029*t;return p
     }
     b.add(surface(36,1,(u,v)=>[...onEdge(u*2-1,v),u,v,v===0?0xe57f51:0x9f4228]),WHITE)
     b.tube(apricot,Array.from({length:31},(_,i)=>onEdge(i/15-1,0)),.0053,32,5)
   }
 }
 const q=(x,z,d=0)=>quilt(x,z,d+.0047)
 for(let margin of [-.519,-.366,-.337,.957,1.08]){
   b.tube(margin===-.337?corn:gilt,Array.from({length:35},(_,i)=>q(margin,(i/17-1)*.815,.0033)),.0036,42,5)
 }
 const m=(x,y,d)=>q(.321-y,x,d)
 for(let r of [.356,.391,.446]){
    const arc=Array.from({length:43},(_,i)=>{
      const a=i*tau/42,k=r+(r===.446?.029*cos(12*a):0)
      return m(k*cos(a),k*sin(a),.0035)
    })
    b.tube(r===.391?apricot:wire,arc,.0046,48,5)
 }
 mothEmblem(b,m,.341)
 for(let s of pair){
   const p=(x,z,d)=>q(.354+s*x,s*z,.0034+d)
   const vine=stem(b,p,[[-.495,.65],[-.392,.48],[-.182,.513],[.207,.668],[.438,.623],[.481,.517],[.396,.431],[.319,.482]],.0042,wire,48)
   for(let i=0;i<7;i++){
     const {x,y:z}=vine(.128+.074*i)
     stitch(b,p,[x,z],[x+.076,z+.115-.031*cos(i*.69)],.021,gilt,wire,-.023)
   }
   for(let side of pair){
     const branch=stem(b,p,[[side*.535,-.66],[side*.558,-.296],[side*.493,-.237]],.0044,apricot,23)
     const a=branch(.274)
     stitch(b,p,[a.x,a.y],[side*.44,-.32],.032,jade,cream,-.019)
   }
 }
 for(let s of pair)bolster(b,-.93,s*.404,.146,b.compact?24:36)
}
