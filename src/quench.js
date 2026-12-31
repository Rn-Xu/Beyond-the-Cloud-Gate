// The same coordinate system is shared by the paddle wheel, its swept
// envelope, the feed channel, the water surface and the player's blade.
import {T,PI,tau,sin,cos,abs,hypot,min,max,sqrt,smooth,clamp,lerp,rng,vec,col,tint,surface,group,mesh,shader,Batch,glow,WHITE} from './base'
import {millwork,axleY,outer,px,pz,poolCenter,standZ,channelY,channelZ,channelX} from './millwork'
import {weld,pair} from './craft'
import {penumbra} from './penumbra'
const X=6.604,Z=1.221,angle=-1.265,c=cos(angle),s=sin(angle),height=.292
const field=`
 float lh(vec2 p){
    vec3 v=fract(p.xyx*vec3(.101,.103,.097));
    v+=dot(v,v.zyx+29.81);
    return fract((v.y+v.z)*v.x);
 }
 float smoothwave(vec2 p){
    vec2 h=floor(p),q=fract(p);
    q=q*q*(3.-2.*q);
    return mix(mix(lh(h),lh(h+vec2(1.,0.)),q.x),mix(lh(h+vec2(0.,1.)),lh(h+1.),q.x),q.y);
 }`
function rills(parent,clock,heat,flow){
 const u=vec(0,0,0)
 const vertex=`
 varying vec2 p;
 varying vec3 eye;
 uniform float t;
 void main(){
    p=position.xz;
    vec3 q=position;
    q.y+=.005*cos(q.x*6.1+t*4.3)*sin(q.z*9.11-t*2.97);
    vec4 v=modelMatrix*vec4(q,1.);
    eye=v.xyz-cameraPosition;
    gl_Position=projectionMatrix*viewMatrix*v;
 }`
 const fragment=field+`
 varying vec2 p;
 varying vec3 eye;
 uniform float t,heat;
 uniform vec3 stepAt;
 float source(vec2 v,float freq){
    float d=length(v);
    return (.5+.5*cos(36.41*d-t*freq+1.67*cos(v.y*7.))) / (1.+5.21*d*d);
 }
 void main(){
    vec2 q=p;
    vec2 f=vec2(smoothwave(q*2.4+t*.45),smoothwave(q*2.4-vec2(.63,.27)*t));
    vec2 ctx=q+f*.084;
    float n=smoothwave(q*9.+1.271*f-vec2(0.,t*1.41));
    float k=smoothwave(ctx*4.+n*.54+vec2(.71,.32)*t);
    float shut=source(ctx-vec2(2.05,.044),14.749);
    float glint=source(ctx-vec2(.11,1.961),17.63)*heat;
    float shoe=source(ctx-stepAt.xy,12.391)*stepAt.z;
    float d=length((q-vec2(0.,${poolCenter}))/vec2(${px},${pz}));
    float edge=smoothstep(.821,.925,d+.072*(k-.5));
    float face=1.-abs(normalize(eye).y);
    float sheet=pow(max(0.,1.-abs(n-k)*4.17),4.);
    vec3 color=mix(vec3(.003,.114,.158),vec3(.024,.417,.391),k);
    color+=vec3(.147,.369,.453)*face*face;
    color+=vec3(.141,.283,.23)*(sheet*.619+edge);
    float bright=shut+glint+shoe+.27*edge;
    color+=vec3(.49,.924,.856)*(bright+.071*max(.03,n));
    color+=vec3(.92,.276,.093)*heat*(.6+.3*k)/(1.+4.*dot(ctx-vec2(0.,1.94),ctx-vec2(0.,1.94)));
    gl_FragColor=vec4(color,min(.94,.538+.26*face+.319*bright));
    #include <colorspace_fragment>
 }`
 const mat=shader({vertexShader:vertex,fragmentShader:fragment,uniforms:{t:clock,heat,stepAt:u},transparent:true,depthWrite:false})
 const g=weld(surface(78,16,(a,v)=>[.919*px*v*sin(a*tau),height,poolCenter+.919*pz*v*cos(a*tau)]),78)
 const pond=mesh(parent,g,mat);pond.name='寒泉 · 池面';pond.renderOrder=2
 const b=new Batch()
 b.add(surface(8,6,(q,m)=>[channelX+(q-.5)*.586,channelY+.044+.092*4.056*(1-m),channelZ-4.056*(1-m),q,m]),WHITE)
 b.add(surface(16,18,(q,v)=>{
    const x=(q-.5)*.564*(1-v*.599)
    return [channelX+x+v*.211,channelY+.046-1.174*v*v,channelZ+v*.313+(q-.5)*v*.303,q,1+v]
 }),WHITE)
 const vf=`
 varying vec2 page;
 uniform float t;
 void main(){
    page=uv;
    vec3 q=position;
    float w=smoothstep(1.28,2.,page.y)*.027;
    q+=w*vec3(sin(9.*q.y+6.31*t+page.x),.0,cos(11.*q.y-5.4*t));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 }`
 const ff=field+`
 varying vec2 page;
 uniform float t;
 void main(){
    vec2 p=vec2(10.3*page.x,5.411*page.y-t*7.45);
    float n=smoothwave(p)+.484*smoothwave(p*vec2(2.61,1.137)+t*.494);
    float m=smoothwave(vec2(page.x*26.,page.y-t*4.1)+n*.31);
    float pure=smoothstep(.68,1.273,n+.197*m);
    vec3 color=mix(vec3(.018,.199,.307),vec3(.657,1.072,1.),pure);
    float cut=1.-smoothstep(1.787,2.,page.y)*(1.-smoothstep(.173,.763,n));
    gl_FragColor=vec4(color,cut*(.356+.493*m));
    #include <colorspace_fragment>
 }`
 const stream=b.draw(parent,shader({uniforms:{t:flow},vertexShader:vf,fragmentShader:ff,transparent:true,depthWrite:false}))
 stream.name='天水流';stream.renderOrder=3
 b.release()
 return u
}
function droplets(parent,clock,heat){
 const b=new Batch(),r=rng(41138),seeds=[]
 for(let i=0;i<128;i++){
    const k=i<77?0:1,h=r(.008,.025),x=r(-1,1),z=r(-1,1),u=r(0,1)
    const first=b.n
    b.egg(WHITE,0,0,0,h,1.63*h,h,0,5,0,0,x*.653)
    for(let j=first;j<b.n;j++)seeds.push(x,z,u,k)
 }
 const g=b.geo()
 g.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
 g.boundingSphere=new T.Sphere(vec(.814,1,1.149),2.5)
 const vertexShader=`
   attribute vec4 seed;
   varying float alpha;
   uniform float t,heat;
   void main(){
      float k=seed.w;
      float u=fract(seed.z+t*(1.586+.647*seed.x));
      float h=u*(1.-u)*(1.716+seed.y*.756);
      vec3 v=position;
      vec2 p=seed.xy*(.233+.403*u);
      v+=vec3(mix(2.051,.14,k)+p.x,.241+h*(1.+.146*k),
           mix(.038,1.951,k)+p.y*.717);
      alpha=(1.-.54*u)*mix(.829,heat,k);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
   }`
 const fragmentShader=`
   varying float alpha;
   void main(){
      gl_FragColor=vec4(.481,.964,1.,alpha);
      #include <colorspace_fragment>
   }`
 const spray=mesh(parent,g,shader({uniforms:{t:clock,heat},vertexShader,fragmentShader,transparent:true,depthWrite:false,side:T.FrontSide}))
 spray.renderOrder=4
 b.release()
}
export function quench(site){
 const {p,w}=site
 const parent=group(p,X,0,Z);parent.rotation.y=angle
 const origin=parent.getWorldPosition(vec()),inv=parent.matrixWorld.clone().invert()
 const wheel=millwork(parent,w.pal)
 wheel.shell.userData.walkSite=4
 w.masonry.push(wheel.shell,wheel.trim)
 const clock={value:0},flow={value:0},heat={value:0}
 const u=rills(parent,clock,heat,flow)
 const release=cascade(parent,clock,flow)
 droplets(parent,flow,heat)
 const ao=penumbra(parent)
 ao.at(0,.112,poolCenter,6.61,4.31,.873)
 ao.at(0,.123,0,3.428,.846,.755)
 for(let d of pair)ao.at(d*.91,.125,.731,.711,.651,.912)
 ao.finish()
 const cold=glow(parent,w.maps.glow,0x3debef,2.03,.511,0,1.54,.375)
 const boil=glow(parent,w.maps.glow,0xff9c59,.167,.483,2.074,1.368,0)
 const probe={kind:'waterwheel'}
 function contact(x,y,z,walk){
    const dx=x-origin.x,dz=z-origin.z
    if(abs(dx)>2.136||abs(dz)>2.911)return
    const h=s*dx+c*dz
    if(abs(h)>.444+(walk?.191:.212))return
    const k=origin.y+axleY-y
    if((c*dx-s*dz)**2+max(0,k,-k-1.143)**2<(outer+(walk?.194:.218))**2)return probe
 }
 const state={...wheel,parent,origin,test:contact,inv,clock,heat,flow,ripple:u}
 state.at=parent.localToWorld(vec(0,1.048,standZ))
 const temp=vec()
 function animate({pos,t,velocity}){
    parent.visible=origin.distanceToSquared(pos)<38**2
    if(!parent.visible)return
    const since=t-w.smith.start
    const k=smooth(since,1.39,5.467),level=smooth(since,4.286,4.642)*(1-smooth(since,4.99,6.137))
    clock.value=t;flow.value=t+.93*k
    wheel.pose(t,.523*k)
    release.value=-wheel.spindle.rotation.z
    temp.copy(pos).applyMatrix4(inv)
    const f=(temp.x/px)**2+((temp.z-poolCenter)/pz)**2
    const inside=f<.849&&temp.y<2.04
    u.set(temp.x,temp.z,inside?.334+.286*clamp(velocity*.528):0)
    cold.material.opacity=.33+.061*cos(t*6.67)
    heat.value=level;boil.material.opacity=.681*level
 }
 w.actors.push(animate)
 return state
}
// A sheet starts at the trailing lip of each moving scoop. Older water
// samples were poured at an earlier wheel angle. Their vertical separation
// increases under gravity until they hit the surface of the bath.
function cascade(p,time,rate){
 const phase={value:0},b=new Batch()
 for(let k=0;k<24;k++)for(let side=0;side<3;side++){
    b.add(surface(4,16,(u,v)=>[k,side,0,u,v]),WHITE)
 }
 const g=b.geo()
 b.release()
 g.boundingSphere=new T.Sphere(vec(1.28,2.31,0),2.98)
 const vertexShader=`
   uniform float t,phase,rate;
   varying vec3 vUvW;
   varying float alpha;
   void main(){
      float index=position.x,f=position.y;
      float u=uv.x-.5,v=uv.y;
      float clock=rate+(index*3.+f)*.275;
      float dt=v*.961;
      float angle=mod(1.5707963-index*.26179939+phase-.578*dt+.019*(f-1.),6.2831853);
      float open=smoothstep(.291,.653,angle)*(1.-smoothstep(1.321,2.213,angle));
      float a=angle-.048;
      float sn=sin(a),cs=cos(a);
      vec2 outputXY=vec2(sn,cs)*1.903;
      float tang=.699+.126*sin(index+f*2.213);
      float push=.066+.113*cos(3.87*clock);
      vec2 v0=vec2(cs,-sn)*tang+vec2(sn,cs)*push;
      vec2 xy=outputXY+v0*dt;
      xy.y+=2.151-4.905*dt*dt;
      xy.x+=.022*sin(13.*xy.y-8.113*t+4.13*f)+.047*(f-1.)*v;
      float thickness=(.214+.043*sin(clock*5.3+.21))*open*(1.-.444*v);
      vec3 pos=vec3(xy,(f-1.)*.186+thickness*u+.016*sin(13.*dt+clock*4.23));
      alpha=open*(1.-.208*v);
      vUvW=vec3(uv,index*5.67+f);
      if(open<=0.)alpha=0.;
      vUvW.y=dt;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      vUvW.z=xy.y;
   }`
 const fragmentShader=field+`
   uniform float t;
   varying vec3 vUvW;
   varying float alpha;
   void main(){
      if(alpha<.029||vUvW.z<.276)discard;
      float x=vUvW.x*3.414,fall=(vUvW.y-t)*9.72;
      float w=smoothwave(vec2(x,fall));
      float w2=smoothwave(vec2(2.79*x+2.37,1.34*fall));
      float k=w*.723+w2*.542;
      vec3 color=mix(vec3(.005,.136,.234),vec3(.376,.849,.937),smoothstep(.312,1.074,k));
      float edge=1.-smoothstep(.396,.51,abs(vUvW.x-.5));
      gl_FragColor=vec4(color,(.199+.501*smoothstep(.271,1.094,k))*alpha*edge);
      #include <colorspace_fragment>
   }`
 const m=shader({vertexShader,fragmentShader,uniforms:{t:time,rate,phase},depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true})
 const o=mesh(p,g,m)
 o.name='水斗 · 分流';o.renderOrder=3
 return phase
}
