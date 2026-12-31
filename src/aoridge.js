// Hand-shaped shields. Ring spacing, skew, number of lobes and pigment
// differ between large nuchal scutes, cheek and soft scales by the lips.
import {T,PI,tau,half,abs,min,max,sin,cos,mod,pow,lerp,smooth,clamp,vec,col,tint,rng,WHITE,surface} from './base'
import {pair,weld} from './craft'
import {sweep,ramp,X,Y,pa} from './carving'
import {at,nostril,ex,ey,eyex,eyeA,roll,bell} from './aoskull'
const river=[0x306b64,0x357363,0x2d6868,0x266864,0x296261,0x2b6960,0x2b5e5a,0x3b7864]
const fog=col(0x9cbb8d),quartz=col(0x927347),ink=col(0x10313d),clay=col(0x643d2a)
const ridge=[.007,.462,.767,.897,.967,1]
const slight=[.008,.697,.883,.957,1]
export function limpet(b,small,skin,size,tone,seed,cut=0,light=false){
 const n=small?12:cut===1?24:18,R=small?slight:ridge,m=R.length-1
 const dye=col(tone),edge=dye.clone().lerp(light?clay:ink,.61),lip=dye.clone().lerp(light?col(0xffdc91):fog,.379)
 const turn=sin(1.836*seed+.117)*.156
 const points=6
 const g=surface(n,m,(u,t,i,j)=>{
    let a=tau*(i%n)/n,q=mod(a+PI/points+turn,tau/points)-PI/points
    const f=cos(PI/points)/cos(q),k=cos(a),s=sin(a)
    const r=R[j],ripple=.026*sin(a*3+seed)+.032*cos(a*2-seed*1.143)
    const f0=lerp(1,f,cut===1?.898:.782)+ripple
    const x=r*f0*k,y=r*f0*s
    const z=1+.228*x+.14*y
    const c=dye.clone().multiplyScalar(.829+.26*r+.181*abs(y)-.093*x)
    if(j===0)c.lerp(light?quartz:ink,.19)
    if(j===m-1)c.lerp(lip,.779+.109*k)
    if(j===m)c.copy(edge)
    const h=(size*z)*(.937-.438*r*r-.25*r**13-.085*bell((r-.778)/.116))-(j===m?.026+.27*size:0)
    const uv=skin(x,y,h)
    return [...uv,.5+.5*x,.5+.5*y,c]
 },skin.flip)
 weld(g,n)
 const N=g.attributes.normal,V=vec(),P=vec()
 for(let j=0;j<n;j++)V.add(P.fromBufferAttribute(N,j+n+1))
 V.normalize()
 for(let j=0;j<=n;j++)N.setXYZ(j,V.x,V.y,V.z)
 b.add(g,WHITE)
}
export function scarab(s,parts){
 const {body,metal:m,tiles,fine,marks}=parts,small=s.w.compact,rand=rng(47104019)
 function plate(v,a,L,W,d,k,cut=0,hue=0,lift=1,slope=0){
    const c=hue||river[(k+83)%river.length]
    const smallShield=small||W<.084
    const skin=(x,y,h)=>at(v+L*x,d*(a+W*(y+x*slope)),h)
    skin.flip=d>0
    limpet(tiles,smallShield,skin,lift*min(.173,.029+L*1.816),c,k,cut,!!hue&&hue>0x7fffff)
 }
 // Centerline from nostrils to the first row behind the forehead.
 plate(.082,0,.024,.312,1,5,0,0x61826a,.696)
 plate(.138,0,.037,.25,1,2,1,0x4b8172)
 plate(.201,0,.034,.177,1,4,1,0x39756d)
 for(let d of pair){
    plate(.105,.371,.022,.172,d,11,0,0x528570,.698)
    plate(.152,.414,.033,.227,d,6)
    plate(.196,.253,.024,.115,d,13)
    for(let [i,[v,a,L,W]] of [
       [.151,.8,.027,.191],[.168,1.147,.035,.138],[.129,1.316,.024,.105],
       [.211,.58,.032,.162],[.204,.909,.032,.164],[.219,1.213,.025,.132],
       [.256,.329,.025,.117],[.251,.487,.021,.099],[.414,.442,.049,.114],
       [.442,.594,.027,.083],[.464,.807,.033,.122],[.471,1.056,.036,.123],
       [.453,1.256,.029,.088]
    ].entries())plate(v,a,L,W,d,i+2,0,0,1,-.117)
    // The cheek grades to mottled amber dots by the commissure.
    for(let i=0;i<10;i++){
       const v=.18+.0326*i,A=1.421+.083*bell((v-.354)/.091)+.019*sin(i*.78),near=bell((v-.348)/.105)
       const pigment=i>=7?0x386865:0x48796a
       plate(v,A,.0163,.069-.029*near,d,6+i,0,pigment,.771-.182*near,-.148)
       if(i%3!==1){
          const p=at(v,d*A,.044-.013*near)
          fine.egg(0xe5b76a,...p,.027,.029,.037,0,10)
       }
    }
    for(let i=0;i<13;i++){
       const a=1.357+.161*sin(i*.641-.669),v=.137+.0234*i
       if((a<1.483&&i>3)||a>1.481)continue
       const r=rand(.016,.028)
       fine.egg(i%3?0xbfb978:0x72a684,...at(v,d*a,.013),r,r*.825,r*1.271,0,7)
    }
    // A rolled inner lip returns down into each nostril.
    const hole=surface(40,8,(u,v)=>{
       const a=tau*u
       const k=pa([.091,.582,.717,.863,1.023,1.173,1.326,1.52,1.643],v)
       const h=pa([-.093,-.008,.056,.079,.067,.059,.032,.001,-.066],v)
       const dye=naris(v,.764-.24*sin(a)+.058*cos(4*a+.136))
       return [...nostril(k*cos(a),k*sin(a),d,h),u,v,dye]
    },d>0)
    body.add(weld(hole,40),WHITE)
    // Subtle relief, spiralling from the eyelid to the beak and neck.
    for(let j=0;j<3;j++){
       const k=j<2?1:-1,dist=1.232+.173*(j%2)+(j<2?.115:.024)
       const start=j%2?.244:j<2?.048:.162
       const p=Array.from({length:31},(_,i)=>{
          const a=lerp(start,PI*(j<2?(j%2?.857:.934):.837),i/30)
          const x=cos(a)*(1.162+j%2*.114)
          const y=k*dist*sin(a)
          return at(eyex+ex*x,d*(eyeA-roll*x-ey*y),-.019-.015*(1-sin(i*PI/30)))
       })
       const thick=(j%2?.039:.081)*(k>0?.898:1)
       sweep(body,p,[.003,thick*.82,thick,thick*.671,.004],j%2?[0x113b43,0x2a5c4b,0x153741]:[0x163944,0x397a68,0x236965,0x123642],.674,8,32,Y,.123)
    }
    // Neck bands follow the gullet rather than hanging below the chin.
    for(let j=0;j<6;j++){
       const v=.452+.045*j
       const arc=Array.from({length:34},(_,i)=>{
          const a=lerp(1.334-j*.075,PI,i/33)
          return at(v+.028*sin(a*2.442+j*.095)+.018*cos(5*a),a*d,-.041)
       })
       sweep(body,arc,[.031,.128,.14,.127,.101,.082],[0x123443,0x245953,0x639375,0x987448,0xa68653],.857,9,34,[0,0,1],.172*d)
    }
 }
 // Large interleaved shields over the upper nape, tapering at both ends.
 for(let i=0;i<8;i++){
    const v=.385+.0598*i
    for(let k=-6;k<=6;k++){
       const j=k+(i%2?.5:0),a=.226*j
       if(abs(a)>1.316||i>=6&&abs(a)<.759||i===7&&abs(a)>.97||i===0&&abs(a)>.375||i===1&&abs(a)>.577||i===2&&abs(a)>.927)continue
       const d=a<0?-1:1
       const c=Math.abs(j)<.217?(i%2?0x917342:0x4c815d):river[(i+k+25)%8]
       plate(v+.008*cos(2*a),abs(a),rand(.038,.042),rand(.128,.141),d,13*k+i,1,c,1.192,-.071)
    }
 }
}
const naris=ramp([0x111623,0x091d24,0x241e19,0x825730,0xb49358,0x94945e,0x4f7860,0x215256,0x122b32])
