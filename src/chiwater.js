// A gravity-driven jet. +Z is the direction of discharge, with the
// reference section just beyond the lower jaw. Noise follows particles'
// flight time so that the flow visibly accelerates rather than scrolling.
import {T,vec,PI,tau,abs,sin,cos,min,max,sqrt,pow,smooth,clamp,lerp,surface,shader,mesh,group,rng} from './base'
import {weld} from './craft'
import {spring} from './valleystone'
import {jet} from './chishou'
const g=9.80665,drop=jet.y-.011-spring.y,endTime=sqrt(2*drop/g)
const speed=(jet.tail-jet.z-jet.mouth)/endTime
const noise=`
float waterHash(vec2 p){
   vec3 x=fract(p.xyx*vec3(.1031,.11369,.13787));
   x+=dot(x,x.yzx+19.19);
   return fract((x.x+x.y)*x.z);
}
float waterLace(vec2 p){
   vec2 v=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(waterHash(v),waterHash(v+vec2(1.,0.)),u.x),mix(waterHash(v+vec2(0.,1.)),waterHash(v+vec2(1.)),u.x),u.y);
}
`
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const emit=`
 uniform float tick,night;
 varying vec2 tape;
 varying vec3 N,P;
 varying float t;
`
const tubeV=emit+`
 void main(){
    vec3 p=position;
    tape=uv;
    t=uv.y;
    float life=clamp(t,0.,1.);
    float x=tape.x*6.2831853;
    float k=t-tick;
    float ripple=sin(k*26.+.82*sin(x*4.-k*5.))+cos(56.*k+5.*x);
    p+=normal*(.003+.019*life*life)*ripple;
    p.x+=sin(k*12.81+.614*cos(x*2.))*.011*life;
    N=normal;
    P=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
const tubeF=emit+noise+`
 uniform sampler2D sky;
 uniform float filament;
 void main(){
    vec3 V=normalize(cameraPosition-P);
    float life=clamp(t,0.,1.);
    float a=tape.x*6.2831853;
    float drift=t-tick;
    vec2 s0=vec2(13.722*cos(a),19.457*sin(a))+.26*drift;
    float ribbon=waterLace(vec2(11.481*sin(a)+12.31*cos(a)+.478*sin(t*13.2),drift*5.6));
    float stripe=waterLace(s0*2.53+vec2(7.13,5.33)*drift);
    float rough=waterLace(vec2(86.3*cos(a)+37.42*sin(a),drift*12.11)+.744*ribbon);
    float lace=.513*ribbon+.294*stripe+.321*rough;
    vec3 n=normalize(N+vec3(ribbon-.5,stripe-.5,rough-.5)*(.17+.291*life));
    float edge=pow(1.-abs(dot(n,V)),2.41);
    vec3 r=reflect(-V,n);
    vec2 uv=vec2(fract(.432+atan(r.x,-r.z)*.159),.436+.381*r.y);
    vec3 horizon=texture2D(sky,uv).rgb;
    float glint=pow(max(0.,dot(r,normalize(vec3(-.46,.281,-.87)))),52.)*.637;
    float spark=smoothstep(.638,.942,lace);
    float sheet=.16+filament*.313+.61*smoothstep(.52,.966,life);
    vec3 base=mix(vec3(.019,.151,.192),vec3(.163,.518,.49),.68*lace+.47*edge);
    vec3 milk=mix(vec3(.219,.531,.625),vec3(.734,.946,.935),lace);
    vec3 c=mix(base,milk,sheet*(.35+.76*lace));
    c+=mix(vec3(.226,.347,.416),horizon,.59)*(.058+.49*edge+.272*ribbon);
    c+=vec3(.693,.972,1.)*spark*(.52+.58*life)+vec3(1.,.881,.633)*glint;
    c*=mix(vec3(1.),vec3(.159,.374,.592),night)*(.5+.519*smoothstep(-.235,.027,t));
    float opacity=.597+.244*lace+.247*edge+.091*life;
    opacity*=mix(1.,smoothstep(.043,.324,t),filament);
    float fizz=filament*smoothstep(.272,.864,life);
    opacity*=1.-fizz*(1.-smoothstep(.283,.573,lace));
    opacity*=(1.-smoothstep(.969,1.009,t))*smoothstep(-.247,-.124,t);
    gl_FragColor=vec4(c,clamp(opacity,.0,.957));
`+output
function jetTube(p,w,thread,index){
 const n=thread?9:34,m=thread?27:61
 const dir=thread?sin(1.872*index):0
 const forward=thread?cos(1.872*index):0
 const g0=surface(n,m,(u,v,i,j)=>{
    const flight=lerp(-.241,1.051,v)
    const t=max(flight,0)*endTime
    const v0=speed+.032*dir
    const fall=.5*g*t*t,across=g*t
    const l=sqrt(v0*v0+across*across),unitZ=v0/l,unitY=across/l
    const f=pow(v0/l,.389)
    const x=.224*f
    const a=(i%n)/n*tau
    const dr=1+.033*sin(4*a+t*4)+.037*cos(8*a+1.193*t)+.057*sin(3*a-t*7.469)
    const tip=thread?lerp(.009,.026,.5+.5*cos(index*3.711)):.081
    const st=thread?clamp(flight):0
    const side=thread?dir*(x-.029+.218*st*st):0
    const d=thread?forward*(.041+.13*st*st):0
    const y=(d+sin(a)*tip*(thread?1:pow(v0/l,.59))*dr)
    const X=side+(thread?tip*.864:x)*cos(a)*dr
    const Y=-.011-fall+unitZ*y
    const Z=jet.mouth+flight*endTime*v0+unitY*y
    return [X,Y,Z,u,flight]
 })
 const mat=shader({
    uniforms:{tick:w.time,night:w.dark,sky:w.maps.dawn,filament:thread?1:0},
    vertexShader:tubeV,fragmentShader:tubeF,
    transparent:true,depthWrite:false,side:T.FrontSide
 })
 const q=mesh(p,weld(g0,n),mat)
 q.name=thread?'鸣玉泉 · 漱石分岫':'鸣玉泉 · 吐珠'
 q.renderOrder=-2
 return q
}
const sprayV=emit+`
 attribute vec4 motion;
 varying float alpha;
 void main(){
    float time=fract(tick*motion.x+motion.y);
    float dt=time/motion.x;
    float speed=4.903325/motion.x;
    vec3 vel=vec3(motion.z,speed-9.80665*dt,motion.w);
    vec3 path=vec3(dt*motion.z,speed*dt*(1.-time),dt*motion.w);
    vec3 tangent=normalize(vel);
    vec3 lift=normalize(cross(tangent,vec3(0.,1.,0.)));
    vec3 across=cross(tangent,lift);
    vec3 dp=position;
    vec3 n=normalize(dp);
    vec3 splinter=lift*dp.x+tangent*dp.y*(1.216+length(vel)*.39)+across*dp.z;
    vec3 point=instanceMatrix[3].xyz+path+splinter*instanceMatrix[0][0]*(.69+.48*sin(3.14159*time));
    alpha=smoothstep(.002,.131,time)*(1.-smoothstep(.817,1.,time));
    N=normalize(lift*n.x+tangent*n.y+across*n.z);
    P=(modelMatrix*vec4(point,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
const sprayF=emit+`
 varying float alpha;
 void main(){
    vec3 v=normalize(cameraPosition-P);
    float gleam=pow(max(0.,dot(normalize(N),normalize(vec3(-.57,.61,.293)))),7.);
    float fres=1.-abs(dot(v,normalize(N)));
    vec3 warm=vec3(.149,.56,.597)+vec3(.686,.354,.273)*(gleam+fres*.83);
    gl_FragColor=vec4(warm*mix(vec3(1.),vec3(.196,.417,.691),night),alpha*(.494+.462*gleam+.246*fres));
`+output
function jewels(w,p){
 const roll=rng(273671),n=w.compact?83:161
 const random=new Float32Array(n*4)
 const geom=new T.IcosahedronGeometry(1,0)
 geom.setAttribute('motion',new T.InstancedBufferAttribute(random,4))
 const mat=shader({uniforms:{tick:w.time,night:w.dark},vertexShader:sprayV,fragmentShader:sprayF,transparent:true,depthWrite:false})
 const drops=new T.InstancedMesh(geom,mat,n)
 const m=new T.Matrix4()
 for(let i=0;i<n;i++){
    const d=roll(.017,.134),a=roll(0,tau),v=roll(.19,.984),r=roll(.0046,.0187)
    m.makeScale(r,r,r)
    m.setPosition(sin(a)*d,-.013,.5*cos(a)*d)
    drops.setMatrixAt(i,m)
    random.set([roll(1.7,6.893),roll(),sin(a)*v,cos(a)*v+.183],i*4)
 }
 drops.name='鸣玉泉 · 飞沫';drops.renderOrder=1
 drops.boundingSphere=new T.Sphere(vec(),1.233)
 p.add(drops)
 return drops
}
const foamV=emit+`
 void main(){
    float a=uv.x*6.2831853,k=uv.y;
    float cycle=tick*4.16;
    float rim=sin(cycle+3.*a)*.13+.079*cos(8.*a-cycle*2.21)+.036*sin(19.*a-cycle*2.63);
    float id=.171+.872*k;
    float burst=pow(max(0.,.474+.513*sin(11.*a+cycle*2.182)),2.);
    float hump=.142*exp(-87.*(k-.181)*(k-.181))*(.791+.571*burst);
    float y=hump+.019*sin(5.221*cycle-31.33*k)+.042*(1.-k);
    vec3 v=position*(1.+rim*id);
    v.y+=y;
    P=(modelMatrix*vec4(v,1.)).xyz; tape=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
const foamF=emit+noise+`
 void main(){
    vec2 q=vec2(cos(6.2831853*tape.x),sin(6.2831853*tape.x));
    float speed=tape.y-.81*tick;
    vec2 p=q*(.371+tape.y);
    float a=waterLace(p*13.+vec2(7.113*speed,4.41*speed));
    float b=waterLace(p*36.167+vec2(.362,5.617)*speed+q*sin(8.293*speed));
    float c=waterLace(p*71.81+vec2(.224,5.313)*speed);
    float spray=a*.377+b*.471+c*.433;
    float mask=smoothstep(.212,.842,spray)*(1.-smoothstep(.287+.153*b,.964,tape.y));
    vec3 white=mix(vec3(.172,.562,.592),vec3(.821,.967,1.),spray)*mix(vec3(1.),vec3(.231,.476,.641),night);
    gl_FragColor=vec4(white,mask*.948);
`+output
export function chiWater(s){
 const {w,p}=s
 const head=s.spring.head
 const source=group(p,head.x,head.y,head.z)
 const splash=group(p,head.x,spring.y,spring.z+jet.tail)
 const body=jetTube(source,w,false,0)
 for(let i=0;i<(w.compact?4:7);i++)jetTube(source,w,true,i+1)
 const drops=jewels(w,splash)
 const foam=surface(67,27,(u,v)=>[.837*v*cos(u*tau),.006, .618*v*sin(u*tau)])
 const mist=mesh(splash,foam,shader({
    uniforms:{tick:w.time,night:w.dark},vertexShader:foamV,fragmentShader:foamF,transparent:true,depthWrite:false
 }))
 mist.name='鸣玉泉 · 涡流';mist.renderOrder=-1
 s.spring.jet={source,splash,body,mist,drops}
 w.actors.push(({pos})=>{
    const d=pos.distanceToSquared(p.position)
    splash.visible=source.visible=d<95**2
    drops.visible=d<39**2
 })
}
