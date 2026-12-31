// The lower shelf has fine sand, not the granite used for island walls.
// A small, fixed density map is stamped from the actual sites of the
// overhangs, shells and feet. Both eyes sample it in the same space.
import {T,vec,lit,WHITE,max,min,clamp,cos,sin,exp} from './base'
export function sandbed(w){
 const N=384,data=new Uint8Array(N*N)
 data.fill(255)
 const map=new T.DataTexture(data,N,N,T.RedFormat,T.UnsignedByteType)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.needsUpdate=true
 const shadow=(x,z,u,v,amount=.56,theta=0)=>{
   const sx=N*(.5+x/20),sz=N*(.5+z/20)
   const rad=max(u,v)*N/20*1.6
   const X=cos(theta),Z=sin(theta)
   for(let j=Math.max(0,Math.floor(sz-rad));j<Math.min(N,sz+rad);j++){
     const dy=(j+.5-sz)*20/N
     for(let i=Math.max(0,Math.floor(sx-rad));i<Math.min(N,sx+rad);i++){
       const dx=(i+.5-sx)*20/N
       const a=(dx*X-dy*Z)/u,b=(dx*Z+dy*X)/v
       const v0=1-amount*exp(-1.63*(a*a+b*b))
       data[i+N*j]=Math.max(39,Math.round(data[i+N*j]*v0))
     }
   }
   map.needsUpdate=true
 }
 const m=lit(WHITE,{specular:0x163641,shininess:26,side:T.DoubleSide,vertexColors:true})
 const home=vec(0,-8.24,-3.7)
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{seaTime:w.time,seaDark:w.dark,seaShade:{value:map},atHermit:{value:home}})
    s.vertexShader='varying vec3 here;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhere=position;')
    s.fragmentShader=`varying vec3 here;uniform float seaTime,seaDark;uniform sampler2D seaShade;uniform vec3 atHermit;
    float bubbleNoise(vec2 p){
      vec3 q=fract(vec3(p.xyx)*vec3(.1173,.241,.1841));
      q+=dot(q,q.zyx+19.17);
      return fract((q.x+q.y)*q.z);
    }
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=here.xz;
       float t=seaTime*.754;
       float crest=p.x*.756+p.y*.591-.17*sin(p.y*3.1+.7*cos(p.x*2.2));
       float ripple=sin(34.*crest+cos(11.*p.x+3.*p.y)*.64+1.15*sin(5.*p.x+p.y*2.72));
       float grain=bubbleNoise(floor(p*861.));
       vec2 q=p*2.04+.26*sin(p.yx*3.398+t);
       float caustic=sin(q.x*3.56+t)+sin(q.y*3.389-1.237*t)+cos(dot(q,vec2(1.849,4.12))+.33*t);
       float spot=smoothstep(.63,.95,sin(p.x*1.544+.93*t)+sin(1.969*p.y-.723*t)-.29*cos(3.781*crest+.563*t));
       float lace=(.28+.726*spot)*exp(-abs(caustic)*4.5);
       float sheen=.82+.044*ripple+.141*grain+.083*spot;
       vec2 room=p*.091+vec2(.5);
       float shade=texture2D(seaShade,p*.05+.5).r;
       vec2 tail=(p-atHermit.xz)*vec2(.77,.91);
       shade*=1.-.627*exp(-dot(tail,tail));
       float swash=1.-smoothstep(.27,2.39,length(vec2(abs(p.x)-3.461,p.y-4.13)));
       float tide=smoothstep(.67,6.683,length(.83*p+vec2(.17,-.536)));
       vec3 light=vec3(.027,.216,.202)*(.247+.052*ripple+.318*swash+lace)+vec3(.056,.064,.062);
       vec3 pink=vec3(.264,.021,.096)*exp(-.419*pow(length(p-vec2(-4.1,-3.611)),2.));
       vec3 gold=vec3(.262,.121,.037)*exp(-.333*pow(length(p-vec2(4.1,-3.611)),2.));
       vec3 base=diffuseColor.rgb*(vec3(.118,.269,.352)*(.22+.5*sheen)+light+pink+gold);
       base*=mix(vec3(.71,.927,1.),vec3(.279,.411,.748),seaDark)*sheen*(1.-.39*tide);
       vec3 fog=mix(vec3(.006,.053,.114),vec3(.004,.022,.084),seaDark);
       outgoingLight=mix(base*shade,fog,1.-exp(-.089*length(vViewPosition)));
       #include <opaque_fragment>`)
 }
 return w.sandbed={m,home,shadow}
}
