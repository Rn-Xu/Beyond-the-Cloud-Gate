// Blue-green flippers with an inflected water line, overlapping carpal
// shields, folded rays on both faces and curved keratin leading toes.
import {T,PI,tau,abs,min,max,sqrt,pow,sin,cos,lerp,smooth,clamp,hypot,col,vec,WHITE,Batch,surface,group} from './base'
import {weld,pair} from './craft'
import {ramp,pa,sweep,Y,X} from './carving'
import {volute} from './aovolute'
import {limpet} from './aoridge'
import {aoEnamel} from './aolacquer'
import {finDeck} from './aohold'
const fore={
 L:20.685,
 spine:[0,-1.481,-2.626,-3.117,-2.862,-1.493,.678,3.549,6.673,8.792],
 center:[.037,-.162,-.651,-1.034,-1.138,-.862,.121,1.326,2.417,3.812],
 span:[2.879,4.227,5.119,5.541,5.374,4.594,3.798,2.64,1.486,.006],
 depth:[1.387,1.831,1.537,1.287,1.069,.813,.597,.413,.239,.009]
}
const aft={
 L:14.674,
 spine:[0,1.343,2.746,3.812,4.926,6.047,7.415,8.071],
 center:[.407,.173,-.138,-.846,-1.029,-.797,-.123,1.091],
 span:[2.31,3.373,3.939,3.848,3.211,2.227,1.002,.009],
 depth:[1.024,1.282,1.077,.872,.717,.561,.291,.007]
}
const sea=ramp([0x123642,0x1a514f,0x1c6663,0x205e59,0x1b625b,0x387e6c,0x6c9d7d,0x729973])
const pearl=ramp([0x193e45,0x356060,0x7e8b72,0xc59b61,0xe7b974,0xdfbc89,0x998e6d,0x407c72])
const bone=ramp([0x102938,0x373936,0x583520,0x93643c,0xc5955c,0xecd292,0xffedca])
const wave=ramp([0x123648,0x205658,0x337c72,0x92ac7a,0xc9a666,0x894c30])
const silt=ramp([0x183d43,0x447b6e,0x769778,0x8e9874,0x8a8260,0xa18f5c,0x6f8467])
const shade=col(0x0f303f),glass=col(0x366957),cane=col(0xbf9153),amber=col(0xbc8a49)
const blue=[0x225368,0x276469,0x276b64,0x337864,0x207875,0x42775d]
const dark=[0x13454c,0x17524d,0x214d51,0x245e5a,0x316c66]
const brim=[0x1e4c52,0x33645c,0x4b856c,0x95ad7b,0xc4ae70,0xf7cb7c]
const narrow=[0x213943,0x29635e,0x71986e,0xcca263,0x997146]
const keel=[0x38433b,0x786441,0xa47d44,0xe7be79,0xe0b068,0x899576]
const ripple=(v,r)=>.069*sin(32*v+.493+r)*smooth(v,.253,.481)*(1-smooth(v,.868,1))
export function section(front,d){
 const cls=front?fore:aft
 const {L,spine,center,span,depth}=cls
 return (u,v,h=0)=>{
    const a=tau*u,fy=sin(a),z=cos(a)
    const width=pa(span,v),thick=pa(depth,v)
    const digit=ripple(v,front?.073:.851)
    const web=smooth(v,.19,.642)
    const p=z*z,wave=p*p*digit*2.626
    const k=1-.143*z
    const t=cos(15.37*z-3.731*v)
    const y=pa(center,v)+(thick*k*(1+web*.084*t)+h)*fy+(.438-.189*v)*z*v*min(1,width)+wave*.39
    const anchor=1-smooth(v,.002,front?.236:.245)
    const x=(L*v-(front?1.437:1.935)*anchor)*d
    const Z=pa(spine,v)+(front?.791:-1.862)*anchor+(width+h)*z+wave*max(0,z)+digit*min(z,0)*smooth(-z,.613,.974)
    return [x,y,Z]
 }
}

