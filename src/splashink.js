// The river, the stepped waterfall and the miniature share their water
// coordinates. The ripples actually start at the player's foot position.
import {T,PI,tau,abs,sin,cos,lerp,sqrt,smooth,clamp,hypot,min,max,vec,shader,surface,mesh,glow,group,rng} from './base'
import {album} from './papermount'
const tide=.597
const vertex=`
varying vec3 world;
varying vec3 local;
varying vec2 tape;
varying float shoal;
attribute float shore;
void main(){
  local=position;
  world=(modelMatrix*vec4(position,1.)).xyz;
  tape=uv;shoal=shore;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const prefix=`
uniform float time,dusk;
uniform vec3 weather;
varying vec3 world;
varying vec3 local;
varying vec2 tape;
varying float shoal;
float roll(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1021,.1033,.1051));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
float lace(vec2 p){
   vec2 f=fract(p),u=f*f*(3.-2.*f),i=floor(p);
   return mix(mix(roll(i),roll(i+vec2(1.,0.)),u.x),
     mix(roll(i+vec2(0.,1.)),roll(i+vec2(1.)),u.x),u.y);
}
`
const finish=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
const pond=prefix+`
 uniform sampler2D dawn;
 uniform vec4 splashes[6];
 #ifdef MAPLE_REFLECTION
   uniform float reflectance;
   uniform mat4 projectWater;
   uniform sampler2D skyWater;
 #endif
 void main(){
    vec2 q=local.xz;
    vec3 V=normalize(cameraPosition-world);
    float h=lace(vec2(q.x*3.+sin(q.y*6.-time*.5)*.32,q.y*12.-time*1.652));
    float n=lace(q*vec2(11.,28.)+vec2(-.2,time*.73));
    float froth=0.;
    for(int j=0;j<6;j++){
       float dt=time-splashes[j].z;
       if(dt>=0.&&dt<2.1){
          float gap=length(q-splashes[j].xy)-dt*.871;
          froth+=sin(gap*57.)*exp(-abs(gap)*8.41)*(1.-dt/2.1)*splashes[j].w;
       }
    }
    const vec2 tail=vec2(-.094,-2.68);
    float plume=length((q-tail)*vec2(.917,1.166));
    float ripple=max(0.,cos(plume*28.-time*4.13+.931*h));
    float foam=exp(-plume*1.4)*(h+.11+.339*ripple)+.18*pow(ripple,8.)*exp(-plume*.362);
    if(weather.x>.0){
       vec2 patch0=q*1.793;
       vec2 cell0=floor(patch0);
       float dt=fract(time*1.641+roll(cell0));
       vec2 root=vec2(.331,.282)+.407*vec2(roll(cell0+72.),roll(cell0-173.));
       float d=length(fract(patch0)-root)-dt*.325;
       froth+=weather.x*.366*(1.-smoothstep(.005,.043,abs(d)))*(1.-dt);
    }
    vec3 N=normalize(vec3(.103*(h-.5)+.019*sin(32.*q.x),1.,.08*(n-.517)+.051*froth-.031*ripple));
    vec3 R=reflect(-V,N);
    float fr=pow(1.-abs(dot(N,V)),2.73);
    vec3 sun=normalize(vec3(-.457,.282,-.89));
    vec3 sky=texture2D(dawn,vec2(fract(.432+atan(R.x,-R.z)*.159),.436+.381*R.y)).rgb;
    vec3 ambient=mix(vec3(1.),vec3(.113,.257,.466),dusk);
    vec3 water=mix(vec3(.093,.491,.461),vec3(.006,.176,.232),smoothstep(.029,.413,shoal));
    vec3 light=mix(water,sky,.233+.477*fr);
    #ifdef MAPLE_POOL
       float under=smoothstep(.008,.361,world.y-cameraPosition.y);
       float edge=1.-smoothstep(.0,.233,shoal);
       vec3 haze=vec3(.141,.396,.367)*(.377+.697*dusk);
       vec3 lake=mix(vec3(.147,.427,.329),vec3(.008,.135,.164),smoothstep(.019,.816,shoal));
       vec3 gaze=sky*vec3(.9,1.,.98);
       #ifdef MAPLE_REFLECTION
       if(reflectance>.001){
          vec4 screen=projectWater*vec4(world,1.);
          vec2 ripple=vec2(h-.5,n-.5)+vec2(-.48,.88)*froth;
          vec2 uv=screen.xy/max(.0001,screen.w)+ripple*vec2(.017,.043);
          vec2 mask=min(uv,1.-uv);
          float k=reflectance*smoothstep(.0,.071,min(mask.x,mask.y));
          // Reflections are already lit for the current sun position.
          vec3 flash=texture2D(skyWater,uv).rgb*vec3(.971,1.092,1.16);
          gaze=mix(gaze,flash/max(ambient,vec3(.11)),k);
       }
       #endif
       lake=mix(lake,haze,.182);
       light=mix(lake,gaze,.318+.565*fr-.164*edge);
       light=mix(light,vec3(.121,.389,.384)+.25*gaze,under);
       foam*=.752;
    #endif
    light+=vec3(1.,.806,.47)*pow(max(0.,dot(R,sun)),121.)*.935;
    light+=vec3(.547,.91,.908)*max(0.,.836*froth+foam+smoothstep(.827,.982,h*n));
    light+=vec3(.691,.941,.822)*smoothstep(.832,1.,cos(85.*shoal+2.*time+2.*n))*.151*(1.-smoothstep(.018,.167,shoal));
    light+=vec3(.069,.151,.13)*(h+n-.8);
    float coverage=min(.969,.495+.386*fr+.163*shoal+.216*foam+.176*abs(froth));
    #ifdef MAPLE_POOL
       float lap=smoothstep(-.033,.091,shoal+.023*(h-.5));
       coverage=lap*min(.954,.326+.453*fr+.159*shoal+.366*foam+.241*abs(froth));
       light=mix(light,vec3(.653,.861,.801),.173*(1.-lap));
    #endif
    gl_FragColor=vec4(light*ambient,coverage);
 `+finish
const falls=prefix+`
 void main(){
   vec2 f=vec2(tape.x,tape.y-time);
   float tide=lace(vec2(f.x*13.+.186*sin(tape.y*5.11),f.y*4.6));
   float strand=lace(f*vec2(78.,10.21)+vec2(7.,7.));
   float weave=lace(f*vec2(34.,7.011)+vec2(.317*tide,1.317));
   float edge=smoothstep(.038,.255,tape.x)*(1.-smoothstep(.748,.988,tape.x));
   float silk=.62*strand+.24*tide+.37*weave;
   float rush=clamp(shoal+.847*weave,0.,1.);
   vec3 c=mix(vec3(.032,.153,.217),vec3(.572,.882,.938),smoothstep(.167,1.15,silk));
   c+=vec3(.728,.966,1.)*rush*.171;
   c*=mix(vec3(1.),vec3(.137,.41,.617),dusk);
   float alpha=smoothstep(.619,1.,tide+edge+.146*strand);
   gl_FragColor=vec4(c,alpha*min(.951,.29+.54*silk+.233*rush));
 `+finish
function stream(w,hill){
   const bands=[]
   const g=surface(w.compact?15:24,w.compact?64:112,(u,v)=>{
      const z=lerp(hill.source-.093,hill.foot+.203,v),q=hill.flow(z),d=2*u-1
      const x=q.x+d*q.width*(1.028+.118*sin(v*21+u*3.047)+.041*sin(v*53+u*11.132))
      const y=q.h+.024*(.71+sin(24*u+v*7.184))+.053*d*d+.041*sin(v*29.7+u*.461)
      bands.push(.372*(1+sin(6*PI*q.t-.57)))
      return [x,y,z,u,(v*.992+(hill.drop+.596-q.h)*.091)]
   },true)
   g.setAttribute('shore',new T.Float32BufferAttribute(bands,1))
   return g
}
export function watercourse(w,field){
 const {hill,share}=field
 const splashes=Array.from({length:6},()=>new T.Vector4(0,0,-300,0))
 const common={time:w.time,dusk:w.dark,weather:w.dream.weather,dawn:w.maps.dawn,splashes}
 const build=(g,fragmentShader)=>{
    const mat=shader({uniforms:common,vertexShader:vertex,fragmentShader,transparent:true,depthWrite:false})
    const m=mesh(null,g,mat)
    m.renderOrder=-4
    share(m)
    field.release.push(()=>mat.dispose())
    return m
 }
 const depth=[]
 const basin=surface(67,87,(u,v)=>{
    const x=(u-.5)*11.382,z=9.903-v*15.88
    depth.push(tide-hill.at(x,z))
    return [x,tide,z]
 })
 basin.setAttribute('shore',new T.Float32BufferAttribute(depth,1))
 field.pond=build(basin,pond)
 field.falls=build(stream(w,hill),falls)
 field.falls.renderOrder=-3
 let cursor=0
 const pool={id:album.site,y:album.y+tide,x:album.x,z:album.z,bottom:album.y+.917,
    inside:p=>{
       const x=p.x-album.x,z=album.z-p.z
       return abs(x)<5.684&&z> -5.961&&z<9.882&&hill.at(-x,z)<tide+.037
    },
    ripple(x,z,t,power=1){splashes[cursor++%6].set(album.x-x,album.z-z,t,power)}
 }
 w.lakes.push(pool)
 field.release.push(()=>{
    const j=w.lakes.indexOf(pool)
    if(j>=0)w.lakes.splice(j,1)
 })
 field.pool=pool
}

export function movingWater(w,g,splashes){
 const mat=shader({
    uniforms:{time:w.time,dusk:w.dark,weather:{value:new T.Vector3()},dawn:w.maps.dawn,splashes},
    vertexShader:vertex,fragmentShader:pond,transparent:true,depthWrite:false
 })
 const m=mesh(null,g,mat)
 m.renderOrder=-4
 return m
}
