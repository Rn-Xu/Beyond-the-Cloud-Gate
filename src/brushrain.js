import {T,PI,tau,half,sin,cos,lerp,smooth,abs,hypot,min,max,clamp,rng,col,tint,group,Batch,mesh,shader,vec,WHITE} from './base'
import {album} from './papermount'
import {point} from './interest'
import {weatherWheel} from './weatherwheel'
import {canopyRoof,lotusPosts} from './lotusroof'

const months=[
 ['晴岚','Clear','雨过天青，卷上千山尽现。','The sky clears over the scroll.'],
 ['春雨','Spring rain','雨落纸上，池里也有了涟漪。','The rain ripples the surface of the pond.'],
 ['金秋','Autumn','银杏随风，山腰覆金。','Ginkgo leaves drift across the ridges.'],
 ['初雪','First snow','山顶先白了。雪落到草地上还要一会儿。','Snow tips the peaks, then settles on the ground.']
]
const names=[['请雨','Call rain'],['唤秋','Call autumn'],['落雪','Call snow'],['放晴','Clear skies']]
export function calendar(w){
 const d=w.dream
 d.weather={value:vec()}
 const press=(r,j)=>{
   if(!d.field||d.travelling||r.elapsed('climate')<1.35)return
   r.season=((r.season||0)+1)%4
   r.obtain('climate')
   w.sound.event('arrive')
   r.message(...months[r.season],3.445)
 }
 d.calendar=point({p:d.scroll,w,data:{id:album.site}},'climate',[0,0,0],...names[0],press,{
   when:r=>!!d.field&&!!r?.has('landscape')&&!d.travelling,range:2.643,facing:.023,tolerance:.39
 })
 const weather=d.weather.value
 const target=vec(),old=vec()
 function scene(i,q){
    q.set(i===1?1:0,i===2?1:0,i===3?1:0)
 }
 d.synced=()=>{
   let next=w.realm?.season||0
   const [zh,en]=names[next]
   d.calendar.zh=zh;d.calendar.en=en
   const t=w.realm?.elapsed('climate')??1000
   scene((next+3)%4,old);scene(next,target)
   weather.copy(old).lerp(target,smooth(t,.244,3.438))
 }
 w.actors.push(d.synced)
}

const vertex=`
attribute vec4 planting;
attribute vec2 fall;
uniform vec3 season;
uniform float clock;
varying vec3 ink;
varying vec2 vUV;
varying float opacity;
void main(){
  float rain=season.x,leaf=season.y,frost=season.z;
  float glass=planting.w;
  float life=fract(glass+clock*fall.x);
  // Each flake has a reference trajectory. The wind is zero at the start
  // and at the landing, where clearance was measured.
  float drift=sin(life*3.14159265);
  float rate=glass*6.28;
  vec3 c=vec3(planting.x,mix(planting.z,fall.y,life),planting.y);
  c.x+=drift*(sin(7.*life+rate)+.4*cos(rate+16.*life));
  c.z+=drift*(.54*cos(14.*life+rate));
  float size=(.53+.47*glass);
  vec4 world=modelMatrix*vec4(c,1.);
  float k=length(modelMatrix[0].xyz);
  vec4 t=viewMatrix*world;
  float tiny=1.-smoothstep(.052,.369,k);
  float far=distance(world.xyz,cameraPosition);
  float fade=smoothstep(.16,.84,far)*(1.-smoothstep(47.,82.,far));
  fade=mix(fade,1.-smoothstep(2.77,5.74,far),tiny);
  vec2 q=position.xy;
  float spin=rate+life*(9.+9.*glass);
  float a=mix(spin,.132,rain);
  vec2 s=mix(vec2(.019+.051*leaf,.018+.082*leaf),vec2(.009,.177),rain);
  s*=mix(.856,2.47,tiny);
  q=mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(s.x*q.x*mix(.43+.57*abs(cos(.97*spin)),1.,rain),s.y*q.y);
  t.xy+=k*size*q;
  gl_Position=projectionMatrix*t;
  opacity=fade*smoothstep(.0,.081,life)*(1.-smoothstep(.83,1.,life))*(.27*rain+.86*leaf+.936*frost);
  ink=rain*vec3(.531,.865,1.)+leaf*mix(vec3(.891,.177,.024),vec3(1.,.742,.083),glass)+frost*vec3(1.);
  vUV=position.xy;
}`
const fragment=`
varying vec3 ink;
varying vec2 vUV;
varying float opacity;
uniform vec3 season;
uniform float dusk;
void main(){
 float r=length(vUV);
 float alpha=1.-smoothstep(.47,1.023,r);
 float cut=1.-smoothstep(.12,.23,abs(vUV.x));
 float leaves=1.-smoothstep(.48,.92,r+.17*sin(atan(vUV.y,vUV.x)*4.));
 alpha=mix(alpha,mix(leaves,cut,.2),season.y);
 gl_FragColor=vec4(ink*(1.-.31*dusk),alpha*opacity);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
function veil(w,f,k){
 const count=w.compact?[2494,348,1394][k]:[4831,747,2616][k],random=rng(163812+713*k)
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(2,2)
 g.setIndex(q.index);g.setAttribute('position',q.attributes.position)
 const pts=[],speed=[]
 const {H,back}=f.track
 for(let i=0;i<count;i++){
   const x=random(-17.56,17.56),z=random(-12.19,11.493)
   const y=max(13.61,H+3.74)+random(-.73,1.613)
   let low=f.hill.at(x,z)
   if(Math.hypot(x,z-back)<3.271)low=H+4.001
   pts.push(x,z,y,random())
   speed.push(k===0?random(.637,1.173):k===1?random(.088,.197):random(.097,.166),max(low,.52))
 }
 const ends=new T.InstancedBufferAttribute(new Float32Array(speed),2)
 g.setAttribute('planting',new T.InstancedBufferAttribute(new Float32Array(pts),4))
 g.setAttribute('fall',ends)
 g.instanceCount=count
 const shade=vec(),mat=shader({uniforms:{season:shade,clock:w.time,dusk:w.dark},vertexShader:vertex,fragmentShader:fragment,
     depthWrite:false,transparent:true})
 const o=mesh(null,g,mat)
 o.frustumCulled=false;o.visible=false;o.renderOrder=71
 const twin=f.share(o)
 twin.frustumCulled=false;twin.visible=false
 f.animate.push((t,pos)=>{
    const value=w.dream.weather.value.getComponent(k)
    const show=value>.015
    shade.setComponent(k,value)
    o.visible=show&&Math.hypot(pos.x-album.x,pos.z-album.z)<72.19
    twin.visible=show&&w.dream.base.visible
 })
 f.release.push(()=>mat.dispose())
 f.ceiling.push(foot=>{
    for(let i=0;i<count;i++){
       const at=foot(pts[i*4],pts[i*4+1])
       ends.setY(i,max(speed[i*2+1],at))
    }
    ends.needsUpdate=true
 })
}
export function weather(w,f){
 const b=new Batch(),edge=new Batch(),{H,back}=f.track
 b.frame(0,H,back,0,()=>edge.frame(0,H,back,0,()=>{
   lotusPosts(b,edge,2.711,1.387,1.267)
   canopyRoof(b,edge,2.846,2.626,1.13,8,.159,w.compact)
 }))
 const o=b.draw(null,w.pal.arch)
 o.name='云师亭'
 f.share(o,2)
 f.share(edge.draw(null,w.pal.arch))
 weatherWheel(w,f)
 f.ceiling=[]
 for(let k=0;k<3;k++)veil(w,f,k)
}
