import {PI,half,tau,sin,cos,abs,lerp,group,surface,tint,glow,Batch,WHITE} from './base'
import {glaze,ramp} from './carving'

const gilt=0xe9a23b,cream=0xffdf8d,bronze=0x995622,aqua=0x2f867f,deep=0x123a45,
  light=0xfff4c2,vermilion=0xf16a71,centerZ=-1.316,sides=[-1,1]

function vessel(base,w){
 const cup=new Batch(),gold=glaze(w,1)
 for(const [y,h,r,R,c] of [
  [.355,.116,.753,.742,bronze],[.429,.068,.781,.753,gilt],[.542,.185,.706,.533,deep],
  [.655,.122,.533,.739,aqua],[.777,.169,.675,.885,deep],[.872,.066,.889,.837,gilt]
 ])cup.cyl(c,0,y,0,r,h,R,0,56)
 for(let [y,r,t,c] of [[.322,.754,.021,gilt],[.409,.77,.031,cream],[.46,.723,.018,bronze],
  [.568,.606,.032,gilt],[.602,.565,.019,cream],[.674,.658,.021,gilt],[.705,.732,.031,cream],
  [.831,.852,.017,gilt],[.883,.874,.022,cream]])cup.ring(c,0,y,0,r,t,half,0,0,60,6)
 for(let i=0;i<20;i++)cup.frame(0,0,0,tau*i/20,b=>{
   b.egg(gilt,0,.51,.661,.057,.059,.035,0,7,.825)
   b.box(gilt,0,.768,.796,.103,.103,.052,0,.824,0,PI/4)
   b.box(aqua,0,.769,.808,.068,.068,.058,0,.824,0,PI/4)
   for(const d of sides)b.rod(gilt,[0,.716,.743],[d*.128,.816,.835],.014,.009,0,5)
 })
 const o=cup.draw(base,gold);o.name='Lotus • cloisonné foot'
 const sepals=new Batch()
 for(let i=0;i<12;i++)sepals.frame(0,.805,0,tau*i/12+.23,b=>{
   b.add(surface(10,8,(u,v)=>{
    const p=u*2-1,r=.666+.351*v
    const a=p*.265*(.91-.885*v**3)
    const y=.215*v**2-.045*sin(PI*v)+.051*p*p*(1-v)
    return [r*sin(a),y,r*cos(a),u,v,abs(p)>.92||v>.94?gilt:tint(aqua,.47+v*.73)]
   },true),WHITE)
   b.tube(gilt,[[0,0,.68],[0,-.017,.765],[0,.023,.847],[0,.092,.94],[0,.215,1.017]],.009,8,5,.003)
 })
 sepals.draw(base,glaze(w,0)).name='Lotus • jade sepals'
}

