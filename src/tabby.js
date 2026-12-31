// 半夏 · Banxia. A tabby-and-white temple cat. Local +Z is the nose.
// The blaze and forehead stripes follow the cheek surface into the ears.
import {T,PI,tau,sin,cos,abs,min,max,sqrt,exp,lerp,clamp,smooth,group,surface,Batch,col,tint,vec,lit,WHITE} from './base'
import {pair,weld,wire,gilt,bronze,turn,leafRelief} from './craft'
import {ramp,side,sweep,plume,glaze,X,Y} from './carving'

export const milk=0xffefd5,peach=0xf4a74c,apricot=0xdf7324,toast=0x99401c,
  burnt=0x68241a,oxblood=0xa42b1b,jade=0x15aaa1,spruce=0x07575c,light=0x92f6db
const blush=0xef8b67,nose=0xa33836,ink=0x110e1c
const spot=(x,y,w,h=w)=>exp(-((x/w)**2+(y/h)**2))
const line=(u,c,h)=>1-smooth(abs(u-c),h*.61,h)
const cream=col(milk),rufous=col(toast)
const tuft=[peach,0xf8bd76,milk]

export function finishCat(w){
 const fur=lit(WHITE,{vertexColors:true,shininess:9,specular:0x171315,side:T.DoubleSide})
 fur.customProgramCacheKey=()=> 'tabby-fur'
 fur.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vHairs;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHairs=position;')
   s.fragmentShader='varying vec3 vHairs;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p=vHairs;
    float grain=877.*(p.x+.32*p.y+.71*p.z)+6.6*sin(p.z*22.-p.x*18.);
    float angular=abs(dot(normal,normalize(vViewPosition)));
    float hairs=sin(grain)*.42+sin(grain*.621+p.z*18.)*.27+cos(grain*1.391-p.y*16.)*.52;
    float weight=1.-smoothstep(.41,3.21,fwidth(grain));
    float light=pow(max(0.,1.-angular),3.1);
    outgoingLight=outgoingLight*(.91+.071*weight*hairs)+diffuseColor.rgb*(.118+.151*light);
    outgoingLight+=light*vec3(.074,.040,.019);
    #include <opaque_fragment>
    `)
 }
 const glass=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:122,specular:0x4a5260})
 return {fur,glass,gold:glaze(w,1),gem:glaze(w,0)}
}
function mask(b,N){
 const paint=ramp([0xc45b23,apricot,0xee8d32,0xffbf61])
 const shape=(u,v)=>{
   const t=cos(PI*v),r=sin(PI*v),a=u*tau,ca=cos(a),sa=sin(a)
   const x=sa*r*(.238+.028*spot(t+.331,0,.38)-.006*t),y=.209*t
   const sx=abs(x),l=.208*r*ca
   const front=smooth(ca,.131,.616)
   const cheek=spot(sx-.131,y+.055,.097,.072),chin=spot(x,y+.101,.157,.091)
   const brow=spot(sx-.109,y-.086,.082,.063)
   const socket=spot(sx-.106,y-.012,.057,.052)
   const z=l+front*(.022*cheek+.026*chin+.019*brow-.028*socket+.012*spot(x,y,.033,.09))
   let C=paint(.493+.128*ca+.154*t+.114*cheek,.988+.014*sin(41*a+35*t))
   const edge=.013*cos(4*a)+.008*cos(5*a)
   // Three tapered tabby streaks and two longer eye lines.
   const pin=.007*cos(11*t)+.01*sin(4*t)
   const sideMark=.064+.041*t+.018*cos(5*t)
   const band=max(line(sx,pin,.019+.008*t)*smooth(t,.227,.629),
       line(sx,sideMark,.019)*smooth(t,.417,.76),
       line(sx,.146+.064*sin(t*1.8),.015)*smooth(t,.248,.611))
   const liner=smooth(sx,.14,.223)*(line(y-.059*(sx-.166),.044,.017)+line(y+.119*(sx-.171),-.004,.013))
   const stripes=max(front*band,liner,line(y,.102*cos(a*2)-.008,.027)*smooth(-ca,.086,.413))
   C.lerp(rufous,.778*clamp(stripes))
   const bib=-.092+edge+.149*front*exp(-(sx**1.31/.021))+.024*cheek
   C.lerp(cream,1-smooth(y,bib-.012,bib+.012))
   C.lerp(col(blush),.394*spot(sx-.153,y+.051,.042,.018)*front)
   return [x,y,z,u,v,C]
 }
 b.add(weld(surface(N,N*.625,shape,true),N),WHITE)
 b.face=(x,y,h=0)=>{
    const t=y/.209,rx=.238+.028*spot(t+.331,0,.38)-.006*t
    return [x,y,shape(Math.asin(x/(rx*sqrt(1-t*t)))/tau,Math.acos(t)/PI)[2]+h+.0024]
 }
 for(let d of pair){
    // A soft fringe along the swept-out cheek line.
    for(let i=0;i<3;i++){
       const y=-.021-.041*i
       plume(b,side([[.145,y,.091],[.208,y-.019,.079],[.248-.007*i,y-.016,.044],[.277-.016*i,y+.002,.014]],d),
          .032-.003*i,i? [0xe9ab68,milk,milk]:tuft,Y,-.57*d,N<60?8:15,.99,N<60?6:10)
    }
 }
}
function ear(p,d,{fur,gold,gem},rich){
 const joint=group(p,.139*d,.083,-.015)
 const b=new Batch()
 const rim=(u,v,depth=0)=>{
    const l=1-v,r=1.01*l**.758
    const x=.084*v+(.079*u-.009)*r+.004*sin(v*PI)
    const y=-.033+.248*v+.021*(1-u*u)*l-.022*(1-u)*.5*l
    const z=.014+.019*v-.042*u*l-.039*l*(1-u*u)+depth
    return [d*x,y,z]
 }
 // The velvet lining is folded in from the same outer contour.
 const n=rich?23:12,m=rich?17:9
 for(let outside of [false,true]){
   b.add(surface(n,m,(u,v)=>{
     const x=2*u-1
     let C
     const fold=Math.pow(max(0,1-x*x),.72)*Math.pow(1-v,.67)
     const edge=max(abs(x),1-smooth(v,.001,.119),smooth(v,.77,.924))
     if(outside)C=col(apricot).lerp(rufous,.39*v+.479*edge)
     else C=col(0xc75e50).lerp(col(0xffb38a),v*.72+.28*(1-x*x)).lerp(col(peach),smooth(edge,.583,.879))
     return [...rim(x,v,outside?-.114*fold:.022*fold),u,v,C]
   },outside?d>0:d<0),WHITE)
 }
 for(let side of pair){
    const path=Array.from({length:7},(_,i)=>rim(side,i/6))
    sweep(b,path,[.01,.017,.021,.019,.016,.014,.012],[peach,peach,0xdb7125,toast],1,rich?10:6,rich?22:10,X)
 }
 b.egg(toast,.084*d,.214,.033,.012,.016,.012,0,10)
 for(let i=0;i<(rich?4:2);i++){
   const k=.026*i-.051
   plume(b,side([[k,.012,.047-i*.01],[.015+k,.033,.043-i*.011],[.033+k,.069+.006*i,.041-i*.011],[.047+k,.092-.011*i,.019-i*.01]],d),
     .014,[0xc36830,milk,milk],X,.327*d,rich?14:8,.851,7)
 }
 b.draw(joint,fur).name='听风 · 耳廓'
 if(d===-1){
   const a=new Batch(),v=new Batch()
   a.ring(gilt,-.095,.059,-.009,.032,.0067,0,.8,0,rich?36:16,6)
   v.egg(jade,-.113,.014,.01,.014,.02,.014,0,14)
   a.ring(wire,-.113,.029,.01,.011,.003,PI/2,0,0,16,5)
   a.draw(joint,gold);v.draw(joint,gem)
 }
 return joint
}
function eye(p,d,mat,rich){
 const root=group(p,.106*d,.018,.175)
 root.rotation.set(-.053,.45*d,.127*d,'YXZ')
 const opened=group(root),closed=group(root),b=new Batch(),a=new Batch(),rim=new Batch()
 const N=rich?48:24
 const iris=ramp(d<0?[ink,0x09152a,0x1c323c,0x00968e,0x53dcc3,0x0b6d62,0x07383c,ink]:[ink,0x14101c,0x190f12,0x985327,0xe7ac3b,0xc77319,0x58210b,ink])
 const pupil=col(0x090e1c)
 b.egg(0x49201c,0,.001,-.004,.073,.068,.036,0,rich?28:13)
 b.add(weld(surface(N,rich?23:12,(u,v)=>{
    const t=tau*u,m=sin(v*PI*.59),x=m*cos(t),y=m*sin(t)
    const r=sqrt(x*x+y*y),p=sqrt(((x+.159*d)/.528)**2+((y-.119)/.736)**2)
    const tone=iris(.202+.728*r,1.016+.177*cos(33*t)+.085*cos(27*t)-.587*y)
    tone.lerp(pupil,1-smooth(p,.933,1.056))
    return [.069*x,.064*y,.044*cos(v*PI*.59)+.005-.006*y*y,u,v,tone]
 },true),N),WHITE)
 b.egg(WHITE,-.024,.028,.04,.012,.013,.005,0,12)
 b.egg(0xfff1d1,-.01,.043,.034,.0051,.0048,.002,0,9)
 b.egg(light,.018,-.04,.033,.0059,.0042,.002,0,10)
 for(let bottom of [false,true]){
    let pts=Array.from({length:17},(_,j)=>{
       const t=j*PI/16
       return [.072*cos(t),(bottom?-.061:.063)*sin(t),-.003+.006*sin(t)]
    })
    sweep(rim,pts,bottom?[.001,.004,.006,.003,.001]:[.004,.008,.011,.009,.002],0x4e2116,.891,6,18,X)
 }
 sweep(a,[[-.061,-.008,.013],[-.036,.009,.02],[.006,.014,.035],[.039,.008,.024],[.063,-.006,.009]],
    [.002,.005,.008,.006,.001],0x512923,.866,7,19,Y)
 b.draw(opened,mat.glass).name=d<0?'碧眼':'琥珀眼'
 rim.draw(opened,mat.fur)
 a.draw(closed,mat.fur).name='弯月'
 return {root,opened,closed}
}
function muzzle(p,b,rich){
 for(let d of pair){
    // Pads sit inside the face surface and become tangent below the nose.
    b.egg(milk,.044*d,-.062,.205,.067,.049,.042,0,rich?24:12,-.21,.31*d)
    sweep(b,side([[0,-.051,.247],[.009,-.074,.246],[.029,-.083,.245],[.045,-.08,.244],[.056,-.072,.244]],d),
          [.0026,.0037,.0039,.0032,.001],0x76342b,.791,7,14,Y)
    if(rich)for(let i=0;i<3;i++){
       const x=.076+i*.013,y=-.051-.013*(i%2),z=.243-i*.0068
       b.egg(0xb96b38,x*d,y,z,.0035,.0032,.0026,0,8)
    }
    for(let i=0;i<(rich?3:2);i++){
       const y=-.047-i*.016
       sweep(b,side([[.073,y,.228],[.131,y+.011-.004*i,.231],[.239,y+.029-.021*i,.22],[.317+.021*(i%2),y+.045-.052*i,.164]],d),
           [.0019,.0017,.0014,.0006],[0xc98443,0xffce89,0xffedd5],.89,5,rich?15:7,Y)
    }
 }
 // Rounded heart-shaped nose leather, with a darker bottom edge.
 const tone=ramp([0x88332f,nose,0xdb6252,0xf49786])
 const N=rich?26:14
 b.add(weld(surface(N,12,(u,v)=>{
    let a=tau*u,t=cos(v*PI),r=sin(v*PI)
    let x=.022*r*sin(a)*(.911+.479*t)
    return [x,-.045+.014*t+.004*abs(x)/.022,.246+.011*r*cos(a),u,v,tone(.51+t*.47)]
 },true),N),WHITE)
 b.egg(0xffc7a1,-.006,-.038,.256,.004,.002,.001,0,9)
}
function mark(p,mat,rich,project){
 const b=new Batch(),g=new Batch()
 const face=project
 for(let d of pair){
    leafRelief(b,face,[.002*d,.093],[.033*d,.124],.0081,[toast,gilt,wire],.003*d,11,.004)
 }
 leafRelief(b,face,[0,.102],[0,.158],.012,[gilt,wire,0xffecaf],0,13,.005)
 g.egg(jade,0,.093,face(0,.093,.002)[2],.009,.013,.006,0,13,.47)
 b.draw(p,mat.gold).name='三叶花钿'
 g.draw(p,mat.gem)
}
export function catFace(parent,mat,rich=true){
 const head=group(parent),b=new Batch()
 head.name='半夏 · 额印与腮毛'
 mask(b,rich?112:56)
 muzzle(head,b,rich)
 b.draw(head,mat.fur)
 const ears=pair.map(d=>ear(head,d,mat,rich))
 const eyes=pair.map(d=>eye(head,d,mat,rich))
 mark(head,mat,rich,b.face)
 return {head,ears,eyes}
}
