// Sixteen apertures are part of a turned red-clay brazier. Each throat
// goes all the way through the firebrick, with coals behind the opening.
import {PI,tau,sin,cos,sqrt,lerp,floor,rng,surface,tint,WHITE} from './base'
import {closedWheel} from './springclay'
import {weld} from './craft'
const soot=0x301d1b,ember=0xc64514,tile=0x853721,clay=0xa74b26,iron=0x342a27,bronze=0xa45a26,ash=0xe59856
export const vents=16,base=.059,top=.185,axis=(top+base)/2
const low=[[0,0,iron],[0,.34,0x302323],[.007,.37,0x602919],[.032,.391,clay],[.044,.402,0xbf703f],
   [.05,.399,0x69301c],[base,.411,tile],[base,.39,soot],[.023,.366,soot],[.023,0,soot]]
const high=[[.246,0,soot],[.246,.375,soot],[.231,.39,iron],[top,.402,soot],[top,.424,tile],
   [.194,.426,0x8f4829],[.211,.438,0x3b2722],[.226,.441,iron],[.248,.446,0x343434],[.267,.459,0x311e1a],
   [.27,.445,bronze],[.27,0,0xa03a19]]
function arc(y,inset=false){
   const v=(y-base)/(top-base)
   return (inset?lerp(.39,.402,v):lerp(.411,.424,v))+.0059*sin(v*PI)
}
const antique=[
   // t to square, outside, relief, colour
   [1,false,0,soot],[.353,false,0,soot],[.119,false,.0004,0x71241a],[.028,false,.0018,ember],
   [0,false,.004,0x742314],[0,true,-.0081,0x61221a],[.017,true,.001,bronze],
   [.043,true,.0041,0xb47239],[.087,true,.006,ash],[.121,true,.0062,0xd08b46],
   [.163,true,.0031,0x7b381a],[.191,true,-.0011,0x592319],[.24,true,-.0006,0x622919],
   [.33,true,.001,clay],[.82,true,0,tile],[1,true,0,tile]]
const lean=[0,2,4,6,8,10,12,15].map(i=>antique[i])
// The vertical seam is laid halfway between two vents. A sector's four
// boundary edges share positions with the next sector and the two rims.
export function grille(b,small){
   const side=small?6:10,n=side*4,frame=small?lean:antique
   const steps=side*vents
   const cap=shape=>{
      const ring=surface(steps,shape.length-1,(u,v,i,j)=>{
         const [y,r,c]=shape[j],a=tau*u
         return [r*sin(a),y,r*cos(a),u,y,c]
      })
      closedWheel(b,ring,steps,shape,0)
   }
   // Each lip joins the open band. Keep the space between the inner
   // and outer rim open to avoid a T-junction at a mating edge.
   cap(low.slice(0,7));cap(low.slice(7))
   cap(high.slice(0,4));cap(high.slice(4))
   const l=tau/(2*vents),h=(top-base)/2
   for(let k=0;k<vents;k++){
      const g=surface(n,frame.length-1,(u,v,i,j)=>{
         const q=(i%side)*2/side-1,p=floor((i%n)/side)
         const x=p===0?q:p===1?1:p===2?-q:-1
         const y=p===0?1:p===1?-q:p===2?-1:q
         const len=sqrt(x*x+y*y),a=x/len,c=y/len
         const quatre=1+.133*(8*c*c*c*c-8*c*c+1)
         const [w,out,depth,color]=frame[j]
         const theta=(k*tau/vents)+lerp(.122*a*quatre,l*x,w)
         const Y=axis+lerp(.0377*c*quatre,h*y,w)
         const r=arc(Y,!out)+depth
         const hue=out?.941+.068*c+.026*cos(k*.738):.741-.073*c
         return [r*sin(theta),Y,r*cos(theta),u,v,tint(color,hue)]
      })
      b.add(weld(g,n),WHITE,1)
   }
}
export function charcoal(b,small){
   const N=small?80:128
   // A deeper ember bed and individual, uneven lumps of charcoal in
   // front of it. Their relief causes real parallax across each port.
   const core=[[.214,0],[.207,.286],[.146,.306],[.075,.331],[.029,.315],[.026,0]]
   const field=surface(N,core.length-1,(u,v,i,j)=>{
      const a=u*tau,[y,d]=core[j],r=d*(1+.027*cos(23*a+j*.786))
      return [r*sin(a),y,r*cos(a),u,v,tint(ember,.67+.21*cos(7*a-j)+.094*cos(36*a))]
   },true)
   b.add(weld(field,N),WHITE,2)
   const R=rng(28714)
   const ink=[0x482218,0x6d291c,0x90411f,0x452526,0xa43a1a,0x582920]
   for(let j=0;j<41;j++){
       const a=j*tau/41+R(-.016,.016)
       const y=R(.063,.105),r=R(.306,.332)
       b.egg(ink[j%ink.length],r*sin(a),y,r*cos(a),R(.028,.048),R(.034,.061),R(.024,.038),3,small?6:9,R(-.618,.568),a,R(-.522,.419))
   }
}
export function brazier(m,w){
   const parent=m.onBeforeCompile
   m.name='桂月 · 透花红泥'
   m.customProgramCacheKey=()=>'brazier-porcelain'
   m.onBeforeCompile=(q,gl)=>{
      parent(q,gl)
      q.uniforms.coalTime=w.time
      q.vertexShader='attribute float atlas;varying float hotZone;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhotZone=atlas;')
      q.fragmentShader='varying float hotZone;uniform float coalTime;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
         {
           float r=length(fir.xz);
           float h=abs(fir.y-.102);
           vec3 n=texture2D(stoneGrain,fir.xz*4.553+fir.yy*.881).rgb;
           float coals=sin(coalTime*4.241+fir.x*18.52+fir.z*11.79);
           float flutter=cos(coalTime*7.13-6.*fir.z+26.*fir.y+6.*n.g);
           float p=.86+.126*coals+.057*flutter;
           vec3 warm=vec3(1.,.281,.051);
           float light=(1.-smoothstep(.014,.098,h))*(1.-smoothstep(.381,.423,r));
           outgoingLight*=.874+.171*n.g;
           if(hotZone>1.5){
              float ridge=sin(159.*fir.y+82.*fir.x+9.*n.b)*.5+.5;
              float band=smoothstep(.559,.691,ridge+.43*n.r-.29*n.g);
              vec3 heat=vec3(.967,.158,.012)+vec3(.372,.242,.054)*band;
              if(hotZone>2.5){
                 float crack=smoothstep(.777,.879,.324*ridge+.721*n.g+.276*n.b);
                 heat=mix(.089*warm,heat,crack);
                 heat+=.141*warm*smoothstep(.079,.126,fir.y);
              }
              outgoingLight=outgoingLight*.372+heat*p*(.728+light*.412);
           }else{
              outgoingLight+=warm*(light*.473*p+.064*smoothstep(.09,.167,fir.y)*(1.-smoothstep(.178,.213,fir.y)));
           }
         }
         #include <opaque_fragment>
      `)
   }
   return m
}
