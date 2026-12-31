// Contents of a working pastry shop: folded cloth caps, tied apothecary
// jars, nesting bowls, bamboo strainers and a clay stove with a banked fire.
import {T,PI,tau,half,sin,cos,sqrt,abs,lerp,smooth,clamp,hypot,pow,vec,group,col,tint,rng,Batch,lit,flat,surface,WHITE,WOOD,STONE,GLAZE} from './base'
import {pair,gilt,wire,bronze,teal,malachite,weld,turn,flourish,lotusBoss,leafRelief,fine} from './craft'
import {teaSet,vessel,kettle} from './studio'
import {osmanthus} from './pastryhare'
import {plaque} from './insignia'
import {vapour,plum} from './atelier'
import {lantern} from './lantern'
const cedar=0xae502c,tea=0x6a311d,dark=0x441e18,ceramic=0x398576,mint=0xbad9bc,paper=0xffde93,ember=0xfb7024
const bramble=0xaf1611,matcha=0x488248,red=0xb22918,warm=0xffc163
import {crockery,stack as bowl} from './storeware'
export {bowl}
import {moonGrove} from './cassiamoon'
import {strainer} from './teasieve'
function chillies(f,x,y,z){
 const rand=rng((x*5343+y*563)|0)
 for(let k=0;k<9;k++){
    let a=2.421*k
    let X=x+.086*sin(a),Z=z+.079*cos(a),Y=y-.047*k
    f.tube(0x6a7533,[[x,y+.216,z],[X,Y,Z],[X,Y-.09,Z]],.008,6,4,.021)
    f.tube(k%2?0xc82513:0xe35623,[[X,Y-.06,Z],[X+.02*sin(a),Y-.131,Z+.031*cos(a)],[X+.032*sin(a),Y-.243,Z+.041*cos(a)],[X+.103*sin(a),Y-rand(.271,.346),Z+.066*cos(a)]],.042,9,6,.005)
    f.egg(0x516d35,X,Y-.058,Z,.04,.03,.04,0,8)
 }
}
function station(q){
 const {fixed,detail,solid,b,p}=q
 const z=-2.481
 fixed(()=>{
    for(let d of pair){
       const x=d*2.443
       b.box(tea,x,1.254,z-.279,2.54,2.524,.056,WOOD,0,0,0,1.2,1.38)
       for(let e of pair){
          b.box(cedar,x+e*1.248,1.284,z,.071,2.569,.742,WOOD)
          b.box(gilt,x+e*1.248,1.284,z+.371,.056,2.561,.021)
       }
       for(let h of [.193,.847,1.53,2.185,2.594]){
          b.box(cedar,x,h-.039,z,2.591,.076,.748,WOOD)
          b.box(bronze,x,h-.033,z+.372,2.598,.014,.012)
       }
       for(let k of pair){
          b.box(0x703521,x+.62*k,.451,z+.322,1.19,.512,.091,WOOD)
          b.box(0xbe6838,x+.62*k,.452,z+.383,1.103,.456,.021,WOOD)
          b.egg(gilt,x+.62*k,.541,z+.426,.048,.041,.042,0,8)
          b.ring(bronze,x+.62*k,.485,z+.457,.057,.009,0,0,0,15,5)
       }
       solid(x,0,z,1.293,2.601,.37)
       b.contact(x,.004,z,3.941,1.37,.552,true)
    }
    b.box(0x3c191b,0,1.611,z-.217,2.429,3.199,.064,WOOD)
    for(let d of pair)b.box(0xba8045,1.036*d,1.579,z-.143,.018,2.882,.06)
    b.box(cedar,0,2.98,z+.421,6.96,.118,.103,WOOD)
    for(let x of [-3.401,-1.244,1.244,3.401])b.box(tea,x,2.872,z,.087,.584,.126,WOOD)
    b.box(0xb57c39,0,1.664,z-.156,1.866,2.8,.058)
    b.box(0x306464,0,1.664,z-.122,1.791,2.75,.01)
    for(let a of pair){
       b.box(0xd1a96c,a*.871,1.664,z-.113,.011,2.7,.008)
       b.box(0xd1a96c,0,1.664+a*1.338,z-.113,1.746,.012,.008)
       b.box(0x733128,a*.946,1.664,z-.14,.062,2.851,.088,WOOD)
    }
    b.ring(0xe3ba72,0,1.796,z-.083,.769,.034,0,0,0,41,6)
    moonGrove(b,1.796,z-.117)
    for(let k of pair)strainer(b,k*.493,2.012,z+.165,.23+.049*k,.203*k)
    solid(0,0,z-.111,1.151,3.161,.132)
    plaque({p,b},0,.966,z+.127,'桂花香',1.442,.405)
 })
 detail(f=>{
    const hues=[teal,0x663921,0xce7645,0xb9c88d,0x5cb1a8]
    for(let d of pair){
       const x=d*2.443
       for(let i=-2;i<=2;i++){
          const u=i+2
          const number=(d<0?[4,3,5,4,2]:[3,6,4,2,5])[u]
          f.frame(x+i*.452,.846,z-.058+.037*sin(i*d+1.84),0,()=>bowl(f,number,hues[d<0?u:4-u]),.853)
       }
       f.frame(x,2.593,z,.566*d,()=>vessel(f,0,d<0?0xadcebc:0xa77138),.562)
       for(let k of pair){
          const cord=x+k*.729
          f.tube(0xd6a057,[[cord,2.892,z+.501],[cord,3.03,z+.489],[cord,3.055,z+.426],[cord,3.03,z+.362],[cord,2.905,z+.363],[cord,2.878,z+.408],[cord,2.873,z+.5]],.007,19,5)
          chillies(f,cord,2.721,z+.503)
          f.frame(x+k*.44,2.184,z-.021,0,()=>bowl(f,k===d?1:2,k===d?0x7c5a39:0xc48650),.863)
       }
    }
    f.frame(.407,0,z+.384,-.393,()=>plum(f,.661,0x80a9c0,567))
 })
}
function bake(q){
 const {w,b,p,fixed,detail,solid}=q
 const X=3.331,Z=-.781,H=1.114
 fixed(()=>{
    turn(b,X,0,Z,[[0,.491,0x422927],[.116,.574,0x71534a],[.17,.542,bronze],[.634,.493,0xa34d37],
      [.688,.568,0xb76836],[.754,.571,bronze],[.788,.432,dark],[.895,.491,charcoal],[.986,.515,dark],[1.103,.532,0x50372d],
      [1.119,.518,gilt],[H,.489,bronze],[.931,.381,charcoal],[.893,0,bronze]],24)
    b.egg(dark,X,.396,Z+.511,.247,.189,.037,0,18)
    b.egg(0xa13915,X,.385,Z+.531,.205,.151,.041,0,15)
    for(let d of pair)b.tube(teal,[[X+d*.386,.981,Z-.182],[X+d*.673,1.062,Z-.132],[X+d*.719,1.045,Z+.14],[X+d*.468,.988,Z+.191]],.041,11,7,.042)
    b.cyl(0xc9813c,X,H-.088,Z,.429,.008,.427,GLAZE,26)
    for(let i=0;i<8;i++){
        const a=i*2.414,k=.108+.039*i
        b.egg(i%2?cream:mint,X+k*sin(a),H-.086,Z+k*cos(a),.083,.061,.082,0,9)
    }
    b.contact(X,.004,Z,2.089,2.12,.673)
    solid(X,0,Z,.566,H,.54,true)
    for(let i=0;i<3;i++){
        b.rod(tea,[X+.18*(i-1),.317,Z+.517],[X+.21*(i-1),.126,Z+.914-.12*sin(i)],.072,.066,0,8)
    }
 })
 detail(f=>{
    f.tube(0xce8542,[[3.974,2.831,-2.01],[3.974,2.863,-.546],[3.974,2.806,2.24]],.032,8,5)
    for(let k=0;k<5;k++){
       if(k===3)continue
       let z=-1.554+k*.773
       f.rod(umber,[4.05,2.855,z],[3.728,2.855,z],.024,.024,0,12)
       if(k%2===0)strainer(f,3.842,2.157,z,.238,-half)
       else chillies(f,3.923,2.652,z)
    }
 })
 const steam=[-1,0,1].map(d=>vapour(q,X+d*.172,H-.052,Z-.149*d,1.162+.179*d,0xffebe9))
 const fire=new T.InstancedMesh(new T.SphereGeometry(1,6,5),flat(0xffaf22),7),obj=new T.Object3D()
 p.add(fire);fire.frustumCulled=false
 w.actors.push(({t})=>{
    if(!p.visible)return
    for(let i=0;i<7;i++){
       const n=.071+.041*sin(9.831*t+i*2.11)
       obj.position.set(X+.051*(i-3),.381,Z+.557-.016*abs(i-3))
       obj.scale.set(.039,n,.021);obj.rotation.z=sin(t*3+i)*.332
       obj.updateMatrix();fire.setMatrixAt(i,obj.matrix)
    }
    fire.instanceMatrix.needsUpdate=true
    for(let [i,g] of steam.entries())g.position.z=Z+.238*cos(1.263*t+i*2.1)
 })
}
const charcoal=0x302621,cream=0xfff7da,umber=0x6b3522
export function pantry(q){
 const {b,furniture,detail,solid,fixed}=q
 station(q);bake(q);crockery(q)
 furniture(-3.338,.109,1.111,3.444,.793,1)
 detail(f=>{
    f.frame(-3.294,.792,1.144,-half,()=>teaSet(f),1.174)
    f.frame(-3.315,.793,.456,-half,()=>kettle(f),1.16)
    f.frame(-3.456,.793,-.857,-.517,()=>plum(f,.576,0xd26d42,54))
    f.frame(-2.977,.793,-.218,-half,()=>bowl(f,3),.988)
    f.frame(-3.321,.793,1.557,-half,()=>bowl(f,1,teal),.891)
 })
 fixed(()=>{
    for(let i=0;i<3;i++){
       let x=3.041+i*.463
       turn(b,x,0,1.96,[[0,.157,tea],[.087,.213,cedar],[.314,.224,0xb46634],[.462,.201,warm],[.506,.214,gilt],
        [.523,.189,paper],[.49,.174,tea],[.318,0,dark]],14,(a,v)=>.023*cos(a*7))
       b.egg(i===0?cream:i===1?matcha:warm,x,.478,1.96,.181,.076,.169,0,13)
       solid(x,0,1.96,.198,.529,.195,true)
       b.contact(x,.004,1.96,.795,.834,.532)
       fine(b,f=>{
          for(let k=0;k<29;k++){
             const a=k*2.395,L=.163*sqrt(k/29)
             f.egg(i===0?cream:i===1?mint:ember,x+L*sin(a),.554-.041*k/29,1.96+L*cos(a),.014,.015,.017,0,6)
          }
       })
    }
 })
}
