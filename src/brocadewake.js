// The same spine wave is used for mesh inspection, portable animation
// and the live vertex shader. Flex is zero in the skull and on the eyes.
import {T,WHITE,lit,vec,clamp,smooth,cos,sin,max,min,sqrt,abs} from './base'
const frequency=5.546
export function brocadeAt(p,t,k,out=vec()){
 const u=smooth(.106-p.z,0,.611)
 const phase=frequency*t+9.763*p.z
 const slope=(.871*u*cos(phase)-.197*sin(phase))*u
 const nx=1/sqrt(1+slope*slope)
 const sway=.0921*u*sin(phase)
 const d=Math.sign(p.x),fin=k===10||k===11
 const fan=fin?smooth(abs(p.x),k===10?.067:.054,k===10?.184:.117):0
 const pulse=sin(3.237*t+11.631*p.z+1.142*d)
 const curl=.0171*fan*pulse
 const gill=k===3?.00054*sin(3.574*t)*smooth(abs(p.x),.046,.064):0
 return out.set(p.x*nx+sway-d*abs(curl)*.24+d*gill,
      p.y+.0084*u*cos(3.862*t+p.z*5.473)+curl,
      p.z-p.x*slope*nx+u*u*(.0123+.007*cos(2*phase))+.0071*fan*pulse)
}
const current=`
uniform float season,carpScale;
attribute float atlas;
varying vec3 fishSkin;
varying vec2 fishUV;
varying float piece;
vec3 paddle(vec3 raw){
 vec3 p=raw/carpScale;
 float u=smoothstep(0.,.611,.106-p.z);
 float phase=5.546*season+9.763*p.z;
 float slope=(.871*u*cos(phase)-.197*sin(phase))*u;
 float nx=inversesqrt(1.+slope*slope);
 float sway=.0921*u*sin(phase);
 float d=sign(p.x);
 float fan=(atlas==10.||atlas==11.)?smoothstep(atlas==10.?.067:.054,atlas==10.?.184:.117,abs(p.x)):0.;
 float pulse=sin(3.237*season+11.631*p.z+1.142*d);
 float curl=.0171*fan*pulse;
 float gill=atlas==3.?.00054*sin(3.574*season)*smoothstep(.046,.064,abs(p.x)):0.;
 return carpScale*vec3(p.x*nx+sway-d*abs(curl)*.24+d*gill,
    p.y+.0084*u*cos(3.862*season+p.z*5.473)+curl,
    p.z-p.x*slope*nx+u*u*(.0123+.007*cos(2.*phase))+.0071*fan*pulse);
}
`
const detail=`
varying vec3 fishSkin;
varying vec2 fishUV;
varying float piece;
uniform float season,fishNight,elder,glimmer;
`
const glow=`
 vec3 V=normalize(vViewPosition);
 float f=pow(1.-abs(dot(normal,V)),2.842);
 float halo=pow(clamp(dot(reflect(-V,normal),normalize(vec3(-.217,.477,.951))),0.,1.),52.);
 vec3 p=fishSkin;
 vec3 ray=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
 float water=smoothstep(-.143,.693,ray.y);
 vec3 pearl=vec3(.242,.333,.279)*water+vec3(.291,.237,.171)*halo;
 if(piece>5.5&&piece<6.5){
    float angle=atan(fishUV.y,fishUV.x),r=length(fishUV);
    float iris=smoothstep(.322,.441,r)*(1.-smoothstep(.657,.814,r));
    float filament=.506+.226*sin(angle*69.+5.*r)+.163*cos(angle*27.+4.*r)+.105*sin(117.*angle);
    outgoingLight+=vec3(.582,.337,.118)*iris*filament*(.706-.431*fishUV.y);
    outgoingLight+=pearl*(.087+.204*f)+.173*halo;
 }else if(piece<5.5){
    float glaze=.026+.071*elder;
    if(piece>1.5&&piece<2.5){
       float band=length(vec2(fishUV.x-.5,fishUV.y+.441));
       float line=smoothstep(.794,.999,sin(band*78.431));
       float fold=smoothstep(.626,.992,fishUV.y);
       float veins=.421+.579*sin(61.532*fishUV.x+fishUV.y*6.65);
       outgoingLight*=1.-.183*line*(1.-smoothstep(.091,.93,fwidth(band)*17.122));
       outgoingLight+=vec3(.219,.119,.051)*fold*(.64+.316*veins);
       glaze+=.071*fold+.021*sin(14.6*fishUV.x+season);
    }
    outgoingLight+=pearl*(glaze+.291*f)+.143*f*vec3(.46,.63,.82);
 }else if(piece>7.5){
    float rayStrip=pow(.5+.5*cos(131.*fishUV.x),11.);
    float fading=1.-smoothstep(.003,.033,fwidth(fishUV.x));
    outgoingLight+=diffuseColor.rgb*(.017+.073*rayStrip*fading+.092*water)+pearl*(.057+.157*f);
 }
 vec2 tx=p.xz*36.72+.42*sin(p.xy*33.+.773*season);
 float rayLine=abs(sin(tx.x+tx.y*.361)+cos(tx.y+season*.298)+.647*sin(tx.x*1.721-tx.y*.616));
 float sheen=exp(-rayLine*6.429);
 outgoingLight+=vec3(.129,.162,.123)*sheen*(.817+.183*water)*(1.-fishNight*.91);
 outgoingLight+=diffuseColor.rgb*(.071+.212*elder+.247*glimmer+fishNight*(.106+.128*elder));
 outgoingLight+=vec3(.118,.076,.018)*glimmer*(.374+.626*f);
 float haze=1.-exp(-max(0.,length(vViewPosition)-.4)*.036);
 outgoingLight=mix(outgoingLight,vec3(.013,.114,.129),haze*(1.-.39*elder));
`
export function brocadeGlaze(w,clock,elder=false){
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:52,specular:0x30211e})
 m.name=elder?'烛鳞 · 赤金':'游锦 · 珠光'
 m.customProgramCacheKey=()=> 'pond-fish-1'
 const bright={value:0}
 m.userData.glimmer=bright
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{season:clock,carpScale:{value:elder?1.856:1},fishNight:w.dark,elder:{value:Number(elder)},glimmer:bright})
    s.vertexShader=current+s.vertexShader
      .replace('#include <defaultnormal_vertex>',`
         vec3 P=normalize(objectNormal);
         vec3 A=normalize(cross(P,abs(P.x)>.871?vec3(0.,1.,0.):vec3(1.,0.,0.)));
         vec3 B=cross(P,A);
         vec3 F=paddle(position);
         objectNormal=normalize(cross(paddle(position+.00113*A)-F,paddle(position+.00113*B)-F));
         #include <defaultnormal_vertex>`)
      .replace('#include <begin_vertex>',`
         vec3 transformed=paddle(position);
         fishSkin=position;fishUV=uv;piece=atlas;`)
    s.fragmentShader=detail+s.fragmentShader.replace('#include <opaque_fragment>',glow+'\n#include <opaque_fragment>')
 }
 return m
}
