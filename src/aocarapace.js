// The two exposed rows, outside the paved inner radius. Each overlapping
// scute is inset at its root, arched, chamfered, then turned down at the
// trailing edge. Ruyi heads, veins and cantering ridges use coordinates
// on the *triangulated* shield rather than on an idealised sphere.
import {T,PI,tau,abs,max,min,pow,sqrt,sin,cos,lerp,smooth,clamp,col,vec,WHITE,STONE,Batch,surface} from './base'
import {weld,pair} from './craft'
import {pa,ramp,sweep,X,Y} from './carving'
import {welt} from './aoprofile'
import {aoEnamel} from './aolacquer'
const silks=[
 [0x102733,0x134958,0x166172,0x277879,0x3f9880],
 [0x122736,0x174253,0x164962,0x206c74,0x428c7d],
 [0x172839,0x183e52,0x164763,0x146472,0x2c9283],
 [0x122931,0x114349,0x1b574f,0x296756,0x588d68]
].map(ramp)
const clay=col(0x805536),edge=col(0x709377),dark=col(0x112032)
const mineral=[0x11434c,0x21685f,0x609e79,0x85b696,0x2c605f]
const gilding=[0x4c331f,0x906138,0xd19746,0xedbd6a,0xf9d488]
const blossom=[0x214346,0x36645d,0x72a680,0xbbce84,0xa3a76d]
const ocean=[0x122b3c,0x193f4f,0x20625e,0x3f9172,0x47716a]
const shade=[0x0d3438,0x1e4844,0x83623a,0xb6904b,0xc79e56]
const lip=x=>Math.exp(-x*x)
function shield(n,m,band,count,i,cap){
 const A=tau*(i+.5*band)/count,du=tau/count
 const paint=silks[(i*7+band*2+Math.floor(i*.57))%4]
 const broad=1+.045*cos(i*3.754)
 const g=surface(n,m,(u,v)=>{
    const S=2*u-1,x=abs(S),y=abs(2*v-1),H=1-S*S
    const base=band?.814:.641
    const r=base+(band?.179:.179)*v+(band?.007:.006)*H+(band?.014:.019)*H*v+.003*S*cos(i*3.411)*sin(PI*v)
    const a=A+du*.493*S*(.862+.127*sin(PI*v)+.042*(1-v))+.004*(v-.5)
    const edgeD=max(x,y)+.102*min(x,y)**4
    const run=max(0,1-edgeD)
    const arch=.293*pow(max(0,H*sin(PI*v)),.778)*broad
    const pad=.213*smooth(run,.003,.243)-.067
    const bevel=.092*lip((edgeD-.883)/.08)-.037*lip((edgeD-.755)/.048)
    const tuck=.068*v*sin(PI*u)-.057*smooth(v,.927,1)
    const z=arch+pad+bevel+tuck
    const c=paint(.291+.635*pow(max(0,sin(PI*v)*H),.816),.927+.038*sin(v*13.69+i)+.083*cos(14.17*edgeD))
    c.lerp(dark,.625*(1-smooth(run,.066,.281)))
    c.lerp(i%3?edge:clay,.412*lip((edgeD-.881)/.056))
    c.multiplyScalar(1-.107*v-.066*sin(i*.991))
    return [...cap(a,r,z),u,v,c]
 },true)
 const p=g.attributes.position.array
 const at=(u,t,h=0)=>{
    const x=n*clamp(u),y=m*clamp(t)
    const i=min(n-1,Math.floor(x)),j=min(m-1,Math.floor(y))
    const k=3*(j*(n+1)+i),r=x-i,q=y-j
    const l=k+3,a=k+3*(n+1),b=a+3
    const R=min(r,1-q),Q=min(q,1-r),f=abs(1-r-q)
    const s=r+q>1?b:k
    return [p[s]*f+p[l]*R+p[a]*Q,p[s+1]*f+p[l+1]*R+p[a+1]*Q+h,p[s+2]*f+p[l+2]*R+p[a+2]*Q]
 }
 return {g,at}
}
// Inlaid sprays. x is transverse in [-1,1], y increases toward the rim.
function leaf(b,P,A,Z,w,bend,inks,height=.101,n=12){
 const [x,y]=A,dx=Z[0]-x,dy=Z[1]-y
 const l=Math.hypot(dx,dy)||1,f=ramp(inks)
 b.add(surface(8,n,(u,t)=>{
    const k=2*u-1,arc=sin(PI*t)
    const v=(w*k*(1-.239*t)+bend)*arc
    const X=x+dx*t+v*dy/l,Y=y+dy*t-v*dx/l
    const h=height*arc**.589*(1-pow(abs(k),1.46))*(.862+.232*lip(k/.143)+.072*cos(11.82*k))-.027*abs(k)**6-.026*(1-smooth(arc,.004,.141))
    const dye=f(.134+.517*(1-abs(k))+.103*t+.192*lip(k/.173),.729+.178*k+.294*sqrt(max(0,arc))+.081*sin(11.417*k+4*t))
    return [...P(.5+.387*X,.103+.773*Y,h),u,t,dye]
 },true),WHITE)
}
function fillet(b,P,n,line,dye){
 const map=ramp(dye)
 b.add(surface(4,n,(u,t)=>{
    const k=2*u-1,a=sin(t*PI),[x,y]=line(t,k)
    const height=.037*(1-k*k)*min(1,a*7.33)-.019*abs(k)**4-.032*(1-smooth(a,0,.093))
    const g=map(.887-.736*abs(k),.764+.187*a+.117*cos(t*18))
    return [...P(x,y,height),u,t,g]
 }),WHITE)
}
function sprays(parts,P,band,i,small){
 const {metal:m,marks,fine}=parts
 const kind=(i*5+band+1)%4
 if(!band){
    // Rooted fronds of a five-lobed lotus or a pair of overlapping ridges.
    for(let d of pair){
       leaf(m,P,[.173*d,.758],[.857*d,.369],.121,-.204*d,kind===1?blossom:mineral)
       if(kind===1||kind===3)leaf(m,P,[.185*d,.664],[.438*d,.17],.098,-.061*d,ocean,.133)
    }
    leaf(m,P,[0,.837],[0,.018],kind===1?.117:.147,.019*cos(i),kind===0?blossom:kind===2?mineral:gilding,.147,15)
    if(kind===1||kind===3){
       for(let d of pair){
          fillet(fine,P,19,(t,k)=>[.5+d*(.077+.257*t),.713-.145*t+.041*sin(PI*t)+.012*k*sin(t*PI)],shade)
       }
    }
 }else{
    // An ascending swallow on every other marginal plate. Between them
    // the inlay rolls back, forming a continuous procession of wave heads.
    if(i%2){
       for(let d of pair){
          leaf(m,P,[.146*d,.526],[.861*d,.15],.128,-.017*d,mineral,.129)
          leaf(m,P,[.169*d,.696],[.723*d,.521],.094,.021*d,shade,.084,10)
       }
       leaf(m,P,[0,.737],[0,.118],.115,.017,blossom,.112)
    }else{
       for(let d of pair){
          leaf(m,P,[.163*d,.577],[.399*d,.157],.099,-.033*d,ocean,.114)
          leaf(m,P,[.251*d,.702],[.867*d,.402],.113,-.124*d,blossom,.102)
       }
       leaf(m,P,[0,.712],[0,.091],.14,0,gilding,.137)
    }
    if(kind===1||kind===2){
       const ring=(a,r,h)=>P(.5+.042*r*cos(a),.744+.037*r*sin(a),h)
       const n=small?12:18
       m.add(weld(surface(n,5,(u,v)=>{
          const z=pa([-.077,.043,.133,.127,.046,-.057],v)
          return [...ring(tau*u,1.326-.693*v,z),u,v,col(0x8c5628).lerp(col(0xeabb72),sin(PI*v)**1.7)]
       },true),n),WHITE)
       marks.add(weld(surface(n,5,(u,v)=>{
          const h=.189-.143*v**1.7
          return [...ring(tau*u,.007+.837*v,h),u,v,col(0x93cbb2).lerp(col(0x306751),v)]
       },true),n),WHITE)
    }
 }
 // These chasing lines have a buried edge along their entire length.
 const gilt=i%3===0?gilding:shade
 fillet(m,P,small?18:30,(t,k)=>{
    const x=2*t-1
    return [.5+.398*x,.883-.134*x*x+.012*k*sin(t*PI)+.014*cos(PI*x)]
 },gilt)
}
export function carapace(s,parts,cap){
 const {w}=s,small=w.compact
 const b=new Batch()
 for(let band=0;band<2;band++){
    const count=band?26:18
    for(let i=0;i<count;i++){
       const {g,at}=shield(small?14:22,small?14:21,band,count,i,cap)
       b.add(g,WHITE,STONE)
       const j=parts.metal.faces
       sprays(parts,at,band,i,small)
       if(__DEBUG__)parts.mark('spray'+band+'-'+i,parts.metal,j)
    }
 }
 fascia(parts.metal,cap,small?176:256)
 const o=b.draw(parts.parent,aoEnamel(w,'armor'))
 o.name='玄鳌 · 覆甲';b.release()
 o.userData.walkSite=-4;w.masonry.push(o);parts.extras.push(o)
}

// One turned return, not three separate truncating rings. The inner
// flange vanishes into the cap, with a bronze strand on each lip.
function fascia(m,cap,n){
 const profile=[
  [.986,.127,0x1b3438],[.991,.174,0x466655],[1.006,.188,0x816037],
  [1.015,.142,0xab783a],[1.019,.117,0xdfae5c],[1.018,.077,0xa2682a],
  [1.015,.041,0x523823],[1.013,-.024,0x113c40],[1.014,-.168,0x205656],
  [1.016,-.203,0x17363b],[1.015,-.247,0x654527],[1.012,-.271,0x956034],
  [1.007,-.328,0xc18f43],[1.001,-.346,0xd9ae5b],[.993,-.337,0x976d35],
  [.986,-.287,0x293834],[.973,-.266,0x1b3836]
 ]
 m.add(weld(surface(n,profile.length-1,(u,t,i,j)=>{
    const a=tau*u,[r,h,c]=profile[j]
    const p=cap(a,r)
    const f=.886+.116*sin(6*a+.436)+.047*cos(20*a)
    return [p[0],welt(a)+h,p[2],u,t,col(c).multiplyScalar(f)]
 },true),n),WHITE)
}
