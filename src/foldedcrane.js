// Folded rather than feathered. The vermilion seals and gold rulings are
// evaluated on each wing's own crease field before the joint is animated.
import {T,Batch,tau,PI,half,sin,cos,pow,smooth,lerp,min,max,abs,sqrt,vec,col,group,mesh,lit,glow,surface,tint,WHITE} from './base'
import {pair,weld} from './craft'
import {axle} from './shapedwood'
const paper=0xffedbe,milk=0xfff6d7,wheat=0xe1b260,shadow=0xb08e59,bronze=0xbf8243,night=0x17323a
const ink=0x214854,slate=0x35575b,vermilion=0xc13217,amber=0xe7a640,red=0xb8261c
const ivory=[0xfff6df,0xfde7b3,0xe4bf82,0xdba666,0xfcefca,0xf3deaf]
function creases(b,L,P,colors,n=6){
 const g=surface(n,P.length-1,(u,v,i,j)=>{
     const [x,y,z,r,s,a,c=colors]=P[j],t=tau*u,w=cos(t)*s
     const q=i%n
     return [x+r*sin(t),y+w*cos(a),z+w*sin(a),u,L*v,c[q%c.length]]
 },true)
 delete g.gridSize;b.add(weld(g,n),WHITE)
}
function foldedBody(b){
 // Shared vertices close the breast, back, tail and underside. Strong
 // straight ridges and two softer folds replace open triangular edges.
 const under=[0xe6ba7d,0xdab976,0xb3864c,0x7f5842,0xd2ab6f,0xe1c090]
 creases(b,1.178,[
    [0,.417,-.837,.0014,.0018,.568,under],
    [0,.331,-.704,.016,.027,.504],
    [0,.155,-.4,.047,.079,.359],
    [0,.065,-.263,.072,.114,.16],
    [0,.019,-.137,.151,.122,.083],
    [0,.023,.017,.163,.142,-.116],
    [0,.032,.137,.124,.103,-.156],
    [0,.068,.224,.071,.074,-.267],
    [0,.087,.267,.003,.008,-.45,under]],ivory)
 for(let d of pair){
   b.tube(bronze,[[0,.417,-.835],[.016*d,.344,-.711],[.043*d,.187,-.402],[.063*d,.121,-.272]],.0021,10,5,.0033)
   if(d===1)b.tube(0xb18d59,[[0,.331,-.651],[0,.223,-.373],[0,.172,-.254],[0,.167,-.019]],.00264,9,5,.0027)
 }
 // The folded neck has six flanks, a red cap and an ink-black double beak.
 const silk=[milk,wheat,0xefcf87,0xc58641,paper,0xffefc1]
 creases(b,.66,[[0,.06,.188,.066,.061,-1.14],[0,.134,.225,.063,.063,-1.21],
   [0,.345,.319,.039,.047,-1.13],[0,.514,.403,.028,.052,-1.04],
   [0,.561,.439,.048,.061,-.433],[0,.565,.491,.055,.056,.041],
   [0,.549,.533,.035,.031,.316],[0,.534,.559,.0031,.0069,.513]],silk)
 creases(b,.257,[[0,.548,.517,.034,.027,.198],[0,.542,.56,.026,.024,.272],
   [0,.482,.723,.004,.003,.355],[0,.478,.742,.00091,.00071,.381]],[slate,night,0x17252b,0xb7753a,ink,slate])
 creases(b,.12,[[0,.594,.43,.0016,.0029,-.31],[0,.607,.455,.033,.017,-.221],
    [0,.613,.482,.036,.011,.135],[0,.603,.512,.021,.005,.313],[0,.585,.528,.003,.004,.341]],
    [0xe26d34,0xd2471e,red,0x8c2b16,red,vermilion])
 for(let d of pair){
    b.egg(0x8d6033,d*.044,.569,.49,.0053,.0181,.0171,0,10)
    b.egg(0x19272f,d*.048,.571,.49,.0067,.013,.013,0,10)
    b.egg(milk,d*.053,.575,.495,.0024,.0046,.005,0,8)
    b.tube(amber,[[d*.057,.113,.205],[d*.035,.342,.301],[d*.024,.506,.379],[d*.03,.553,.399]],.0034,10,5,.00229)
 }
}
function letterWings(b,d,small){
 const crease=(u,v,raise=0)=>{
    const ridge=v<.33?.114*v/.33:v<.678?.114-.131*(v-.33)/.348:.058*(v-.678)/.322-.017
    const wave=.0031*sin(17*v+4.27*u)*sin(PI*u)
    const y=(1.-u)*(ridge*(.321+.763*sin(2.331*u))-.017)+u*.119+raise+wave
    const w=.511*(1-.998*u)+.145*sin(PI*u)
    const z=.214-.691*u-w*v
    return [d*u*.862,y,z]
 }
 const n=small?23:36,m=small?13:21
 const g=surface(n,m,(u,v)=>{
    const s=smooth(u+.074*cos(v*3.1),.811,.881),trim=smooth(v,.753,.811)
    const C=col(v<.327?milk:paper).lerp(col(0xd8c08b),smooth(v,.417,.648))
    C.lerp(col(ink),s).lerp(col(night),trim*.891)
    return [...crease(u,v),u,v,C.multiplyScalar(.832+.193*sin(8.7*v+u))]
 },d<0)
 delete g.gridSize;b.add(g,WHITE)
 const row=(c,p,q,h=.0019,r=.0034,n=22)=>{
    const g=surface(n,2,(u,v)=>{
       const x=lerp(p[0],q[0],u),y=lerp(p[1],q[1],u)-.036*sin(PI*u)
       return [...crease(x,y+r*(2*v-1),h+.00032*sin(v*PI)),u,v,c]
    },d<0)
    delete g.gridSize;b.add(g,WHITE)
 }
 row(amber,[.012,.063],[.969,.063],.00231,.0123)
 row(0xd8903a,[.017,.706],[.944,.715],.00179,.018)
 row(milk,[.047,.763],[.942,.779],.0014,.0063)
 row(amber,[.091,.904],[.982,.955],.0012,.0081)
 for(let side of pair){
   const disc=surface(26,8,(u,v)=>{
     const a=u*tau,x=.418+.064*sin(a)*v,z=.496+.107*cos(a)*v
     return [...crease(x,z,.0021*side),u,v,v>.91?wheat:v>.743?red:vermilion]
   },d>0)
   delete disc.gridSize;b.add(weld(disc,26),WHITE)
 }
 // Fine rule along the leading edge is integral with the paper fold.
 const points=Array.from({length:15},(_,i)=>crease(i/14,0))
 b.tube(0xd6a356,points,.00416,21,6,.00092)
}
function letterPouch(b){
 b.tube(red,[[0,0,0],[.006,-.091,0],[-.002,-.117,0],[0,-.163,-.003]],.0068,9,6,.0048)
 b.egg(wheat,.001,-.102,0,.017,.018,.016,0,10)
 for(let d of pair){
    b.frame(.012*d,-.191,0,PI*d*.5,()=>{
       b.box(paper,0,0,0,.112,.072,.012)
       for(let k of pair)b.rod(0xc28549,[k*.053,.033,.007],[0,-.006,.007],.00227,.00187,0,6)
       b.egg(red,0,-.007,.009,.011,.011,.0036,0,11)
    })
    b.tube(red,[[0,-.131,0],[d*.02,-.154,0],[d*.021,-.204,0],[d*.009,-.234,0],[0,-.244,0]],.00413,12,6,.0039)
 }
 b.egg(ink,0,-.251,0,.016,.013,.016,0,12)
 b.egg(0x7ed8bc,0,-.274,0,.024,.024,.024,0,14)
 b.egg(0xe7ac53,0,-.294,0,.017,.0078,.017,0,11)
 for(let i=0;i<11;i++){
   const a=tau*i/11,q=.0149
   b.tube([red,vermilion,0xe56a26][i%3],[[0,-.297,0],[q*.6*sin(a),-.315,q*.6*cos(a)],[q*sin(a),-.368+.011*cos(3*a),q*cos(a)]],.0041,6,5,.00181)
 }
}
export function foldedCrane(w){
 const root=group(w.scene),b=new Batch(),wings=[]
 root.name='衔书 · 纸鹤'
 const mat=lit(0xb9cce2,{vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x322319,emissive:0x8a5c40,emissiveIntensity:.075,flatShading:true})
 foldedBody(b)
 const body=b.draw(root,mat)
 body.name='折首 · 丹顶'
 for(const d of pair){
   const k=new Batch(),pivot=group(root,.091*d,.041,-.043)
   pivot.name=d===1?'朱印右翅':'朱印左翅'
   letterWings(k,d,w.compact)
   k.draw(pivot,mat);wings.push({pivot,d})
 }
 const sachet=group(root,0,-.031,-.064),t=new Batch()
 sachet.name='衔书 · 信筒'
 letterPouch(t);t.draw(sachet,mat)
 return {root,sachet,body,wings}
}
export function paperBird(w){
 const bird=foldedCrane(w)
 bird.halo=glow(bird.root,w.maps.glow,0xffbe5a,0,0,0,.82,.31)
 return bird
}
