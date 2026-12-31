import {T,PI,half,tau,sin,cos,abs,exp,pow,sqrt,max,min,clamp,lerp,smooth,vec,group,col,Batch,WHITE,surface} from './base'
import {weld,pair} from './craft'
import {ramp,pa,side,X,Y} from './carving'
import {volute} from './aovolute'
import {grip,heel,poll} from './haremill'
import {G} from './hareface'

export const post=[.00548,1.34526]
export function strikeMotion(tool){
 const end=vec(),at=vec()
 return (t,phase,done)=>{
    // Rise ahead of the swing, translate only above the lip. After contact
    // the striker lifts clear before returning to the open side of the bowl.
    const wind=smooth(phase,0,.229)*(1-smooth(phase,.241,.404))
    const hit=smooth(phase,.231,.408)*(1-smooth(phase,.453,.678))
    const sweep=smooth(phase,.032,.275)*(1-smooth(phase,.559,.768))
    const rise=smooth(phase,0,.134)*(1-smooth(phase,.269,.399))
    const away=smooth(phase,.461,.578)*(1-smooth(phase,.696,.805))
    const donePose=smooth(done,.602,1.177)
    const stroke=max(rise,away)
    const off=1-sweep
    const nod=cos(1.745*t)
    const side=.664+.012*sin(t*1.744)-.018*donePose
    const yaw=lerp(-.063,.636+.023*sin(t*1.633),off)+.157*wind+.061*donePose*off
    // Keep a true flat striking face at contact, with no tilt or spin.
    tool.rotation.set((-.26-.016*nod+.097*donePose)*off-.613*wind-.302*away,
       yaw,-.028*wind+.047*off+.041*away,'YXZ')
    end.set(0,-heel,poll).applyQuaternion(tool.quaternion)
    at.set(post[0]+off*side+.023*stroke,.871+off*(.057+.012*nod-.026*donePose)+.439*stroke+.117*wind,
       post[1]-off*(.178+.014*cos(t*1.377)+.049*donePose)+.111*stroke-.028*wind)
    tool.position.copy(at).sub(end)
    return at
 }
}
// Articulated mitts close over two separate sections of cord. Each finger
// extends from a pad around the cylindrical grip to a rolled, tapered tip.
function ricePaw(tool,d,kit,small){
 const paw=group(tool,0,0,d*grip),b=new Batch()
 paw.name=d>0?'团雪 · 前爪':'团雪 · 后爪'
 const tone=ramp([0x985736,0xd59360,0xedc295,0xffedcd,0xfff7df,0xffecc3])
 const surfacePoint=(v,t,q=0,bump=0)=>{
    // t goes from the lower roll over the back of the mitt. Near each
    // fingertip it winds to the far side of the handle.
    const a=lerp(-2.148,2.105,t)+.063*sin(v*7.25)
    const u=2*v-1
    const knuckles=cos(3*tau*v-PI)
    const lift=pow(max(0,1-u*u),.412)
    const pad=.101*(.327+.673*G(a,1.043))+.015*knuckles*G(a-1.266,.813)
    const fall=sin(t*PI)**.326
    const r=.0506+q*pad*lift*fall+bump
    return [d*r*cos(a),r*sin(a)-.01847*lift*q*G(a,.594),.083*u-.0026*sin(a*2)]
 }
 const n=small?26:38,m=small?24:36
 for(let q of [0,1])b.add(surface(n,m,(u,v)=>{
    const k=cos(3*tau*u-PI)*G(v-.767,.221)
    const c=tone(.2+q*(.436+.233*cos((v-.67)*3.168)),1+.146*k)
    return [...surfacePoint(u,v,q),u,v,c]
 },(d>0)===!!q),WHITE)
 // Four short tufts keep the fingers readable from behind.
 for(let k of [0,1,2]){
   const u=(k+.5)/3
   const arc=[.622,.682,.74,.812,.9,.971]
   volute(b,arc.map((v,j)=>surfacePoint(u,v,1,j===0?-.009:j===5?-.006:.002)),[.004,.012,.016,.015,.012,0],[0xe3b87a,0xffe7bd,0xfff5d8,0xfffaea,0xf6cea8],{guide:[0,0,1],n:small?8:12,m:small?13:18,crush:.269})
 }
 const thumb=side([[.107,-.047,-.025*d],[.083,-.074,-.031*d],[.044,-.087,-.042*d],[.007,-.076,-.052*d],[-.023,-.058,-.054*d]],d)
 volute(b,thumb,[.016,.039,.036,.028,.0001],[0xca975c,0xf3c090,0xffe5bb,0xfbd8b2],{guide:[0,0,1],n:small?10:15,m:18,crush:.683})
 // Wrist tapers into the sleeve, so that turning the mallet does not
 // reveal an empty tube at the end of a cuff.
 volute(b,side([[.095,-.009,0],[.129,-.018,-.014],[.155,-.03,-.047],[.181,-.037,-.078],[.2,-.040,-.097]],d),
    [.047,.081,.083,.078,.068],[0xf1c998,0xffe7c1,0xfff9dc,0xe4a871,0x974e2a],{guide:Y,crush:.994,n:small?15:23,m:15})
 const cloth=b.draw(paw,kit.wool)
 cloth.name=paw.name+' · 软掌'
 return {paw,cloth,anchor:vec(d*.174,-.036,d*grip-.068)}
}

