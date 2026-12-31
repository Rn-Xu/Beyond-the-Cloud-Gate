import {T,PI,tau,half,sin,cos,abs,lerp,smooth,clamp,sqrt,pow,atan2,min,max,col,vec,rng,tint,group,mesh,flat,lit,shader,glow,canvasMap,surface,Batch,WOOD,GOLD,GLAZE,STONE,WHITE} from './base'
import {gilt,wire,bronze,teal,malachite,pair,turn,lotusBoss,flourish,fine} from './craft'
import {vessel,book,scroll,kettle,teaSet,table,carpet,cushion} from './studio'
import {springService} from './springservice'
import {point} from './interest'

export const honey=0xffc967,ivory=0xffedc4,crimson=0xa32716,azure=0x126a79,dark=0x45272a
const bronzeLow=0x42392d
export {brushStand,scribes} from './stationery'
export function plum(b,h=1,c=0x6fb8b2,seed=33){
 const rnd=rng(seed)
 b.frame(0,0,0,0,()=>{
   vessel(b,0,c)
   for(let j=0;j<4;j++){
     const d=j%2?-1:1,l=rnd(.791,1.409),X=d*rnd(.383,.894),Z=rnd(-.667,.627)
     const at=u=>[X*u+.084*sin(u*8)*d,.923+l*u,Z*u+.052*sin(u*6)]
     b.tube(0x492c26,Array.from({length:9},(_,k)=>at(k/8)),.022,9,5,.004)
     for(let k=0;k<4;k++){
       const a=at(.264+k*.193),q=[a[0]+rnd(-.251,.267),a[1]+rnd(.12,.462),a[2]+rnd(-.147,.162)]
       b.rod(0x654028,a,q,.011,.005,0,5)
       b.egg(0x487455,q[0]+.06,q[1]+.068,q[2]-.021,.041,.118,.018,0,6,0,rnd(-.7,.6),-.635)
       for(let i=0;i<5;i++){
         const f=i*tau/5
         b.egg(k%2?0xffcbc4:0xff939c,q[0]+sin(f)*.046,q[1]+cos(f)*.046,q[2],.049,.061,.022,0,6,.63,.145,-f)
       }
       b.egg(0xffce6a,q[0],q[1],q[2]+.031,.032,.033,.031,0,6)
     }
   }
 },h)
}
export function censer(b,H=1){
 b.contact?.(0,.006,0,H*1.211,H*1.221,.513)
 b.frame(0,0,0,0,()=>{
   turn(b,0,0,0,[[.122,.241,bronzeLow],[.166,.38,bronze],[.208,.409,gilt],[.262,.447,teal],[.359,.483,malachite],
     [.444,.457,0x196160],[.527,.382,bronze],[.549,.413,honey],[.584,.445,gilt],[.617,.361,bronzeLow],
     [.641,.409,wire],[.684,.384,gilt],[.733,.306,bronze],[.799,.226,gilt],[.839,.116,bronzeLow],[.861,.128,wire],
     [.89,.089,bronze],[.943,.073,gilt],[.981,.01,wire]],26)
   for(let k=0;k<3;k++){
     b.frame(0,0,0,k*tau/3,()=>{
       b.tube(gilt,[[0,.269,.393],[0,.113,.298],[0,.041,.366]],.061,7,6,.043)
       b.egg(bronze,0,.033,.372,.077,.033,.097,0,8)
     })
   }
   for(let k=0;k<11;k++){
     const a=tau*k/11
     b.egg(0x413122,sin(a)*.356,.705,cos(a)*.356,.047,.036,.017,0,7,-.626,a)
     b.egg(0xf5bb55,sin(a)*.472,.375,cos(a)*.472,.044,.091,.03,0,7,0,a,.763)
   }
   for(let d of pair){
     b.tube(gilt,[[d*.343,.523,0],[d*.54,.511,0],[d*.683,.596,0],[d*.621,.733,0],[d*.536,.711,0],[d*.541,.644,0]],.062,15,7,.022)
     b.ring(bronze,d*.562,.397,0,.112,.019,0,0,0,18,5)
   }
 },H)
}

export function vapour(s,x,y,z,height=.777,color=0xfde2a6){
 const {w,p}=s
 const g=surface(2,23,(u,v)=>[u-.5,v,0,u,v])
 const m=shader({uniforms:{t:w.time,h:height,dye:col(color)},depthWrite:false,transparent:true,
   vertexShader:`uniform float t,h; varying vec2 st;
   void main(){
    st=uv;float q=uv.y;
    vec4 v=modelViewMatrix*vec4(0.,q*h,0.,1.);
    v.x+=h*(.053*q*sin(8.6*q-1.33*t)+.052*q*q*sin(17.*q-t*.83)+position.x*(.039+.189*q));
    gl_Position=projectionMatrix*v;
   }`,
   fragmentShader:`uniform float t;uniform vec3 dye;varying vec2 st;
   void main(){
     float w=sin(t*1.89-st.y*17.);
     float f=smoothstep(.0,.14,st.y)*(1.-smoothstep(.184,.99,st.y))*(1.-smoothstep(.04,.443,abs(st.x-.5)));
     gl_FragColor=vec4(dye,f*(.316-.139*st.y+.062*w));
     #include <colorspace_fragment>
   }`})
 const o=mesh(p,g,m,x,y,z)
 return o
}

// A teapot actually arcs over the near cup, then tilts about its spout.
// Coordinates below are in the reference frame of the tray.
export function teahouse(s,x,y,z,angle=0,key='tea'){
 const {p,b,w}=s,H=.634
 b.frame(x,y,z,angle,()=>{
   carpet(b,2.967,2.048,0x205851)
   b.frame(0,.018,0,0,()=>table(b,1.883,.888,H-.018))
   for(let d of pair)b.frame(.022,.017,d*.782,0,()=>cushion(b,.313))

 })
 const steam=vapour(s,x+.748*cos(angle)-.169*sin(angle),y+H+.253,z-.169*cos(angle)-.748*sin(angle),.514,0xf1e6cf)
 springService(s,x,y+H,z,angle,key,steam)
}
