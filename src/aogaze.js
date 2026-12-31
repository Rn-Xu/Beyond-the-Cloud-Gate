// 负春 · 松珀瞳. Project iris rays onto the whole preorbital lens.
// The eyelids slide over that same shape, including the two canthi.
import {T,PI,sin,cos,abs,pow,min,max,sqrt,smooth,lerp,damp,clamp,mod,col,vec,lit,WHITE,Batch,surface} from './base'
import {pair} from './craft'
import {ramp} from './carving'
import {at,bell,eyex,eyeA,ex,ey,roll} from './aoskull'
import {weightLids} from './lids'
import {aoEnamel} from './aolacquer'
const edge=x=>pow(max(0,1-x*x),.718)
const eX=-.106,w=.529,h=.917
export function eyeCo(d,x,y,f=0){
 const r=x*x+pow(abs(y),2/.718)
 const swell=max(0,1-r)
 const lens=max(0,1-((x-eX)/w)**2-y*y)
 const b=.031+.356*swell+.051*lens*lens-.065*smooth(r,.809,.987)
 return at(eyex+ex*x,d*(eyeA-roll*x-ey*y),b+f)
}
const gem=ramp([0x090c16,0x15131c,0x171119,0xd97821,0xffd866,0xdd8b2f,0x934022,0x471f20,0x1c1620])
const side=col(0x142631),twilight=col(0x2c1822),glint=col(0xfff8cc)
function lens(small,d){
 const n=small?42:64,m=small?20:36
 // Retain an amber radial colour field even in a neutral GLB viewer.
 return surface(n,m,(u,v,i,j)=>{
    const x=-cos(u*PI)*.9999,y=edge(x)*(2*v-1)
    const a=(x-eX)/w,b=y/h,t=sqrt(a*a+b*b),k=Math.atan2(b,a)
    let C=gem((t-.213)*1.255,1+.191*sin(48.11*k+.375*sin(24*k))+.126*sin(22*k+21*t)-.376*y)
    C.lerp(side,smooth(t,.98,1.291)).lerp(twilight,.459*smooth(y,.145,.863))
    const sky=bell((a*d-.266)/.183)*bell((b-.382)/.148)
    const sun=bell((a*d+.322)/.078)*bell((b+.56)/.067)
    C.lerp(glint,clamp(1.597*sky+1.059*sun))
    return [...eyeCo(d,x,y,-.066*smooth(abs(x),.876,.998)),x,y,C]
 },d>0)
}
const light=`
   vec2 oval=tidal;
   vec2 st=(oval+vec2(.106,0.)-glance.xy)/vec2(.529,.917);
   float f=length(st),a=atan(st.y,st.x);
   float d=glance.w;
   float wake=glance.z;
   float wave=sin(a*11.+2.7*f-.7*cos(a*6.));
   float fibre=sin(a*47.+.77*sin(a*13.)+1.675*f+wave);
   float iris=sin(a*93.+.72*fibre+6.*f+1.531*wave);
   float twine=cos(a*23.+1.77*f);
   float strands=fibre*.169+wave*.082+iris*.076+twine*.086;
   float radius=length(st*vec2(1.176,1.))+.009*wave;
   float r=.583-.062*wake;
   float isPupil=1.-smoothstep(r-.004,r+.019,radius);
   float shine=pow(max(0.,1.-abs(f-.755)*3.),2.);
   float lap=length(st*vec2(1.04,1.))+.026*fibre;
   vec3 edge=vec3(.021,.012,.025);
   vec3 amber=mix(vec3(.183,.04,.009),vec3(1.21,.493,.048),shine);
   amber=mix(amber,vec3(1.38,.813,.211),pow(max(0.,1.-abs(lap-.67)*11.),2.)*.638);
   amber=mix(amber,vec3(.207,.045,.024),smoothstep(.819,1.,lap));
   amber*=max(.16,.731+strands-.54*st.y+.136*wake);
   amber+=vec3(.622,.324,.081)*exp(-abs(radius-r)*41.)*(1.-st.y*.636);
   vec3 sclera=mix(edge,vec3(.042,.097,.106),smoothstep(1.08,1.511,f));
   sclera=mix(sclera,vec3(.121,.044,.024),.694*smoothstep(.76,.98,abs(oval.x)));
   vec3 pigment=mix(amber,sclera,smoothstep(.894,1.022,f));
   pigment=mix(pigment,vec3(.004,.011,.023)*(.787-.319*st.y),isPupil);
   float lidShade=smoothstep(.076,.836,oval.y+.576*oval.x*oval.x);
   pigment*=1.-.742*lidShade-.231*smoothstep(.798,.983,abs(oval.x));
   vec3 V=normalize(vViewPosition);
   vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
   float rim=pow(1.-max(0.,dot(normal,V)),3.);
   float sky=smoothstep(.032,.814,R.y);
   float ring=exp(-abs(R.y-.243)*17.)*.367;
   vec2 spot=vec2(d*(oval.x+.067-glance.x*.318)/.529,(oval.y-glance.y*.294)/.917);
   float lobe=pow(max(0.,dot(R,normalize(vec3(.574,.728,-.737)))),96.);
   float sun=length((spot-vec2(.239,.347))*vec2(1.,1.194));
   float dot2=length((spot-vec2(.397,.417))*vec2(1.,1.093));
   float dot3=length((spot+vec2(.229,.572))*vec2(.899,1.333));
   float fleck=(1.-smoothstep(.054,.125,sun))+.53*exp(-sun*10.)+.78*(1.-smoothstep(.017,.043,dot2));
   vec3 gloss=vec3(.084,.143,.191)*(sky+.336*ring)*(.69+.283*iris*.046);
   gloss+=vec3(1.,.902,.624)*(.255*lobe+.643*(1.-smoothstep(.02,.061,dot3)));
   outgoingLight=pigment+gloss*(1.-lidShade*.927)+vec3(.032,.056,.059)*rim;
   outgoingLight+=vec3(1.232,1.327,1.215)*fleck*(1.-lidShade*.421);
`
function cornea(v){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:61})
 m.customProgramCacheKey=()=> 'sunstone'
 m.onBeforeCompile=s=>{
    s.uniforms.glance={value:v}
    s.vertexShader='varying vec2 tidal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntidal=uv;')
    s.fragmentShader='varying vec2 tidal;uniform vec4 glance;\n'+s.fragmentShader.replace('#include <opaque_fragment>',light+'\n#include <opaque_fragment>')
 }
 return m
}

