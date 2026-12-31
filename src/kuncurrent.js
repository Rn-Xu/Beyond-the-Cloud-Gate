// A travelling wave leaves the shoulder, reaches the tail stock and
// then rolls out towards each fluke. The rider and the contact patch
// under the saddle are in the field's stationary region.
import {T,WHITE,lit,PI,sin,cos,max,min,abs,smooth,vec} from './base'
import {damascene} from './handcast'

export const flowBody=0,flowWing=1,flowBeard=2,flowSilk=3
export function currentAt(p,t,mode=0,out=vec()){
 const x=p.x,y=p.y,z=p.z,r=abs(x),d=x<0?-1:1
 const breath=sin(.879*t+.187*sin(.531*t)),clock=1.483*t+.192*sin(.723*t)
 if(mode===flowWing){
    const f=max(0,r-1.43),wave=clock-.419*f+.259*z+.081*d
    const turn=.418*sin(wave)-.092+.056*sin(.73*t+d*1.278)
    const tip=smooth(r,4.162,6.38)
    const lift=smooth(r,1.652,3.114)
    return out.set(x+d*f*(cos(turn)-1)*lift,y+(f*sin(turn)+.056*sin(wave*2+z*1.42))*lift+.147*tip*sin(2.19*wave+z),z+.167*lift*cos(wave))
 }
 if(mode===flowBeard){
    const q=smooth(r,1.542,2.91)*(.486+.514*smooth(3.812-z,0,3.56)),phase=1.462*t+.974*z-.321*r+.139*d
    const b=breath*smooth(z,1.384,2.796)*(1-smooth(z,3.176,4.341))*(1-smooth(r,1.492,1.953))
    return out.set(x+.198*q*sin(phase+.257)+x*.008*b,y+q*(.316*sin(phase)+.103*sin(2.122*phase))+y*.011*b,z+.174*q*cos(phase))
 }
 if(mode===flowSilk){
    const q=smooth(-y,.035,.671)
    return out.set(x+d*.076*q*sin(2.683*t+.443*d),y+.021*q*cos(1.972*t),z+q*(-.152+.095*cos(1.576*t+d*.128)))
 }
 const q=smooth(-z,1.347,5.891),roll=clock+.749*z-.194*r
 const bank=smooth(-z,4.541,5.944)*smooth(r,.452,2.61)
 const b=breath*smooth(z,1.384,2.796)*(1-smooth(z,3.176,4.341))
 const c=cos(roll)
 return out.set(x+.317*q*sin(.672*roll)+x*.008*b,
    y+q*(1.108*sin(roll)+.168*sin(1.706*roll))+.171*bank*sin(1.239*roll+d*.34)+y*.011*b,
    z+.269*q*c+.057*bank*sin(1.773*roll))
}
const wave=`
uniform float tideTime;
vec3 drifter(vec3 p){
 float t=tideTime,clock=1.483*t+.192*sin(.723*t);
 float r=abs(p.x),d=sign(p.x);
 #if FLOW==1
 float f=max(0.,r-1.43),wave=clock-.419*f+.259*p.z+.081*d;
 float turn=.418*sin(wave)-.092+.056*sin(.73*t+d*1.278);
 float tip=smoothstep(4.162,6.38,r),lift=smoothstep(1.652,3.114,r);
 return p+vec3(d*f*(cos(turn)-1.)*lift,(f*sin(turn)+.056*sin(wave*2.+p.z*1.42))*lift+.147*tip*sin(2.19*wave+p.z),.167*lift*cos(wave));
 #elif FLOW==2
 float q=smoothstep(1.542,2.91,r)*(.486+.514*smoothstep(0.,3.56,3.812-p.z)),phase=1.462*t+.974*p.z-.321*r+.139*d;
 float b=sin(.879*t+.187*sin(.531*t))*smoothstep(1.384,2.796,p.z)*(1.-smoothstep(3.176,4.341,p.z))*(1.-smoothstep(1.492,1.953,r));
 return p+q*vec3(.198*sin(phase+.257),.316*sin(phase)+.103*sin(2.122*phase),.174*cos(phase))+p*vec3(.008,.011,.0)*b;
 #elif FLOW==3
 float q=smoothstep(.035,.671,-p.y);
 return p+q*vec3(d*.076*sin(2.683*t+.443*d),.021*cos(1.972*t),-.152+.095*cos(1.576*t+d*.128));
 #else
 float q=smoothstep(1.347,5.891,-p.z),roll=clock+.749*p.z-.194*r;
 float bank=smoothstep(4.541,5.944,-p.z)*smoothstep(.452,2.61,r);
 float b=sin(.879*t+.187*sin(.531*t))*smoothstep(1.384,2.796,p.z)*(1.-smoothstep(3.176,4.341,p.z));
 return p+vec3(.317*q*sin(.672*roll)+p.x*.008*b,
     q*(1.108*sin(roll)+.168*sin(1.706*roll))+.171*bank*sin(1.239*roll+d*.34)+p.y*.011*b,
     .269*q*cos(roll)+.057*bank*sin(1.773*roll));
 #endif
}
`
const flecks=`
  vec3 p=tideMark;
  vec2 st=vec2(.682*p.z+.384*p.x-.28*p.y,.436*p.y+.21*p.x+.045*p.z);
  vec4 current=texture2D(velour,st*.423);
  vec4 sea=texture2D(velour,st*1.407+.177*current.rb);
  vec4 silt=texture2D(velour,st*5.131+.077*sea.rg);
  float fleck=sea.g*.44+current.b*.346+.214*silt.r;
  float blue=smoothstep(.037,.123,diffuseColor.b-diffuseColor.r);
  float grains=pow(smoothstep(.474,.994,sea.g*.67+.33*sea.a),2.);
  float dew=pow(smoothstep(.613,1.,.53*silt.g+.47*silt.a),2.);
  float flow=.5+.5*cos(58.164*p.y-5.275*p.z+3.284*p.x+16.83*current.r+3.811*sea.r);
  diffuseColor.rgb*=.691+.592*fleck+(silt.a-.5)*.055+.056*flow;
  vec3 ice=vec3(.071,.118,.169);
  diffuseColor.rgb+=ice*blue*(.842*grains+.583*dew);
  diffuseColor.rgb+=blue*vec3(.006,.039,.037)*smoothstep(.486,.758,fleck);
`
// The local XY chart crosses the forward pole and never wraps. The
// derivatives are formed in each eye after the vertex wave has moved it.
const plumeColour=`
 vec3 shellFilm=vec3(0.);
 if(inkID<-.9){
   vec2 address=(p.xy+vec2(1.28,.64))/vec2(2.56,1.12);
   vec3 dye=texture2D(plumeField,address).rgb;
   shellFilm=vec3((dye.rg*255.-128.)/199.,dye.b)*smoothstep(3.839,3.978,p.z);
   float milk=smoothstep(.186,.981,shellFilm.z);
   vec3 pearlDye=mix(vec3(.041,.31,.344),vec3(.566,.673,.478),milk);
   diffuseColor.rgb=mix(diffuseColor.rgb,pearlDye*(.641+.539*fleck+.073*flow),shellFilm.z*.81);
 }
`
const plumeNormal=`
 if(inkID<-.9){
   vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
   vec3 a=cross(sy,normal),b=cross(normal,sx);
   float denom=dot(sx,a);
   vec3 grad=dot(shellFilm.xy,dFdx(tideMark.xy))*a+dot(shellFilm.xy,dFdy(tideMark.xy))*b;
   normal=normalize(normal-.862*sign(denom)*grad/max(1.e-10,abs(denom)));
 }
`
// Answer travels over the animal, from brow to shoulders, fan rims and
// flukes. The carrier is evaluated on the rest mesh so it deforms along
// with the embroidered veins. No camera-facing glitter or light planes.
const echoVertex=`
 response=vec2(0.);
 if(inkLight.w>0.){
    vec3 fromBrow=(position-vec3(0.,.857,3.381))*vec3(.97,.882,.83);
    float dist=length(fromBrow);
    float t=inkLight.w;
    float front=.123+t*2.928;
    float fade=smoothstep(0.,.122,t)*(1.-smoothstep(3.07,4.02,t));
    float z=abs(dist-front);
    response.x=(1.-smoothstep(.041,.716,z))*fade;
    response.y=(1.-smoothstep(.08,1.412,z))*(1.-smoothstep(.08,2.041,dist-front))*fade;
 }
`
const returnLight=`
 if(response.y>.0){
    float scaleMark=smoothstep(.139,.649,diffuseColor.g+.152*diffuseColor.b);
    float fret=1.-smoothstep(.046,.391,abs(tideUv.x-.5));
    float stroke=(1.-smoothstep(.71,1.,abs(inkID-1.)))*fret;
    float dotMark=1.-smoothstep(.65,1.,abs(inkID-2.));
    float tip=smoothstep(2.61,2.93,inkID)*(.7+.3*cos(6.2832*tideUv.x));
    float feather=.52+.48*cos(23.*tideMark.y+9.724*tideMark.z-7.813*abs(tideMark.x)+10.*fleck);
    float inlay=(.61+1.05*scaleMark)*(stroke+.85*dotMark+.297*tip);
    float mainline=.43*response.x+.193*response.y*feather;
    outgoingLight+=inkLight.rgb*mainline*(inlay+1.36*grains+.091*dew+.0077);
    outgoingLight+=vec3(.039,.226,.199)*response.y*ink*(.075+.155*feather+.34*stroke);
 }
`
// A point of light carried by the lifted pen. Work in view coordinates
// per eye, with rapid falloff to keep the fins dark behind the brow.
const lanternLight=`
 if(signalLamp.w>.001){
    vec3 toward=(viewMatrix*vec4(signalLamp.xyz,1.)).xyz+vViewPosition;
    float length2=dot(toward,toward);
    vec3 beamDir=toward*inversesqrt(max(.0001,length2));
    float facing=max(dot(normal,beamDir),0.);
    float hot=pow(clamp(dot(normal,normalize(beamDir+normalize(vViewPosition))),0.,1.),41.);
    float ground=signalLamp.w*(.24+.76*facing)/(.88+length2*.762);
    outgoingLight+=signalHue*ground*(diffuseColor.rgb*.817+vec3(.124,.092,.047)+.628*hot);
 }
`
const returnStone=`
 if(response.y>0.)outgoingLight+=inkLight.rgb*(.663*response.x+.296*response.y);
`
const glint=`
 vec3 viewDir=normalize(vViewPosition);
 vec3 ray=normalize((vec4(reflect(-viewDir,normal),0.)*viewMatrix).xyz);
 float rim=pow(1.-clamp(abs(dot(normal,viewDir)),0.,1.),2.61);
 float zenith=smoothstep(.203,.899,ray.y);
 float strip=exp(-abs(21.231*ray.y-3.21));
 float pearl=pow(max(0.,dot(ray,normalize(vec3(-.336,.182,.945)))),63.);
 float ink=smoothstep(.024,.163,diffuseColor.b-diffuseColor.r);
 vec3 cold=mix(vec3(.776,.871,.933),vec3(.373,.911,.878),ink);
 outgoingLight*=.717+.121*ink;
 outgoingLight+=diffuseColor.rgb*(.123+.081*zenith+.146*twilight);
 outgoingLight+=cold*(.014*zenith+.047*pearl+.129*rim+.022*strip)*(.525+.826*fleck);
 outgoingLight+=vec3(.146,.184,.364)*ink*(.022+rim*.167);
`
const aim=`
 uniform vec4 aimKun;
 attribute vec3 lookFore,lookAft,lookUp,lookDown;
`
const trace=`
 vec2 target=position.x<0.?aimKun.xy:aimKun.zw;
 transformed+=lookFore*max(0.,target.x)+lookAft*max(0.,-target.x)
    +lookUp*max(0.,target.y)+lookDown*max(0.,-target.y);
 fixedLens=tideUv+vec2(-sign(position.x)*target.x*.087,target.y*.072);
`
const lens=`
 vec2 eye=vec2(tideUv.x*1.37,tideUv.y);
 vec2 reflection=vec2(fixedLens.x*1.37,fixedLens.y);
 vec3 V=normalize(vViewPosition);
 vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
 float sky=smoothstep(.141,.617,R.y);
 float horizon=exp(-abs(18.1*R.y-3.24)-2.27*abs(eye.y-.162));
 float glint=1.-smoothstep(.081,.109,length(reflection-vec2(-.238,.346)));
 float spark=1.-smoothstep(.032,.064,length(reflection-vec2(-.036,.541)));
 float drop=1.-smoothstep(.031,.053,length(reflection-vec2(.217,-.425)));
 vec2 polar=eye*vec2(1.279,1.092);
 float r=length(polar),a=atan(polar.y,polar.x);
 float ribbon=pow(.5+.5*sin(a*68.0+cos(5.*a-r*7.)*1.84+1.76*r),4.);
 float sunburst=pow(.5+.5*cos(a*39.+1.48*sin(a*16.)*sin(r*6.7)),7.);
 float lightRim=1.-smoothstep(.013,.047,abs(r-.787));
 float ring=smoothstep(.574,.697,r)*(1.-smoothstep(.85,.994,r));
 float pulse=.518+.317*cos(23.*a+2.77*r)+.173*cos(8.*a-4.72*r);
 float granule=.5+.5*cos(137.*a+.91*sin(5.*a)+13.*r);
 float mask=(1.-smoothstep(.018,.208,fwidth(a)));
 float fibre=(.61*sunburst+.746*ribbon+.343*granule)*mask;
 float base=smoothstep(.668,.728,r)*(1.-smoothstep(.833,.936,r));
 outgoingLight=outgoingLight*.572+diffuseColor.rgb*(.414+.283*smoothstep(.039,.754,-eye.y));
 outgoingLight*=.843+.162*ring+.098*mask*granule;
 outgoingLight*=1.+ring*(.48*fibre+.17*pulse-.35);
 outgoingLight+=vec3(.421,.696,.943)*(.063*sky+.141*horizon);
 outgoingLight+=vec3(1.,.631,.128)*lightRim*.193*smoothstep(.136,.584,-eye.y);
 outgoingLight+=vec3(.975,.519,.116)*ring*pulse*fibre*(.062+.211*smoothstep(.017,.422,-eye.y));
 outgoingLight+=vec3(.314,.191,.167)*base*(.129+.177*granule)*.77;
 outgoingLight=mix(outgoingLight,vec3(1.132,1.153,1.152),min(1.,glint+.936*spark+.835*drop));
`
const star=`
 float sun=.793+.163*cos(tideMark.z*12.71+tideMark.y*4.32+1.316*tideTime);
 outgoingLight=outgoingLight*.223+diffuseColor.rgb*sun*(.717+twilight*.319);
 if(tideUv.x>.45&&journeyBeads>=0.){
    float k=journeyBeads-tideUv.x;
    float lit=smoothstep(-.28,.036,k);
    float sparkle=exp(-abs(k)*6.63);
    float band=1.-smoothstep(.391,.989,tideUv.y);
    vec3 quartz=mix(vec3(.06,.297,.318),vec3(.396,.988,.937),lit);
    vec3 gem=mix(quartz,vec3(1.,.842,.441),.83*lit*band);
    outgoingLight=mix(.37*outgoingLight,gem,.441+.449*lit);
    outgoingLight+=vec3(1.27,1.126,.564)*sparkle*(.512+.488*band);
 }
`
export function tideMaterial(w,kind,mode=flowBody){
 const custom=kind==='metal',skin=kind==='skin',iris=kind==='iris',shine=kind==='star',silk=kind==='cloth'
 const m=custom?damascene(w,{value:0},.614):lit(WHITE,{
    vertexColors:true,side:iris?T.FrontSide:T.DoubleSide,
    shininess:iris?178:skin?48:shine?42:silk?9:33,
    specular:iris?0x191521:skin?0x2a363d:shine?0x0e1114:silk?0x1b1110:0x283034
 })
 m.name='星汉 · '+kind
 m.userData.stream=mode
 const prev=m.onBeforeCompile.bind(m)
 m.customProgramCacheKey=()=>'celestial tide '+kind+' '+mode
 m.onBeforeCompile=s=>{
    prev(s)
    s.uniforms.tideTime=w.time
    s.uniforms.velour={value:w.maps.lace}
    s.uniforms.twilight=w.dark
    const litByReply=skin||custom||iris
    if(litByReply){
       s.uniforms.signalLamp=w.kunSignal
       s.uniforms.signalHue=w.kunHue
    }
    const rostral=skin&&mode===flowBody
    if(rostral)s.uniforms.plumeField={value:w.maps.plume}
    if(shine)s.uniforms.journeyBeads=w.starRoute
    if(iris)s.uniforms.aimKun=w.kunEye
    if(skin||shine)s.uniforms.inkLight=w.kunLight
    if(!custom)for(const phase of ['vertex','fragment'])for(const stem of ['color','normal']){
       const name=stem+'_pars_'+phase
       s[phase+'Shader']=s[phase+'Shader'].replace('#include <'+name+'>',T.ShaderChunk[name].replaceAll('varying ','centroid varying '))
    }
    const vary=(skin?'centroid varying float inkID;\n':'')+'centroid varying vec3 tideMark; centroid varying vec2 tideUv;\n'+(iris?'centroid varying vec2 fixedLens;\n':'')
       +((skin||shine)?'uniform vec4 inkLight; centroid varying vec2 response;\n':'')
    s.vertexShader='#define FLOW '+mode+'\n'+vary+(iris?aim:'')+(shine||skin?'attribute float atlas;\n':'')+wave+s.vertexShader
       .replace('#include <defaultnormal_vertex>',`
           vec3 K=normalize(objectNormal);
           vec3 A=normalize(cross(K,abs(K.x)>.81?vec3(0.,1.,0.):vec3(1.,0.,0.)));
           vec3 B=cross(K,A);
           vec3 F=drifter(position);
           objectNormal=normalize(cross(drifter(position+.007*A)-F,drifter(position+.007*B)-F));
           #include <defaultnormal_vertex>
       `).replace('#include <project_vertex>',`
           tideMark=position;
           tideUv=${shine?'vec2(atlas,uv.y)':'uv'};
           ${iris?trace:''}
           ${skin?'inkID=-atlas;':''}
           ${skin||shine?echoVertex:''}
           transformed=drifter(transformed);
           #include <project_vertex>
       `)
    s.fragmentShader=vary+(rostral?'uniform sampler2D plumeField;\n':'')+(litByReply?'uniform vec4 signalLamp;uniform vec3 signalHue;\n':'')+(shine?'uniform float journeyBeads;\n':'')+'uniform float tideTime,twilight;uniform sampler2D velour;\n'+s.fragmentShader
       .replace('#include <color_fragment>','#include <color_fragment>\n'+(skin?flecks+(rostral?plumeColour:''):silk?`
          vec2 thread=vec2(tideUv.x*871.,tideUv.y*324.);
          vec2 k=1.-smoothstep(vec2(.363),vec2(2.483),fwidth(thread));
          float weft=sin(thread.x)*k.x+.428*cos(thread.y)*k.y;
          vec4 grain=texture2D(velour,vec2(tideMark.y*.907+tideMark.x,tideMark.z*2.46));
          diffuseColor.rgb*=.814+.324*grain.g+.071*weft+.033*grain.a;
       `:''))
       .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(rostral?plumeNormal:''))
       .replace('#include <opaque_fragment>',(skin?glint+returnLight:iris?lens:shine?star+returnStone:'')+(litByReply?lanternLight:'')+'\n#include <opaque_fragment>')
 }
 return m
}
