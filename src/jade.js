import {T,vec,flat,WHITE,glowMap,clamp,lerp,smooth,sin,cos,tau,rng} from './base'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import dawn from '../assets/dawn.png'
import mist from '../assets/mist.png'
import {dragonGlaze as glaze} from './enamel'
import {visage} from './longface'
import {bodySculpt} from './longbody'
import {swim} from './coil'
import {heaven} from './sky'
import {silkNoise} from './atmosphere'
import {lens} from './film'
import {circuitDuration,cuePhase,dragonView,viewArc} from './circuit'

const by=id=>document.getElementById(id),page=document.body
async function gallery(){
 const canvas=by('stage'),scene=new T.Scene()
 const mobile=matchMedia('(pointer:coarse)').matches
 const small=mobile&&Math.min(innerWidth,innerHeight)<700
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:true})
 const eye=new T.PerspectiveCamera(35,innerWidth/innerHeight,.075,926)
 const ctl=new OrbitControls(eye,canvas)
 const loader=new T.TextureLoader()
 const maps={glow:glowMap(),lace:silkNoise()}
 await Promise.all(Object.entries({dawn,mist}).map(async ([key,url])=>{
   const map=await loader.loadAsync(url);map.colorSpace=T.SRGBColorSpace;maps[key]=map
 }))
 const dark={value:0},time={value:0}
 const w={time,dark,maps,renderer,eye,scene,actors:[],cloudClearance:101,compact:small,pal:{mode:{value:0}}}
 const materials={scute:glaze(w),metal:glaze(w,1),hair:glaze(w,3),satin:glaze(w,2),shine:flat(WHITE,{side:T.DoubleSide,vertexColors:true})}
 const face=visage(w,materials),head=face.p,body=bodySculpt(w,materials),motion=swim({body,head})
 const sun=new T.DirectionalLight(0xffdfab,3.13),rim=new T.DirectionalLight(0xffe8bf,1.47),hemi=new T.HemisphereLight(0xe7eeff,0xa0b9e1,1.46)
 sun.position.set(46,82,-38);rim.position.set(-.67,.47,.79)
 const edge=new T.DirectionalLight(0x93ecff,1.04);edge.position.set(-.67,.17,-.73)
 scene.add(sun,rim,hemi,edge)
 scene.fog=new T.FogExp2(0xf8dada,.00178)
 if(!small){
    const cam=sun.shadow.camera
    Object.assign(cam,{near:10,far:210,left:-27,right:27,top:27,bottom:-27})
    cam.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048)
    sun.shadow.normalBias=.029;sun.shadow.bias=-.000105;sun.shadow.intensity=.62
    sun.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
    for(let p of [head,body.root])p.traverse(o=>{
       if(!o.isMesh||o.material.isMeshBasicMaterial)return
       o.castShadow=o.receiveShadow=true
    })
 }
 const fx=lens(w)
 heaven(w)
 const r=rng(327)
 for(let k=0;k<94;k++){
   const a=k*2.41,b=r(104,214)
   w.mist(b*cos(a),r(-27,-6),b*sin(a)+12,r(63,116),r(.592,.877),r(.227,.436),.62)
 }
 const N=618,motes=new T.InstancedMesh(new T.OctahedronGeometry(1,0),flat(WHITE),N)
 const stars=[],particle=new T.Object3D()
 for(let i=0;i<N;i++){
    let t=r(0,tau),d=r(8,45)
    stars.push([cos(t)*d,r(-17,17),r(-28,73),r(0,tau),r(.006,.037)])
    motes.setColorAt(i,new T.Color(i%4?0xffdc83:0x99fffa))
 }
 motes.frustumCulled=false;scene.add(motes)
 let night=false,pause=matchMedia('(prefers-reduced-motion:reduce)').matches,view=0,t=1.13,previous=0
 const color=[0xffdfab,0x8de9ff,0xffe8bf,0xcad7ff,0xe7eeff,0x819ce7,0xa0b9e1,0x334d84,0xf8dada,0x1c336e].map(x=>new T.Color(x))
 function illumination(dt){
   const k=dark.value=lerp(dark.value,night?1:0,1-Math.exp(-dt*2.71))
   for(const [o,i] of [[sun.color,0],[rim.color,2],[hemi.color,4],[hemi.groundColor,6],[scene.fog.color,8]])o.copy(color[i]).lerp(color[i+1],k)
   sun.intensity=3.13-1.49*k;rim.intensity=1.42-.19*k;hemi.intensity=1.46-.549*k
   edge.intensity=1.01+.269*k
 }
 function dance(){
   motion(t);face.update(1.42*t,.427+.37*sin(t*1.047))
   head.updateMatrixWorld(true);body.root.updateMatrixWorld(true)
   time.value=t
   for(let [i,a] of stars.entries()){
     const [x,y,z,phase,size]=a
     particle.position.set(x+2.1*sin(.32*t+phase),y+1.6*sin(.27*t+z),z+cos(.433*t+phase))
     const k=size*(.473+.43*cos(phase+1.84*t))*smooth(eye.position.distanceTo(particle.position),1.75,6)
     particle.scale.set(k,k*1.61,k);particle.rotation.set(t+phase,t*.876,phase+t*.723)
     particle.updateMatrix();motes.setMatrixAt(i,particle.matrix)
   }
   motes.instanceMatrix.needsUpdate=true
 }
 const slots=[...document.querySelectorAll('[data-pose]')]
 ctl.enableDamping=true;ctl.dampingFactor=.128;ctl.rotateSpeed=.716;ctl.zoomSpeed=.883;ctl.maxDistance=230
 ctl.minPolarAngle=.031;ctl.maxPolarAngle=Math.PI-.031
 const cues=[...document.querySelectorAll('[data-angle]')]
 let phase=0,take=3
 const help=mobile?'单指环视<b>·</b>双指缩放或平移':by('help').innerHTML
 function caption(){
    by('angles').hidden=view!==4
    page.classList.toggle('circuit',view===4)
    for(let i=0;i<cues.length;i++)cues[i].setAttribute('aria-pressed',String(view===4&&take===i))
    by('help').innerHTML=view!==4||take<0?help:
      take===3?(pause?'已暂停<b>·</b>按播放继续环视':'环视中<b>·</b>拖动可自由取景'):'固定视角<b>·</b>选择环视继续巡龙'
 }
 const preset=(n)=>{
    if(n===4)return dragonView(head,phase,eye.aspect,eye.fov)
    const paw=body.legs[1].paw
    const [focus,unit,diameter,width,min]=[
      [head.localToWorld(vec(0,.199,-.26)),vec(-.855,.163,-.904),16.82,20.3,6.73],
      eye.aspect<.815?[vec(-5.9,-3.3,21),vec(.109,.967,-.785),77,34,7.81]:[vec(-6.32,-4.61,20.32),vec(.952,.74,-.261),39,83,7.81],
      [head.localToWorld(vec(1.219,.574,-1.81)),vec(.833,.196,-.791),5.29,6.21,2.17],
      [paw.localToWorld(vec(3.05,-2.343,-.78)),vec(.937,-.207,-.294).applyQuaternion(body.legs[1].anchor.quaternion),9.46,10.9,3.39]
    ][n]
    const dist=Math.max(diameter,width/eye.aspect)/(2*Math.tan(eye.fov*Math.PI/360))
    return {focus,unit:unit.normalize(),dist,min}
 }
 let transition=null,last=vec()
 function angle(n,immediate=false,which=3){
    const previous=view
    view=n
    if(n===4){
       if(previous!==4)phase=0
       take=which
       if(which<3)phase=cuePhase(which,phase)
    }
    caption()
    slots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
    const {focus,dist,unit,min}=preset(n)
    ctl.enabled=false;ctl.minDistance=min
    const d=eye.position.clone().sub(ctl.target),length=d.length()
    if(immediate||pause){
      transition=null;ctl.enabled=true
      ctl.target.copy(focus);eye.position.copy(focus).addScaledVector(unit,dist)
      ctl.update()
    }else{
      const rad=Math.acos(clamp(d.clone().normalize().dot(unit),-1,1))
      const duration=846+897*smooth(rad,.73,2.61)
      transition={start:performance.now(),at:ctl.target.clone(),length,from:d.normalize(),duration}
    }
    last.copy(focus)
 }
 function move(ms){
   const {focus,dist,unit}=preset(view)
   if(transition){
     const {start,at,length,from,duration}=transition
     const k=smooth((ms-start)/duration),u=viewArc(from,unit,k)
     ctl.target.lerpVectors(at,focus,k)
     const base=Math.exp(lerp(Math.log(length),Math.log(dist),k))
     const radius=base+sin(k*Math.PI)*smooth(1-from.dot(unit),.128,1.416)*Math.min(6,.28*Math.max(length,dist))
     eye.position.copy(ctl.target).addScaledVector(u,radius)
     eye.lookAt(ctl.target)
     if(k>=1){transition=null;ctl.enabled=true;ctl.update()}
   }else if(view===4&&take>=0){
     ctl.target.copy(focus)
     eye.position.copy(focus).addScaledVector(unit,dist)
     eye.lookAt(ctl.target)
   }else{
     const shift=focus.clone().sub(last)
     ctl.target.add(shift);eye.position.add(shift)
     ctl.update()
   }
   last.copy(focus)
 }
 function resize(){
   const w=innerWidth,h=innerHeight
   eye.aspect=w/h
   eye.fov=eye.aspect<1?47:35
   eye.updateProjectionMatrix()
   renderer.setPixelRatio(Math.min(small?1.53:2,devicePixelRatio,Math.sqrt((small?1560000:4420000)/(w*h))))
   renderer.setSize(w,h,false)
   angle(view,true,view===4&&take>=0?take:3)
 }
 let save=false
 function draw(ms){
   if(document.hidden)return
   const dt=clamp((ms-previous)/1000,.00001,.0666);previous=ms
   if(!pause){
     t+=dt*.616
     if(view===4&&take===3&&!transition)phase=(phase+dt/circuitDuration)%1
   }
   illumination(dt);dance();move(ms)
   eye.updateMatrixWorld()
   for(let f of w.actors)f({t,pos:eye.position})
   fx.picture()
   if(save){
      save=false
      canvas.toBlob(blob=>{
        if(!blob)return
        const a=document.createElement('a');a.href=URL.createObjectURL(blob)
        a.download='叩天门-玉宸-'+slots[view].textContent+(night?'-夜':'')+'.png'
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200)
      })
   }
 }
 function stopped(){
   page.classList.toggle('still',pause)
   caption()
   by('pause').setAttribute('aria-label',pause?'继续动作':'暂停动作')
 }
 function veil(){page.classList.toggle('clear')}
 by('save').onclick=()=>save=true
 by('hide').onclick=by('show').onclick=veil
 by('pause').onclick=()=>{pause=!pause;stopped()}
 by('moon').onclick=()=>{night=!night;page.classList.toggle('night',night);by('moon').setAttribute('aria-pressed',String(night))}
 slots.forEach((btn,i)=>btn.onclick=()=>angle(i))
 cues.forEach((btn,i)=>btn.onclick=()=>angle(4,false,i))
 ctl.addEventListener('start',()=>{
   if(view===4&&take>=0){
     take=-1;transition=null
     caption()
   }
 })
 addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return
    if(e.code==='Space'&&e.target.matches('button:focus-visible'))return
    const k={Space:'pause',KeyP:'save',KeyH:'hide',KeyT:'moon'}[e.code]
    if(k){e.preventDefault();by(k).click()}
    else if(e.code==='Escape')page.classList.remove('clear')
    else if(/^[1-5]$/.test(e.key))angle(Number(e.key)-1)
    else if(e.code==='KeyR')angle(view,true)
 })
 addEventListener('resize',resize)
 stopped();dance();resize();draw(performance.now())
 if(__DEBUG__){
   // The lab uses the same poses and camera interpolation with an explicit
   // time step. This harness is removed from the distributable viewer.
   window.jadeRig={T,head,body,eye,ctl,angle,get phase(){return phase},
     hold(){renderer.setAnimationLoop(null)},
     put(s,a,render=false){
       t=s;phase=a;take=3;view=4;transition=null
       dance();move(0)
       if(render)this.picture()
     },
     cue(n,a=3,instant=false){
       angle(n,instant,a)
       if(transition)transition.start=0
       return transition?.duration||0
     },
     tick(s,ms,render=false){
       t=s;dance();move(ms)
       if(render)this.picture()
     },
     picture(){
       eye.updateMatrixWorld()
       for(const f of w.actors)f({t,pos:eye.position})
       fx.picture()
     }}
 }
 renderer.setAnimationLoop(draw)
 page.classList.add('ready')
}
gallery().catch(err=>{
 console.error(err)
 by('loading').textContent='请在 Chrome 或 Edge 中开启硬件加速，再重新进入观龙台。'
})
