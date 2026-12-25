import {T,PI,tau,half,sin,cos,hypot,sqrt,pow,abs,clamp,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,shader,glow,Batch,WHITE} from './base'
import {freeReach} from './clearance'
import {ride} from './ride'
import {scabbard} from './scabbard'
import {phoenix} from './guard'
import {glaze,shell} from './carving'
const metal=0xc5883c,bronze=0x8a572b,ink=0x2e3540,edge=0xffdc86,jade=0x197983,deep=0x114452
const TIP=5.66
function shape(u){
 return (.314-.172*u)*pow(1-smooth(u,.75,1),.54)+.0004
}
const px=[-1,-.78,-.718,-.182,-.139,-.109,0,.109,.139,.182,.718,.78,1]
function ridge(u){return .016+.056*(1-u**3)}
function rise(x){
 x=abs(x)
 return x>.78?(1-x)*2.18:x>.182?.48+(.78-x)*.64:x>.14?.96:x>.11?1.03:.788
}
function steel(w){
 return shader({uniforms:{night:w.dark,clock:w.time,dawn:w.maps.dawn,decals:w.maps.lacquer},vertexShader:`
  varying vec3 n;varying vec3 vd;varying vec2 v;
  void main(){
    v=uv;
    vec4 point=modelMatrix*vec4(position,1.);
    vd=cameraPosition-point.xyz;
    n=(modelMatrix*vec4(normal,0.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*point;
  }`,
  fragmentShader:`varying vec3 n;varying vec3 vd;varying vec2 v;
    uniform float clock,night;uniform sampler2D dawn;uniform sampler2D decals;
    float hash(vec2 p){return fract(sin(dot(p,vec2(14.795,58.927)))*92513.61);}
    void main(){
      vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),V=normalize(vd);
      vec3 R=reflect(-V,N);
      float x=abs(v.x),z=v.y;
      vec3 env=texture2D(dawn,vec2(fract(.406+atan(R.x,-R.z)*.159),clamp(.432+.21*R.y,.02,.86))).rgb;
      float spark=pow(max(0.,dot(R,normalize(vec3(-.55,.31,-.92)))),21.);
      float glint=pow(max(0.,sin(z*4.-clock*1.41+v.x*.42)),15.);
      float d=abs(dot(N,V));
      float grain=hash(floor(v*vec2(515.,850.)));
      vec3 c=mix(vec3(.118,.287,.396),env,.326)+.042*grain;
      c+=vec3(.177,.103,.053)*(max(0.,-v.x)+spark);
      c*=.74+.44*smoothstep(.28,.746,x);
      c+=vec3(.18,.29,.34)*pow(max(0.,cos(11.*z-clock*.52)),18.);
      c+=vec3(.12,.22,.27)*max(0.,v.x);
      c+=vec3(.12,.054,.023)*(.81+.133*cos(z*170.));
      if(x>.748)c=mix(c,vec3(.997,.943,.874),.65+.28*(1.-d));
      if(x>.962)c=vec3(1.85,1.42,.94);
      float f=smoothstep(.22,.3,x)*(1.-smoothstep(.65,.708,x));
      vec3 pattern=texture2D(decals,vec2(.008+.48*fract(z*6.),.57+.42*(x-.2)/.52)).rgb;
      float wave=.495+.092*cos(39.*z+2.05*sin(13.*z));
      float gold=max(.52*smoothstep(.224,.534,pattern.r),.64*(1.-smoothstep(.008,.037,abs(x-wave))))*f;
      c=mix(c,vec3(.965,.732,.431)+spark*vec3(.473,.311,.137),gold*.86);
      c*=mix(vec3(1.),vec3(.339,.584,.871),night);
      if(x<.186)c=vec3(.94,.612,.252);
      if(x<.144)c=vec3(1.32,1.09,.611);
      if(x<.111)c=mix(vec3(.014,.322,.453),vec3(.179,1.08,1.24),.36+glint);
      if(x<.018)c=vec3(.793,1.7,1.762);
      if(x>.62&&x<.644)c=mix(c,vec3(1.,.723,.31),.72);
      c+=glint*.137;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }
  `})
}
export function sword(w,p,high=true,altar=false,rig=null){
 const o=group(p),b=new Batch(),l=new Batch()
 o.name=high?'霁光 · Jiguang':'剑影'
 if(high){
  for(let side of [-1,1]){
   for(let j=0;j<px.length-1;j++){
    const g=surface(1,37,(q,u)=>{
      const x=px[j+q]
      return [shape(u)*x,side*rise(x)*ridge(u),-TIP*u,x,u]
    },side<0)
    b.add(g,0xffffff)
   }
  }
  b.draw(o,steel(w))
  for(let j=0;j<12;j++){
   let u=(j+.36)*.072,y=ridge(u)*.812,z=-u*TIP
   l.box(0xfff2b8,0,y+.003,z,shape(u)*.133,.004,shape(u)*.133,0,0,PI/4)
  }
  b.a=[];b.b=[];b.c=[];b.i=[];b.uv=[];b.at=[]
 }else{
  for(let side of [-1,1]){
   b.add(surface(4,6,(q,u)=>{
    const h=q*2-1
    return [shape(u)*h,side*(1-abs(h))*.099,-TIP*u,q,u,tint(h<0?0xffe9cd:0xadbaca,h===0?1.51:1)]
   },side<0),WHITE)
  }
  l.box(0x7affff,0,.105,-2.576,.049,.031,5.11)
 }
 if(high){
   phoenix(b,l)
   if(!altar){
     // A fitted ferrule sits flush against the throat of the scabbard.
     shell(b,[[-.196,.281,.103,-.103,.74],[-.35,.316,.108,-.108,.67],
       [-.428,.324,.104,-.104,.67],[-.488,.335,.107,-.107,.68],
       [-.52,.34,.113,-.113,.67],[-.533,.307,.087,-.087,.63]],
       (q,u)=>tint(u>.73?edge:u>.601?bronze:metal,.93+.27*abs(q)),28,16)
     for(const side of [-1,1]){
       b.egg(deep,0,.111*side,-.398,.124,.014,.078,0,12)
       b.box(edge,0,.126*side,-.398,.061,.012,.061,0,0,PI/4)
     }
   }
 }
 b.rod(ink,[0,0,.142],[0,0,1.552],.11,.091,0,10)
 for(let i=0;i<(high?14:4);i++){
   let z=.22+i/(high?14:4)*1.34
   b.ring(i%3?metal:edge,0,0,z,.101,.016,0,0,0,high?14:7)
 }
 b.egg(metal,0,0,.021,.261,.155,.294,0,high?16:7)
 b.egg(jade,0,0,1.561,.169,.132,.165,0,8)
 b.ring(metal,0,0,1.727,.132,.036,half,0,0,12)
 if(high){
  for(let a of [-1,1]){
   b.ring(edge,0,.156*a,.02,.199,.031,half,0,0,32)
   b.egg(jade,0,.155*a,.02,.172,.075,.172)
   b.ring(metal,0,.223*a,.02,.092,.012,half,0,0,32)
   l.egg(0x57fff5,0,.211*a,.02,.068,.028,.068)
  }
  b.ring(edge,0,0,1.56,.148,.041)
 }
 const finish=glaze(w,4)
 b.draw(o,finish)
 l.draw(o,w.pal.light)
 if(high&&!altar){
   const top=new Batch(),silk=new Batch()
   top.rod(0xb72c16,[0,0,0],[0,0,.513],.042,.023)
   top.egg(edge,0,0,.489,.061)
   for(let j=0;j<7;j++){
     const x=(j-3)*.031
     silk.tube(j%3?0xc72817:0xe34c24,[[0,0,0],[x,0,.171],[x+.033,.013,.502],[x*.89,.04,.665+cos(j)*.083]],.02,6,5,.004)
   }
   const cord=top.draw(o,finish),fringe=silk.draw(o,finish)
   cord.position.z=1.842;fringe.position.z=2.355
   if(rig)Object.assign(rig,{cord,fringe})
 }
 if(high){
   const sp=glow(o,w.maps.glow,0x83fff8,0,.136,-4.178,.91,.39)
   const gem=glow(o,w.maps.glow,0x71ecff,0,.26,.065,.83,.56)
   const flare=glow(o,w.maps.glow,0xfff4ca,0,.051,-5.52,.75,.79)
   if(rig)rig.lights=[sp,flare]
   w.actors.push(({t})=>{
    sp.position.z=-1.778-(t*1.316)%3.63
    sp.material.opacity=.14+.31*sin(t*1.14)**2;flare.material.opacity=.54+.25*cos(t*2.36)
    gem.material.opacity=.32+.211*sin(t*3.43)
   })
 }
 return o
}
export function heroBlade(w){
 const carrier=group(w.scene),rig={}
 const o=sword(w,carrier,true,false,rig),loop=ride(w,carrier,o)
 const sheath=scabbard(w,carrier,o,rig),guard=freeReach(w,carrier,o,sheath.root)
 function sync({t,flight=1,arm=1,velocity=0,eye=w.eye,pos=eye.position,yaw=0,pitch=0,vr=false,turn=0}){
   let k=smooth(flight),h=sin(t*1.79),s=smooth(arm)
   const j=w.journey,phase=j.dock
   carrier.visible=arm>0&&!w.portrait
   if(!carrier.visible){loop.hide();sheath.hide();return}
   let pitchFollow=vr?0:pitch
   if(phase>=0&&j.mode==='play'&&!vr){
     const keep=smooth(phase,.636,.986)*(1-smooth(phase,1.21,1.762))*(j.motion?1-smooth(j.stow,0,.33):1)
     pitchFollow=lerp(pitch,clamp(pitch,-.047,.092),keep)
   }
   carrier.position.copy(pos);carrier.rotation.set(pitchFollow,-yaw,0,'YXZ')
   const docked=loop.move(t,phase,j.bladeHand,turn,vr)
   if(j.motion)sheath.move(j.stow,vr)
   else sheath.hide()
   if(docked)return guard(vr)
   const scale=lerp(.234,1,k)*(.3+.7*s)
   o.scale.setScalar(scale)
   o.position.set(lerp(.39,0,k)+turn*.082+(1-s)*.25,lerp(-.278,-1.175,k)+h*(vr?.008:.023)-sin(k*PI)*.19,lerp(-.721,.251,k)-sin(k*PI)*.46-(1-s)*1.73)
   o.rotation.set(lerp(.422,.111,k)+sin(t*1.71)*.003,lerp(.197,0,k)+turn*.048-.31*(1-s),lerp(1.107,0,k)-turn*.21+sin(t*1.335)*.012+2.86*(1-s),'YXZ')
   guard(vr)
 }
 return {o,carrier,sheath:sheath.root,sync}
}

