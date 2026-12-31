// Fruit counter, open basket and a hand-sized Asian pear. The ripe fruit
// uses the very same mesh on the branch, on the tray and in the player's hand.
import {T,PI,tau,half,cos,sin,lerp,rng,tint,vec,Batch,surface,WOOD,WHITE,GLAZE} from './base'
import {fine,pair} from './craft'
import {treeLocal,houseFoot,addRadial,ringPt,iron,maroon,red,edge,wood,river,sap,heart} from './heartwood'
import {cloth,damask} from './keeperink'
import {carvingTable} from './keeperdesk'
import {warming,littleLight,cane} from './keepertea'
import {vapour} from './atelier'
import {pearLamp} from './pearshade'
import {pickedPear,willow,crock,caddy} from './orchardcarving'

const ore=0x60402c
const counter=2.097,top=houseFoot+.859,center=.486
const tray=[counter-.099,top,center]
// Local origin of the fruit is its centre of gravity.
export function pear(b,seed=9,detail=true){
 const R=rng(197+seed*119)
 const y=R(.873,1.129),x=R(.861,1.021)
 const ochre=seed===9?0xd58726:[0xbda032,0xac7e36,0x987b3a,0xbc6437][seed%4]
 const sweet=seed===9?0xffcd55:[0xe6bf5d,0xbcca5c,0xd4ab51,0xe2a342][seed%4]
 const palette=[0x805331,ochre,0xe7a43f,sweet,0xffdf73,0xacbd54,0x78852c,0x8c5622]
 const P=[[-.046,.001,1],[-.049,.015,1],[-.047,.024,1],[-.041,.037,2],[-.032,.046,2],[-.016,.052,3],[.001,.051,3],[.016,.046,4],[.031,.035,4],[.042,.024,5],[.055,.019,5],[.058,.013,6],[.055,.007,7],[.052,.001,7]]
 pickedPear(b,x,y,P,palette,detail?9:seed)
}
export function fruitBasket(b,loaded=true,compact=false){
 willow(b,compact)
 if(loaded)for(const placement of basketLoad())putFruit(b,placement)
}
// Layer one lies on the wicker mat. Later pears tilt outward into
// the interstices, leaving a free patch for each stem.
const settle=[.09815,.09961,.10083,.09907,.10074,.09857,.09448,.16753,.17096,.17062]
export const ripe=.247153
export function basketLoad(){
 const fruit=[]
 for(let j=0;j<6;j++){
    const a=tau*(j+.18)/6,r=.116+.005*sin(3.234*j)
    fruit.push({x:r*sin(a),z:r*cos(a),h:settle[j],a,twist:.182-.204*sin(4.243*j),tilt:.35+.396*sin(j*7.094),seed:21+j,size:.938})
 }
 fruit.push({x:-.004,z:.001,h:settle[6],a:1.716,twist:-.039,tilt:.338,seed:40,size:.951})
 for(let j=0;j<3;j++){
    const a=tau*(j+.33)/3
    fruit.push({x:.068*sin(a),z:.068*cos(a),h:settle[j+7],a,twist:.092+.147*cos(2.1*j),tilt:.452+.271*j,seed:53+j,size:.964})
 }
 return fruit
}
// Bake the occlusion of the fixed fruit in tray space. The picked fruit
// can leave the pile, so it never darkens its neighbours permanently.
// Each neighbour subtends less of the diffuse hemisphere as it recedes.
function nestShade(b,start,q){
 const A=b.a,N=b.b,C=b.c
 const inverse=b.matrix?b.matrix.clone().invert():new T.Matrix4()
 const dir=new T.Matrix3().getNormalMatrix(inverse)
 const p=vec(),n=vec()
 const neighbours=basketLoad().filter(v=>v.seed!==q.seed)
 for(let i=start*3;i<A.length;i+=3){
    p.fromArray(A,i).applyMatrix4(inverse)
    n.fromArray(N,i).applyMatrix3(dir).normalize()
    let light=1
    for(const f of neighbours){
       const x=f.x-p.x,y=f.h-p.y,z=f.z-p.z
       const d=x*x+y*y+z*z
       if(d>.024)continue
       const w=Math.max(0,Math.min(1,(n.x*x+n.y*y+n.z*z)/Math.sqrt(d+.00001)+.09))
       const q=.00184/(d+.000582)
       light*=1-.72*w*Math.min(1,q*q*.66+q*.45)
    }
    const mat=Math.max(0,1-(p.y-.051)/.044)
    light*=1-.556*mat*mat*Math.max(0,-n.y)
    light=Math.max(.255,Math.min(1,light))
    C[i]*=light
    C[i+1]*=light*(.943+.057*light)
    C[i+2]*=light*(.886+.114*light)
 }
}
export function putFruit(b,q){
 const start=b.n
 b.frame(q.x,q.h,q.z,q.a,b=>{
    b.matrix.multiply(new T.Matrix4().makeRotationX(q.tilt)).multiply(new T.Matrix4().makeRotationZ(q.twist))
    pear(b,q.seed,false)
 },q.size)
 nestShade(b,start,q)
}
function pot(b){
 warming(b)
 crock(b)
}
const ochre=0xc58e4a
function fan(b){
 // Split bamboo fan under the ceramic warmer.
 const p=(u,v,d)=>{
    const z=lerp(.081,.34,v),a=lerp(-1.013,1.013,u)
    return [z*sin(a),d,z*cos(a)]
 }
 b.add(surface(20,3,(u,v)=>[...p(u,v,.007),u,v,tint(0xbd773e,.861+.13*cos(u*PI*20))]),WHITE,cloth)
 for(let k=0;k<11;k++)b.rod(ochre,p(k*.1,0,.011),p(k*.1,1,.011),.006,.004,0,5)
 b.rod(ore,[0,.01,-.139],[0,.01,.283],.013,.009,WOOD,7)
 b.cyl(0x7e5227,0,.018,.083,.019,.012,.017,0,9)
}
export const bed=.007
// Plain tabletop and the shelf use distinct support planes. The saffron
// bindings are inlaid into the damask, below the feet of the vessels.
export function keeperCounter(b,compact=false,begin=()=>{}){
 begin('table')
 carvingTable(b,2.166,.877,.859)
 b.frame(0,.859,0,0,b=>{
    begin('mat')
    b.box(0x506448,.378,.004,.032,.938,.008,.716,damask)
    begin('braid')
    for(let k of pair)b.box(0xa97942,.379+.422*k,.008,.031,.012,.0013,.713)
    begin('basket')
    b.frame(center,bed,.099,.138,b=>fruitBasket(b,true,compact))
    begin('pot')
    b.frame(-.521,0,.02,.187,pot)
    const jars=[[-.934,0,-.241,.172,.228,0x9e7252,9],[-.191,0,-.238,.164,.299,0x526c61,3],
       [.951,0,-.24,-.271,.343,0x345959,17],[.154,.008,-.211,-.079,.262,0xb68145,23]]
    for(const [x,y,z,a,h,c,i]of jars){
       begin('jar'+i)
       b.frame(x,y,z,a,b=>caddy(b,h,c,i,compact))
    }
    begin('fan')
    b.frame(-.237,.00156,.126,-.113,fan,.51)
 })
 begin('shelf')
 b.box(0x5e3825,0,.223,-.053,1.915,.053,.531,WOOD)
 for(const [x,a,h,c,i]of [[-.531,.07,.386,0x995532,13],[-.09,0,.417,0x76783e,7],[.361,.23,.354,0x4a6856,22]]){
    begin('store'+i)
    b.frame(x,.2495,0,a,b=>caddy(b,h,c,i,true))
 }
}
function utensils(s){
 const {b,l,w,p}=s
 addRadial(b,half,houseFoot,counter,b=>b.frame(0,0,0,PI,b=>keeperCounter(b,!!w.compact)))
 for(let i=0;i<6;i++){
    const q=treeLocal([counter-.094,top+.114,-.521+(i-2.5)*.024])
    l.egg(i%2?0xffb648:0xe25a23,...q,.039,.034+.014*sin(i),.023,0,7)
 }
 // Track the offset of the steam vent through the same counter
 // rotation used by the pottery itself.
 const steam=vapour(s,...treeLocal([counter-.02-.066*cos(.187),top+.576,-.521+.066*sin(.187)]),.644,0xf6e9c9)
 b.rod(ore,treeLocal([counter,2.474,-.754]),treeLocal([counter+.854,2.474,-.754]),.037,.036,WOOD,8)
 littleLight(s,treeLocal([2.127,1.871,-.753]),.608,.941)
 w.actors.push(({pos})=>{steam.visible=p.position.distanceToSquared(pos)<29*29})
}
function chandelier(s){
 const {b}=s
 for(let r of [.711,.819,2.464,2.528])b.ring(r>.92?heart:ore,...treeLocal([0,r>.92?4.521:3.915,0]),r,.059,half,0,0,r>.92?56:32,7)
 for(let i=0;i<12;i++){
    const a=tau*(i+.247)/12
    b.rod(heart,ringPt(a,4.477,2.784),ringPt(a,4.555,2.381),.089,.084,WOOD,8)
    b.rod(i%3?ore:edge,ringPt(a,4.439,2.449),ringPt(a,3.911,.795),.016,.012,0,6)
    b.rod(red,ringPt(a,3.911,.837),ringPt(a,3.911,.151),.038,.028,WOOD,8)
    if(i%3===0){
       const [x,y,z]=ringPt(a,3.616,.796)
       b.rod(ochre,[x,y+.269,z],[x,y+.335,z],.013,.015,0,7)
       littleLight(s,[x,y,z],.262,.678)
    }
 }
 b.rod(iron,...[treeLocal([0,5.826,0]),treeLocal([0,3.924,0])],.037,.041,0,9)
 fine(b,f=>{
    const n=s.w.compact?36:60
    for(const r of [.707,.818])f.ring(r>.8?ore:edge,...treeLocal([0,3.861,0]),r,.008,half,0,0,n,5)
    for(let i=0;i<12;i++){
       const a=tau*(i+.247)/12
       addRadial(f,a,3.917,.763,g=>{
          g.box(heart,0,0,0,.093,.108,.191,WOOD)
          g.box(0x743d25,0,-.045,0,.098,.031,.179)
          for(const r of [-.045,.045])g.egg(0xaf6635,0,-.061,r,.014,.01,.014,GLAZE,7)
       })
    }
 })
 pearLamp(s,treeLocal([0,3.136,0]))
}
export function pearStand(s){
 const {p,w}=s
 utensils(s);chandelier(s)
 const home=vec(...treeLocal([tray[0],top+bed+ripe,tray[2]]))
 const fruit=new Batch()
 pear(fruit)
 const picked=fruit.draw(w.scene,w.pal.arch,true)
 picked.name='山梨 · 九秋的午食'
 picked.position.copy(home).add(p.position)
 return {home:home.add(p.position),picked,source:tray}
}
