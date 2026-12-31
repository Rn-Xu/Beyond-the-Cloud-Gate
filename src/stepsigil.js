// Floor reticle and the short-lived landing echo. Each character comes
// from a player's hand samples; none are selected from a font.
import {T,tau,PI,half,sin,cos,min,max,abs,clamp,lerp,smooth,vec,tint,col,group,mesh,flat,glow,surface,Batch,rng,shader,WHITE} from './base'
import {wire,gilt,bronze,teal,leafRelief} from './craft'
// The streak is a time sample of the same hilt path used by the hero.
// It never starts at the eye, including in stereo or a narrow portrait view.
export function dashArc(out,from,dir,side,r,b){
 const scale=min(.123+.188*b,.107*r)*(1-.964*smooth(b,.717,1))
 const spread=sin(PI*b)
 const travel=lerp(min(.376,r*.191),r-5.733*scale,b)
 out.copy(from).addScaledVector(dir,travel)
 const sweep=clamp(r*.091,.11,1.014)*(.36*spread+.23*(1-b))
 out.addScaledVector(side,sweep)
 out.y+=.212*spread-.167*(1-b)
 return scale
}
function constellation(){
 const b=new Batch()
 for(let r of [.332,.354,.469,.489]){
    b.ring(r>.43?wire:gilt,0,0,0,r,r>.45?.004:.003,0,0,0,64,6)
 }
 for(let i=0;i<48;i++){
    const a=tau*i/48
    const R=(x,y,z=0)=>[x*cos(a)+y*sin(a),-x*sin(a)+y*cos(a),z]
    if(i%6===0){
       for(let k=0;k<3;k++){
          const n=.372+k*.032
          if(i/6>>k&1){
             for(let d of [-1,1])b.box(wire,...R(.036*d,n),.047,.014,.009,0,0,0,-a)
          }else b.box(gilt,...R(0,n),.121,.014,.009,0,0,0,-a)
       }
       b.box(0xffde91,...R(0,.502),.045,.045,.009,0,0,0,PI*.25-a)
    }else{
       b.box(0xd7e6c1,...R(0,.422),.007,i%3?.029:.056,.007,0,0,0,-a)
    }
 }
 return b
}
function wake(parent,w){
 const p=group(parent),random=rng(11921)
 const v=new Batch(),coords=[]
 for(let i=0;i<43;i++){
   const g=surface(2,4,(u,h)=>{
      return [(u-.5)*sin(h*PI),h,.18*cos(u*3.14159)]
   })
   const a=i*tau/43+random(-.041,.041),P=random(.0,.4),s=random(.771,1.316)
   for(let j=0;j<g.attributes.position.count;j++)coords.push(a,P,s,i%5===0?1:0)
   v.add(g,WHITE)
 }
 const g=v.geo()
 g.setAttribute('phase',new T.Float32BufferAttribute(coords,4))
 g.boundingSphere=new T.Sphere(vec(0,1,0),2.8)
 v.release()
 const mat=shader({uniforms:{time:0,hue:col(WHITE),variant:0},transparent:true,depthWrite:false,
   vertexShader:`
    uniform float time,variant;
    attribute vec4 phase;
    varying float opacity;
    varying vec2 st;
    void main(){
       float h=clamp((time-phase.y)*phase.z,0.,1.);
       float angle=phase.x+(variant-1.)*h*.73+.113*sin(6.28*h);
       float drop=4.*h*(1.-h),s=sin(angle),c=cos(angle);
       float d=.37+.893*h+.1*phase.y;
       vec3 u=position;
       float width=(.092+.153*phase.w)*drop*phase.z;
       float span=variant<.5?.371:variant<1.5?.187:.249;
       vec3 p=vec3(d*s+u.x*width*c,.083+u.y*span*drop+.578*phase.z*drop,d*c-u.x*width*s);
       opacity=.937*drop;
       st=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
     varying float opacity;varying vec2 st;
     uniform vec3 hue;
     void main(){
        vec3 c=mix(hue,vec3(1.,.928,.67),.69*st.y);
        gl_FragColor=vec4(c,opacity);
        #include <colorspace_fragment>
     }`})
 const sparks=mesh(p,g,mat)
 sparks.renderOrder=6
 p.visible=false
 let when=-20
 return {
   launch(t,m,pos){
      p.position.copy(pos);when=t
      mat.uniforms.hue.value.set(m.light);mat.uniforms.variant.value=m.blade==='照夜'?0:m.blade==='听潮'?1:2
   },
   clear(){when=-20;p.visible=false},
   update(t){
      p.visible=t>when&&t-when<1.77
      if(p.visible)mat.uniforms.time.value=t-when
   }
 }
}
export function stepSigil(w){
 const p=group(w.scene),plate=group(p)
 plate.rotation.x=-half
 p.name='剑遁 · 落印';p.visible=false
 const body=constellation()
 const metal=flat(WHITE,{vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
 const line=body.draw(plate,metal);body.release()
 const pane=flat(0x051d26,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.6})
 const face=mesh(plate,new T.CircleGeometry(.346,54),pane,0,0,-.012)
 const hue=flat(0xbbeee3,{transparent:true,depthWrite:false,side:T.DoubleSide})
 const center=group(plate)
 const accent=glow(p,w.maps.glow,0xb4fff2,0,.133,0,1.137,.42)
 const star=glow(p,w.maps.glow,0xffdf98,0,.592,0,.294,.63)
 const pillar=mesh(p,new T.CylinderGeometry(.011,.024,.487,8),hue,0,.247,0)
 const gem=new Batch()
 for(let i=0;i<3;i++){
    gem.box(i!==1?0xfadb87:0x9ffff6,0,.463+i*.097,0,.066,.066,.066,0,PI*.25,0,.785)
 }
 const point=gem.draw(p,metal);gem.release()
 const after=wake(w.scene,w)
 const rayGeo=surface(24,1,()=>[0,0,0])
 const rayMat=flat(0xffcd90,{transparent:true,depthWrite:false,side:T.DoubleSide})
 const ray=mesh(w.scene,rayGeo,rayMat)
 ray.frustumCulled=false;ray.visible=false
 const aim=vec(),side=vec(),offset=vec(),up=vec(0,1,0)
 const led=glow(w.scene,w.maps.glow,0xffeab6,0,0,0,.234,.511)
 led.visible=false
 face.renderOrder=61;line.renderOrder=62
 let cached,wirework
 function stamp(input,ore){
    accent.material.color.set(ore.light)
    hue.color.set(ore.sky);rayMat.color.set(ore.sky)
    if(input===cached)return
    cached=input
    if(wirework){wirework.geometry.dispose();wirework.removeFromParent()}
    const b=new Batch()
    const pts=input.map(([x,y])=>[(x/255-.5)*.471,-(y/255-.5)*.471,.013])
    for(let i=1;i<49;i++){
       const a=pts[i-1],v=pts[i],r=.008+.005*sin(i*PI/48)
       if(v[0]!==a[0]||v[1]!==a[1])b.rod(WHITE,a,v,r,r,0,6)
       b.egg(WHITE,...v,r,r,r,0,6)
    }
    wirework=b.draw(center,hue);wirework.renderOrder=63
    b.release()
 }
 function reset(){
    after.clear();p.visible=ray.visible=led.visible=false
 }
 function paint(t,mode,spot,elapsed,from,to){
    after.update(t)
    p.visible=mode===1&&spot.ok||mode===2&&elapsed<1.329
    ray.visible=led.visible=mode===2&&elapsed>.815&&elapsed<1.295
    if(!p.visible)return
    p.position.copy(spot.point)
    p.position.y+=.111+.019*sin(t*5.41)
    const k=smooth(elapsed,.711,1.318)
    const pulse=sin(PI*k)
    const size=clamp(.74+.047*spot.distance,.801,2.364)
    p.scale.setScalar(size*(1+.199*pulse))
    plate.rotation.z=-t*.953
    center.rotation.z=-plate.rotation.z-w.journey.yaw
    point.rotation.y=t*2.442
    point.position.y=.043*sin(t*5.731)
    pillar.scale.y=.991+.123*sin(t*5.731)
    accent.material.opacity=.29+.188*sin(t*3.74)**2+.421*pulse
    star.position.y=.571+point.position.y
    star.material.opacity=.617+.187*sin(4.16*t)
    if(!ray.visible)return
    const a=rayGeo.attributes.position
    aim.subVectors(to,from);aim.y+=.162
    const radius=aim.length()
    aim.normalize()
    side.crossVectors(aim,up).normalize()
    const f=smooth(elapsed,.784,1.234),tail=smooth(elapsed,.826,1.294)
    for(let i=0;i<=24;i++){
       let u=i/24,q=lerp(tail,f,u)
       dashArc(offset,from,aim,side,radius,q)
       if(i===24)led.position.copy(offset)
       const span=min(.023*size,.009+.029*q)*(.047+.953*sin(half*u))
       for(let d of [-1,1]){
           const c=d*span
           a.setXYZ(i+(d>0?25:0),offset.x+c*side.x,offset.y+c*.52,offset.z+c*side.z)
       }
    }
    a.needsUpdate=true
    rayMat.opacity=(.13+.511*pulse)*smooth(f,.016,.137)
    led.material.opacity=pulse*.89
    led.scale.setScalar(size*(.073+.362*f))
 }
 return {p,paint,stamp,reset,release:after.launch}
}
