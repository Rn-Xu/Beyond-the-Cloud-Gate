// Nine Autumns roams along a continuous path sampled in arc length.
// A planted foot keeps the world-space transform from its touchdown.
// During a step the swing runs between two such transforms.
import {T,tau,PI,cos,sin,abs,min,max,hypot,clamp,smooth,lerp,vec,mod,mesh,shader,surface,group,col} from './base'
export const stagSteps=[
 [-.914,5.54],[2.113,8.237],[5.916,7.857],[8.482,4.265],[6.072,1.934],[2.143,1.342],
 [-2.717,1.369],[-7.322,1.257],[-10.231,3.498],[-9.811,6.537],[-6.36,7.719],[-3.216,5.449]
]
const widths=[.044,.043,.021,.024],lengths=[.027,-.034,.042,-.045]
export function fallow(s,model){
 const height=s.elevation,steps=stagSteps
 const curve=new T.CatmullRomCurve3(steps.map(([a,b])=>vec(a,0,b)),true)
 curve.arcLengthDivisions=1920
 const L=curve.getLength(),root=model.root
 const before=vec(),after=vec(),p=vec(),q=vec(),center=vec(),slope=vec()
 const dX=vec(),dZ=vec(),delta=new T.Quaternion(),euler=new T.Euler(0,0,0,'YXZ')
 function centerline(a,v){
    curve.getPointAt(mod(a/L),v)
    return v
 }
 function sample(distance,side,long,out){
    centerline(distance-.063,before)
    centerline(distance+.063,after)
    const dx=after.x-before.x,dz=after.z-before.z
    const f=1/(hypot(dx,dz)||1)
    centerline(distance,out)
    out.x+=f*(side*dz+long*dx)
    out.z+=f*(long*dz-side*dx)
    return Math.atan2(dx,dz)
 }
 const stride=1.094
 let C=1,S=0,pathS=0,sign=1,turn=0,angle=0,pivot=0
 const axY=vec(0,1,0),roll=new T.Quaternion()
 const state={foot,feed:0,speed:0,phase:0,alert:0,bow:0,yaw:0}
 const samples=Array.from({length:4},()=>vec())
 function foot(item,out,f,duration){
    const {E,front,d}=item
    const at=pathS+sign*(.5*duration-f)*stride
    const f0=smooth(f,duration,1)
    const u=E.base.x*.001,v=E.base.z*.001
    let offset=0
    if(turn){
       // In a pivot the four foot targets lie on concentric arcs about
       // the sternum. Keep the yaw, as well as the point of contact,
       // fixed throughout the planted part of each step.
       const key=pivot+(.5*duration-f)/5
       const a=angle+turn*PI*clamp(key),b=angle+turn*PI*clamp(key+.2)
       p.set(center.x+u*cos(a)+v*sin(a),0,center.z+v*cos(a)-u*sin(a))
       q.set(center.x+u*cos(b)+v*sin(b),0,center.z+v*cos(b)-u*sin(b))
       p.lerp(q,f0)
       offset=lerp(a,b,f0)-root.rotation.y
    }else{
       sample(at,u*sign,v*sign,p)
       if(f0>0){
          sample(at+sign*stride,u*sign,v*sign,q)
          p.lerp(q,f0)
       }
    }
    // A pivot starts and ends on precisely the resting footprint.
    const walking=turn?1:smooth(state.speed,.005,.514)
    const tx=C*(p.x-root.position.x)-S*(p.z-root.position.z)
    const tz=S*(p.x-root.position.x)+C*(p.z-root.position.z)
    out.x=lerp(out.x,tx*1000,walking)
    out.z=lerp(out.z,tz*1000,walking)
    const x=root.position.x+(C*out.x+S*out.z)*.001
    const z=root.position.z+(C*out.z-S*out.x)*.001
    const h=height(x,z),b=.044
    const ax=(height(x+b*C,z-b*S)-height(x-b*C,z+b*S))/(2*b)
    const az=(height(x+b*S,z+b*C)-height(x-b*S,z-b*C))/(2*b)
    delta.setFromEuler(euler.set(-Math.atan(az),0,Math.atan(ax),'ZXY'))
    if(turn)E.quaternion.premultiply(roll.setFromAxisAngle(axY,offset))
    E.quaternion.premultiply(delta)
    // Round a convex ridge across both toes. No slippage along the bank.
    let raise=0
    for(let k=0;k<4;k++)for(let e=-1;e<=1;e+=2){
       const a=widths[k]*e,j=lengths[k]
       const y=height(x+C*a+S*j,z+C*j-S*a)
       raise=max(raise,y-h-ax*a-az*j)
    }
    out.y+=(h-root.position.y+raise)*1000
    item.bank=h
    const i=(front?0:2)+(d<0?0:1)
    samples[i].set(x,h,z)
 }
 let filter=0
 function place(t,dist,speed=0,feed=0,yaw=0,alert=0,bow=0,relax=0,motion=null){
    pathS=mod(dist,L)
    sign=motion?.sign??1
    turn=motion?.spin||0;pivot=motion?.pivot||0
    angle=sample(pathS,0,0,center)+(sign<0?PI:0)
    const a=angle+turn*PI*pivot
    S=sin(a);C=cos(a)
    const {x,z}=center,h=height(x,z)
    const up=height(x+.578*S,z+.578*C),down=height(x-.558*S,z-.558*C)
    root.position.set(x,.442*h+.279*(up+down),z)
    root.rotation.y=a
    const phase=turn?(motion.phaseSeed??0)+pivot*5:(motion?.trail??dist)/stride
    Object.assign(state,{speed,feed,phase,yaw,alert,bow,relax})
    model.pose(t,state)
    return state
 }
 return {L,steps,height,place,sample,samples,state,at:()=>pathS,stride}
}
export function deerShade(s,model){
 const {p,w,elevation}=s,m=11,n=21
 const pts=Array.from({length:5},()=>new T.Vector3())
 const ink=shader({uniforms:{mark:pts},transparent:true,depthWrite:false,vertexShader:`
 varying vec2 here;
 void main(){
    here=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,fragmentShader:`
 varying vec2 here;
 uniform vec3 mark[5];
 void main(){
    float intensity=0.;
    for(int i=0;i<4;i++){
       vec2 d=here-mark[i].xz;
       float h=max(0.,mark[i].y);
       float w=1.+.13*h;
       intensity=max(intensity,(.69*exp(-dot(d,d)*194./w)+.21*exp(-dot(d,d)*41./w))/(1.+h*17.));
    }
    vec2 f=uvGuess;
    float body=.319*exp(-dot(f*vec2(1.91,1.07),f*vec2(1.91,1.07)));
    float a=1.-(1.-body)*(1.-intensity);
    gl_FragColor=vec4(.019,.018,.012,a);
 }`.replace('uvGuess','here-mark[4].xz')})
 const g=surface(m,n,(u,v)=>[2.6*(u-.5),0,3.84*(v-.5)],true)
 const o=mesh(p,g,ink)
 o.frustumCulled=false;o.visible=false;o.renderOrder=-2;o.name='九秋 · 贴地软影'
 const a=g.getAttribute('position'),{root,rig}=model
 let px=1e6,pz=1e6
 return ({visible=true}={})=>{
    const x=root.position.x,z=root.position.z
    o.visible=visible&&root.visible
    if(!o.visible)return
    if(abs(x-px)+abs(z-pz)>.066){
       px=x;pz=z
       for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
          const X=x+(i/m-.5)*3.641,Z=z+(j/n-.5)*3.641
          a.setXYZ(j*(m+1)+i,X,elevation(X,Z)+.014,Z)
       }
       a.needsUpdate=true
    }
    const y=root.position.y,c=cos(root.rotation.y),t=sin(root.rotation.y)
    for(let i=0;i<4;i++){
       const leg=rig.joints[i],F=leg.E.position
       pts[i].set(x+.001*(c*F.x+t*F.z),y+F.y*.001-leg.bank,z+.001*(c*F.z-t*F.x))
    }
    pts[4].set(x+.069,y,z-.072)
 }
}
