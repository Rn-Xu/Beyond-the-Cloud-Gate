// Walk into the picture. On a flat screen, the last miniature camera and
// the first full-size camera share a projection in scroll coordinates.
// In XR the viewer keeps full control of their head, with a short fade for
// the translation. No automatic zoom in a headset.
import {T,PI,abs,min,max,smooth,lerp,clamp,vec,wrap,mesh,shader} from './base'
import {platform,blocked} from './flight'
import {album} from './papermount'

export function threshold(w,dream){
 const {x,y,z,sw}=album
 const atPaper=vec(0,5.217,9.942),onHill=vec(0,0,10.627)
 const m=shader({uniforms:{veil:0,blink:0,stretch:1,t:w.time},transparent:true,depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 origin;
   void main(){origin=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`uniform float veil,stretch,t,blink;
   varying vec2 origin;
   void main(){
     vec2 q=origin*vec2(stretch,1.);
     float r=length(q),a=atan(q.y,q.x);
     float veins=.031*sin(11.*a+t)+.024*sin(15.*a-2.*t)+.012*cos(36.*a+2.*t);
     float width=1.-smoothstep(.07,1.,veil);
     float s=(r+veins-.351)*(1.-width)+.123*veil;
     float k=smoothstep(.094,.405,s-.87*width)*smoothstep(.024,.829,veil);
     float line=1.-smoothstep(.006,.029,abs(s-.86*width-.155));
     vec3 c=mix(vec3(.009,.043,.049),vec3(.079,.208,.211),.48+.33*sin(6.*q.y+t*.937)+.14*sin(19.*q.x+sin(7.*q.y)));
     c+=vec3(.544,.325,.124)*line;
     gl_FragColor=vec4(c,max(k,blink));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`})
 const edges=mesh(w.scene,new T.PlaneGeometry(2,2),m)
 edges.frustumCulled=false;edges.renderOrder=2028;edges.visible=false
 let trip=null
 function stop(){
   trip=null;edges.visible=false;dream.veil=0;dream.travelling=false
   document.body.classList.remove('inpainting')
 }
 function enter(){
    const j=w.journey,r=w.realm
    if(!dream.field||j.mode!=='play'||w.borrow?.on||j.fly||trip)return false
    if(r.elapsed('landscape')<1.342)return false
    const h=platform(w,x,z-onHill.z,y+2.612)
    if(!h||h.site!==album.site||blocked(w,x,h.y+j.eyeH,z-onHill.z,true)){
       r.message('落点有碍','Entrance obstructed','可以御剑从后院往东南飞到画卷。','Fly southeast from the courtyard to visit your scroll.')
       return false
    }
    const VR=j.vr
    trip={start:j.t,trail:j.startTrail,pos:j.pos.clone(),yaw:j.yaw,pitch:j.pitch,span:VR?1.013:2.849,VR,h,crossed:false,p:0}
    dream.travelling=true;w.controls?.clear();j.vel.set(0,0,0);w.sound.event('summon')
    w.ui?.silence()
    document.body.classList.add('inpainting')
    return true
 }
 function transfer(X,Z,top,yaw,pitch,done){
   const j=w.journey
   if(trip||!dream.field||j.mode!=='play')return false
   const h=platform(w,X,Z,top+.361)
   if(!h||h.site!==album.site||blocked(w,X,h.y+j.eyeH,Z,true))return false
   const VR=j.vr
   trip={start:j.t,p:0,span:VR?.76:.941,trail:j.startTrail,crossed:false,VR,go:{X,Z,h,yaw,pitch,done}}
   dream.travelling=true
   w.controls?.clear();w.edition?.cancel()
   j.vel.set(0,0,0);w.sound.event('summon');w.ui?.silence()
   document.body.classList.add('inpainting')
   return true
 }
 function cross(s){
    const j=w.journey
    const {X,Z,h,yaw,pitch}=s.go||{X:x,Z:z-onHill.z,h:s.h,yaw:PI,pitch:.057}
    j.at(0);j.pos.set(X,h.y+j.eyeH,Z)
    j.floor=h;j.fly=false;j.flight=j.arm=0;j.path=''
    j.yaw=j.goalYaw=yaw;j.pitch=j.goalPitch=j.vr?0:pitch
    j.w.movingParts.forEach(m=>m.update(j.pos,0,true))
    w.vr?.realign?.(yaw)
    w.realm.draft=-100;w.realm.settle=null
    s.crossed=true;s.trail=j.startTrail
 }
 function moving(){
    if(!trip)return false
    const j=w.journey,s=trip
    if(j.mode!=='play'||j.startTrail!==s.trail||s.VR!==j.vr||!dream.field){stop();return false}
    const k=s.p=clamp((j.t-s.start)/s.span)
    const iris=smooth(.5-abs(k-.5),.116,.455)
    dream.veil=j.vr?s.go?smooth(iris,.047,.863):iris:0
    if(k>=.5&&!s.crossed)cross(s)
    if(k>=1){
       stop()
       w.sound.event('arrive')
       if(s.go)s.go.done?.()
       else dream.arrive()
       return false
    }
    j.vel.set(0,0,0);j.speed=0
    return true
 }
 function camera(){
    if(!trip||trip.VR)return
    const j=w.journey,s=trip,k=s.p,eye=w.eye
    if(j.mode!=='play'||s.trail!==j.startTrail){stop();return}
    const q=smooth(.5-abs(k-.5),.108,.461)
    edges.visible=q>.003
    m.uniforms.veil.value=q
    m.uniforms.stretch.value=eye.aspect
    m.uniforms.blink.value=s.go?smooth(q,.274,.879):0
    if(s.go)return
    const pitch=-.276
    if(k<.5){
      const v=smooth(k,0,.5)
      eye.position.copy(s.pos).lerp(atPaper.clone().multiplyScalar(sw).add(dream.entry),v)
      eye.position.y+=.142*Math.sin(v*PI)
      eye.rotation.set(lerp(s.pitch,pitch,v),-s.yaw-wrap(-s.yaw)*v,0,'YXZ')
    }else{
      const v=smooth(k,.49,1)
      eye.position.set(x,y+atPaper.y,z-atPaper.z).lerp(j.pos,v)
      eye.rotation.set(lerp(pitch,.057,v),-PI,0,'YXZ')
    }
    eye.updateMatrixWorld()
 }
 Object.assign(dream,{enter,transfer,moving,camera,stop,veil:0})
}
