// The brass at the summit is an inlay. The paving itself is a series
// of bevelled stone wedges, with an unbroken walkable plane underneath.
import {T,PI,tau,half,sin,cos,sqrt,abs,pow,min,max,smooth,vec,col,tint,mesh,group,lit,flat,WHITE,Batch,surface} from './base'
import {weld,pair,turn,leafRelief,lotusBoss} from './craft'
import {damascene} from './handcast'
import {brass} from './meridianbase'
import {skyRule} from './gnomon'
const {ebony,deep,copper,clay,leaf,raised,fine,glaze,pale,shadow,river,light,jasper,cream}=brass
const stone=0x546368,edge=0xab895a,age=0x374750,frame=0x643139
const P=(r,a,y)=>[r*sin(a),y,r*cos(a)]
function slate(w){
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:23,specular:0x242025})
 m.customProgramCacheKey=()=>'mountain-star-court'
 m.onBeforeCompile=s=>{
    s.uniforms.slate={value:w.maps.lace}
    s.uniforms.nightfall=w.dark
    s.vertexShader='varying vec3 floorPt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorPt=position;')
    s.fragmentShader='varying vec3 floorPt;uniform sampler2D slate;uniform float nightfall;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=floorPt.xz;
       vec3 ink=texture2D(slate,p*.307).rgb;
       vec3 grain=texture2D(slate,p*2.79+ink.bg*.137).rgb;
       vec2 f=vec2(.63*p.x-.389*p.y,p.x*.389+p.y*.63);
       float thread=1.-smoothstep(.002,.023,abs(.47-texture2D(slate,.46*f+.381*ink.bg+.053*(grain.rg-.5)).r));
       float wash=.759+.269*ink.b+.213*grain.b+.104*grain.r;
       float grit=grain.g*.081+.039*thread;
       float mount=length(vec2(p.x+.373,p.y));
       float pillar=length(vec2(p.x-1.254,abs(p.y)-1.837));
       float contact=smoothstep(.573,.971,mount)*smoothstep(.229,.531,pillar);
       float pool=.842+.153*smoothstep(.64,2.268,mount);
       float edge=smoothstep(.887,1.,dot(normal,normalize(vViewPosition)));
       float inlay=smoothstep(.017,.089,diffuseColor.r-diffuseColor.g);
       vec3 cold=outgoingLight*(wash+edge*.046)+vec3(.254,.31,.39)*grit*(1.-.71*nightfall);
       cold+=vec3(.33,.126,.041)*inlay*(.17+.308*edge)*(.739+.218*grain.b);
       outgoingLight=cold*(.31+.678*contact)*pool;
       #include <opaque_fragment>
    `)
 }
 return m
}
function pave(b){
 const planes=[[.136,1.073,12,0x3a4b50],[1.076,1.262,36,0x354d51],[1.266,2.372,24,0x687579],
 [2.375,2.491,32,0x334446],[2.495,3.672,32,0x586467],[3.676,3.972,48,0x2c4449],[3.976,4.176,48,0x7e7a70]]
 const side=(r,s,n,c,i)=>{
    const N=n>31?6:n>23?9:16,t=tau/n,f=(i+.5*(n===32))*t
    const bars=[[r+.002,0,.28],[r+.006,.004,.49],[r+.01,.008,.87],[r+.014,.009,1],
          [s-.014,.009,1],[s-.01,.008,.87],[s-.006,.004,.49],[s-.002,0,.28]]
    b.add(surface(N+4,bars.length-1,(u,v,j,k)=>{
       const [r,y,a]=bars[k]
       const q=j<2?j:j>N+2?j-N-2:0
       const h=j<2?.002+.003*j:j>N+2?t*r-.009+.003*q:.01+(j-2)*(t*r-.02)/N
       const bevel=j===0||j===N+4?.384:j===1||j===N+3?.723:1
       const tone=tint(c,a*bevel*(.913+.093*cos(i*1.73+n)+.032*sin(i*3.734+n*4)))
       return [...P(r,f+h/max(r,.031),y*min(1,bevel*1.071)),u,v,tone]
    }),WHITE)
 }
 for(let [r,s,n,c] of planes)for(let i=0;i<n;i++)side(r,s,n,c,i)
 for(let [r,t,c] of [[1.032,.009,leaf],[1.133,.007,edge],[1.19,.004,raised],[1.282,.005,edge],[2.357,.007,edge],[2.441,.009,leaf],[3.614,.009,edge],[3.721,.008,leaf],[3.927,.008,edge],[4.115,.005,edge]]){
    b.ring(c,0,.009,0,r,t,half,0,0,144,5)
 }
 for(let i=0;i<96;i++){
    const a=i*tau/96,k=i%4===0
    if(!k){
       b.box(edge,...P(3.826,a,.009),.014,.007,.103,0,a)
       continue
    }
    const at=(u,v,h)=>[u*cos(a)+v*sin(a),.011+h,-u*sin(a)+v*cos(a)]
    for(let d of pair){
       leafRelief(b,at,[0,3.824],[.115*d,3.82],.027,[leaf,age,raised],0,6,.005)
       leafRelief(b,at,[0,3.824],[0,3.82+.084*d],.017,[copper,leaf,raised],0,4,.006)
    }
    b.cyl(i%12?leaf:jasper,...P(3.824,a,.011),.031,.006,.029,0,9)
 }
 // Thread the four seasons through the larger, darker flagstones.
 const points=[[1.794,.17],[1.536,.238],[1.669,.423],[2.034,.478],[2.114,.656],[2.267,.713],[2.143,.966],[2.317,1.174]]
 for(let i=0;i<4;i++){
    let prev=null
    for(let [r,a] of points){
       const p=P(r,i*half+a,.01)
       if(prev)b.rod(edge,prev,p,.0053,.0041,0,5)
       if(r>1.71)b.ring(leaf,...p,.047,.0042,half,0,0,16,5)
       b.cyl(r>1.71?raised:edge,...p,.016,.005,.018,0,9)
       prev=p
    }
 }
}
export function courtStone(w,s,x,y,z){
 const root=group(s.p,x,y,z),b=new Batch()
 root.name='璇台 · 分瓣天青石'
 pave(b)
 const tile=b.draw(root,slate(w))
 tile.name='踏斗石 · 四时星路'
 const at=root.localToWorld(vec(0,1,0))
 w.actors.push(({pos})=>{root.visible=pos.distanceToSquared(at)<89**2})
 return {root,tile}
}
export const dialAngle=2.165
export function backing(w,s,dial){
 const sun=new Batch()
 const b=new Batch(),a=dialAngle,N=88,p=(t,r,z=0)=>[sin(t)*r,cos(t)*r,z]
 for(let [r,d,c] of [[2.461,.033,leaf],[2.387,.025,copper],[2.134,.019,glaze],[1.926,.014,leaf]]){
    sun.tube(c,Array.from({length:52},(_,i)=>p(2*a*i/51-a,r)),d,N,8)
 }
 const inner=1.894,outer=2.519
 for(let d of pair){
    const A=d*a
    const b1=p(A,inner),b2=p(A,outer),h=p(A,2.207)
    sun.rod(shadow,b1,b2,.089,.087,0,16)
    for(let r of [1.948,2.157,2.364,2.474])sun.rod(leaf,p(A,r-.021),p(A,r+.021),.094,.094,0,16)
    const plate=(q,v,u)=>[h[0]+q,h[1]+v,u+.091]
    for(let i=0;i<12;i++)leafRelief(sun,plate,[.021*sin(tau*i/12),.021*cos(tau*i/12)],[.188*sin(tau*i/12),.188*cos(tau*i/12)],.036,[leaf,river,raised],.017,8,.022)
    sun.egg(glaze,...h,.169,.17,.132,0,16)
    sun.ring(raised,h[0],h[1],.132,.091,.012,0,0,0,24,6)
    sun.egg(jasper,h[0],h[1],.141,.071,.073,.042,0,14)
    const zero=-2.376+.108,H=h[1]-zero
    turn(b,h[0],zero,0,[[0,.345,shadow],[.037,.366,copper],[.061,.361,raised],[.089,.329,deep],[.136,.316,glaze],[.177,.302,river],[.214,.272,deep],[.248,.256,leaf],[.266,.262,raised],[.286,.24,copper],[.377,.211,river],[.604,.166,glaze],[.68,.176,shadow],[.707,.204,copper],[.723,.209,leaf],[.754,.193,deep],[.796,.179,clay],[H-.116,.117,leaf],[H-.047,.121,copper],[H-.014,.062,ebony]],40)
    for(let i=0;i<12;i++){
       const k=i*tau/12
       const point=(u,v,z)=>[h[0]+sin(k+u)*(.278-.167*v+z),zero+v,cos(k+u)*(.278-.167*v+z)]
       leafRelief(b,point,[0,.287],[0,.689],.034,[copper,leaf,raised],.007,9,.014)
       b.egg(i%2?leaf:light,...point(0,.423,.002),.014,.022,.016,0,8)
    }
    for(let [r,y] of [[.335,.103],[.279,.217],[.241,.304],[.195,.701],[.172,.81]])b.ring(raised,h[0],zero+y,0,r,.009,half,0,0,36,6)
 }
 const bronze=damascene(w,{value:.11},.723)
 const base=b.draw(dial,bronze)
 const arc=sun.draw(dial,bronze)
 arc.name='天弧 · 量天尺';base.name='子午承 · 双桩'
 const front=new Batch(),far=new Batch()
 skyRule(front,a,false);skyRule(far,a,true)
 const panel=front.draw(dial,bronze),high=panel.geometry,low=far.geo()
 panel.name='仰观 · 卷叶衔玉'
 const origin=dial.localToWorld(vec())
 let near=true
 w.actors.push(({pos})=>{
    if(!dial.visible)return
    const d=pos.distanceToSquared(origin)
    near=d<(near?15.3:13.7)**2*(w.compact?.504:1)
    panel.geometry=near?high:low
 })
 w.masonry.push(base,arc,panel)
}
