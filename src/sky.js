import {T,mesh,shader,vec,PI,sin,cos,rng,tau,flat,clamp,canvasMap} from './base'
import {reflection} from './mirror'
import {snell} from './snell'
import {skydome,cloudDepth} from './atmosphere'
import {cloudMap,cloudRay} from './billow'
import {spillway} from './outlets'
import {waterDetail} from './distance'
import {bankFrame} from './bankframe'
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
  uniforms:{night:w.dark,dawn:maps.dawn,clock:time,lace:maps.lace,cloudLobes:cloudMap()},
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
  ${cloudRay}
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
    vec4 vapour=bankAlong(cameraPosition,d,711.,clock,night);
    c=c*(1.-vapour.a)+vapour.rgb;
    gl_FragColor=vec4(c,1.);
    `+finish+`}`
 }))
 // Draw the dome last in the opaque pass. Opaque eaves, the dragon and
 // the cliffs have already written depth and mask the costly sky rays.
 bg.frustumCulled=false;bg.renderOrder=950;w.skyDome=bg
 const rand=rng(1737)
 // Each tuft is at a different world depth. Fade through it at arm's length.
 const tufts=[]
 const planes=new T.PlaneGeometry(1,1,w.compact?4:7,1),cloudViewer=vec()
 // Tighten the invisible border of the cloud texture. Keep the original
 // horizontal bends on every meridian and the same interpolated UVs.
 const {position:pt,uv}=planes.attributes
 for(let i=0;i<pt.count;i++){
    const u=uv.getX(i),edge=Math.min(u,1-u)
    const y=uv.getY(i)===1?(.76+.21*Math.min(1,edge*3.5)):(.092+.024*Math.min(1,edge*4))
    uv.setY(i,y);pt.setY(i,y-.5)
 }
 const options=new T.InstancedBufferAttribute(new Float32Array(350*2),2)
 planes.setAttribute('salt',options)
 const mat=shader({uniforms:{night:w.dark,cloud:maps.mist,cloudViewer},transparent:true,depthWrite:false,
    vertexShader:`
    ${bankFrame}
    attribute vec2 salt;varying vec2 st;varying vec3 location;varying float dist,alpha,flipped;
    void main(){
      alpha=salt.x;flipped=salt.y;
      vec3 origin=instanceMatrix[3].xyz;
      vec2 wh=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
      float weight;
      location=bankFrame(origin,position.xy*wh,wh.x,weight);
      gl_Position=weight>0.?projectionMatrix*viewMatrix*vec4(location,1.):vec4(2.,2.,2.,1.);
      dist=length(cloudViewer-origin);alpha*=weight;
      st=uv;
    }`,
    fragmentShader:`
    varying vec2 st;varying float dist;
    varying vec3 location;
    varying float alpha,flipped;uniform float night;uniform sampler2D cloud;
    float courtyard(vec3 anchor,float radius){
      vec3 d=location-anchor;
      float fall=smoothstep(2.,36.,-d.y);
      float edge=length(d.xz)-radius*mix(1.143,.647,fall);
      return smoothstep(-.15,12.31,edge);
    }
    void main(){
      vec4 a=texture2D(cloud,vec2(mix(st.x,1.-st.x,flipped),st.y));
      // Empty margins of the source need no cliff or courtyard tests.
      if(a.a*alpha<.0019)discard;
      vec3 c=a.rgb*vec3(.891,.921,.987)+vec3(.046,.076,.125);
      c=mix(c,vec3(.97,.818,.794),smoothstep(105.,430.,dist)*.61);
      c*=mix(vec3(1.),vec3(.069,.147,.358),night);
      float k=smoothstep(.012,.219,min(st.x,1.-st.x))*smoothstep(.0,.163,1.-st.y);
      // The old cloud image has a sharply outlined underside. Give the
      // base a soft, eroded skirt without flattening its sunlit crown.
      float base=.118+.056*cos(st.x*11.2)+.029*cos(st.x*27.34);
      k*=smoothstep(base,.431+.029*sin(st.x*7.3),st.y);
      // Feather world-space cloud banks before reaching an inhabited terrace.
      // This keeps billboard edges from slicing across the grass in a dive.
      if(location.y>-47. && abs(location.x)<122. && location.z<47. && location.z>-217.){
        float edge=courtyard(vec3(0.,0.,6.),12.4)*courtyard(vec3(-86.,6.,-54.),15.);
        edge*=courtyard(vec3(89.,22.,-30.),15.)*courtyard(vec3(27.,8.,-176.),14.);
        edge*=courtyard(vec3(32.,10.,-91.),19.);
        k*=mix(1.,edge,smoothstep(-47.,-23.,location.y));
      }
      gl_FragColor=vec4(c,a.a*alpha*k*smoothstep(1.25,19.,dist)*mix(.5,1.,smoothstep(-19.,5.,location.y)));
      ${cloudDepth(w)}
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
  cloudViewer.copy(pos)
  for(let q of tufts)q.dist=(q.x-pos.x)**2+(q.y-pos.y)**2+(q.z-pos.z)**2
  tufts.sort((a,b)=>b.dist-a.dist)
  for(let {x,y,z,ph,s,lift,size,stretch,opacity,flip} of tufts){
   dummy.position.set(x+sin(t*s+ph)*5*lift,y+sin(t*.11+ph)*lift,z+cos(t*s+ph)*2*lift)
   dummy.scale.set(size,size*stretch,1);dummy.updateMatrix()
   layer.setMatrixAt(i,dummy.matrix);options.setXY(i,opacity,flip);i++
  }
  if(__DEBUG__&&i>options.count)throw new Error('cloud budget')
   layer.count=i;layer.instanceMatrix.needsUpdate=true;options.needsUpdate=true
 })
}
export function spring(w,p,x,y,z,r,hue=0){
 const geo=new T.CircleGeometry(r,128)
 const waves=Array.from({length:4},()=>new T.Vector4(0,0,-200,0))
 const lake=w.lakes.at(-1)
 let waveIndex=0
 lake.ripple=(x,z,t,power=1)=>{waves[waveIndex++%4].set(x,z,t,power)}
 const water=mesh(p,geo,shader({
   uniforms:{waves,night:w.dark,clock:w.time,base:hue?vec(.026,.138,.188):vec(.038,.169,.169),
     dawn:w.maps.dawn,projectWater:new T.Matrix4(),reflectance:0,skyWater:w.maps.dawn,ink:hue},
   transparent:true,depthWrite:false,
   vertexShader:`varying vec3 at;varying vec2 st;
   void main(){st=uv;at=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}
   `,
   fragmentShader:noise+`varying vec3 at;varying vec2 st;uniform vec3 base;uniform float clock,night;uniform sampler2D dawn;
   uniform float reflectance,ink;
   uniform vec4 waves[4];
   uniform sampler2D skyWater;
   uniform mat4 projectWater;
   void main(){
    vec2 uv=at.xz*vec2(4.,13.);
    vec3 v=normalize(cameraPosition-at);
    float n=noise(uv+clock*.74)+.52*noise(uv*1.6-clock*.43);
    float w=sin(length(st-.5)*120.-clock*2.+n*2.);
    float wake=0.;
    for(int i=0;i<4;i++){
      vec4 splash=waves[i];
      float age=clock-splash.z;
      if(age>=0.&&age<1.71){
        float gap=length(at.xz-splash.xy)-.897*age;
        wake+=sin(gap*41.)*exp(-abs(gap)*9.)*(1.-age/1.71)*splash.w;
      }
    }
    float fr=pow(1.-abs(v.y),2.);
    w+=wake*4.;
    vec3 h=normalize(vec3(v.x,v.y+n*.081,v.z));
    vec3 sky=texture2D(dawn,vec2(fract(.432+atan(-h.x,h.z)*.159),.39+h.y*.42)).rgb;
    float foam=smoothstep(.467,.514,length(st-.5)+n*.009);
    vec3 tint=mix(vec3(1.),vec3(.157,.316,.549),night);
    vec3 light=(sky*vec3(1.,.95,.93)+vec3(.21,.28,.35))*tint;
    vec2 ripple=vec2(noise(uv*.273+clock*.19),noise(uv*.343-clock*.33))-.5;
    vec4 screen=projectWater*vec4(at,1.);
    vec2 lookup=screen.xy/max(screen.w,.0001)+ripple*vec2(.023,.05)+vec2(.003*w,.007*(n-.71));
    if(reflectance>.001){
      float blend=reflectance*smoothstep(.0,.083,min(min(lookup.x,lookup.y),min(1.-lookup.x,1.-lookup.y)));
      vec3 reflection=texture2D(skyWater,lookup).rgb;
      light=mix(light,reflection*vec3(.993,1.108,1.232),blend*.932);
    }
    float eddy=length((st-.5)*vec2(1.,1.07))+.0015*(w+n);
    float lace=pow(max(0.,sin(eddy*365.-clock*3.7)),15.)*noise(uv*.27+clock*.217);
    vec3 c=mix(base*tint,light,.199+fr*.58+.061*reflectance);
    c+=tint*(.014*w+.037*n+.068*lace+foam*.278);
    c+=tint*vec3(1.,.898,.69)*smoothstep(1.196,1.547,n)*.72;
    c+=vec3(.49,.824,.753)*max(0.,wake);
    if(cameraPosition.y<at.y){
      ${snell}
    }else gl_FragColor=vec4(c,mix(.43,.682,ink)+fr*mix(.48,.28,ink));
    `+finish+`}`
 }),x,y,z)
 water.rotation.x=-PI/2;water.renderOrder=-5
 water.name=lake.id===2?'照花汀 · 俯仰':'摘星楼 · 流光'
 water.userData.noPoolReflection=true
 if(__DEBUG__)lake.sheet=water
 reflection(w,p,water)
}
// The wetted apron, the convex lip and the falling sheet use one set
// of coordinates. Flow coordinates encode physical transit time so the
// bright foam travels over the rim and accelerates down the face.
export function fall(w,site,x,y,z,width,H,yaw=0,front=2,offset=0,lift=0,run=1.48,style=0){
 const p=site.p
 x+=sin(yaw)*offset;z+=cos(yaw)*offset;y+=lift
 spillway(site,x,y,z,yaw,width,run,style)
 const nx=w.compact?20:40,ny=w.compact?44:68,crest=w.compact?8:13
 const geo=new T.PlaneGeometry(1,1,nx,ny)
 const duration=Math.sqrt(H*.204)
 const speed=front*1.68/duration
 const seed=x+.263*z+H*.375
 const st=geo.attributes.uv
 for(let i=0;i<st.count;i++){
    const j=Math.floor(i/(nx+1))
    const q=(j-crest)/(ny-crest)
    st.setY(i,q<0?(j-crest)/crest:Math.pow(q,1.26))
 }
 const o=mesh(p,geo,shader({
  uniforms:{night:w.dark,clock:w.time,seed,H,width,front,run,duration,speed,lace:w.maps.lace},
  transparent:true,depthWrite:false,
  vertexShader:`
  varying vec3 st;
  varying float dist;
  uniform float seed,H,width,front,clock,run,duration,speed;
  void main(){
    float t=max(0.,uv.y),v=t*t;
    float supply=min(0.,uv.y)*run;
    float delay=t*duration+supply/speed;
    float lane=uv.x*width;
    float wave=sin(lane*16.46+seed+delay*4.87-clock*4.87);
    float veil=sin(lane*6.14+.837*seed+sin(2.23*(delay-clock)));
    float curl=.3*wave+.7*veil;
    float drop=smoothstep(.0,.288,t);
    float edge=uv.x*2.-1.;
    float wide=width*(.965-.081*smoothstep(.0,.31,t)+v*.531);
    float fluting=.035*edge*edge+.074*wave+.081*veil;
    float swell=smoothstep(-.48,.064,uv.y);
    float air=.315*sin(v*8.-clock*.926+seed);
    vec3 p=vec3(position.x*wide+v*(v*width*.615+wave*.168),
      -v*H+.026+.063*(-supply/run)+.015*curl+.019*swell*(1.-drop)*veil,
      supply+front*t*1.68+fluting*drop+air*v+.041*swell*curl);
    st=vec3(uv.x,uv.y,delay);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    dist=length(mv.xyz);
    gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`
  varying vec3 st;
  varying float dist;
  uniform sampler2D lace;
  uniform float seed,clock,H,night,width;
  void main(){
    float v=max(0.,st.y),u=st.x;
    float mouth=smoothstep(-.67,-.023,st.y);
    float flow=smoothstep(-.026,.196,st.y);
    float time=st.z-clock;
    float x=u*width;
    vec2 uv=vec2(x*.279+seed,time*.371);
    vec4 n=texture2D(lace,uv*vec2(1.,.74));
    vec4 m=texture2D(lace,uv*vec2(2.18,.537)+.029*n.bg);
    vec4 f=texture2D(lace,uv*vec2(.653,1.391)+.071*m.rg);
    float trace=texture2D(lace,vec2(x*.614,.021*clock+v*.381)+.021*f.rg).g;
    float glint=texture2D(lace,vec2(x*1.639+seed,time*1.151)+.044*n.gr).r;
    float fibre=.379*n.r+.351*m.g+.27*trace;
    float edge=min(u,1.-u);
    float breaks=(.035+.26*v+v*v*.52);
    float e=smoothstep(.004,.067+.11*v,edge+breaks*(trace-.53));
    float trough=(1.-flow)*(.19+.641*mouth);
    float crest=exp(-abs(st.y)*18.3);
    float bright=smoothstep(.416,.647,fibre);
    float strand=smoothstep(.515,.738,.65*m.r+.35*n.g);
    float drops=smoothstep(.528,.761,.6*glint+f.r*.4);
    float foam=clamp(.019+.611*bright+.264*f.g+.317*strand+.221*drops,0.,1.);
    vec3 deep=mix(vec3(.041,.237,.279),vec3(.138,.464,.504),mouth);
    vec3 sun=mix(vec3(.959,1.063,1.121),vec3(1.097,1.066,.971),crest*.713);
    vec3 c=mix(deep,vec3(.318,.646,.719),.176+.667*flow);
    c=mix(c,sun,foam*(.412+.575*flow));
    c+=vec3(.419,.546,.538)*trough*(.213+.43*f.r+.821*drops);
    c+=vec3(.427,.354,.233)*crest*(.44+.469*bright+.348*glint);
    c+=vec3(.184,.202,.217)*strand*glint;
    c*=mix(vec3(1.),vec3(.139,.413,.684),night);
    c+=night*vec3(.007,.128,.177)*drops*crest;
    float alpha=clamp(.218+foam*.73+.211*strand+.103*crest+.281*(1.-flow),.0,.965);
    float soften=1.-smoothstep(.352,.94,v);
    float root=smoothstep(-1.,-.739,st.y);
    float veil=1.-.319*smoothstep(.031,.522,v);
    float nearStone=1.-smoothstep(.78,1.56,H*v*v);
    // The bubbly sheet is nearly opaque in front of the apron. Only the
    // parted threads farther down expose the rock and the copper footing.
    alpha=mix(alpha,.984+.015*bright,nearStone*smoothstep(.015,.149,edge));
    veil=mix(veil,1.,nearStone);
    float comb=smoothstep(.49,.733,glint)*smoothstep(.32,.669,trace);
    c+=mix(vec3(.172,.171,.123),vec3(.046,.133,.141),night)*comb*nearStone;
    c*=1.-nearStone*(.079+.126*(1.-bright));
    c+=vec3(.026,.017,.011)*bright*foam;
    gl_FragColor=vec4(c,alpha*e*soften*root*veil*smoothstep(.02,.31,dist));
    ${cloudDepth(w)}
    `+finish+`}`
 }),x,y,z)
 o.rotation.y=yaw;o.renderOrder=-22;o.frustumCulled=false
 o.name='玉泉 · '+p.name
 // The opaque depth buffer is behind the sheet. In the linear desktop
 // colour target its spare alpha channel carries the uncovered fraction,
 // suppressing contact shadows that would otherwise outline the trough
 // through the white water. The immersive framebuffer keeps normal alpha.
 Object.assign(o.material,{blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor})
 o.onBeforeRender=r=>{
    o.material.blending=!r.xr.isPresenting&&w.pal.mode.value>.5&&r.getRenderTarget()?T.CustomBlending:T.NormalBlending
 }
 const pos=p.localToWorld(vec(x,y,z));w.waters.push({pos,H,width})
 // White filaments follow the same ballistic arc as the main curtain.
 // Slightly different speeds let the spray open up below the lip.
 const geometry=new T.BufferGeometry(),points=[]
 const rand=rng((x*107+z*19+H*31)|0)
 for(let i=0;i<(w.compact?73:204);i++)points.push(rand(-.49,.49),rand(0,1),rand(0,1))
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const dust=new T.Points(geometry,shader({
   uniforms:{night:w.dark,clock:w.time,H,width,front,duration},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`uniform float clock,H,width,front,duration;
   varying float power;
   void main(){
      float r=position.z;
      float pearl=step(.637,r);
      float s=fract(position.y+clock*mix((.934+.154*r)/duration,1.7+.584*r,pearl));
      float v=s*s;
      vec3 p=vec3(position.x*width*(1.+s*.65)+v*v*width*.61,-H*v+.036,
        front*s*1.68+.087+r*.177+s*(.49+r*.418));
      vec3 rim=vec3(position.x*width*(.961+.092*s),
         .029+s*(.124+.498*(r-.637))-.353*v,-.092+s*(.201+front*.128));
      p=mix(p,rim,pearl);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      float d=length(mv.xyz);
      gl_Position=projectionMatrix*mv;
      // Spread a distant droplet over a small footprint and conserve
      // its projected energy. A subpixel bead should not flash as
      // brightly as a nearby one when it crosses an MSAA boundary.
      float diameter=(13.+29.*r-26.*pearl)/max(.1,d);
      gl_PointSize=clamp(diameter,${w.compact?'2.42':'1.'},7.);
      power=smoothstep(.0,.137,s)*(1.-smoothstep(.381,.891,s))*(1.-smoothstep(43.,115.,d))*smoothstep(.28,1.098,d);
      power*=mix(.78,1.,pearl);
      ${w.compact?'power*=min(1.,diameter*diameter/(gl_PointSize*gl_PointSize));':''}
   }`,
   fragmentShader:`uniform float night;
   varying float power;
   void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(mix(vec3(.86,.949,1.),vec3(.192,.583,.86),night),power*(1.-smoothstep(.04,.5,r))*.76);
      ${cloudDepth(w)}
      #include <colorspace_fragment>
   }`
 }))
 dust.frustumCulled=false;dust.renderOrder=-20
 o.add(dust)
 waterDetail(w,o,width,H,run,front,nx,ny,crest)
 w.mist(pos.x+sin(yaw)*front,pos.y-H*.84,pos.z+cos(yaw)*front,width*7.5,.71,.59,.18)
}

