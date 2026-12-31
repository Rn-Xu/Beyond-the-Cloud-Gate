// The painting on the pot leaves the glaze for a moment. Every rock,
// branch, bird and wisp is drawn at its own depth, even in stereo.
import {T,PI,tau,half,abs,sin,cos,pow,min,max,lerp,smooth,clamp,vec,tint,col,mesh,group,lit,flat,shader,surface,Batch,WHITE} from './base'
import {teaMountain} from './tealand'
import {receiving as cup} from './springtray'
import {bottom,full} from './springpour'
const up=vec(0,1,0),target=vec(),look=new T.Matrix4()
const fogVertex=`
varying vec2 st;
uniform float clockT;
void main(){
   vec3 p=position;
   p.y+=sin(clockT*1.441+uv.x*17.728)*.028+cos(.461*clockT-12.51*uv.x)*.011;
   st=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fogFragment=`
varying vec2 st;
uniform float clockT,k,dusk;
uniform sampler2D silk;
void main(){
   vec2 p=vec2(st.x*1.981-.055*clockT,st.y*.232+.037*clockT);
   vec3 a=texture2D(silk,p).rgb;
   vec3 b=texture2D(silk,.549*p+vec2(.1434,-.132*clockT)).rgb;
   float density=a.g+.263*b.r;
   float d=abs(2.*(st.y-.515)+.632*(a.b-.48)+.159*sin(st.x*43.521+clockT));
   float web=(1.-smoothstep(.027,.983,d))*smoothstep(.226,.731,density)*smoothstep(.0,.214,st.y)*(1.-smoothstep(.718,1.,st.y));
   float edge=smoothstep(.0,.28,st.x)*(1.-smoothstep(.68,1.,st.x));
   vec3 c=mix(vec3(.966,.911,.697),vec3(.389,.762,.831),a.r+.26*dusk);
   gl_FragColor=vec4(c*(1.-.379*dusk),k*edge*web*.434);
   #include <colorspace_fragment>
}`
function cloud(w,p,index){
 const dark=w.dark,opacity={value:0},speed={value:0}
 const material=shader({uniforms:{clockT:speed,k:opacity,dusk:dark,silk:w.maps.lace},
    transparent:true,depthWrite:false,vertexShader:fogVertex,fragmentShader:fogFragment})
 const g=surface(w.compact?36:56,5,(u,v)=>{
    const y=[.258,.821,1.364,2.512][index]
    const a=u*tau*.911-.342*index,h=sin(PI*u)**.6
    const r=(index===3?.92:.573)+h*(index===1?.652:.437)+.114*sin(a*4+index)
    return [r*sin(a)+.059*cos(u*8.7),y+(u-.5)*.37+.133*sin(a*2)+h*(v-.5)*(.27+.085*cos(a*6.1)),.826*r*cos(a),u,v]
 })
 const o=mesh(p,g,material)
 o.name='茶烟 · '+(index+1)
 o.renderOrder=3
 return (t,alpha)=>{
    o.rotation.y=-t*(.129+.066*index)+2.71*index
    opacity.value=alpha*(index===3?.251:1)
    speed.value=t
 }
}
function trickle(w,p){
 const b=new Batch(),fall=(s,t)=>{
    const k=1-t
    return [.361-.143*k+.031*sin(t*6.54)+(s-.5)*(.113-.058*t),
       1.573-t*1.534,.233+.13*smooth(t,0,.381)+.119*sin(t*PI)]
 }
 // A small illuminated spillway above the pool of hot tea.
 for(let i=0;i<3;i++)b.add(surface(6,21,(u,v)=>{
    const [x,y,z]=fall(u,v)
    return [x+sin(v*4+i*.7)*.028,y,z-.028*i,u,v,i===0?0xcbeedf:0x418386]
 }),WHITE)
 const mat=lit(WHITE,{vertexColors:true,transparent:true,opacity:.651,side:T.DoubleSide,shininess:45})
 const water=b.draw(p,mat)
 water.name='悬泉'
 const sparkle=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),flat(0xfff5c2),w.compact?11:23)
 const o=new T.Object3D()
 p.add(sparkle);sparkle.frustumCulled=false;sparkle.name='飞沫'
 return t=>{
    for(let i=0;i<sparkle.count;i++){
       const v=(i*.573+t*(.543+.031*(i%4)))%1
       const [x,y,z]=fall(.5+.463*cos(i*19.7),v)
       const r=.004+.007*Math.pow(sin(v*PI),2)
       o.position.set(x+sin(v*4)*.028,y,z+.004)
       o.scale.set(r,r*(1.+3.*v),r);o.updateMatrix()
       sparkle.setMatrixAt(i,o.matrix)
    }
    sparkle.instanceMatrix.needsUpdate=true
 }
}
function flight(w,p,i){
 // A miniature of the cranes circling the real mountain. Sharing the
 // immutable geometry keeps the cost of the second flock small.
 if(!w.paintedCrane)return ()=>{}
 const body=w.paintedCrane.clone(),wings=body.children.filter(q=>q.isGroup)
 body.name='入盏丹顶鹤 · '+(i+1);body.visible=true
 body.traverse(o=>{o.visible=true;o.castShadow=false;o.receiveShadow=false})
 p.add(body)
 const route=(t,v)=>{
    const a=1.323-i*1.971-t*(.856+.071*i)
    return v.set(sin(a)*(1.34+.019*sin(3*a)),1.892-.173*i+.29*sin(a*2+.123)+.039*cos(t*4.811+i),cos(a)*1.031)
 }
 return t=>{
    route(t,body.position);route(t+.029,target)
    body.quaternion.setFromRotationMatrix(look.lookAt(body.position,target,up))
    body.rotateZ(-.201+.068*sin(1.36*t))
    body.scale.setScalar((i===0?.228:.172)*smooth(t,3.412+i*.517,4.893+i*.324)*(1-smooth(t,13.08+i*.423,14.332+i*.248)))
    body.visible=body.scale.x>.0023
    const u=t*6.523+i*2.414,f=.219+.731*smooth(sin(t*1.779+i*.71),-.631,.33)
    for(let j=0;j<2;j++){
       const d=j===0?-1:1,wing=wings[j],hand=wing.children[0]
       wing.rotation.z=d*(.144+f*.584*sin(u))
       hand.rotation.z=d*(-.103+f*.641*sin(u-1.071))
       hand.rotation.x=-.098+f*.079*cos(u-.764)
    }
 }
}
export const teaShows=t=>smooth(t,2.979,4.912)*(1-smooth(t,14.787,16.893))
// On a refill, let the vision sink back before the surface recedes. A saved
// cup is full even if its last animation has long since ended.
export function cupCycle(age,last,h,out={}){
 const taking=age<.985&&last>=0
 const visible=taking&&teaShows(last)>.001
 const stamp=visible?last+age:age
 out.fill=taking?max(h,lerp(full,bottom,smooth(age,visible?.535:.079,.983))):h
 out.stamp=stamp
 out.amount=(visible?1-smooth(age,0,.528):1)*teaShows(stamp)
 return out
}
export function mountainMist(w,parent,key){
 const p=group(parent,cup.x,full-.00036,cup.z)
 p.name='一盏山河 · '+key
 const variant=key==='tea-spring'||key==='tea-home'
 const palette=w.teaVision??={}
 const g=palette[variant]??=teaMountain(w.compact,variant)
 const mat=palette.material??=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:28,specular:0x171925,emissive:0x0d2421,emissiveIntensity:.47})
 const ridge=mesh(p,g,mat)
 ridge.name='小蓬莱'
 const mist=Array.from({length:4},(_,i)=>cloud(w,p,i))
 const stream=trickle(w,p),flocks=[flight(w,p,0),flight(w,p,1)]
 const step=(t,u,y=full)=>{
    p.visible=u>.001
    if(!p.visible)return
    p.position.y=y-.00036
    p.scale.setScalar(.1*u)
    p.rotation.y=.031*sin(t*.743)-.139
    stream(t)
    for(let f of mist)f(t,u)
    for(let f of flocks)f(t)
 }
 return {p,step,ridge}
}
