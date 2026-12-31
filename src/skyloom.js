// A physical invitation over the dish. The five settings are on the same
// open ribbon as the five crosses on the floor. In a headset it stays in
// the room. Only the mouse/touch tool brings it to the tracing plane.
import {T,PI,tau,sin,cos,abs,atan2,hypot,min,max,smooth,lerp,vec,col,mesh,group,glow,flat} from './base'
import {damascene} from './handcast'
import {locus,loomModel} from './loombraid'
import {needle} from './starneedle'

function enamel(w,line,state){
 const finish=damascene(w,{value:.087},6.82)
 const cast=finish.onBeforeCompile
 finish.name='錾丝 · 鎏金与五色琉璃'
 finish.onBeforeCompile=s=>{
    cast(s)
    s.uniforms.loom=line;s.uniforms.guide=state
    s.vertexShader='attribute float atlas; varying vec3 weave;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nweave=vec3(atlas,uv);')
    s.fragmentShader='varying vec3 weave; uniform vec4 loom,guide;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float braid=step(10.,weave.x);
       float section=floor(mod(weave.x+.005,10.))-1.;
       float u=weave.y*braid;
       float track=mod((section+u-loom.y)*loom.z+10.0001,5.);
       float glowDistance=abs(mod(track-loom.x+7.5,5.)-2.5);
       float core=weave.z,ink=step(.5,loom.w);
       float flow=1.-smoothstep(.01,mix(.227,.403,braid),glowDistance);
       float tracer=1.-smoothstep(.012,.137,glowDistance);
       float target=floor(loom.x+.001)+1.;
       float gap=abs(mod(track-target+7.5,5.)-2.5);
       float nextLight=(1.-smoothstep(.052,.79,gap))*ink*guide.x*(1.-guide.z);
       float charge=ink*guide.x*(1.-smoothstep(loom.x-.056,loom.x+.056,track));
       float body=1.-braid;
       float sparkle=core*(1.+.788*body);
       vec3 amber=vec3(1.,.597,.189),frost=vec3(.261,.922,.83);
       vec3 salt=mix(diffuseColor.rgb,vec3(1.,.964,.784),.351);
       outgoingLight*=1.178+.081*core-.52*ink*braid;
       outgoingLight+=braid*vec3(.091,.045,.008)*(.74+.81*core);
       outgoingLight+=sparkle*((.21+.078*guide.w+.049*body)*salt+.37*charge*frost);
       outgoingLight+=nextLight*(body*.228+sparkle*(.482+.174*guide.w))*amber;
       outgoingLight+=guide.y*(.56*flow*frost+.39*tracer*salt)*(.144+sparkle);
       outgoingLight+=guide.z*frost*(.074+.373*core);
       #include <opaque_fragment>
    `)
 }
 finish.customProgramCacheKey=()=>'loom-1'
 return finish
}
export function starLoom(w,root,world){
 const sigil=group(root)
 sigil.name='五曜 · 引星玦'
 const guide=needle(),line={value:new T.Vector4()},state={value:new T.Vector4()}
 const stars=mesh(sigil,loomModel(w.compact),enamel(w,line,state))
 stars.name='错金绞丝 · 五曜'
 const bead=mesh(sigil,new T.SphereGeometry(.0087,10,8),flat(0xfff0bd))
 const haze=glow(sigil,w.maps.glow,0x91f8ef,0,0,0,.241,.614)
 const q=new T.Quaternion(),aim=vec(),at=vec()
 const near=vec(0,1.574,-.06),seat=vec(0,1.639,-.026),tilt=new T.Quaternion().setFromAxisAngle(vec(1,0,0),-PI*.5)
 let stamp=-1000,recall=null,lastTime=-10,fold=0
 function close(){
    if(!sigil.visible)return
    sigil.updateWorldMatrix(true,false)
    const inverse=sigil.matrixWorld.clone().invert()
    recall={from:w.journey.t,epoch:w.journey.startTrail,inverse,
       eye:w.eye.position.clone().applyMatrix4(inverse),
       at:sigil.position.clone(),rotation:sigil.quaternion.clone(),size:sigil.scale.x}
 }
 // A traced line starts on the input plane, closer than the bezel.
 // Cast it through the eye at release onto the local face of this exact
 // setting. The stored mark is untouched and can be imperfect. The
 // hand-tracked line never moves relative to the user's XR fingers.
 function letter(points,tip,direction){
    if(!recall||w.journey.vr||recall.size<.002||recall.eye.z<=.04)return 0
    sigil.updateWorldMatrix(true,false)
    const eye=recall.eye
    let ratio=0
    function set(p){
       p.applyMatrix4(recall.inverse)
       const q=(eye.z-.029)/max(.001,eye.z-p.z)
       p.lerpVectors(eye,p,q)
       p.applyMatrix4(sigil.matrixWorld)
       return q
    }
    for(const p of points)ratio+=set(p)
    set(tip)
    direction.set(0,0,-1).transformDirection(sigil.matrixWorld)
    return ratio/points.length*sigil.scale.x/recall.size
 }
 function dock(age){
    if(!recall)return false
    if(age>.774||age<0||recall.epoch!==w.journey.startTrail||w.journey.t-recall.from>.793){
       recall=null
       return false
    }
    // Fold the same physical object out of the drawing plane and set
    // it back above the cakes before the five sparks lift off. No
    // head or camera movement is applied, including in stereo.
    const lift=smooth(age,.038,.715),lower=smooth(age,.257,.738)
    sigil.visible=true
    sigil.position.lerpVectors(recall.at,seat,lift)
    sigil.position.y+=(w.journey.vr?.051:.128)*sin(PI*lift)
    sigil.quaternion.slerpQuaternions(recall.rotation,tilt,smooth(age,.089,.718))
    sigil.scale.setScalar(lerp(recall.size,.441,lift)*(1-smooth(age,.413,.773)))
    bead.visible=false
    haze.visible=true;haze.position.set(0,0,.008)
    haze.scale.setScalar(.231+.802*lower)
    line.value.set(5,0,1,0)
    state.value.set(1,0,1,.173+lower)
    return true
 }
 function cue(){stamp=w.journey.t}
 function animate(t,pos,gift,age,awake,pulse,has,retrace,d){
    const vr=w.journey.vr,pen=w.ink
    const live=pen?.symbol==='constellation',active=live&&pen.active
    if(dock(age))return
    const drawing=!vr&&live&&has
    const open=vr||!pen?.armed&&(!pen?.visible||pen?.retry)
    sigil.visible=!!(drawing||retrace>0&&open&&has&&gift>=1.062&&d<12**2&&
      (!awake||d<4.17**2)&&(!awake||age<1||age>9.493))
    if(!sigil.visible)return
    const dx=pos.x-world.x,dz=pos.z-world.z,L=hypot(dx,dz)
    const rise=smooth(gift,1.062,1.601)
    const awakeScale=age<1?1-smooth(age,.006,.967):smooth(age,9.493,10.13)*(1-smooth(L,3.14,4.075))
    const amount=retrace*smooth(L,.384,.87)*(awake?awakeScale:1-smooth(L,10,12))
    const scale=.018+.926*amount*rise
    // A small pendular turn lets the visitor see the profile of the
    // jewellery while walking around it. The pivot stays above the dish.
    sigil.scale.setScalar(scale)
    sigil.position.set(0,1.538+rise*(.439+.025*sin(1.71*t))+(pulse?smooth(age)*.896:0),-.129*rise)
    sigil.rotation.set(.079*sin(1.392*t)-.53*(1-rise),.416*dx/max(.28,L)+.153*sin(t*.817),.027*sin(t*1.963),'YXZ')
    if(vr){
       // Make room for the right hand by bowing the casting onto the
       // table, keeping it on the altar as a physical second register.
       const dt=min(.09,max(0,t-lastTime))
       fold=min(1,max(0,fold+dt*(active?2.284:-2.09)))
       const f=smooth(fold)
       sigil.position.lerp(near,f)
       sigil.quaternion.slerp(tilt,f)
       sigil.scale.setScalar(scale*(1-.286*f))
    }else fold=0
    lastTime=t
    if(drawing){
       const eye=w.eye,D=min(1.225,.216+.46*L),speed=active?1:smooth(t-stamp,0,.247)
       const fit=guide.aim(innerWidth,innerHeight,eye.projectionMatrix.elements[5],D)
       at.set(0,fit.offset,-D).applyMatrix4(eye.matrixWorld)
       root.worldToLocal(at)
       root.getWorldQuaternion(q).invert().multiply(eye.quaternion)
       sigil.position.lerp(at,speed)
       sigil.quaternion.slerp(q,speed)
       sigil.scale.setScalar(lerp(scale,fit.scale,speed))
    }
    const ink=guide.react(active,vr,pen?.cadence||0,t,n=>w.sound.event('thread',n))
    const elapsed=drawing?t-stamp:gift-1.062
    const p=active?ink.p:Math.max(0,elapsed-.28)*1.341%5
    line.value.set(p,ink.first,ink.dir,active?1:0)
    state.value.set(ink.armed?1:0,ink.free?0:1,ink.complete?1:0,.5+.5*sin(t*4.332))
    const s=(ink.first+p*ink.dir+10)%5,k=Math.floor(s)
    locus(k,s-k,bead.position)
    bead.position.z+=.027
    bead.visible=haze.visible=!active
    haze.position.copy(bead.position)
    haze.scale.setScalar(.167+.034*cos(5*t))
 }
 return {stars,sigil,guide,animate,cue,close,letter}
}
