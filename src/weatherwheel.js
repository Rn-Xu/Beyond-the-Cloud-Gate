// The celestial calendar in the high pavilion. The top emblem indicates
// the active season. All four symbols are openwork, including the crystal.
import {T,PI,tau,half,sin,cos,pow,abs,min,max,smooth,lerp,clamp,vec,tint,col,group,Batch,lit,WHITE,GLAZE,WOOD} from './base'
import {gilt,bronze,wire,turn,teal,malachite,pair,jewel,lotusBoss,leafRelief,flourish} from './craft'
const shell=0x134856,warm=0xdf4828,cold=0x74ecff,leaf=0xf4842a,snow=0xe4fdff
const hues=[warm,cold,leaf,snow]
function foot(b,f){
 turn(b,0,0,0,[[.001,.346,bronze],[.047,.381,gilt],[.087,.36,teal],[.133,.346,malachite],[.184,.294,bronze],[.211,.292,gilt],
 [.252,.193,0x102839],[.299,.173,teal],[.48,.149,0x21586d],[.571,.166,malachite],[.596,.202,gilt],[.612,.204,wire],[.644,.179,bronze],
 [.677,.196,malachite],[.749,.29,teal],[.796,.327,gilt],[.822,.324,bronze],[.845,.04,teal]],20)
 for(let i=0;i<8;i++){
    f.frame(0,0,0,i*PI*.25,()=>{
       f.tube(gilt,[[0,.239,.207],[0,.391,.165],[0,.514,.159],[0,.608,.199]],.011,7,5)
       f.egg(cold,0,.369,.173,.029,.046,.026,GLAZE,9)
       f.egg(i%2?bronze:wire,0,.097,.349,.047,.041,.023,GLAZE,9)
    })
 }
 b.ring(teal,0,1.373,0,.608,.045,0,0,0,62,8)
 f.ring(wire,0,1.373,.039,.622,.008,0,0,0,69,5)
 f.ring(gilt,0,1.373,.047,.583,.017,0,0,0,68,6)
 for(let sign of pair){
    b.tube(bronze,[[.21*sign,.751,0],[.423*sign,.823,0],[.593*sign,1.061,0],[.681*sign,1.28,0],[.589*sign,1.417,0]],.037,16,7,.016)
    flourish(f,(u,v,l)=>[sign*(.228+.47*u),.769+.285*u+.272*v,.037+l],.012)
    f.egg(wire,.61*sign,1.372,.006,.067,.068,.07,GLAZE,11)
 }
 for(let i=0;i<48;i++){
    const a=i*tau/48
    f.box(i%3===0?0xffec89:gilt,.601*sin(a),1.373+.601*cos(a),.063,.012,i%3===0?.052:.027,.009,0,0,0,-a)
 }
 f.egg(gilt,0,2.012,.002,.079,.053,.066,GLAZE,11)
 f.tube(gilt,[[0,1.986,.036],[0,1.963,.106],[0,1.899,.157]],.03,7,5,.008)
 // Cross behind the wheel and a collar to hold its axle.
 for(let d of pair)b.rod(teal,[0,1.373,-.077],[d*.598,1.373,-.023],.036,.031,0,8)
 b.rod(teal,[0,1.373,-.092],[0,1.373,.154],.061,.051,0,12)
}
function glyph(f,k){
 const tone=hues[k]
 f.ring(0x113744,0,0,0,.165,.021,0,0,0,30,6)
 f.ring(wire,0,0,.018,.154,.007,0,0,0,28,5)
 if(k===0){
    f.egg(warm,0,0,0,.073,.073,.046,GLAZE,18)
    for(let i=0;i<11;i++){
       let a=tau*i/11
       leafRelief(f,(u,v,h)=>[u*sin(a)+v*cos(a),u*cos(a)-v*sin(a),.018+h],[.063,0],[.146,0],.021,[gilt,bronze,wire],.009,7,.011)
    }
 }else if(k===1){
    for(let i=-1;i<=1;i++){
       const t=i*.064
       f.egg(0x79b4e5,t,.052-.013*i*i,.009,.057,.039+i*i*.008,.027,GLAZE,11)
       f.tube(wire,[[t+.026,.014,.017],[t+.015,-.024,.018],[t,-.051,.021]],.005,5,5,.008)
       f.egg(cold,t,-.071+.009*i*i,.02,.016,.029,.015,GLAZE,7,0,0,-.321)
    }
 }else if(k===2){
    for(let i=-2;i<=2;i++){
       const a=i*.647
       leafRelief(f,(u,v,l)=>[u,v,l+.014],[.009,-.05],[.126*sin(a),.132*cos(a)-.011],.031,[0xf26523,0xb43416,0xffbe49],.006,7,.024)
    }
    f.rod(wire,[0,-.021,.01],[-.026,-.119,.013],.009,.005,0,6)
 }else{
    for(let j=0;j<6;j++){
       const a=tau*j/6,p=(h,v)=>[h*sin(a)+v*cos(a),h*cos(a)-v*sin(a),.017]
       f.rod(tone,p(.002,0),p(.156,0),.012,.007,0,6)
       for(let sign of pair)f.rod(cold,p(.067,0),p(.103,.038*sign),.008,.005,0,6)
    }
 }
}
function wheel(b){
 b.ring(bronze,0,0,.017,.255,.013,0,0,0,28,5)
 b.ring(gilt,0,0,.021,.194,.013,0,0,0,28,5)
 for(let k=0;k<4;k++){
    const phi=k*half
    for(let e of pair){
       const h=phi+e*.173
       b.rod(wire,[.046*sin(phi),.046*cos(phi),.031],[.237*sin(h),.237*cos(h),.042],.012,.024,0,6)
    }
    // Vertical by construction. Even while turning the dial the symbols
    // themselves remain upright in their own small gimbals.
    b.rod(bronze,[.133*sin(phi),.133*cos(phi),.012],[.241*sin(phi),.241*cos(phi),.036],.019,.019,0,7)
    const a=phi+.7854
    b.tube(0xe09947,[.207,.307,.46,.53].map((h,j)=>[sin(a+.117*sin(PI*j*.66))*h,h*cos(a+.117*sin(PI*j*.66)),.015]),.019,7,5,.008)
    b.egg(0x16ad94,.5*sin(a),.5*cos(a),.019,.044,.068,.036,GLAZE,9,0,0,-a)
 }
 b.egg(teal,0,0,.078,.162,.162,.064,GLAZE,16)
 lotusBoss(b,0,0,.143,.148,0,10)
 b.egg(0xffcf5b,0,0,.183,.038,.038,.019,GLAZE,11)
}
export function rainGauge(){
 const root=group(),mat=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:36})
 const b=new Batch();foot(b,b);b.draw(root,mat)
 const w=new Batch();wheel(w)
 const rotor=w.draw(root,mat),slots=[]
 rotor.position.set(0,1.373,.073)
 for(let k=0;k<4;k++){
    const f=new Batch();glyph(f,k)
    const item=f.draw(root,mat)
    slots.push(item)
 }
 const pose=t=>setDial(root,t*1.11)
 pose(0)
 return {root,pose}
}
function setDial(root,angle){
 root.children[1].rotation.z=angle
 for(let k=0;k<4;k++){
    const a=k*half-angle
    root.children[k+2].position.set(.396*sin(a),1.373+.396*cos(a),.12)
 }
}
export function weatherWheel(w,f){
 const q=rainGauge(),m=q.root.children[0].material
 for(let o of q.root.children)o.material=w.pal.arch
 m.dispose()
 const a=q.root
 const {H,back}=f.track
 a.position.set(0,H,back-1.087)
 a.name='天候仪 · 四时'
 const b=f.share(a)
 w.dream.calendar.at.set(0,H+1.417,back-.969)
 f.clocks=[a,b]
 // Only the stationary bronze, axle and the rim obstruct a head or sword.
 w.dream.masonry.push(a.children[0])
 f.animate.push((t,pos)=>{
   const angle=(w.realm.season||0)*half-half*(1-smooth(w.realm.elapsed('climate'),.07,1.123))
   setDial(a,angle);setDial(b,angle)
 })
}
