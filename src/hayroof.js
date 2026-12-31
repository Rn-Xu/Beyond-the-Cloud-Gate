// Reed roof. Bundles run from the ridge down the slope. The irregular
// tips are actual cut geometry, stepped in five overlapping courses.
import {T,PI,tau,half,sin,cos,hypot,abs,lerp,min,max,clamp,smooth,vec,col,rng,tint,surface,Batch,GLAZE,WOOD,BARK,WHITE} from './base'
import {pair,gilt,wire,bronze,teal,turn,weld} from './craft'
const dry=0xf8bf61,ochre=0xc98032,root=0x563725,twine=0x533c2a,rush=0x8eae61
const mix=[0xc98336,0xe09a3c,0xf4c676,0xe8a641,0xf1af50,0xeab662,0xb87439,0xe2a560,0xfadb87]
const ridge=1.097,W=2.916,D=2.623
function coord(k,a,t,d=0){
 const p=lerp(W,ridge,t),q=D*(1-t)
 const z=k%2?a*q:q
 const x=k%2?p:a*p
 const curve=a*a
 const y=2.961+t*(1.137+.709*t)+curve*curve*.35*(1-t)**2+.098*(x/W)**2+.03*cos(x*3.958+z*1.88)*(1-t)
 return [(k<2?1:-1)*x,y+d,(k===0||k===3?1:-1)*z]
}
function tie(b,A,B,r,k){
 const axis=vec(...B).sub(vec(...A)),D=axis.length()
 const m=axis.normalize(),x=vec(0,1,0).cross(m).normalize(),y=m.clone().cross(x)
 for(let i=0;i<k;i++){
   let v=(i+.411)/k
   const p=vec(...A).addScaledVector(m,D*v)
   const ring=surface(10,3,(u,t)=>{
      const a=u*tau
      const s=(t-.5)*r*.632,q=r*(1.164+.051*sin(t*PI))
      const h=p.clone().addScaledVector(m,s).addScaledVector(x,cos(a)*q).addScaledVector(y,sin(a)*q)
      return [...h.toArray(),u,t,tint(t<.33?root:0x76512e,.828+.16*cos(a*3))]
   })
   b.add(weld(ring,10),WHITE)
 }
}
export function thatch(b,f){
 const random=rng(1741351)
 const at=(k,u,t,d=0)=>coord(k,u*2-1,t,d)
 for(let k=0;k<4;k++){
   const narrow=k%2
   const N=f.compact?(narrow?46:67):(narrow?69:93)
   const base=surface(16,8,(u,t)=>[...at(k,u,t,-.093),u*3.715,t*2.573],false)
   b.add(base,0xbd7e44,WOOD)
   // A dark soffit keeps the reed layer from being visible through its underside.
   b.add(surface(16,1,(u,v)=>at(k,u,0,-.097-v*.147)),0x865025,WOOD)
   b.add(surface(16,8,(u,t)=>[...at(k,u,t,-.239),u*6.117,t*2.743],true),0xb67036,WOOD)
   const seam=Array.from({length:5},(_,j)=>.034+.192*j)
   for(let j=0;j<5;j++){
      const top=seam[j]+.203,base=seam[j]-.089
      const width=narrow?max(27,Math.floor(N*(1-j*.121))):max(42,Math.floor(N*(1-j*.098)))
      let strips=[]
      for(let m=0;m<=2*width;m++){
         const valley=m%2===0
         const x=random(-.213,.182)
         const color=mix[Math.floor(random(0,mix.length))]
         const delta=valley?random(-.039,.013):random(.016,.041)
         const u=(m+(m===0||m===2*width?0:x))/(2*width)
         strips.push([u,color,delta,random(-.024,.027),random(-.004,.004)])
      }
      const h=surface(2*width,4,(a,v,i,step)=>{
          let [u,c,dy,bias,curl]=strips[i]
          const start=base+bias+.004*sin(13*u+7*j)
          let t=step===0?start+.013:lerp(start,top,(step-1)/3)
          const lift=(step===0?-.095:step===1?.023:step===2?.036:.023)-.057*v+.021*j
          const p=at(k,u+sin(PI*v)*curl,t,lift+dy*(1-v*.511))
          const level=step===0?.42:step===1?.935:step===2?1:step===3?.819:.739
          return [...p,a,v,tint(c,level*(i%2?1:.772))]
      })
      f.add(h,WHITE)
      for(let j1=0;j1<width;j1++){
          // Fine individual unbound straws extending beyond the layered skirt.
          if(f.compact&&j1%2)continue
          const [u,c,,bias]=strips[2*j1+1]
          const v=base+bias,vary=random(-.009,.009)
          const from=at(k,u+vary,v+.103,.039+.016*j)
          const tip=at(k,u,v-random(.014,.043),random(.021,.067)+j*.014)
          f.rod(c,from,tip,.0078,.0024,0,4)
      }
   }
   // Bent bamboo rafters carry the load to the timber. Underside cross-tying.
   for(let j=1;j<(narrow?8:10);j++){
      const u=j/(narrow?8:10)
      const pole=Array.from({length:6},(_,i)=>at(k,u,i*.193,-.257))
      f.tube(j%2?0x835133:0x623f26,pole,.039,7,6,.026,WOOD)
      const end=at(k,u,0,-.257)
      f.egg(0xecbd7c,...end,.043,.042,.044,0,7)
   }
   const edge=Array.from({length:18},(_,i)=>at(k,i/17,.091,-.327))
   f.tube(0x6b472a,edge,.073,21,7,.073,WOOD)
   for(let t of [.28,.537,.79]){
      const row=Array.from({length:17},(_,i)=>at(k,i/16,t,.148))
      f.tube(t===.537?0x997036:0x704823,row,.022,18,6,.023)
   }
 }
 // Lashed ridge pole and the four independent hip caps.
 for(let d of pair){
   const k=d===1?0:2
   for(let a of pair){
      const path=Array.from({length:14},(_,i)=>coord(k,a,i/13,.106))
      b.tube(0xc28a41,path,.126,14,10,.093,WOOD)
      f.tube(rush,path.map(([x,y,z])=>[x,y+.093,z]),.046,14,6,.037)
      for(let j=0;j<6;j++){
         const v=(j+.47)/6
         tie(f,coord(k,a,v-.007,.109),coord(k,a,v+.006,.109),.116-.024*v,1)
      }
   }
 }
 const ridgeY=4.956
 b.rod(0x995220,[-1.612,ridgeY,0],[1.612,ridgeY,0],.116,.116,WOOD,10)
 for(let i=-3;i<=3;i++){
   const x=i*.468
   tie(f,[x-.081,ridgeY,0],[x+.081,ridgeY,0],.114,2)
 }
 for(let d of pair){
    f.rod(0x59341f,[1.509*d,ridgeY,0],[1.648*d,ridgeY,0],.128,.098,0,13)
    f.rod(0xe9ad59,[1.646*d,ridgeY,0],[1.666*d,ridgeY,0],.087,.089,0,11)
    f.rod(0x412524,[1.66*d,ridgeY,0],[1.669*d,ridgeY,0],.056,.052,0,10)
    for(let z of pair){
       const A=[d*1.311,4.598,-z*.293],B=[d*1.417,5.223,z*.267]
       b.rod(0x78461e,A,B,.057,.059,WOOD,9)
       tie(f,A,B,.056,3)
    }
 }
}
