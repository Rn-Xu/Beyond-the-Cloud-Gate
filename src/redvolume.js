// The book that opens the room is fitted into a reserved section, not
// bolted across a shelf partition. An embroidered pull hangs from the spine.
import {T,PI,tau,half,sin,cos,smooth,lerp,min,max,abs,sqrt,tint,col,vec,group,mesh,surface,Batch,WOOD,WHITE} from './base'
import {pair,weld} from './craft'
import {spun,CELADON,COPPER,FIBRE,gilt,sun,deep,shade,ice,celadon,ink,rust,umber} from './springclay'
import {pressLabel} from './boundpages'
import {honed,carved,axle} from './shapedwood'
const cinnabar=0xa62e20,carmine=0x7c1818,orange=0xe25726,night=0x31525b,thread=0xe1b678
const paper=0xebd6a1,linen=81
export const pull={x:.497,y:1.4085,z:.296}
function spine(b,W,H,D,k,c,hero=false){
 const U=W*.5,V=D*.5
 // The page block slopes a little into the fore edge of the cover.
 b.box(paper,0,.5*H,0,W-.014,H-.012,D-.009,82)
 for(let d of pair){
    const x=d*(U-.004)
    honed(b,c,x,0,0,.008,H,D,.0031,.0011,linen,2)
    for(let t of [.015,H-.015]){
       b.box(0x9e5232,x,t,-V+.027,.0085,.027,.054,linen)
       b.box(gilt,x,t,-V+.042,.00861,.0026,.052,FIBRE)
    }
 }
 const curve=(a,h,seam=0)=>[a*U,h,V+.011*(1-a*a)+seam]
 const roll=surface(14,8,(u,v)=>{
    const a=u*2-1,h=H*v
    return [...curve(a,h),u,v,tint(c,.92+.14*cos(a*3.13))]
 })
 delete roll.gridSize
 b.add(roll,WHITE,linen)
 const cover=(h,c)=>b.add(surface(14,1,(u,v)=>{
    const a=u*2-1
    return [a*U,h,V+v*.011*(1-a*a),u,v,c]
 },h>0),WHITE,linen)
 cover(H,c);cover(0,c)
 const dh=hero?.021:.013,H0=H-dh,h0=hero?.109:.046
 // Title follows the rounded spine rather than floating in front.
 const label=surface(12,1,(u,v)=>{
    const p=curve((2*u-1)*(hero?.337:.47),lerp(h0,H0,v),.00044)
    return [...p,(k%8)/8+.0062+.1126*u,(k<8?.5:0)+.0043+.4914*v]
 })
 b.add(label,WHITE,80)
 for(let a of [-.84,.84]){
    b.rod(thread,curve(a,.011,.00031),curve(a,H-.011,.00031),.00155,.00155,FIBRE,5)
    for(let u of [.029,.212,.457,.651,.821,.959]){
       const h=.006+(H-.012)*u
       b.rod(thread,curve(a,h,.00091),curve(Math.sign(a),h,-.0018),.00164,.00141,FIBRE,6)
    }
 }
 if(!hero)return
 b.tube(0xdfa05c,[curve(-.74,.093,.00031),curve(-.436,.092,.00046),curve(0,.085,.00064),curve(.436,.092,.00046),curve(.74,.093,.00031)],.0019,17,6,.00191,COPPER)
 b.frame(0,.064,V+.011,0,()=>{
    axle(b,[[0,.018,umber],[.001,.021,rust],[.0031,.021,gilt],[.0057,.019,sun],[.007,.016,ink],
       [.008,.013,night],[.012,.008,gilt],[.014,.006,umber],[.021,.006,rust],[.0215,0,sun]],18,COPPER)
    b.ring(gilt,0,-.007,.024,.0122,.00281,0,half,0,18,6)
 })
}
export function caseOpening(b){
 // Reserve the right cell at shoulder height and stack different volumes
 // on the other two thirds of its floor.
 const shelf=(i,j,k,x,Y,u,v)=>{
    if(i!==2||j!==3)return false
    for(let [xx,w,h,d,k,c] of [[.634,.063,.295,.323,1,night],[.703,.066,.316,.302,8,0x373657],[.789,.092,.285,.338,4,0x344e54],
         [.871,.063,.265,.303,11,0x62433b],[.941,.065,.258,.308,6,0x8b5b2e]]){
       b.frame(xx,Y-.001,.053,0,()=>spine(b,w,h,d,k,c))
    }
    return true
 }
 return shelf
}
function knot(b){
 // A plaited silk cord links the brass loop to the carved bead. The long
 // strands are tapered separately rather than a solid red cone.
 b.ring(gilt,0,-.051,0,.049,.0046,0,0,0,32,8)
 b.ring(0x9d6731,0,-.051,-.00042,.0532,.0015,0,0,0,32,6)
 for(let k=0;k<8;k++){
    const a=PI*(k+1)/9
    b.egg(k===0||k===7?sun:0x885833,.049*cos(a),-.051+.049*sin(a),.00419,.00211,.00211,.00187,COPPER,7)
 }
 for(let h of [-.091,-.121])b.egg(0xab361d,0,h,.002,.0081,.0081,.0078,FIBRE,9)
 for(let d of pair){
    b.tube(0x9d2217,[[0,-.091,.003],[.011*d,-.113,0],[.014*d,-.152,.004],[.026*d,-.174,0],[.021*d,-.188,.001],
       [0,-.204,.003],[-.021*d,-.188,.002],[-.016*d,-.172,0],[0,-.183,-.002],[.008*d,-.198,-.002],[0,-.227,.001]],
       .00369,21,7,.0029,FIBRE)
    b.tube(0xdc562d,[[d*.008,-.108,.004],[d*.023,-.121,.007],[d*.028,-.139,.005],[0,-.176,.006],[0,-.205,0]],
       .00294,17,6,.00286,FIBRE)
 }
 b.egg(shade,0,-.142,.006,.0196,.021,.014,CELADON,16)
 b.egg(celadon,0,-.142,.016,.016,.0177,.0096,CELADON,15)
 b.egg(ice,0,-.142,.024,.0072,.0079,.0025,CELADON,12)
 b.rod(gilt,[0,-.224,0],[0,-.208,0],.0097,.0082,COPPER,14)
 b.egg(0xd38950,0,-.225,0,.0122,.0059,.0122,COPPER,10)
 const n=b.compact?11:21
 for(let j=0;j<n;j++){
    const a=j/n*tau,r=.019+.0016*sin(j*1.017)
    const x=r*sin(a),z=r*cos(a),q=j%4
    b.tube([0xaf2017,0xdd3b1d,0xe95c27,0x8b271b][q],
       [[x*.41,-.222,z*.41],[x*.64,-.253,z*.664],[x*.71,-.286,z*.759],
        [x,-.32+.015*cos(1.61*j),z+.002]],.0036,9,5,.00167,FIBRE)
 }
}
export function bookPull(w,slide){
 const root=group(slide.o,-pull.x,pull.y,-pull.z),b=new Batch(),t=new Batch()
 b.compact=t.compact=w.compact
 root.name='归鹤记 · 暗门书闩'
 root.rotation.y=PI
 b.frame(0,0,-.177,0,()=>spine(b,.137,.328,.354,15,cinnabar,true))
 const binding=b.draw(root,w.pal.arch)
 const cord=group(root,0,.057,.035)
 knot(t)
 const tassel=t.draw(cord,w.pal.arch)
 binding.name='朱卷';tassel.name='赤绦衔玉'
 const step=(t,age)=>{
    const draw=smooth(age,0,.213)-smooth(age,.534,1.083)
    const turn=smooth(age,.21,.519)*(1-smooth(age,.519,1.491))
    root.position.z=-pull.z-.051*draw
    cord.rotation.x=-.084-.041*sin(2.81*t+.7)-.038*draw+.081*turn
    cord.rotation.z=-.077+.038*sin(1.732*t)+.179*turn*sin(8*age)
 }
 w.actors.push(({t})=>{step(t,w.realm?.elapsed('shelf')??1e4)})
 if(__DEBUG__)w.bookPull={root,binding,tassel,step,slide}
 return root
}