const topRamp=ramp([0x18333d,0x133644,0x194c50,0x357967,0x346852,0x214248,0x9d6f3b,0xdeb366,0x653421,0x291a22,0x121021])
const lowRamp=ramp([0x22474a,0x285a56,0x185153,0x32756a,0x419580,0xa58754,0xdfac50,0x79462d,0x351d1c,0x100e1b])
const fold=[0,0,.028,.062,.114,.171,.225,.298,.366,.431,.501,.567,.627,.682,.739,.787,.836,.89,.933,.975,1,1]
function lid(small,q){
 const n=small?38:56,b=new Batch()
 for(let d of pair)for(let sg of pair){
    const up=sg>0,r=up?topRamp:lowRamp
    b.add(surface(n,fold.length-1,(u,v,i,j)=>{
      const t=fold[j],a=-cos(PI*u)*.999985
      const e=edge(a),corner=smooth(abs(a),.924,1)
      const x=a*(1+(.081*(1-t)**1.6-.018)*a**6)
      const shut=q*(.084-.222*e)
      const y=(shut+sg*((up?.789:.867)-q*(up?.845:.914)+(up?.658:.461)*(1-t)+q*(1-t)**1.532*(up?1.058:.795)-.596*corner*(1-q)*t))*e
      const bulge=.069*sin(t*PI)+.019*sin(4*t*PI)+.011*cos(6*t*PI)
      const dip=j===0?.179:.046*(1-smooth(t,.021,.202))
      const lip=j===fold.length-1?.107*(1-.931*q):0
      const lift=(.052+bulge)*(.74+.26*e)-dip-lip-.039*corner
      return [...eyeCo(d,x,y,lift),u,t,r(t,.699+.354*e+.146*cos(PI*a))]
    },d*sg<0),WHITE)
 }
 const g=b.geo()
 b.release()
 return g
}
export function aoBlink(t){
 let u=mod(t,33.495)
 for(let [k,f] of [[2.896,.993],[8.738,1.25],[14.477,1.618],[21.833,.95],[22.401,.863],[30.218,1.386]]){
    let m=(u-k)/f
    if(m>-.182&&m<.224)return smooth(m,-.182,-.017)*(1-smooth(m,.057,.224))
 }
 return 0
}
export function aoEyes(s,parts){
 const {w,p}=s,{parent,trim}=parts,small=w.compact
 const eyes=[]
 for(let d of pair){
    const v=new T.Vector4(0,0,0,d),o=new T.Mesh(lens(small,d),cornea(v))
    o.name=d<0?'负春 · 左珀瞳':'负春 · 右珀瞳'
    const g=o.geometry
    g.parametric=[[0,...g.gridSize,'sheet']];g.partStarts=new Uint32Array([0])
    parent.add(o);parts.extras.push(o)
    const center=vec(...eyeCo(d,0,0)).add(p.position)
    const dx=vec(...eyeCo(d,.403,0)).sub(vec(...eyeCo(d,-.403,0))).normalize()
    const dy=vec(...eyeCo(d,0,.516)).sub(vec(...eyeCo(d,0,-.516))).normalize()
    const n=vec().crossVectors(dy,dx).multiplyScalar(d).normalize()
    dy.crossVectors(dx,n).normalize().multiplyScalar(d)
    eyes.push({v,o,center,dx,dy,n})
 }
 const g=lid(small,0),N=6
 g.morphAttributes.position=[];g.morphAttributes.normal=[]
 for(let i=1;i<=N;i++){
    const q=lid(small,i/N)
    for(let k of ['position','normal']){
       q.attributes[k].name='守灯 '+i
       g.morphAttributes[k].push(q.attributes[k])
    }
 }
 const o=new T.Mesh(g,aoEnamel(w)),P=vec()
 o.name='负春 · 眼睑';o.userData.envelope=.665;parent.add(o);parts.extras.push(o)
 const pose=t=>weightLids(o.morphTargetInfluences,aoBlink(t))
 let seen=-104.369
 w.actors.push(({t,pos})=>{
    if(pos.distanceToSquared(eyes[0].center)>189**2)return
    pose(t)
    const dt=clamp(t-seen,0,.435),wake=w.realm.has('awaken')
    seen=t
    for(let {v,center,dx,dy,n} of eyes){
       P.subVectors(pos,center)
       const r=P.length()
       P.divideScalar(max(.001,r))
       const engaging=1-smooth(r,14,38),s=engaging*smooth(n.dot(P),-.47,.19)
       const rest=-.017-.018*sin(t*.713)-.007*sin(t*3.837)
       v.x=damp(v.x,lerp(rest,clamp(P.dot(dx)*.218,-.177,.178),s),6.032,dt)
       v.y=damp(v.y,lerp(-.053+.047*sin(.327*t),clamp(P.dot(dy)*.374,-.196,.116),s),7.773,dt)
       v.z=damp(v.z,wake?1:0,2.882,dt)
    }
 })
 parts.pose=pose;parts.eyes=eyes;parts.lid=o
}
