// Skull coordinates. The bridge sweeps forward along +Z. Cheeks, tear
// glands, the eye openings and both lips share this surface description.
import {T,PI,tau,abs,sqrt,hypot,sin,cos,min,max,exp,lerp,clamp,smooth,group,vec,col,surface,mesh,lit,Batch,WHITE} from './base'
import {profile,halo,contour,stamp,clothKit} from './anvilcraft'
import {ramp,pa,sweep,side,X,Y} from './carving'
import {crown} from './doecrown'
import {velvetEars} from './doeears'
import {pair,weld} from './craft'
import {hairSurface,snow,cream,biscuit,sandal,walnut,dark,ink,night,deep,fern,leaf,haze,frost,azure,iris,brass,gold,champagne,pale} from './doecoat'
const skull=profile([
 [-159,1,1,0],[-154,34,47,2],[-143,61,81,7],[-118,83,107,6],
 [-87,96,124,4],[-56,101,126,3],[-21,104,123,-.01],[11,103.7,116,-2],
 [39,102,111,-3],[71,92,99,-3],[95,80,91,-5],[122,67,83,-11],
 [155,61,76,-18],[189,55,69,-22],[224,51,62,-26],
 [263,49.7,58,-29],[291,50,56,-30],[314,50,52.5,-29.5],[337,46,45,-26],
 [352,37,36,-22],[362,22,22,-16],[367,.14,.1,-14]
])
const lip=z=>-50.73-.049*(z-261)+.000647*(z-273)**2-.00296*max(0,z-328)**2
function relief(y,z){
 const H=(v,u,w,h)=>halo(z,y,v,u,w,h)
 const brow=12.74*H(68,49-abs(z-56)*.26,46,15)-6.32*H(60,12,39,23)
 const muscle=8.66*H(-.5,-29,56,28)-4.83*H(126,-22,36,45)+6.32*H(43,-64+.066*z,51,23)
 const lipline=-4.49*H(289,lip(z),68,3.7)+3.11*H(327,-36,37,12)+1.99*H(335,-64,27,9)
 const vents=-9.51*H(330,-11+.31*(z-329),15,7.2)+4.86*H(334,1,21,12)
 return brow+muscle+lipline+vents
}
const width=(w,y,z,c=1)=>w+relief(y,z)*c
// Intersection of the lateral cheek with a line parallel to the X axis.
export function cheek(y,z){
 const [w,h,cy]=skull.at(z),d=clamp((y-cy)/h,-.999999,.999999)
 const u=max(.0001,1-abs(d)**(2/.936))**(.936*.5)
 return width(w*u,y,z,u)
}
const ivory=col(snow),paleFur=col(frost),shadow=col(haze),warm=col(biscuit),cinnamon=col(sandal)
const mascara=col(dark),teal=col(deep),milk=col(cream),sea=col(leaf),nose=col(0x342134)
function paint(x,y,z){
 const X=abs(x),t=col(snow)
 const eye=hypot((z-64)/53,(y-11-.282*(65-z))/39)
 const ear=.79*smooth(y,-21,104)*(1-smooth(z,111,278))
 t.lerp(shadow,.51).lerp(ivory,smooth(z,-48,52)).lerp(sea,.61*ear)
 t.lerp(teal,.373*smooth(y,61,119)*(1-smooth(z,19,111)))
 t.lerp(paleFur,.97*(1-smooth(y,-80,-37)))
 t.lerp(warm,(1-smooth(z,51,102))*.41*(1-smooth(y,-51,12)))
 t.lerp(milk,smooth(z,39,167)*.88)
 t.lerp(warm,.78*halo(z,y,218,30,108,32))
 t.lerp(cinnamon,.49*halo(z,y,257,18,58,16))
 t.lerp(ivory,smooth(z,221,329)*.88)
 if(X>48&&z<176){
    t.lerp(paleFur,.991*(1-smooth(eye,1.092,1.438)))
    t.lerp(warm,1-smooth(eye,.66,1.094))
    t.lerp(mascara,.972*(1-smooth(eye,.523,.89)))
    t.lerp(teal,.881*halo(z,y,66,55-.348*(z-68),41,11.71))
    t.lerp(warm,.492*halo(z,y,118,-27-.641*(z-118),26,16))
 }
 if(z>218){
    t.lerp(warm,.838*halo(z,y,304,-43,52,10))
    t.lerp(nose,.814*halo(z,y,306,lip(z),62,3.4))
    const m=abs(y+13)/40
    const p=z-(342-19*smooth(X,9,49)+27*m**3)
    t.lerp(nose,smooth(p,-6,2))
    t.lerp(mascara,.891*halo(z,y,331,-12+.31*(z-330),17,9))
 }
 return t
}
function high(x,z){
 const [w,h,cy]=skull.at(z)
 const p=Math.pow(max(.0002,1-(abs(x)/w)**(2/.936)),.468)
 return cy+h*p+5.41*halo(x,z,0,139,34,63)*p-3.26*halo(x,z,0,274,31,49)*p
}
function skullMesh(){
 const g=surface(92,114,(u,v)=>{
    const z=skull.lo+v*(skull.hi-skull.lo),[w,h,cy]=skull.at(z)
    const a=tau*u,dx=contour(cos(a),.936),p=contour(sin(a),.936)
    let y=cy+p*h
    let x=dx*(w+relief(y,z))
    y+=5.41*halo(x,z,0,139,34,63)*max(p,0)
    y-=3.26*halo(x,z,0,274,31,49)*max(p,0)
    return [x,y,z,u,v,paint(x,y,z)]
 })
 return weld(g,92)
}
function lids(parent,d,bin,metal){
 const eyelid=group(parent)
 const curve=(u,v,closed,kind)=>{
    const w=2*u-1,h=max(.00001,1-w*w)**.74
    const z=68-w*36.87
    const ym=11.7+w*8.72
    const above=ym+h*24.12,below=ym-h*18.65
    const top=lerp(above,ym-h*7.31,closed)
    const underside=lerp(below,ym-h*7.41,closed)
    let y
    if(kind===0)y=lerp(underside,top,v)
    if(kind===1)y=top+v*(h*10+1)
    if(kind===2)y=underside-v*(h*8.83+1)
    const lens=max(0,1.17-w*w-((y-ym)/23.43)**2)
    const curve=h*(4.713+11.78*sqrt(lens))
    const cap=kind===0?.189:.189+1.477*sin(PI*v)
    const x=cheek(y,z)+curve*(kind===0?1:1-smooth(v,.616,1))+(kind!==0&&v>.779?lerp(cap,-.66,smooth(v,.779,1)):cap)
    return [d*x,y,z]
 }
 const base=col(0x25131b),iris=col(0xcd6b1f),amber=col(0xffc166),bead=col(0x080b18),blur=col(0x467b90)
 const sets=[]
 for(let k=0;k<3;k++){
    const fn=(u,v,c)=>{
       const [x,y,z]=curve(u,v,c,k)
       let color
       if(!k){
          const a=(z-76)/25.31,b=(y-10.76)/23.54,r=hypot(a,b),phase=Math.atan2(a,b)
          color=base.clone().lerp(bead,.601)
          if(r<1){
             color.lerp(iris,smooth(r,.22,.494)).lerp(amber,.88*(1-smooth(b,-.68,-.06)))
             color.multiplyScalar(.798+.193*sin(phase*41+sin(r*12))+.113*cos(phase*19))
             color.lerp(base,.95*smooth(r,.833,1))
          }
          const irisInner=hypot(a*.993,b*1.557)
          color.lerp(bead,1-smooth(irisInner,.521,.742))
          color.lerp(blur,smooth(b,.138,.497)*.49*(1-smooth(b,.41,1.32)))
          color.lerp(paleFur,clamp(1.31*halo(a,b,.26,.253,.123,.128))).multiplyScalar(1+1.26*halo(a,b,.26,.253,.14,.106))
          color.lerp(ivory,.887*halo(a,b,.171,.297,.081,.082))
          color.lerp(ivory,.978*halo(a,b,.483,.172,.073,.072))
          color.lerp(milk,.9*halo(a,b,-.496,-.366,.127,.077))
       }else{
          color=mascara.clone().lerp(k===1?teal:cinnamon,smooth(v,.24,.674)).lerp(k===1?shadow:ivory,smooth(v,.687,1))
       }
       return [x,y,z,u,v,color]
    }
    const segments=68,rows=k?8:36
    const geom=surface(segments,rows,(u,v)=>fn(u,v,0),k===2?d>0:d<0)
    const g=surface(segments,rows,(u,v)=>fn(u,v,1),k===2?d>0:d<0)
    geom.morphAttributes.position=[g.attributes.position]
    geom.morphAttributes.normal=[g.attributes.normal]
    geom.morphAttributes.color=[g.attributes.color]
    const mat=k?lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:18,specular:0x281419}):lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:86,specular:0x6b7a89})
    const o=mesh(eyelid,geom,mat);o.name=k===0?'琥珀瞳':k===1?'上睑':'下睑'
    sets.push(o)
 }
 // The tear duct and dark antorbital stripe continue down the cheek.
 const tear=Array.from({length:9},(_,i)=>{
    let a=i/8,z=104+24*a,y=3.573-29*a+.914*sin(PI*a)
    return [d*(cheek(y,z)+.39),y,z]
 })
 sweep(bin,tear,[1.26,3.72,3.1,1.1,.04],[dark,walnut,sandal,biscuit],.45,7,12,Y)
 for(let i=0;i<3;i++){
    const stem=side([[94,22,31],[105,24,17],[112,30,4],[119,47,0]],d)
    const tips=stem.map(([x,y,z],k)=>[x+(i-1)*d*(1+k*1.29)+8*d,y+(i-1)*(4.3+k*.89),z+i*1.9])
    tips[0]=[d*(cheek(20,31)-.36),20,31]
    sweep(bin,tips,[2.298,1.892,1.06,.016],[dark,dark,ink],.761,6,9,Y)
 }
 for(let i=0;i<4;i++){
    const z=95-i*18,y=42+15*sin(.211+i*.82)+3.6*i
    bin.egg(champagne,d*cheek(y,z),y,z,1.96,2.88-i*.265,4.81-i*.518,0,9,.22,0,.08)
 }
 return blink=>sets.forEach(o=>{o.morphTargetInfluences[0]=blink})
}
export const skullAt=[0,1917,909],dip=.405
export function stagMask(parent){
 const head=group(parent);head.rotation.x=dip;head.scale.z=.894
 head.name='九秋 · 玉面'
 const palette=clothKit(),b=new Batch(),m=new Batch()
 const surface=skullMesh()
 const jaw=surface.attributes.position.clone()
 for(let i=0;i<jaw.count;i++){
    const z=jaw.getZ(i),y=jaw.getY(i)
    const hinge=smooth(z,151,344)*(1-smooth(y,lip(z)-11,lip(z)+6))
    jaw.setY(i,y-11*hinge);jaw.setZ(i,z-2.76*hinge)
 }
 surface.morphAttributes.position=[jaw]
 const face=mesh(head,surface,hairSurface())
 const ears=velvetEars(head,palette)
 crown(head,high,cheek,palette)
 const eyes=pair.map(d=>lids(head,d,b,m))
 for(let d of pair){
    const nostril=[
       [313,-17],[322,-11],[331,-8],[341,-6],[347,-10],[340,-16],[333,-17],[327,-15]
    ].map(([z,y])=>[d*(cheek(y,z)+.95),y,z])
    sweep(b,nostril,[.38,3.63,5.39,6.866,6.79,6.29,3.47,.39],[walnut,dark,ink,dark,walnut],.51,10,18,Y)
    sweep(b,nostril.slice(1,6).map(([x,y,z])=>[x+d*.1,y+5.42,z-.72]),[.39,2.7,3.87,3.67,.21],[sandal,0x985e49,walnut],.74,9,12,Y)
    const lipCurve=Array.from({length:17},(_,i)=>{
       const z=236+6.9*i,y=lip(z)
       return [d*(cheek(y,z)+1.31),y,z]
    })
    sweep(b,lipCurve,[.17,1.62,2.14,2.693,.28],[sandal,walnut,walnut,dark],1,7,30,Y)
    for(let [z,y] of [[303,-28],[311,-35],[295,-36],[320,-30]]){
       b.egg(sandal,d*cheek(y,z),y,z,1.29,1.7,2,0,5)
    }
 }
 stamp(head,b,palette.skin,'口鼻 · 泪痕与眼线')
 stamp(head,m,palette.metal,'眉饰')
 return {head,face,eyes,pose(t,state){
    const a=(t+2.23)%4.631,blink=(1-smooth(a,.048,.135))*smooth(a,0,.046)
    for(let f of eyes)f(max(blink,state.blink||0))
    face.morphTargetInfluences[0]=state.chew||0
    ears(t,state.yaw||0,state.alert||0,state.relax||0)
 }}
}