function petals(parent,w){
 const rings=[],silk=glaze(w,2)
 // A shallow centre keel and rolled margins give each petal a different
 // highlight as the visitor circles it. All joints stay inside the calyx.
 for(let [layer,n,r,h,offset] of [[0,13,1.283,.469,.132],[1,11,1.023,.831,.39],[2,9,.703,1.017,0]]){
   const petals=new Batch(),blush=ramp(layer===0?[0xa82252,0xe15479,0xfe8f97,0xffbdac,0xe63361]:
     layer===1?[0xc12943,0xf98688,0xffc5aa,0xffd6cc,0xef6384]:[0xf48142,0xffcf84,0xffefc3,0xfff2d7,0xff9a98])
   for(let j=0;j<n;j++)petals.frame(0,0,0,tau*j/n+offset,b=>{
     const tall=h*(1+.075*sin(j*9.123+layer)),reach=r*(1+.043*sin(j*2.781))
     const point=(p,v)=>{
       const k=sin(PI*v),side=p*p
       const breadth=(.049+.339*k**.719)*(1-v**7)*[1,.923,.791][layer]
       const x=p*breadth+.072*sin(j*7+layer)*v*v
       const z=lerp(.26-.049*layer,reach,v**.78)+.08*k+(.051*layer)*k-.102*side*k
       const y=tall*(.16*v+.84*v*v)+.126*k*side+.024*k*cos(p*PI*3)-.017*side*v*v*(1-v)
       return [x,y,z]
     }
     b.add(surface(16,17,(u,v)=>{
        const p=2*u-1,g=.762+.331*v+.164*(1-abs(p))+.087*cos(PI*p*5)
        const c=blush(v**1.22,g).lerp(tint(vermilion),.54*abs(p)**4)
        return [...point(p,v),u,v,c]
     },true),WHITE)
     for(let d of sides){
       const rim=Array.from({length:12},(_,i)=>point(d,i/11))
       b.tube(0xffc574,rim,.009,14,4,.004)
     }
     const rib=Array.from({length:9},(_,i)=>point(0,i/8))
     b.tube(0xffdf9c,rib.map(([x,y,z])=>[x,y-.005,z+.006]),.008,12,4,.002)
   })
   let ring=petals.draw(parent,silk)
   ring.position.y=.864+.049*layer;ring.name='Petal whorl '+(layer+1)
   rings.push(ring)
 }
 return rings
}
function heart(parent,w){
 const b=new Batch(),pollen=new Batch()
 b.cyl(gilt,0,1.183,0,.159,.678,.261)
 b.egg(cream,0,1.537,0,.261,.071,.26,0,22)
 for(let j=0;j<30;j++){
   const a=j*tau/30,r=j%2?.382:.312,h=1.669+.042*cos(j*4.337)
   b.frame(0,0,0,a,b=>{
     b.tube(gilt,[[0,1.143,.147],[0,1.445,r*.787],[0,h,r]],.016,6,5,.011)
   })
   pollen.egg(cream,r*sin(a),h,r*cos(a),.024,.044,.024,0,6)
 }
 b.draw(parent,glaze(w,1)).name='Lotus • stamens'
 pollen.draw(parent,w.pal.light).name='Lotus • pollen'
 const body=group(parent),stone=new Batch(),spine=new Batch()
 const paint=ramp([0xf8974e,0xfcb44a,0xffdf87,0xfff4d2,0xffedb8])
 stone.add(surface(32,24,(u,v)=>{
   const a=u*tau,r=.193*sin(PI*v)**.735*(1.381-.812*v)
   return [sin(a)*r,.528*v-.237,cos(a)*r,u,v,paint(v,.926+.124*cos(a*8))]
 }),WHITE)
 stone.draw(body,w.pal.light).name='Lotus • dew'
 spine.ring(gilt,0,-.046,0,.199,.011,half,0,0,36,5)
 for(const d of sides)spine.frame(0,0,0,d*PI*.25,b=>{
   for(let k of sides)b.tube(cream,[[0,-.249,0],[0,-.176,.16*k],[0,-.062,.203*k],[0,.048,.174*k],[0,.156,.105*k]],.012,10,5,.005)
 })
 spine.egg(cream,0,-.251,0,.055,.09,.055)
 spine.draw(body,glaze(w,1)).name='Lotus • filigree'
 return body
}
export function lotusSeal(w,s,shrine){
 const base=group(s.p,0,0,centerZ)
 vessel(base,w)
 const rings=petals(base,w),pearl=heart(base,w)
 const glint=glow(pearl,w.maps.glow,0xffda71,0,0,0,1.171,.572)
 const seal=shrine(w,2,s.p,0,2.108,centerZ,0xffa87c,(o,t,dt,pulse)=>{
    for(let i=0;i<rings.length;i++){
      const v=pulse*(.126+i*.106)+sin(t*1.37-i*.446)*.014
      rings[i].scale.set(1+v,1-.908*v,1+v)
      rings[i].rotation.y=.025*sin(t*.982-.77*i)+.142*v
    }
    pearl.position.y=2.097+.073*sin(t*1.693)+pulse*.837
    pearl.rotation.y=t*.724+pulse*1.806
    o.aura.position.y=pearl.position.y-2.108
    o.aura.material.opacity=.233+pulse*.24
    glint.material.opacity=.644+sin(t*3.26)*.108+pulse*.163
 })
 seal.circle.visible=false
 s.solid(0,.217,centerZ,1.472,1.849,1.472,true,1.392)
 if(__DEBUG__)w.flowerProps={base,rings,pearl,seal}
}
