// 回星。The relief already on the brow opens in the air like a page,
// writes the gift in the visitor's own order, and settles back into the
// same brass setting. The letter is never attached to the camera.
import {T,PI,sin,cos,clamp,smooth,vec,col,flat,mesh,glow,WHITE} from './base'
import {handwriting} from './heartseal'
import {currentAt} from './kuncurrent'
import {openLetter,foldLetter} from './kungreeting'
import {colors,validDye} from './papercarp'
import {quays} from './pier'
import {jewelPoints,wireMetal} from './starmount'

// Select the five real outer bends, not a regular pentagon. Suppress
// neighbours cyclically, as the stroke may have started on any chord.
function penBends(center){
 const candidates=[]
 for(let j=0;j<144;j++){
    const p=center[j],s=p.x*p.x+p.y*p.y
    candidates.push({j,s})
 }
 const tips=[]
 for(const {j} of candidates.sort((a,b)=>b.s-a.s)){
    if(tips.every(i=>Math.abs(i-j)>18&&Math.abs(i-j)<126))tips.push(j)
    if(tips.length===5)break
 }
 return tips.sort((a,b)=>a-b)
}
export function returnLetter(w,root,letter){
 const r=w.realm,tail=vec(),page=vec(),corner=vec(),trace=vec(),q=vec(),flares=jewelPoints(w)
 const center=Array.from({length:145},()=>vec())
 let bends=[]
 const bronze=col(),honey=col(),ice=col(),sun=col()
 const geometry=handwriting(null,false)
 const wire=wireMetal(w,geometry),light=wire.material
 geometry.attributes.position.setUsage(T.DynamicDrawUsage)
 geometry.attributes.color.setUsage(T.DynamicDrawUsage)
 const hand=mesh(w.scene,geometry,light)
 hand.name='游衡 · 回星'
 hand.frustumCulled=hand.visible=false
 const tip=glow(w.scene,w.maps.glow,0xffeabc,0,0,0,.386,.827)
 const star=mesh(w.scene,new T.OctahedronGeometry(1,1),flat(0xfff0d7))
 const halo=glow(w.scene,w.maps.glow,0xffaf69,0,0,0,1.52,.246)
 tip.visible=star.visible=halo.visible=false
 let last=null,pose=null
 const radiance=col()
 const a=hand.geometry.attributes.position,b=hand.geometry.attributes.color
 function writing(){
    if(last===r.kunMark)return
    pose?.dispose();last=r.kunMark
    pose=handwriting(last,false)
    const source=pose.attributes.position
    for(let i=0;i<145;i++){
       center[i].set(0,0,0)
       for(let k=0;k<7;k++)center[i].addScaledVector(q.fromBufferAttribute(source,i*8+k),1/7)
    }
    bends=penBends(center)
    const ink=validDye(r.kunDye)?colors[r.kunDye]:null
    wire.shade.set(ink?.shade||0x9e5124)
    bronze.set(0xaf5919).lerp(col(ink?.rim||0xf3a131),.444)
    honey.set(ink?.light||0xffc562)
    ice.set(ink?.pale||0xffefbb)
    sun.set(0xfff4cb).multiplyScalar(2.01)
    tip.material.color.copy(ice)
    halo.material.color.copy(honey)
 }
 function sample(t,m){
    const y=m?.t
    w.kunSignal.value.w=0
    hand.visible=tip.visible=star.visible=halo.visible=false
    flares.hide()
    if(!m?.answer||m.type!=='call'||!r.kunMark||!root.visible||root.scale.x<.99||y<=openLetter||y>=foldLetter)return
    writing()
    // The real glyph bends with the breathing field. Release it at the
    // moving vertex, not the nominal skull. The wire has the same 144
    // rings, ordered by the pen; its two forged tips follow the ends.
    const f=letter.glyph.geometry.attributes.position
    const g=pose.attributes.position
    const dir=m.id?-1:1,quay=quays[m.id]
    const arrival=smooth(y,openLetter,2.761),home=smooth(y,3.346,foldLetter)
    const open=arrival*(1-home),wave=sin(PI*open)
    const stroke=clamp((y-1.819)/2.062)
    const room=1-(m.narrow||0)
    const out=2.029-.13*sin(PI*stroke)+.46*smooth(1.14-(m.edge??1.161),0,1.536)
    const dist=out+(m.edge??1.161),balance=clamp(dist/3.061,.568,1.162)
    const down=m.lower||0
    const scale=balance*((1.124+.203*room)+.104*sin(PI*stroke))*(1-.275*down)
    const u=(y-openLetter)/(foldLetter-openLetter)
    const half=(.379+.695*room-.086*cos(PI*u))*balance
    const guest=m.guest||0,drift=guest*(.941-.429*room)
    const swing=dir*half+drift
    const limit=dist*(.133+.375*room)
    const place=clamp(swing,guest-limit,guest+limit)
    // At the far berth, let the calligraphy pass to the left of the moon.
    const driftToShade=guest-dist*(.563-.021*cos(PI*u))-place
    const lane=place+(m.lunar||0)*clamp(driftToShade,-.797,.249)
    const angle=-.146*cos(PI*u),s=sin(angle),c=cos(angle)
    const altitude=(m.height||1.65)+balance*(.558+.007*room+.078*sin(PI*u)-.161*down)
    corner.set(89+lane,quay.y+altitude,quay.z+dir*out)
    root.updateWorldMatrix(true,false)
    // Lift one line. Never spawn a second inscription behind the first.
    letter.glyph.visible=false
    hand.visible=true
    const j=stroke*144,focus=Math.floor(j),frac=j-focus
    trace.set(0,0,0)
    for(let i=0;i<a.count;i++){
       const band=i<1160?Math.floor(i/8):i<(a.count+1160)/2?0:144
       // Increase the lateral shoulders only. The depth of a crossing
       // keeps its original spacing in front of the earlier stroke.
       const oldWidth=i<1160?.535+.109*cos(.153*band+.286)+.073*sin(.281*band):.476
       const width=oldWidth*(1.131+.19*(1-w.dark.value)+.066*(1-room))
       const mid=center[band]
       const X=mid.x+(g.getX(i)-mid.x)*width
       const Y=mid.y+(g.getY(i)-mid.y)*width
       const Z=mid.z+(g.getZ(i)-mid.z)*oldWidth-.17
       tail.fromBufferAttribute(f,i)
       currentAt(tail,t,0,tail);tail.applyMatrix4(root.matrixWorld)
       page.set(-dir*scale*(c*X-s*Y),scale*(s*X+c*Y),-dir*scale*Z*.527).add(corner)
       tail.lerp(page,open)
       tail.y+=wave*(.387+.148*X)
       tail.x-=dir*wave*.154*cos(PI*u)
       a.setXYZ(i,tail.x,tail.y,tail.z)
       const D=Math.abs(band-j)
       const bright=1-smooth(D,0,9)
       const raised=smooth(j-band,-12,5)
       const luster=.5+.5*cos(i%8*.8976+.371+.041*band)
       radiance.copy(bronze).lerp(honey,.299+.627*luster)
          .lerp(ice,.149+.243*raised).multiplyScalar(.691+.439*raised+.258*luster)
          .lerp(sun,bright)
       b.setXYZ(i,radiance.r,radiance.g,radiance.b)
       if(i<1160&&i%8<7&&(band===focus||band===focus+1))trace.addScaledVector(tail,(band===focus?1-frac:frac)/7)
    }
    a.needsUpdate=b.needsUpdate=true
    wire.polish(open)
    flares.place(a,bends,open,j,t,dir)
    w.kunLampAge=t
    const lamp=w.kunSignal.value
    lamp.set(trace.x,trace.y,trace.z,.036+open*1.386)
    w.kunHue.value.copy(honey).lerp(ice,.221)
    const glowLevel=smooth(stroke,0,.066)*(1-smooth(stroke,.912,1))*open
    if(glowLevel>.001){
       tip.visible=star.visible=true
       star.position.copy(trace);tip.position.copy(trace);tip.material.opacity=.871*glowLevel
       star.scale.set(.027,.047,.024).multiplyScalar(glowLevel)
       star.rotation.set(0,.472*t,stroke*PI*3)
    }
    halo.visible=true;halo.position.copy(corner)
    halo.material.opacity=(.033+.091*w.dark.value)*open*open
 }
 function render(t,m){
    letter.glyph.visible=true
    sample(t,m)
 }
 return {render,hand,tip,star,halo,flares,get bends(){return bends},get mark(){return last}}
}