// Two additive shape keys, scaled from shoulder to tip. Their Y gradients
// are used to rotate the normal of *every* plate and claw consistently.
function bend(g,L,d){
 const {position:p,normal:n}=g.attributes
 g.morphTargetsRelative=true
 g.morphAttributes.position=[]
 g.morphAttributes.normal=[]
 const t=vec(),q=vec()
 const C=L/20.68
 for(let k=0;k<2;k++){
    const P=new T.BufferAttribute(new Float32Array(p.count*3),3),N=P.clone()
    P.name=N.name=k?'分水':'摆尾'
    for(let i=0;i<p.count;i++){
       const r=d*p.getX(i)/L,z=p.getZ(i)/9.63
       const height=k?C*1.257*r*(.94*r-.616+.716*z):C*1.362*r*r*(.717+.283*r)
       const X=k?C*1.257*(1.88*r-.616+.716*z)*d/L:C*1.362*(1.434*r+.849*r*r)*d/L
       const Z=k?C*1.257*r*.716/9.63:0
       P.setY(i,height)
       t.fromBufferAttribute(n,i)
       q.copy(t)
       q.x-=t.y*X;q.z-=t.y*Z
       q.normalize().sub(t)
       N.setXYZ(i,q.x,q.y,q.z)
    }
    g.morphAttributes.position.push(P)
    g.morphAttributes.normal.push(N)
 }
 g.computeBoundingSphere()
 g.boundingSphere.radius+=2.97
 return g
}
export function fins(s,{parent,trim,extras}){
 const {w,p}=s,small=w.compact
 const mats=[aoEnamel(w),aoEnamel(w,'flipper'),aoEnamel(w,'tusk')]
 const limbs=[]
 for(let front of [true,false])for(let side of pair){
    const root=group(parent,side*(front?12.56:10.791),front?-6.254:-6.58,front?-9.74:13.759)
    const {L}=front?fore:aft,P=section(front,side)
    const b=new Batch(),arm=new Batch(),tips=new Batch()
    const size=core(b,P,side,small)
    plates(arm,P,side,small,front)
    hull(b,tips,P,side,small,front)
    const walk=[b,arm,tips].map((batch,i)=>{
       const g=bend(batch.geo(),L,side)
       const m=new T.Mesh(g,mats[i]);batch.release()
       m.name=(front?'前':'后')+'鳍 · '+(side<0?'西':'东')+['',' · 腕甲',' · 前爪'][i]
       root.add(m)
       if(i===1)trim.push(m)
       return m
    })
    const [o]=walk
    o.userData.divisions=size
    let phase=side*.286+(front?0:2.893)
    const cx=root.position.x+p.position.x,cy=root.position.y+p.position.y,cz=root.position.z+p.position.z
    const region={minX:min(cx,cx+side*(L+3))-2.717,maxX:max(cx,cx+side*(L+3))+2.717,minZ:cz-12,maxZ:cz+12}
    const shellY=finDeck(walk,cx,cy,cz,root)
    const pose=(a,t)=>{
       root.rotation.z=a*side
       for(let m of walk){
          m.morphTargetInfluences[0]=.871*sin(t-1.106)
          m.morphTargetInfluences[1]=.691*sin(t*2-.662)
       }
    }
    const point={...region,shellY,group:root,side,front,walk,pose}
    limbs.push(point)
    const moving={update(pos,dt){
       const dist=hypot(max(region.minX-pos.x,0,pos.x-region.maxX),max(abs(pos.y-cy)-8.56,0),max(region.minZ-pos.z,0,pos.z-region.maxZ))
       phase+=dt*(front?.68:.737)*smooth(dist,2.52,8.33)
       pose(.178*sin(phase)+.054*cos(phase*2.016)-.052,phase)
    }}
    ;(w.movingParts??=[]).push(moving)
    moving.update(p.position,0)
 }
 w.fins=limbs
 const x0=p.position.x,z0=p.position.z,y0=p.position.y
 w.foothold=(x,z,ceiling,hit)=>{
    if(abs(x-x0)>37.44||abs(z-z0)>27.11)return hit
    for(const fin of limbs){
       if(x<fin.minX||x>fin.maxX||z<fin.minZ||z>fin.maxZ)continue
       const y=fin.shellY(x,z,true)
       if(y!==null&&y<=ceiling&&(!hit||hit.y<y))hit={x,y,z,site:-4,fin:true}
    }
    return hit
 }
 w.finContact=(x,y,z,walk)=>{
    if(abs(x-x0)>37.44||abs(z-z0)>27.11||abs(y-y0+6)>13.24)return null
    for(const fin of limbs){
       if(x<fin.minX||x>fin.maxX||z<fin.minZ||z>fin.maxZ)continue
       const upper=fin.shellY(x,z,true)
       if(upper===null||y>upper+(walk?1.309:1.388))continue
       const lower=fin.shellY(x,z,false)
       if(y+.181>=(lower??upper-.181))return {kind:'fin',x,y,z}
    }
    return null
 }
}
function core(b,P,d,small){
 const n=small?28:40,m=small?43:63
 b.add(weld(surface(n,m,(u,v)=>{
    const y=sin(tau*u),z=cos(tau*u)
    const dye=sea(v).lerp(pearl(v),smooth(-y,.051,.643))
    dye.lerp(shade,.612*(1-smooth(abs(y),.042,.571)))
    dye.lerp(cane,.433*(1-smooth(abs(y),0,.169)))
    dye.multiplyScalar(.897+.122*cos(15.37*z-3.731*v)+.106*sin(z*34.182+v*5.93)*smooth(v,.239,.786))
    return [...P(u,v),u,v,dye]
 },d>0),n),WHITE)
 return [n,m]
}
function plates(b,P,d,small,front){
 const steps=front?8:7
 for(let j=0;j<steps;j++){
    const x=j/(steps-1),a=.055+.387*x
    const side=Math.abs(2*x-1)
    const s=side>.812?6:5
    for(let i=0;i<s;i++){
       const v=.184+i*(side>.812?.113:.122)+.038*(j%2)
       if(v>.848)continue
       const W=(.045-.011*sin(x*PI))*(front?1:1.083)
       const H=(.067+.011*(i%2))*(1-.161*side)
       const skin=(r,t,h)=>P(a+W*(t+.239*r*(1.11-2*x)),v+H*(r+.211*t*sin(5*x)+.105*t*t),h)
       skin.flip=d>0
       let c=side>.819?wave(.211+.057*i+.086*cos(i+j)):blue[(3*j+i)%6]
       if(v>.602)c=col(c).lerp(glass,.071)
       if(j>0&&j<steps-1)c=col(c).lerp(col(0x16375f),.213+.109*cos(2*i+j))
       limpet(b,small,skin,.132+.024*sin(i*.786+1.641*j),c,i*8+3*j,0)
    }
 }
 // Ventral plates sit along the leading edge and elbow. The free end
 // carries thin struts instead of the tightly packed shields at the root.
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const a=.572+.096*j,v=.223+.116*i+.056*(j%2)
    const s=(x,y,h)=>P(a+.058*(y+.124*x),v+.067*(x+.201*y),h)
    s.flip=d>0
    const c=pearl(.353+.079*i+.049*sin(i*2+j),.95)
    limpet(b,true,s,.084,c,i*6+j,1,true)
 }
}
function hull(b,tips,P,d,small,front){
 for(let u of [0,.5]){
    const path=Array.from({length:42},(_,i)=>P(u,.067+.923*i/41,.006))
    volute(b,path,[.051,.161,.192,.137,.116,.131,.054,.016,.001],u?keel:narrow,
       {n:small?7:11,m:small?39:57,crush:.757,flute:.039,grain:.732})
 }
 // The two leading claws grow out of a dark sleeve at the carpus.
 const list=front?[[.298,1.266,.493],[.411,1.926,.647]]:[[.286,.946,.333],[.433,1.309,.537]]
 for(let [v,L,w] of list){
    const [x,y,z]=P(.468,v,-.224)
    const path=[[x-.157*d,y-.092,z+.384],[x,y,z-.213],[x+.213*d,y+.041,z-.437*L-.287],
        [x+.676*d,y-.082,z-.815*L-.291],[x+1.32*d,y-.304,z-L-.246],[x+1.876*d,y-.599,z-L-.112]]
    volute(tips,path,[w*.916,w,w*.681,w*.437,w*.187,.002],bone,{n:small?12:17,m:small?17:23,crush:.818,guide:X,twist:.572*d,flute:.091,grain:.618})
    volute(b,path.slice(0,3),[.423*w,.936*w,1.144*w,.941*w,.53*w],
       [0x12303e,0x204743,0x41624f,0xb08544,0x674824],{n:13,m:11,crush:.867,guide:X})
 }
 for(let k=0;k<5;k++){
    const a=.057+k*.097
    const c=[brim,narrow,brim,brim,keel][k]
    const t0=.696+.047*cos(k*.537),t1=.993-.005*abs(k-2)
    const path=Array.from({length:21},(_,i)=>{
       const s=i/20
       return P(a+.026*sin(PI*s+k*.331),lerp(t0,t1,s),.019)
    })
    volute(b,path,[.009,.104,.136,.098,.077,.047,.002],c,{n:small?7:11,m:small?17:24,crush:.633,guide:[0,0,1],flute:.067,grain:.58})
 }
 for(let k=0;k<6;k++){
    const a=.559+k*.078
    const path=Array.from({length:25},(_,i)=>P(a+.026*sin(PI*i/24),.587+.376*i/24,-.041))
    volute(b,path,[.021,.128,.158,.121,.084,.002],k%2?[0xb0844c,0xe6bf7f,0xd4aa6c,0x648b78]:[0x856d49,0xc69559,0x957e54,0x438373],
       {n:small?6:9,m:small?17:26,crush:.742,guide:[0,0,1],twist:d*.236})
 }
}
