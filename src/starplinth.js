// Five-colour lacquer and cast metal. A single drawing for all five
// stations and their chased links. All raised parts belong to the walking
// mesh. Moving colour follows the UV length of the real inlay.
import {T,PI,tau,half,abs,sin,cos,sqrt,max,min,vec,col,group,Batch,surface,lerp,smooth,WHITE} from './base'
import {pair,weld,turn,leafRelief,flourish,bronze,wire,gilt} from './craft'
import {tracery} from './planetwire'
import {ramp} from './carving'
import {damascene} from './handcast'
import {registerRange,farIndex} from './distance'
import {outlines} from './outlines'

const earth=0x302729,brass=0xb57c3d,light=0xe9c57b,teal=0x1d615d,turquoise=0x4d9e8b
const deep=0x0f303a,mute=0x274749,sky=0x153744
const seat=[[.004,.311,earth],[.018,.307,0x503729],[.03,.295,light],[.036,.29,0x86512a],
 [.043,.277,0x332823],[.061,.273,teal],[.072,.266,deep],[.081,.255,0xba803f],
 [.093,.248,light],[.097,.238,0xf1d48e],[.087,.231,0x6a4327],[.078,.228,0x142427],
 [.077,.172,teal],[.091,.169,brass],[.105,.161,light],[.107,.151,0xffd289],[.083,.141,0x583321]]
const shade=ramp([0x13262a,0x825631,0xe4be75,0x173743,0x153231,0x276657,0x153231,0x173743,0xe4be75,0x825631,0x13262a])
const crown=ramp([0x363129,0xc49545,0xf7d492,0x986235,0x4e382b])
const jade=ramp([0x14272a,0x306d5d,0x80b79a,0x387869,0x193937])