// Bind on a straight forearm. Bones preserve each cross section while
// the elbow changes angle. This matters on the rebound and the short
// follow-through, where a scaled straight sleeve would cut into the chin.
const border=ramp([0x0d3237,0x68402c,0xe7a456,0xedd193,0x2e6559,0x2a6766,0x276064,0x2c7966,0xd08d46,0xffdfaa,0x632919])
function armGeometry(d,small){
 const b=new Batch(),n=small?22:36,m=small?56:83
 const textile=ramp([0x112220,0x14514b,0x287565,0x277965,0x11645b,0x1f715e,0x2d7468,0x114947,0x0b3d3c])
 const spin=(a,v,h=0)=>{
    const elbow=G(v-.526,.161)
    const cuff=smooth(v,.787,.866)
    const edge=.014*G(v-.823,.018)+.004*G(v-.959,.009)
    const pleat=.07*cos(7*a+v*3.25)+.054*sin(4*a-v*5.24)+.041*cos(11*a-1.58*v)
    const crease=sin(61*v+2.432*cos(a)+.47*d)
    const weight=smooth(v,.184,.646)*(1-smooth(v,.773,.857))
    const round=pow(max(0,sin(half*clamp((v+.069)*3.39))),.493)
    const R=pa([.116,.132,.134,.14,.142,.151,.159,.15,.138,.113,.116],v)
    const sag=.044*weight
    const radius=round*(R*(1+.81*pleat*(1-.83*cuff))+.012*elbow*crease+.0113*weight*cos(a*2.034+v*42.33)+edge+h)
    return [cos(a)*radius,sin(a)*(radius+.028*weight)-sag,v]
 }
 b.add(weld(surface(n,m,(u,v,i)=>{
    const a=tau*(i%n)/n
    const wave=.846+.13*cos(7*a+v*3.25)+.156*sin(4*a-v*5.24)+.057*cos(11*a-1.58*v)
    const y=sin(a),lo=.73+.29*y
    const f=1-.207*(1+y)*G(v-.497,.076)
    const c=v<.823?textile(v/.823,lo*(.28+.832*wave)*f):border((v-.823)/.177,.925+.216*y)
    return [...spin(a,v),u,v,c]
 }),n),WHITE)
 const shade=ramp([0xf0bf86,0xffdea7,0xe7c196,0x6a4028,0x241b22])
 b.add(weld(surface(n,7,(u,v,i)=>{
    let a=tau*(i%n)/n
    const P=spin(a,1,-.049*smooth(v,.027,.782))
    P[2]+=.009*sin(PI*v)-.092*smooth(v,.562,1)
    return [...P,u,v,shade(v)]
 }),n),WHITE)
 for(let v of [.838,.979]){
    const points=Array.from({length:n+1},(_,i)=>spin(i*tau/n,v,.0015))
    b.tube(v<.9?0xe4b567:0xffd989,points,.0046,n+6,5)
 }
 // Tiny paired rice grains at the cuff. They are bound to the same
 // matrices as the underlying brocade.
 for(let k=0;k<10;k++)for(let s of pair){
    const a=tau*k/10
    const p=spin(a,.882,.0014),q=spin(a+.101*s,.914,.0026),r=spin(a+.119*s,.939,.0004)
    volute(b,[p,q,r],[.0001,.0051,.0001],s===1?[0xe39a46,0xffde84,0xd07c3c]:[0x63a777,0xa3dd8e,0x73af88],
       {guide:[-sin(a),cos(a),0],n:small?5:7,m:small?4:6,crush:.516})
 }
 return b.geo()
}
export function sleeve(root,tool,d,kit,small){
 const hand=ricePaw(tool,d,kit,small)
 const M=small?10:14,geometry=armGeometry(d,small)
 const attr=geometry.attributes.position
 const indices=new Uint16Array(attr.count*4),weights=new Float32Array(attr.count*4)
 for(let i=0;i<attr.count;i++){
    const z=clamp(attr.getZ(i))*M,l=min(M-1,Math.floor(z)),f=z-l
    indices[4*i]=l;indices[4*i+1]=l+1
    weights[4*i]=1-f;weights[4*i+1]=f
 }
 geometry.setAttribute('skinIndex',new T.BufferAttribute(indices,4))
 geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
 const nodes=[],inverses=[]
 const rig=group(root);rig.name=d<0?'团雪 · 右臂':'团雪 · 左臂'
 for(let k=0;k<=M;k++){
    const joint=new T.Bone();joint.name=(d<0?'Rt':'Lt')+'-sleeve-'+k
    rig.add(joint);nodes.push(joint);inverses.push(new T.Matrix4().makeTranslation(0,0,-k/M))
 }
 const sk=new T.Skeleton(nodes,inverses)
 const tube=new T.SkinnedMesh(geometry,kit.cloth)
 tube.name=rig.name+' · 衣袖'
 tube.bind(sk,new T.Matrix4());tube.frustumCulled=false
 rig.add(tube)
 const A=vec(d*.226,.849,.081),B=vec(),C=vec()
 const D=vec(),tangent=vec(),cross=vec(),axis=vec(),radial=vec(),frame=new T.Matrix4()
 const Y=vec(0,1,0),X=vec(1,0,0),turn=new T.Quaternion()
 // Pole-vector solver with a rounded elbow. Resolve wrist in hare
 // space, so it is independent of the shop, the island and camera pose.
 function pose(t,hit,lift){
    const rise=.008*cos(t*2.58)+.023*lift-.026*hit
    A.set(d*.248,.819+rise,.079+.049*hit)
    C.copy(hand.anchor).applyQuaternion(tool.quaternion).add(tool.position)
    const distance=C.distanceTo(A)
    D.subVectors(C,A).normalize()
    B.set(.957*d,-.951,-.084)
    B.addScaledVector(D,-B.dot(D)).normalize()
    const shift=min(.23,.518*distance*distance,sqrt(max(.0332,.479*.479-distance*distance*.25)))
    B.multiplyScalar(shift)
    const L=distance
    for(let k=0;k<=M;k++){
       const u=k/M,joint=nodes[k],bend=4*u*(1-u)
       joint.position.lerpVectors(A,C,u).addScaledVector(B,bend)
       axis.copy(D).multiplyScalar(L).addScaledVector(B,4-8*u).normalize()
       if(k===0){
          radial.crossVectors(Y,axis)
          if(radial.lengthSq()<.001)radial.crossVectors(X,axis)
          radial.normalize()
          if(radial.x<0)radial.negate()
       }else radial.applyQuaternion(turn.setFromUnitVectors(tangent,axis))
       tangent.copy(axis)
       cross.crossVectors(axis,radial).normalize()
       joint.quaternion.setFromRotationMatrix(frame.makeBasis(radial,cross,axis))
    }
 }
 return {...hand,rig,tube,nodes,A,B,C,pose}
}
