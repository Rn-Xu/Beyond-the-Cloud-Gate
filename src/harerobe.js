import {T,PI,tau,half,sin,cos,abs,clamp,exp,sqrt,pow,max,min,lerp,smooth,col,vec,group,Batch,WHITE,surface} from './base'
import {pair,weld} from './craft'
import {ramp,pa,side,X,Y} from './carving'
import {volute} from './aovolute'
import {guiFlower} from './harepin'
import {G} from './hareface'

// The crossover, waistband, apron, its pocket and its embroidery use
// the same radial surface as the ruqun. The outer hem flares above the feet.
const jacket=ramp([0x0f282f,0x14544e,0x1b685c,0x1d736b,0x22695d,0x12443f,0x154b49,0x236854,0x32745b,0x205851,0x133430])
const woven=ramp([0x56211c,0xb2612e,0xeeb35f,0x813026,0x9f3826,0xd04829,0xa13528,0x892c25,0xd69749,0xe8ae61,0x56211c])
const collar=ramp([0x73301b,0xbc7845,0xffe29f,0xfff8ce,0xfff6ce,0xf8d59a,0xcea063,0xffe6ae,0xb16a2c,0x674126])
const flax=ramp([0x974221,0xbd7742,0xf0c586,0xffdc9b,0xffebb9,0xf3cf93,0xe1b072,0xc2965b])
const floor=.161,H=1.124
const roll=[.363,.374,.361,.336,.293,.274,.297,.326,.33,.266,.105]
const phase=(a,y)=>a*11+2.714*y+.669*cos(a*4+1.747*y)+.21*cos(a*2)
function skirt(a,y,h=0){
 const v=clamp((y-floor)/(H-floor)),x=sin(a),z=cos(a)
 const l=1-smooth(v,.167,.463)
 const wave=phase(a,y)
 const fold=(.022*l+.006)*(cos(wave)*.824-.346*cos(2*wave+.213))-.016*G(v-.445,.04)*sin(4*a+13*v)
 const drape=G(v-.513,.111)*(.013*sin(42*v+4*a)+.008*sin(61*v-a))
 const r=pa(roll,v)+fold+drape+h
 return [x*r,y,z*(.939*r+.026*G(v-.643,.19))]
}
const sash=(a,v,h=0)=>{
 const t=(v-.506)*.142+.575+sin(2*a-.64)*.013
 const r=.317+.0057*sin(5*PI*v+.731*cos(7*a))+.0083*sin(v*PI)+.004*cos(a*6)+h-.013*G(abs(v-.5)-.5,.043)
 return [sin(a)*r,t,cos(a)*(.979*r+.014)]
}
function dress(b,small){
 const n=small?56:87,m=small?53:74
 b.add(weld(surface(n,m,(u,v)=>{
    const a=tau*u,hem=.009*sin(a*7-.126)+.018*cos(4*a)
    const y=lerp(floor+hem,H,v)
    const c=jacket(v,(.876+.198*cos(phase(a,y))-.129*cos(2*phase(a,y)+.883))*(1-.351*G(y-.529,.102)))
    if(v<.081)c.lerp(col(0x2e9683),.476*smooth(v,0,.041))
    c.lerp(col(0x733119),.33*G(a,.651)*G(y-.312,.224))
    return [...skirt(a,y),u,v,c]
 }),n),WHITE)
 // A turned-under skirt, binding and a separate facing along the hem.
 b.add(weld(surface(n,11,(u,v)=>{
    const a=tau*u,y=floor+.009*sin(a*7-.126)+.018*cos(4*a)
    const h=.004-.095*(1-smooth(v,.03,.536)),c=v<.47?0x11222c:v<.63?0xffca73:v<.821?0x38665a:0xd4984b
    return [...skirt(a,y+.038*v+.019*cos(PI*v*1.494),h),u,v,c]
 }),n),WHITE)
 b.add(weld(surface(n,20,(u,v)=>{
     const a=tau*u,t=cos(2*a)
     return [...sash(a,v),u,v,woven(v,1+.174*t+.16*sin(v*8.17+cos(a*6)))]
 }),n),WHITE)
 // Right-over-left construction. Sew the inner lapel first, and end it
 // under the lower edge of the top layer, just above the waist.
 for(let d of pair){
    const orig=d<0?.508:1
    const P=(u,t,h=0)=>{
       const v=t*orig,q=(u-.5)
       const a=d*pa([1.42,1.024,.606,.282,.066,-.174,-.426,-.699,-.883],v)+d*q*.361
       const y=.98-.393*v-.068*q
       const r=(d<0?.005:.016)+.011*cos(PI*q)+.0024*sin(2*PI*u)+h-.025*smooth(t,.96,1)
       return skirt(a,y,r)
    }
    b.add(surface(11,small?26:37,(u,v)=>[...P(u,v),u,v,collar(u,.891+.137*cos(3*v+u*.884))],d>0),WHITE)
    for(let f of [.099,.904]){
       const pts=Array.from({length:29},(_,i)=>P(f,i/28,.002))
       b.tube(f<.5?0x944321:0xf8cf80,pts,.0055,36,6)
    }
 }
 // Gathered ochre neckerchief. Two high pleats roll over the collar.
 const dye=ramp([0x52251c,0x8b2920,0xb93c1f,0xd44b2c,0x853020,0xa33622,0xbe472a,0x893120,0x5e241a,0x812e1a])
 b.add(weld(surface(n,18,(u,v)=>{
    const a=tau*u
    const y=.935+.141*v+.021*sin(a+.823)*sin(v*PI)+.009*cos(4*a+1.148*v)
    const h=.028+.017*sin(v*PI)+.0095*sin(4*PI*v+.823*sin(3*a+v))-.043*(1-smooth(v,0,.119))
    return [...skirt(a,y,h),u,v,dye(v,.743+.16*sin(5*v+cos(a*4)))]
 }),n),WHITE)
}
const apron=(u,v,h=0)=>{
 const end=.224+.025*abs(2*u-1)**3+.007*cos(7.339*u)
 const y=lerp(end,.543,v)+.011*sin(2.684*u+.981)*v
 const a=(u-.5)*(1.593-.339*v)+.029*v-.037
 const ext=.014+.023*cos(PI*v*.806)*sin(10.174*u+.806*v)**2+.016*v
 const p=skirt(a,y,h+ext)
 // Keep the apron above sharp folds of the shirt under the belt.
 const r=.337+h-.031*smooth(v,.875,.989)
 if(y>.451){
    const f=smooth(y,.451,.54)
    p[0]=lerp(p[0],sin(a)*r,f)
    p[2]=lerp(p[2],cos(a)*(r+.01),f)
 }
 return p
}
function apronWork(b,m,small){
 b.add(surface(small?31:51,small?18:29,(u,v)=>{
    const c=flax(.418+.24*v,.876+.114*sin(13*u+.341*v)+.077*sin(22*u+v))
    c.lerp(col(0xb7562c),.922*(1-smooth(v,.046,.09)))
    c.lerp(col(0x7d3b22),.643*G(v-.889,.093))
    return [...apron(u,v),u,v,c]
 }),WHITE)
 for(let v of [.03,.091,.124,.789]){
    const line=Array.from({length:39},(_,i)=>apron(i/38,v,.0019))
    b.tube(v<.067||v>.713?0x935132:0x557851,line,.003,40,5)
 }
 for(let d of pair){
    const u=d<0?.012:.988
    b.tube(0xb47b3e,Array.from({length:21},(_,i)=>apron(u,i/20,.002)),.0041,23,7)
    if(!small)for(let i=0;i<16;i++){
       let x=u-.038*d,v=.107+i*.051
       b.rod(0xe68d45,apron(x,v,.002),apron(x,v+.028,.002),.0014,.0014,0,5)
    }
    const stem=(v,q=0,h=0)=>apron(.5+d*(.09+.219*sin(2.593*v)+q),.188+.55*v,.0047+h)
    const spine=Array.from({length:22},(_,i)=>stem(i/21))
    b.tube(0x5c6625,spine,.0034,22,6,.0016)
    for(let j=0;j<6;j++)for(let s of pair){
       const f=.419+.093*j+.038*s
       const points=[stem(f),stem(f+.043,.034*s,.0031),stem(f+.073,.047*s,.0041),stem(f+.124,.047*s,.001)]
       volute(b,points,[0,.009,.007,.0001],s>0?[0x9d5326,0xe9a126,0x8b461e]:[0x234935,0x537a33,0xb99740],
         {guide:X,n:small?5:7,m:small?6:9,crush:.586})
    }
 }
 const pocket=(u,v,h=0)=>{
    const t=.234+.321*v+.056*(2*u-1)**2*(1-v)+.024*(2*u-1)*v
    return apron(.368+.295*u,t,.0048+h+.013*sin(u*PI)*(.341+.659*v))
 }
 b.add(surface(15,11,(u,v)=>{
    const c=ramp([0x905720,0x64703c,0x536a3b,0x708856,0x849361,0xe6b469])
    return [...pocket(u,v),u,v,c(v,.88+.174*sin(PI*u))]
 }),WHITE)
 const lip=Array.from({length:15},(_,i)=>pocket(i/14,1,.003))
 b.tube(0xa66b3e,lip,.0041,18,6)
 // Tuck a little bamboo spatula into the curved patch pocket.
 const q=pocket(.779,1.471,.0127)
 const handle=[pocket(.616,.542,-.015),pocket(.653,.875,-.011),pocket(.707,1.04,-.011),pocket(.761,1.26,.004),q]
 volute(b,handle,[.007,.0054,.0064,.0096,.01],[0x824427,0x954722,0xc98746],{guide:X,n:11,m:21})
 b.egg(0xeaad5a,...q,.019,.031,.011,0,11,.173,.314,-.312)
 const mid=pocket(.506,.462,.003)
 guiFlower(b,...mid,.026,.692,0,-.064,small)
 const [x,y,z]=sash(.224,.573,.012)
 m.egg(0x6e311e,x,y,z,.057,.044,.028,0,14,0,.22)
 m.egg(0x347761,x+.005,y,z+.014,.05,.039,.024,0,17,.013,.25)
 guiFlower(m,x+.011,y,z+.036,.041,.223,.119,.216,small)
 // Fine cords fall at unequal lengths and end in ceramic rice beads.
 for(let d of pair){
    const pts=[[x,y-.013,z+.028],[x+.037*d,y-.047,z+.056],[x+.051*d,y-.07,z+.059],[x+.047*d,y-.133-.01*d,z+.068]]
    b.tube(0xb32614,pts,.0038,14,6)
    m.egg(0x8fdcb4,...pts.at(-1),.009,.018,.01,0,11)
 }
}