function inlay(w,signal,course){
 const m=damascene(w,{value:.021},1.548)
 const prepare=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'five-accent-v1'
 m.name='鳌背 · 五曜错金'
 m.onBeforeCompile=s=>{
    prepare(s)
    s.uniforms.toll=signal;s.uniforms.orderOfStars=course
    const coords='varying vec3 plumb;\n'
    s.vertexShader=coords+'attribute float atlas;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplumb=vec3(uv,atlas);')
    s.fragmentShader=coords+'uniform vec4 toll; uniform vec2 orderOfStars;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float mark=floor(plumb.z+.5);
       vec3 dye=vec3(.432,.937,.823);
       float ix=mod(mark,5.);
       if(ix>.5)dye=vec3(1.,.614,.276);
       if(ix>1.5)dye=vec3(.474,.945,.412);
       if(ix>2.5)dye=vec3(1.,.279,.152);
       if(ix>3.5)dye=vec3(.705,.522,1.);
       float y=toll.y-.12*ix;
       float travel=smoothstep(-.117,.084,y)*(1.-smoothstep(.572,1.571,y));
       float leg=mark>9.5&&mark<14.5?plumb.x:0.;
       float arc=ix+leg;
       if(toll.x>.005)arc=mod((arc-orderOfStars.x)*orderOfStars.y+10.0001,5.);
       float wet=smoothstep(-.123,.082,toll.x-arc-.119);
       float linger=smoothstep(-.46,.819,toll.y-4.5);
       if(mark>4.5&&mark<19.5){
          float chi=.027+.036*dusk+toll.w*(.072+.047*sin(2.61*toll.z+ix*1.257));
          float flare=chi+.59*travel+.506*wet+.056*linger;
          if(mark<9.5){
             float radial=length(plumb.xy);
             float glint=pow(max(0.,1.012-radial),1.72);
             float grain=.037*cos(12.*plumb.x+sin(plumb.y*7.8)*2.11+smelt.r*4.1);
             outgoingLight*=.865-.284*radial+.837*grain;
             outgoingLight+=dye*(.074*glint+.051*rim+flare*(.716-.638*radial*radial));
             outgoingLight+=vec3(.897,.949,.776)*.41*lead;
          }else if(mark<14.5){
             float bead=exp(-6.57*abs(arc-toll.x));
             float flash=exp(-7.1*abs(plumb.x-(y+.075)*1.634));
             float core=1.-smoothstep(.05,.57,abs(plumb.y-.5)*2.);
             outgoingLight+=dye*core*(.012+.38*flare+.51*bead+.6*flash);
          }else{
             outgoingLight+=mix(dye,vec3(1.,.921,.576),.727)*(.099+.494*flare);
          }
       }
       if(mark<.5){
          float r=length(mould.xz);
          float join=fract(atan(mould.x,mould.z)*1.59155+.5);
          float porosity=cos(174.*r+cos(12.1*r+3.06*mould.z)+bloom.r*3.);
          float sector=smoothstep(.466,.5,abs(join-.5));
          float centre=smoothstep(.341,.991,r);
          outgoingLight*=.651+.278*centre-.124*sector+.028*porosity;
          outgoingLight+=vec3(.024,.033,.041)*pow(max(0.,1.-r*.423),2.);
       }
       #include <opaque_fragment>
    `)
 }
 return m
}
// Cast channel with contrasting shoulders. At each crossing the two
// opposing sides exchange levels, like the bands of a real braid.
function link(b,start,dest,low){
 const [x,z]=start,[X,Z]=dest,angle=Math.atan2(Z-z,X-x)
 const dx=-sin(angle),dz=cos(angle)
 b.add(surface(low?36:52,10,(u,v)=>{
    const a=.065+.87*u,k=(2*v-1),edge=abs(k)
    const band=.048*k
    const braid=.0144*(Math.exp(-((a-.381966)**2)/.000884)-Math.exp(-((a-.618034)**2)/.000884))
    const high=.029+.008*(1-edge*edge)+braid
    const y=high+(edge>.55?.009:0)-.029*edge**6
    return [lerp(x,X,a)+dx*band,y,lerp(z,Z,a)+dz*band,u,v,shade(v,.926+.09*cos(u*19.62))]
 },true),WHITE)
}
function socket(b,i,place,tone,low,tag){
 const [x,z]=place
 turn(b,x,0,z,seat,low?28:48,(a,v,k)=>(.016+.008*cos(16*a))*cos(8*a)*(1-smooth(k,5,13)))
 const N=low?24:40
 const dark=col(tone)
 tag(5+i,()=>b.add(weld(surface(N,low?6:9,(u,t)=>{
     const a=u*tau,r=.00016+.987*t,X=r*sin(a),Z=r*cos(a)
     const depth=.079+.046*sqrt(max(0,1-r*r))
     const c=dark.clone().multiplyScalar(.294-.234*r*r+.035*X+.025*sin(Z*9.722+X*3.4))
     return [x+.16*X,depth,z+.16*Z,X,Z,c]
 }),N),WHITE))
 tag(15+i,()=>tracery(b,i,(u,v,h)=>[x+.16*u,.079+.046*sqrt(max(0,1-u*u-v*v))+.006*h,z-.16*v],true))
 for(let n=0;n<8;n++){
    const a=n*tau/8,bloom=n%2===0
    b.add(surface(4,low?5:8,(u,v)=>{
      const p=2*u-1,t=sin(v*PI),r=.161+.08*v
      const A=a+(.026+t*(bloom?.234:.214))*p
      const h=.069+(.015+(bloom?.029:.021)*t)*(1-p*p)-.011*(1-t)
      return [x+sin(A)*r,h,z+cos(A)*r,u,v,(bloom?crown:jade)(u,.774+.173*t)]
    }),WHITE)
 }
}
function cartouche(b,i){
 b.frame(0,0,0,-tau*(i+.5)/5,()=>{
    const P=(u,v,h=0)=>[u,.011+h,-1.103-v]
    for(let d of pair){
       const spiral=(u,v,h)=>P(d*u*.743,v*.62+.516,h)
       flourish(b,spiral,.014,0xbb864d,0xcda56b)
       leafRelief(b,P,[0,.216],[d*.589,.447],.103,[teal,deep,0x8dc19b],-.071*d,10,.038)
       leafRelief(b,P,[d*.132,.772],[d*.634,1.193],.117,[light,0x624029,brass],.142*d,12,.03)
       b.add(surface(4,10,(u,v)=>{
          const q=u*2-1,k=sin(PI*v),x=.19+.352*v+.023*k*q
          return [...P(d*x,.694+.464*v+.169*k,.012*(1-q*q)+.009*k-.005),u,v,jade(u)]
       },d>0),WHITE)
    }
    leafRelief(b,P,[0,.609],[0,1.328],.135,[turquoise,deep,0xb1cf96],0,12,.041)
    b.add(surface(4,14,(u,v)=>{
       const t=sin(PI*v),q=u*2-1
       return [...P(q*(.002+.031*t),.631+v*.67,(1-q*q)*(.023+.029*t)),u,v,crown(u)]
    }),WHITE)
 })
}
export function skyPlinth(s,Z,H,station,colours){
 const {w,p}=s,low=!!w.compact,b=new Batch(),signal={value:new T.Vector4(0,-8,0,0)}
 const course={value:new T.Vector2(0,1)}
 const tag=(index,run)=>{const k=b.n;run();b.code.fill(index,k,b.n)}
 b.cyl(sky,0,.004,0,2.541,.01,2.541,0,96)
 tag(1,()=>{
   turn(b,0,0,0,[[.003,2.953,deep],[.012,2.937,light],[.022,2.917,brass],[.009,2.887,earth],
      [.006,2.852,teal],[.004,2.634,deep],[.011,2.606,brass],[.026,2.585,light],[.021,2.561,brass],
      [.012,2.547,teal],[.014,2.519,0xcc994e],[.006,2.487,earth]],low?80:120)
   for(let i=0;i<50;i++){
      const a=i*tau/50,strong=i%5===0
      b.add(surface(4,6,(u,v)=>{
         const q=2*u-1,k=sin(PI*v),r=2.746+(strong?.137:.086)*(2*v-1)
         const A=a+q*(strong?.025:.009)*(.246+.754*k)
         return [r*sin(A),.006+(.01+.014*k)*(1-q*q),r*cos(A),u,v,(strong?crown:jade)(u)]
      }),WHITE)
      if(!strong)b.egg(0xc79657,2.745*sin(a+.057),.009,2.745*cos(a+.057),.018,.007,.018,0,5)
   }
   for(let i=0;i<5;i++)cartouche(b,i)
 })
 for(let i=0;i<5;i++){
    const a=station(i,2.184),d=station(i+1,2.184)
    tag(10+i,()=>link(b,a,d,low))
    const k=b.n
    socket(b,i,a,colours[i],low,tag)
    for(let j=k;j<b.n;j++)if(b.code[j]===0)b.code[j]=1
 }
 const ground=group(p,0,H,Z)
 const o=b.draw(ground,inlay(w,signal,course))
 b.release()
 o.name='五星连珠 · 铜胎嵌珐琅';o.receiveShadow=true
 w.masonry.push(o)
 ground.updateWorldMatrix(true,true)
 const g=o.geometry
 g.computeBoundingBox()
 const bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.023)
 ;(w.stageCells??=[]).push({o,bounds,reflect:false})
 if(g.partStarts){
    for(let [range,size,light] of [[7.3,.012,true],[17.82,.032,false]]){
       const q=outlines(g,farIndex(g,size),false,light)
       if(q)registerRange(w,o,q,bounds,range,.97)
    }
 }
 const paint=(t,age,awake,ready,progress)=>{
    const guide=w.marketRite?.loom.guide
    course.value.set(guide?.first>=0?guide.first:0,guide?.sign||1)
    signal.value.set(progress,awake?age:-18,t,ready?1:0)
 }
 return {paint,o,signal,course}
}
