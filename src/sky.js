import {T,mesh,shader,vec,PI,sin,cos,rng,tau,flat,clamp,canvasMap} from './base'
import {skydome} from './atmosphere'
const finish=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`
const noise=`
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 v){
 vec2 p=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1)),f.x),f.y);
}
float field(vec2 uv){
 mat2 m=mat2(1.62,1.19,-1.19,1.62);
 float r=.55*noise(uv);uv=m*uv+17.;
 r+=.25*noise(uv);uv=m*uv+31.;
 r+=.13*noise(uv);uv=m*uv;
 return r+.07*noise(uv);
}
`
export function heaven(w){
 const {maps,scene,time}=w
 const bg=mesh(scene,new T.SphereGeometry(820,45,22),shader({
  side:T.BackSide,depthWrite:false,
  uniforms:{night:w.dark,dawn:maps.dawn,clock:time,lace:maps.lace},
  vertexShader:`
   varying vec3 direction;
   void main(){
     direction=position;
     vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
     gl_Position=clip.xyww;
   }`,
  fragmentShader:noise+`
  uniform float night;
  varying vec3 direction;
  uniform float clock;
  uniform sampler2D dawn;
  ${skydome}
  void main(){
    vec3 d=normalize(direction);
    float a=atan(d.x,-d.z);
    float e=asin(d.y);
    float u=.432+a*.15915494;
    u+=(u-.356)*.69*exp(-170.*(u-.356)*(u-.356));
    float v=.401+e*.57;
    vec2 st=vec2(fract(u),clamp(v,.002,.993));
    vec3 c=texture2D(dawn,st).rgb;
    float t=smoothstep(.0,.07,min(st.x,1.-st.x));
    vec3 seam=mix(texture2D(dawn,vec2(.003,st.y)).rgb,texture2D(dawn,vec2(.997,st.y)).rgb,.5);
    c=mix(seam,c,t);
    float l=dot(c,vec3(.26,.61,.13));
    c=mix(c,vec3(l),.23)*vec3(1.,1.065,1.15)+vec3(.056,.082,.117);
    float white=smoothstep(-.03,.75,e);
    c=mix(c,vec3(.45,.66,.97),white*.31);
    c=mix(c,vec3(.084,.29,.62),smoothstep(.63,1.27,e));
    c=mix(c,vec3(.56,.68,.84),smoothstep(.04,-.55,e)*.74);
    float sun=length(d-normalize(vec3(-.457,.084,-.89)));
    c+=vec3(1.,.87,.49)*(.106*exp(-sun*5.)+.286*exp(-sun*18.));
    c=tideSky(d,c,a,e,l,sun,night);
    gl_FragColor=vec4(c,1.);
    `+finish+`}`
 }))
 bg.frustumCulled=false;bg.renderOrder=-100
 const sea=mesh(scene,new T.PlaneGeometry(1400,1400,112,112),shader({
  uniforms:{night:w.dark,clock:time},
  vertexShader:`
  varying vec3 at;
  void main(){
    at=(modelMatrix*vec4(position,1.)).xyz;
    at.y+=sin(at.x*.084)*3.2+sin(at.z*.17+sin(at.x*.1))*1.7;
    gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
  }`,
  fragmentShader:noise+`uniform float clock,night;
  varying vec3 at;
  void main(){
    vec2 uv=at.xz*.031+vec2(clock*.012,clock*.004);
    float h=field(uv+noise(uv*1.85)*.5);
    float g=field(uv+vec2(-.2,-.17)+noise(uv*1.85)*.5);
    float f=smoothstep(135.,450.,distance(cameraPosition,at));
    vec3 c=mix(vec3(.205,.306,.495),vec3(.89,.824,.85),smoothstep(.14,.73,h))+(h-g)*vec3(1.25,.94,.82);
    c=mix(max(c,vec3(.342,.443,.641)),vec3(.94,.803,.811),f*.86);
    c*=mix(vec3(1.),vec3(.052,.123,.33),night);
    gl_FragColor=vec4(c,1.-smoothstep(240.,518.,length(at-cameraPosition)));
    `+finish+`}`,
   transparent:true,depthWrite:false
 }),0,-47,-52)
 sea.rotation.x=-PI*.5;sea.renderOrder=-91
 const rand=rng(1737)
 // Each tuft is at a different world depth. Fade through it at arm's length.
 const tufts=[]
 const planes=new T.PlaneGeometry(1,1)
 const options=new T.InstancedBufferAttribute(new Float32Array(350*2),2)
 planes.setAttribute('salt',options)
 const mat=shader({uniforms:{night:w.dark,cloud:maps.mist},transparent:true,depthWrite:false,
    vertexShader:`
    attribute vec2 salt;varying vec2 st;varying float dist,alpha,flipped;
    void main(){
      alpha=salt.x;flipped=salt.y;
      vec3 origin=instanceMatrix[3].xyz;
      vec2 wh=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
      vec4 mv=viewMatrix*vec4(origin,1.);
      mv.xy+=position.xy*wh;
      gl_Position=projectionMatrix*mv;
      dist=length(cameraPosition-origin);
      st=uv;
    }`,
    fragmentShader:`
    varying vec2 st;varying float dist;
    varying float alpha,flipped;uniform float night;uniform sampler2D cloud;
    void main(){
      vec4 a=texture2D(cloud,vec2(mix(st.x,1.-st.x,flipped),st.y));
      vec3 c=a.rgb*vec3(.88,.93,1.)+vec3(.088,.11,.167);
      c=mix(c,vec3(.97,.818,.794),smoothstep(105.,430.,dist)*.61);
      c*=mix(vec3(1.),vec3(.069,.147,.358),night);
      float k=smoothstep(.0,.13,st.x)*smoothstep(1.,.87,st.x)*smoothstep(.0,.14,st.y);
      gl_FragColor=vec4(c,a.a*alpha*k*smoothstep(.45,15.,dist));
      `+finish+`}`
   })
 const layer=new T.InstancedMesh(planes,mat,350);scene.add(layer)
 layer.frustumCulled=false;layer.renderOrder=-60;layer.count=0
 const dummy=new T.Object3D()
 function tuft(x,y,z,size,opacity=1,stretch=.59,lift=.8){
   if(w.cloudClearance&&Math.hypot(x,z-24)<w.cloudClearance&&y>-26)return
   tufts.push({x,y,z,opacity,flip:rand()>.5?1:0,ph:rand(0,6.28),s:rand(.028,.067),lift,size,stretch})

 }
 for(let i=0;i<(w.compact?78:128);i++){
  let a=i*2.4,r=rand(89,355),h=rand(60,140)
  tuft(r*sin(a),-46+rand(-8,6),r*cos(a)-48,h,rand(.91,1),rand(.37,.61))
 }
 for(let i=0;i<(w.compact?42:69);i++){
  let a=i*2.4,r=rand(20,130)
  tuft(r*sin(a),rand(-44,-26),r*cos(a)-48,rand(56,115),rand(.75,1),rand(.29,.5))
 }
 for(let [x,y,z,s,st=.46] of [[-27,-18,-45,41],[30,-26,-72,54],[48,-12,-26,40],[-61,-4,-115,60],[-7,-10,-147,50],[-37,-23,27,60],[-39,7,-162,40],[32,-5,-176,56]]){
   tuft(x,y,z,s,.83,st)
 }
 for(let k=0;k<(w.compact?14:24);k++){
   const a=2.41*k,r=rand(76,166)
   tuft(17+r*sin(a),rand(-38,-19.61),-64+r*cos(a),rand(47,88),.976,rand(.36,.501),.69)
 }
 for(let [x,y,z,s,power] of [[-32,-12,-60,38,.95],[-21,-8,-114,62,.86],[22,-18,-63,62,.91],[54,-13,-78,48,.93],[44,-6,-147,39,.916],[54,-9,-33,69,.861],[78,7,-43,52,.836],[91,4,-23,41,.871],[-78,-7,-49,51,.864],[5,-14,-31,54,.78],[-36,-9,-41,41,.876]])tuft(x,y,z,s,power,.354,.66)
 w.mist=tuft
 w.actors.push(({t,pos})=>{
  let i=0
  for(let q of tufts)q.dist=(q.x-pos.x)**2+(q.y-pos.y)**2+(q.z-pos.z)**2
  tufts.sort((a,b)=>b.dist-a.dist)
  for(let {x,y,z,ph,s,lift,size,stretch,opacity,flip} of tufts){
   dummy.position.set(x+sin(t*s+ph)*5*lift,y+sin(t*.11+ph)*lift,z+cos(t*s+ph)*2*lift)
   dummy.scale.set(size,size*stretch,1);dummy.updateMatrix()
   layer.setMatrixAt(i,dummy.matrix);options.setXY(i,opacity,flip);i++
  }
  layer.count=i;layer.instanceMatrix.needsUpdate=true;options.needsUpdate=true
 })
}
export function spring(w,p,x,y,z,r,hue=0){
 const geo=new T.CircleGeometry(r,80)
 const water=mesh(p,geo,shader({
   uniforms:{night:w.dark,clock:w.time,base:hue?vec(.025,.162,.229):vec(.037,.222,.234),dawn:w.maps.dawn},
   transparent:true,depthWrite:false,
   vertexShader:`varying vec3 at;varying vec2 st;
   void main(){st=uv;at=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}
   `,
   fragmentShader:noise+`varying vec3 at;varying vec2 st;uniform vec3 base;uniform float clock,night;uniform sampler2D dawn;
   void main(){
    vec2 uv=at.xz*vec2(4.,13.);
    vec3 v=normalize(cameraPosition-at);
    float n=noise(uv+clock*.74)+.52*noise(uv*1.6-clock*.43);
    float w=sin(length(st-.5)*120.-clock*2.+n*2.);
    float fr=pow(1.-max(v.y,.0),2.);
    vec3 h=normalize(vec3(v.x,v.y+n*.081,v.z));
    vec3 sky=texture2D(dawn,vec2(fract(.432+atan(-h.x,h.z)*.159),.39+h.y*.42)).rgb;
    float foam=smoothstep(.469,.50,length(st-.5)+n*.009);
    vec3 c=mix(base,sky*vec3(1.,.95,.93)+vec3(.21,.28,.35),.089+fr*.48)+.036*w+.068*n;
    c+=vec3(1.,.91,.69)*smoothstep(1.16,1.51,n)*.82+foam*.38;
    c*=mix(vec3(1.),vec3(.157,.316,.549),night);
    gl_FragColor=vec4(c,.83+fr*.15);
    `+finish+`}`
 }),x,y,z)
 water.rotation.x=-PI/2;water.renderOrder=-5
}
export function fall(w,p,x,y,z,width,H,yaw=0,front=2){
 const geo=new T.PlaneGeometry(1,1,16,36)
 const o=mesh(p,geo,shader({
  uniforms:{night:w.dark,clock:w.time,seed:x+z,H,width,front},
  transparent:true,depthWrite:false,
  vertexShader:`
  varying vec2 st;varying float dist;
  uniform float seed,H,width,front,clock;
  void main(){
    st=vec2(uv.x,1.-uv.y);float v=st.y;
    float wave=sin(uv.x*31.+seed+v*7.-clock*2.);
    vec3 p=vec3(position.x*width*(1.+v*.31)+v*v*width*.89+wave*v*.173,-v*H,front*sqrt(v)*1.47+wave*.047+sin(v*6.-clock)*v*.31);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    dist=length(mv.xyz);
    gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:noise+`
  varying vec2 st;varying float dist;uniform float seed,clock,H,night;
  void main(){
    vec2 q=vec2(st.x*24.,sqrt(st.y+.04)*H*.19-clock*3.);
    float n=noise(q+seed)*.63+.37*noise(q*3.+10.);
    float m=noise(vec2(q.x*2.2,clock*.53));
    float f=noise(q*vec2(.52,2.6));
    vec3 c=mix(vec3(.113,.573,.681),vec3(1.128,1.189,1.26),min(1.,.087+n*.611+f*.447+st.y*.5));
    c=mix(c,vec3(.49,.794,.941),.196+.23*cos(q.x*3.31+q.y*2.09));
    c+=smoothstep(.69,.9,n)*.36;
    float fade=clamp(smoothstep(.29,.94,st.y)+.15*st.y,0.,1.);
    float e=smoothstep(.018,.289,min(st.x,1.-st.x)+m*.158-.042);
    c*=mix(vec3(1.),vec3(.196,.532,.831),night);
    gl_FragColor=vec4(c,(.26+n*.72+m*.116)*e*(1.-fade)*min(1.,.52+f));
    `+finish+`}`
 }),x,y,z)
 o.rotation.y=yaw;o.renderOrder=-22;o.frustumCulled=false
 const pos=p.localToWorld(vec(x,y,z));w.waters.push({pos,H,width})
 w.mist(pos.x+sin(yaw)*front,pos.y-H*.84,pos.z+cos(yaw)*front,width*7.5,.71,.59,.18)
}