function feet(b,d,small){
 // Round tips and creases are cut into a common foot. The sole has
 // a flat bearing surface two millimetres above the stool origin.
 const n=small?36:54,m=small?27:46
 const paint=ramp([0x955338,0xe59572,0xfcc69d,0xffe7c4,0xfff0d9,0xfff9e3,0xb37a49])
 b.add(weld(surface(n,m,(u,v,i)=>{
    const a=tau*(i%n)/n,s=cos(a),c=sin(a),t=sin((v-.5)*PI),r=sqrt(max(.0000001,1-t*t))
    const toes=smooth(t,.386,.975),fold=cos(3*PI*c)
    const width=.139*r*(1+.219*t)
    const radius=.113*r*(1-.287*t)
    let x=c*width,z=t*.243+.103
    let y=max(.002,.094+s*(radius+.044*smooth(-t,-.213,.487))+.047*smooth(-t,-.214,.796))
    const groove=G(abs(c)-.312,.103)*toes*smooth(1-t,.0001,.127)
    z-=.019*groove
    y=max(.002,y-.015*groove*max(0,s))
    const k=paint(.154+.357*(s+1)+.119*t,.861-.253*groove)
    k.lerp(col(0xeea78c),.613*smooth(-s,-.05,.771)*toes)
    return [d*.174+x*.984+d*.177*z,y,z*.984-d*.177*x,u,v,k]
 }),n),WHITE)
}
function tail(root,kit,small){
 const p=group(root,-.018,.341,-.333),b=new Batch(),n=small?36:47
 b.add(weld(surface(n,small?22:33,(u,v)=>{
    const a=u*tau,y=sin(PI*(v-.5)),s=cos(PI*(v-.5))
    const r=.159*s*(1+.046*cos(a*9+4*v)+.018*sin(17*a-4*v))
    const c=col(0xc88751).lerp(col(0xffebbf),.448+.364*v+.229*cos(a+PI))
    return [r*sin(a),y*.158+.045*s,-r*cos(a),u,v,c]
 },true),n),WHITE)
 for(let k=0;k<12;k++){
    const a=k*2.398,val=.044+.511*abs(sin(a)),phase=sin(4.518*k)
    const line=[[.067,.088,-.013],[.113,.134,.001],[.147,.171,.019],[.142,.187,.071]]
    const pts=line.map(([x,z,y],i)=>[sin(a)*x,z*val+y-.033+.033*cos(a),-cos(a)*x*.817-.052-.012*phase])
    volute(b,pts,[.027,.046,.026,.0001],[0xd6a669,0xffe7b4,0xffe8c7,0xfff8de],
       {n:small?8:12,m:small?10:16,guide:Y,crush:.836,grain:.646,twist:.59*phase,flute:.124})
 }
 b.draw(p,kit.down).name='团雪 · 绒尾'
 return p
}
export function workingRobe(root,kit,compact){
 const linen=new Batch(),plush=new Batch(),jade=new Batch()
 dress(linen,compact)
 apronWork(linen,jade,compact)
 for(let d of pair)feet(plush,d,compact)
 const garment=linen.draw(root,kit.cloth)
 garment.name='团雪 · 交领与围裙'
 const beads=jade.draw(root,kit.metal)
 beads.name='团雪 · 桂结'
 const shoes=plush.draw(root,kit.wool)
 shoes.name='团雪 · 脚掌'
 const tuft=tail(root,kit,compact)
 function work(t,hit,lift){
    tuft.rotation.x=.142*sin(4.147*t)+.341*lift-.277*hit
    tuft.rotation.y=.036+.181*cos(2.747*t)+.137*hit
    tuft.rotation.z=.223*cos(2.51*t-.677)-.147*lift
    const height=1+.006*cos(2.58*t)-.029*hit+.021*lift
    garment.scale.y=beads.scale.y=height
    garment.position.y=beads.position.y=.174*(1-height)
 }
 return {garment,beads,shoes,tuft,work}
}
