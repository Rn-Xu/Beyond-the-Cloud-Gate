// The opened bangle and the one seated on the crossguard are the
// same pattern at two tessellations, in the same local frame.
import {T,PI,sin,cos,smooth,lerp,hypot,vec,group,mesh,lit,flat,glow,WHITE,Batch} from './base'
import {guardStones as stars} from './starmount'
import {imageOfDipper} from './jadepole'
import {sealSight} from './sealsight'
import {damascene} from './handcast'
import {starMetal,cabochon,sealProfile as diskHeight,sealAngle as A,seatY,seatZ} from './starcase'
import {formWire} from './foilwire'
import {stoneLight,penLight} from './starlacquer'
import {colors,validDye} from './papercarp'
const P=(a,r,h)=>[sin(a)*r,cos(a)*r,h]
const glyph=Array.from({length:49},(_,i)=>{
 const v=i*5/48,k=Math.floor(v),u=v-k
 return [Math.round(127.5+125*lerp(sin(A(k)),sin(A(k+1)),u)),
         Math.round(125-125*lerp(cos(A(k)),cos(A(k+1)),u))]
})
// The pen is raised over each earlier crossing. Its two sides
// follow the curved glass rather than a flat screen in the world.
export function handwriting(mark,low){return formWire(mark||glyph,low)}
export function heartSeal(w,blade){
 const root=group(blade,0,.237,.02),near=group(root),far=group(root),level={value:0}
 root.name='负春 · 亲书星璧'
 const metal=damascene(w,level,.291),mint=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:38,specular:0x54421a,emissive:0x40240d,emissiveIntensity:.389})
 const l=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 const progress={value:1},raised={value:0}
 const pen=penLight(progress,raised)
 const full=starMetal(false),fold=starMetal(true)
 const carving=mesh(near,full.cast,metal),quiet=mesh(far,fold.cast,mint)
 carving.name='海棠卷叶 · 金托';quiet.name='剑格 · 缩制'
 mesh(near,full.disc,stoneLight(w,true,WHITE,level)).name='观云 · 玉片'
 const hands=[mesh(near,handwriting(null,false),pen),mesh(far,handwriting(null,true),l)]
 const gem=cabochon(false),tiny=cabochon(true),foldStars=new Batch()
 const stones=stars.map((c,i)=>{
    const fire={value:0},h=group(near,...P(A(i),seatY,seatZ+.078))
    const m=stoneLight(w,false,c,fire)
    mesh(h,gem,m,0,0,-.078).name='岁珠 · '+i
    h.rotation.z=-A(i)
    const star=glow(near,w.maps.glow,c,h.position.x,h.position.y,.197,.494,0)
    const mtx=new T.Matrix4().makeRotationZ(-A(i)).setPosition(...P(A(i),seatY,seatZ))
    foldStars.add(tiny,c,0,mtx)
    return {h,m,star,fire}
 })
 foldStars.draw(far,flat(WHITE,{vertexColors:true}))
 const dipper=imageOfDipper()
 const chart=[0,6,11,17,24,32,39].map(i=>{
    const [a,b]=dipper[i],x=(a-127.5)*.002981,y=(127.5-b)*.002981
    return group(near,x,y,diskHeight(hypot(x,y))+.034)
 })
 const pin=new T.Quaternion().setFromAxisAngle(vec(1,0,0),-PI/2)
 const xrTarget=sealSight(w,blade)
 const q=pin.clone(),euler=new T.Euler(),p=vec(),zero=vec(0,.237,.02)
 let last=null
 function show(active,open,unroll,shine,age,vr,slim,send=false){
    root.visible=active
    if(!active)return
    const r=w.realm
    const script=(w.verse?.kind==='pole'||r.has('star')&&!r.fiveMark)?dipper:r.fiveMark
    if(script!==last){
       last=script
       for(let [i,h] of hands.entries()){
          h.geometry.dispose();h.geometry=handwriting(last,!!i)
       }
    }
    hands[0].visible=!(send&&age>=1.451&&age<3.177)
    near.visible=open>.006;far.visible=!near.visible
    const tint=validDye(r.dye)?colors[r.dye].pale:0xffeb91
    l.color.set(tint).multiplyScalar(.96+shine*.876)
    root.position.copy(zero);root.quaternion.copy(pin)
    root.scale.setScalar(.076)
    if(!near.visible)return
    progress.value=send?1.47:-.156+1.41*smooth(age,1.103,2.573)
    raised.value=open
    pen.color.copy(l.color).multiplyScalar(send&&age>3?.33+.67*smooth(age,3.177,3.408):1)
    const wobble=.043*sin(age*6.24)
    const phase=smooth(open)
    const k=(vr?.158:lerp(.213,.151,slim))*(send?.779:1)
    p.set(-.057+.073*slim,vr?.097:.164+.067*slim,vr?-.838:-1.2)
    if(send){p.x=vr?.192:lerp(.363,.165,slim);p.y=vr?-.032:-.048-.086*slim}
    if(vr)xrTarget(age,p,send)
    const offset=lerp(.654,1,unroll)
    p.x+=.028*cos(5*age)
    p.y+=.047*(1-unroll)+.009*sin(age*4.11)
    // Explicit change of basis. The displayed frame stays on the same
    // carrier as the physical sword during clearance and sheathing.
    const inv=q.copy(blade.quaternion).invert()
    p.sub(blade.position).applyQuaternion(inv).divideScalar(blade.scale.x)
    root.position.lerp(p,phase)
    const face=new T.Quaternion().setFromEuler(euler.set(.114+wobble,.251*sin(age*2.067),.041*sin(age*1.384)-1.19*(1-unroll)))
    root.quaternion.slerp(inv.multiply(face),phase)
    root.scale.setScalar(lerp(.076,k*offset/blade.scale.x,phase))
    level.value=.213+.613*shine
    for(let [i,s] of stones.entries()){
       const fire=send?1-smooth(age,.092*i+1.318,.092*i+1.587):smooth(age,.191*i+1.313,.191*i+1.592)
       s.fire.value=.019+fire*(.773+.123*cos(4.9*age+i))
       s.star.material.opacity=(.031+.469*fire+.131*shine)*phase
    }
 }
 root.visible=false
 return {root,near,far,show,stones,hands,chart}
}
