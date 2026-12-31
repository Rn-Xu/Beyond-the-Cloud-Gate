// Ming-inspired long desks. A floating centre panel, shaped apron,
// relief and inward-hooked feet take their proportions from the top.
// A low tea table has a shallower apron and a darker oil finish.
import {T,PI,tau,half,sin,cos,sqrt,abs,lerp,min,max,pow,smooth,tint,rng,col,vec,surface,WHITE,WOOD} from './base'
import {fine,pair,weld} from './craft'
import {carved,honed} from './shapedwood'
import {CELADON,COPPER,FIBRE} from './springclay'
const walnut=0x8f482d,base=0x6f3526,blood=0xa84c29,cabinet=0xbb613b,liver=0x482826
const brass=0xbb844b,old=0x825638,moon=0xeac588,shadow=0x371e1c,black=0x332125,screen=0x3a584a
const oil=71
function horseFoot(b,H,d,e){
 const L=H-.097,shaft=H-.279
 const P=[
    [0,0,0,0,shadow,-.008*d,-.005*e],
    [0,.057,.054,.015,liver,-.008*d,-.005*e],
    [.006,.064,.061,.018,old,-.008*d,-.005*e],
    [.012,.063,.06,.018,brass,-.008*d,-.005*e],
    [.015,.065,.062,.022,walnut,-.008*d,-.005*e],
    [.023,.07,.063,.022,blood,-.012*d,-.005*e],
    [.051,.069,.063,.019,walnut,-.011*d,-.005*e],
    [.071,.061,.057,.017,base,-.005*d,-.003*e],
    [.084,.056,.054,.016,liver,-.001*d,-.002*e],
    [.087,.054,.053,.015,shadow],[.095,.055,.054,.013,cabinet],
    [.101,.052,.052,.012,base],[.133,.049,.048,.009,blood,.003*d,.002*e],
    [.172,.047,.046,.009,cabinet,.004*d,.003*e],
    [shaft,.043,.043,.007,walnut],
    [H-.231,.046,.045,.008,blood],[H-.197,.049,.047,.008,blood],
    [H-.166,.049,.048,.008,walnut],[H-.158,.051,.05,.008,base],
    [H-.151,.052,.05,.008,liver],[L,.052,.05,.008,walnut],[L,0,0,0,liver]]
 carved(b,P,WOOD,b.compact?2:3,3)
 fine(b,f=>{
    // An inset highlight follows each arris. The dark centre is recessed.
    for(let j of pair){
       const A=(x,y,z)=>[d*x,y,e*z]
       const line=[
          A(.026*j-.011,.029,.0586),A(.026*j-.008,.057,.0561),A(.026*j-.002,.074,.054),
          A(.026*j,.096,.0547),A(.026*j+.004,.155,.0506),A(.024*j,shaft,.0432),
          A(.025*j,H-.218,.0457),A(.027*j,H-.153,.0501)]
       f.tube(0x996142,line,.0027,14,5,.0026)
    }
    f.rod(0x643127,[0,H-.174,e*.047],[0,H-.174,e*.0507],.0121,.0117,WOOD,9)
    f.rod(0xf0b778,[0,H-.174,e*.0507],[0,H-.174,e*.0513],.0048,.0043,FIBRE,7)
    f.rod(0x643127,[d*.047,H-.209,0],[d*.051,H-.209,0],.009,.0087,WOOD,9)
 })
}
function waist(b,u,v,H,dark,block=false){
 const R=(down,w,z,r,c)=>[H-down,u-w,v-z,r,c]
 const W=dark?0x9c4a2e:0xb96437
 const top=dark?0xed9c68:0xf3b17b
 const frame=[
    [H-.142,0,0,0,black],
    R(.142,.054,.041,.026,shadow),R(.137,.046,.036,.021,walnut),R(.129,.038,.03,.021,base),
    R(.125,.037,.029,.021,cabinet),R(.121,.036,.028,.021,base),R(.118,.039,.03,.021,liver),
    R(.11,.044,.038,.018,shadow),R(.092,.044,.038,.018,base),R(.089,.039,.033,.018,old),
    R(.087,.03,.025,.018,walnut),R(.082,.021,.018,.016,cabinet),
    R(.079,.018,.015,.016,brass),R(.074,.015,.011,.016,W)]
 carved(b,frame,WOOD,b.compact?2:4,1)
 const cap=[R(.074,.015,.011,.016,walnut),R(.067,.008,.004,.015,W),R(.057,.0001,0,.016,blood),
    R(.052,-.003,-.003,.017,liver),R(.046,-.005,-.005,.018,base),R(.04,-.005,-.005,.018,walnut),
    R(.036,-.003,-.003,.017,W),R(.033,0,0,.016,shadow),R(.029,0,0,.016,W),
    R(.011,0,0,.016,top),R(.005,.001,.001,.016,0xe3a26d),R(.001,.004,.004,.015,0xf7c58e)]
 carved(b,cap,WOOD,b.compact?2:4,1)
 // The locking mitres lie in the stile. Fine marks appear along the join
 // but the actual bearing surface under the tea tray stays level.
 const inset=[
    R(.001,.004,.004,.015,top),R(0,.007,.007,.014,top),
    R(0,.061,.051,.009,dark?0xdd8255:0xe09563),R(.00034,.063,.053,.008,0x6d3727),
    R(.00027,.0645,.0545,.008,0x683b25),R(0,.066,.056,.007,top),
    [H,0,0,0,top]]
 if(block){
    // Tenons sit underneath the worktop. Each oiled stave has its own
    // transverse grain, a 1.6 mm arris and an inset bed visible at seams.
    inset.pop()
    inset.push(R(.005,.068,.058,.006,shadow),[H-.005,0,0,0,shadow])
 }
 carved(b,inset,oil,b.compact?3:5)
 if(block)kneadingTop(b,u-.066,v-.056,H)
}
function kneadingTop(b,u,v,H){
 const stops=[-1,-.722,-.474,-.164,.139,.375,.687,1]
 const colors=[0xdf8650,0xe59661,0xe8a76b,0xe79b60,0xe89c5b,0xe09254,0xe79d61]
 const n=b.compact?10:22
 for(let k=0;k<7;k++){
    const mid=v*(stops[k]+stops[k+1])*.5,dz=v*(stops[k+1]-stops[k])*.5
    const sides=[[-dz+.0001,.0049,.262],[-dz+.00038,.00151,.623],[-dz+.00126,.0002,1.107],
       [-dz+.0026,0,1],[0,0,1],[dz-.0026,0,.98],[dz-.00123,.00023,1.107],[dz-.00045,.0017,.581],[dz-.0001,.0049,.264]]
    const panel=surface(n+4,8,(x,z,i,j)=>{
       const [p,y,a]=sides[j]
       const l=min(i,n+4-i)
       const edge=[.0051,.0021,.00012][l]||0
       const r=(l===0?.0012:l===1?.00196:.0031)+(k===0||k===6?.0033:0)
       const X=l<2?(i<2?r-u:u-r):(u-.00644)*(2*(i-2)/n-1),Z=mid+p
       const tone=tint(colors[k],a*(l===0?.352:l===1?.716:1)*(.989+.052*sin(3*X+1.42*k)+.026*cos(11*X+8*Z)))
       return [X,H-max(y,edge),Z,X*.84+.411*k,Z*1.316-.721*k,tone]
    },true)
    delete panel.gridSize
    b.add(panel,WHITE,oil)
 }
}
function contour(t,W,k){
 const edge=W*(1-abs(t))
 const wave=.011*cos(min(1,edge/.336)*tau)*(1-smooth(edge,.03,.32))
 return k*(.193+.105*(1-smooth(edge,.023,.183))+.021*(1-smooth(edge,.18,.331))+
    .029*(1-smooth(abs(t)*W,.038,.167))+wave)
}
function apron(b,W,H,k,small){
 const N=b.compact?27:40,D=small?.024:.028
 const P=[[0,D-.006,base],[.004,D,walnut],[.012,D,cabinet],[.02,D-.002,blood],
   [.027,D-.004,walnut],[.034,D-.004,blood],[.039,D-.002,liver],
   [-.014,D-.001,walnut],[-.009,D,old],[-.003,D,cabinet],[0,D-.002,base],
   [0,-D,base],[.031,-D,walnut],[.004,-D,walnut],[0,-D+.005,base],[0,D-.006,base]]
 // Positive positions rise from the scallop, negative ones follow the rail.
 const g=surface(N,P.length-1,(u,v,i,j)=>{
    const t=2*u-1,s=contour(t,W,k),[y,z,c]=P[j]
    const h=j>=7&&j<=11?H-.135+y:H-s+y
    return [W*t,h,z,W*t*.51,h*1.794,c]
 })
 // The miniature profile has a doubled return behind the front rail.
 // Do not treat the two skins as an ordinary lathe.
 ;(b.distantWood??=[]).push([b.n,N,P.length-1,0])
 delete g.gridSize
 b.add(g,WHITE,WOOD)
}
// Braces are open in the middle, with a second hand-cut return under
// the joint. Both ends seat inside the leg and the shoulder of the apron.
function scrolled(b,W,H,d,k){
 const a=W-.016,Y=H-.184*k
 const S=(x,y,z=0)=>[d*(a-x),Y-k*y,z]
 const scroll=[[-.009,.155],[.018,.154],[.046,.131],[.072,.081],[.111,.061],[.142,.069],[.175,.077],[.212,.062],[.24,.034],[.268,.027],[.298,.014]]
 const scale=b.compact?11:18
 b.tube(0xb65c32,scroll.map(([x,y])=>S(x,y)),.0202,scale,7,.013,WOOD)
 b.tube(0x935338,[[.078,.072],[.127,.067],[.16,.087],[.142,.126],[.108,.116],[.111,.096],[.128,.098]].map(([x,y])=>S(x,y)),.0144,scale,7,.0056,WOOD)
 if(!b.compact){
    b.tube(0xc27844,scroll.slice(1,-1).map(([x,y],i)=>S(x,y,.0185-.00065*i)),.00281,22,5,.0017)
    b.tube(0x85391f,[[.237,.026],[.279,.05],[.309,.071],[.343,.064],[.34,.038],[.321,.038],[.319,.048]].map(([x,y])=>S(x,y)),.0121,17,6,.0069,WOOD)
 }
}
function inset(b,W,H,k){
 const y=H-.173
 // Mother-of-pearl in a dark wooden cartouche.
 for(let d of pair){
    b.tube(old,Array.from({length:15},(_,i)=>{
       const x=i/14*(W-.044)
       return [x*d,H-contour(x/W,W,k)+.015,.0278]
    }),.0033,28,5,.003,COPPER)
    for(let i=0;i<3;i++){
       const x=.087+.052*i,c=i===0?0xd5af77:i===1?0x95ad8d:0x897556
       b.egg(c,d*x,y+.005,.028,.022,.0051,.0028,i===1?CELADON:FIBRE,7,0,.019,d*.19)
    }
    b.tube(0xac7550,[[d*.013,y,.026],[d*.038,y+.008,.026],[d*.061,y-.002,.026],[d*.088,y+.006,.026]],.0033,10,5,.00186,COPPER)
 }
 b.egg(old,0,y-.002,.026,.035,.03,.008,COPPER,14)
 b.egg(0x315b51,0,y-.001,.032,.028,.021,.0085,CELADON,14)
 b.egg(0x92b7a4,0,y,.039,.016,.013,.0055,CELADON,12)
}
function corners(f,u,v,H){
 for(let d of pair)for(let e of pair){
    const pt=(x,z,h=.00024)=>[d*(u-x),H+h,e*(v-z)]
    // The exposed mitre has a pin and an incised key that turns with the
    // grain. Colours here are inlaid wood, not bright metal.
    f.rod(0x693223,pt(.006,.006),pt(.062,.052),.00084,.00084,0,5)
    f.egg(0x7f4225,...pt(.03,.027,.000119),.0045,.00026,.0045,0,9)
    const P=[[.266,.047],[.084,.047],[.084,.032],[.109,.032],[.109,.018],[.064,.018],[.064,.033],[.045,.033],[.045,.071],[.024,.071],[.024,.117],[.04,.117],[.04,.09],[.057,.09],[.057,.189]]
    for(let i=0;i<P.length-1;i++){
       f.rod(i%3?0xeac58a:0xbe865c,pt(...P[i]),pt(...P[i+1]),.00124,.00124,FIBRE,4)
    }
    f.egg(0xc68b56,...pt(.127,.03),.0068,.00043,.0068,COPPER,8)
 }
}
export function longDesk(b,W,D,H,design=0){
 const u=.5*W,v=.5*D,U=u-.11,V=v-.091
 const k=H>.699?1.104:.991
 b.contact?.(0,.004,0,W*1.357,D*1.62,.442,true)
 waist(b,u,v,H,!design||design===2,design===2)
 for(let d of pair){
    for(let e of pair){
       b.contact?.(d*U,.003,e*V,.414,.398,.811)
       b.frame(d*U,0,e*V,0,()=>horseFoot(b,H,d,e))
    }
    b.frame(0,0,d*V,d===1?0:PI,()=>{
       apron(b,U-.036,H,k,false)
       fine(b,f=>{
          for(let s of pair)scrolled(f,U,H,s,k)
          inset(f,U-.036,H,k)
       })
    })
    b.frame(d*U,0,0,d*half,()=>{
       apron(b,V-.036,H,k,true)
       // Wedged-through side rails and an open butterfly brace.
       const Y=H*.326
       honed(b,0xab532b,0,Y,0,2*V-.076,.043,.046,.008,.005,WOOD,2)
       for(let s of pair){
          b.rod(walnut,[0,Y+.02,0],[s*.032,H-.21,0],.012,.016,WOOD,8)
          fine(b,f=>{
            const a=min(.115,V*.44)
            f.tube(blood,[[s*.018,H-.209,0],[s*a,H-.268,0],[s*.924*a,H*.526,0],[s*a*.602,Y+.046,0],[s*.01,Y+.042,0]],.014,13,6,.01,WOOD)
            f.rod(0x824332,[s*(V-.014),Y+.03,.021],[s*(V+.009),Y+.03,.048],.011,.009,WOOD,8)
          })
       }
    })
 }
 fine(b,f=>corners(f,u,v,H))
}
