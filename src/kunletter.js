// Exchange a drawing with the real ferry animal. The new crest uses
// the existing brow chart and the same breath field as its support.
import {T,PI,tau,sin,cos,sqrt,min,max,smooth,vec,col,tint,group,mesh,flat,glow,surface,Batch,WHITE} from './base'
import {faceAt} from './kunseal'
import {tideMaterial,currentAt} from './kuncurrent'
import {weld} from './craft'
import {ramp} from './carving'
import {colors,validDye} from './papercarp'
import {polishWire} from './foilwire'
import {handwriting} from './heartseal'
const face=(x,y,h=0)=>{
 const r=x*x+y*y
 return faceAt(x,-y,.092+.088*max(0,1-r/.0601)+h)
}
const tones=[0x0e3140,0x164557,0x165563,0x286d71,0x351829,0x9b6326,0xfed898,0x513735,0x154455]
function seat(){
 const b=new Batch(),mouth=ramp(tones)
 const n=68
 const lens=weld(surface(n,22,(u,v)=>{
    const angle=u*tau,r=.239*v
    const h=-smooth(v,.84,1)*.043
    const sheen=.962+.053*sin(5*angle)*v+.046*v*v*cos(20*angle)
    return [...face(sin(angle)*r,cos(angle)*r,h),u,v,mouth(v,sheen)]
 }),n)
 b.add(lens,WHITE)
 for(let i=0;i<25;i++){
    const a=tau*i/25
    const r=i%5?.176:.191
    b.egg(i%5?0xc68d42:0xffd395,...face(sin(a)*r,cos(a)*r,.005),.006,.0075,.0065,0,8)
 }
 const g=b.geo()
 return g
}
function writing(mark){
 const g=handwriting(mark,false),pos=g.attributes.position
 for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),u=pos.getZ(i)
    const disk=.036+.115*sqrt(max(.0001,1-(x*x+y*y)/.401))
    const h=.0036+max(-.004,(u-disk)*.322)
    pos.setXYZ(i,...face(x*.371,y*.371,h))
 }
 g.setAttribute('atlas',new T.BufferAttribute(new Float32Array(pos.count),1))
 polishWire(g);g.computeBoundingSphere();g.boundingSphere.radius+=.046
 return g
}
export function foreheadLetter(w,o){
 const r=w.realm,heart=group(o),metal=tideMaterial(w,'metal'),light=tideMaterial(w,'star')
 heart.name='游衡 · 云书'
 const clasp=mesh(heart,seat(),metal)
 const glyph=mesh(heart,writing(null),light)
 const born=Array.from({length:5},(_,i)=>vec(...face(.186*sin(i*2*tau/5),.186*cos(i*2*tau/5),.011)))
 // A wire of identical topology is lifted off the sword and draped
 // onto the brow. Its first and last poses use the two actual meshes.
 let previous=null,lastLaunch=null,copy=null,held=false,lastTime=-1
 const origin=new T.Matrix4(),tail=vec(),end=vec(),bend=vec(),aside=vec(),ray=vec()
 const live=handwriting(null,false),a=live.attributes.position
 a.setUsage(T.DynamicDrawUsage)
 const gold=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 const script=mesh(w.scene,live,gold)
 script.name='云书 · 渡字';script.frustumCulled=false;script.visible=false
 const fan=glow(w.scene,w.maps.glow,0xffba5b,0,0,0,.546,.401)
 fan.visible=false
 function launch(t,age,source,vr,slim){
    if(age<1.451||age>=3.177){
       held=false;return
    }
    if(!held||age<lastTime){
       origin.copy(source.matrixWorld);held=true
    }
    lastTime=age
    if(lastLaunch!==r.fiveMark){
       copy?.dispose()
       lastLaunch=r.fiveMark;copy=writing(lastLaunch)
    }
    if(!copy)return
    const b=source.geometry.attributes.position,c=copy.attributes.position
    const x=(age-1.451)/1.726,k=smooth(x),arch=sin(PI*k)
    const color=validDye(r.dye)?colors[r.dye].pale:0xffdd71
    gold.color.set(color).multiplyScalar(1.423+arch*1.961)
    o.updateWorldMatrix(true,false)
    script.visible=fan.visible=true
    bend.setFromMatrixPosition(origin)
    ray.setFromMatrixPosition(o.matrixWorld).sub(bend).setY(0).normalize()
    aside.set(-ray.z,0,ray.x)
    const shift=arch*(vr?-.137:.465-.184*slim)
    const lift=arch*(vr?.322:.547-.081*slim)
    const peel=smooth(x,0,.131)*(1-smooth(x,.151,.424))*(vr?.167:.34)
    const raise=.361*arch
    fan.position.set(0,0,0)
    for(let i=0;i<a.count;i++){
       tail.fromBufferAttribute(b,i).applyMatrix4(origin)
       tail.addScaledVector(aside,shift+raise*b.getX(i)).addScaledVector(ray,-peel)
       tail.y+=lift+raise*b.getY(i)
       end.fromBufferAttribute(c,i)
       currentAt(end,t,0,end);end.applyMatrix4(o.matrixWorld)
       end.y+=lift*.546+raise*b.getY(i)
       end.addScaledVector(aside,.371*shift+raise*b.getX(i))
       tail.lerp(end,k)
       a.setXYZ(i,tail.x,tail.y,tail.z)
       fan.position.add(tail)
    }
    fan.position.multiplyScalar(1/a.count);fan.material.color.set(color)
    fan.scale.setScalar(.485+arch*.411)
    fan.material.opacity=.384*arch
    a.needsUpdate=true
 }
 const bell=glow(o,w.maps.glow,0xffcd7d,0,0,0,.89,.471)
 const p=vec(...face(0,0,.054)),spot=vec()
 heart.visible=bell.visible=false
 function point(out,k){
    currentAt(born[k],w.journey.t,0,out);o.localToWorld(out)
 }
 function tick(t,shine){
    script.visible=fan.visible=false
    if(!o.visible||o.userData.study){heart.visible=bell.visible=false;return}
    const mark=r.kunMark
    heart.visible=!!mark
    const dye=validDye(r.kunDye)?colors[r.kunDye].light:0xffc561
    if(mark&&previous!==mark){
       previous=mark;glyph.geometry.dispose();glyph.geometry=writing(mark)
    }
    if(mark){
       light.emissive.set(dye)
       light.emissiveIntensity=.679+.232*sin(2.891*t)+shine
    }
    bell.visible=shine>.006
    if(bell.visible){
       currentAt(p,t,0,spot);bell.position.copy(spot)
       bell.material.color.set(dye);bell.material.opacity=shine*.418
    }
 }
 return {heart,clasp,glyph,point,tick,launch,script}
}
