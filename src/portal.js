import {PI,tau,half,sin,cos,abs,sqrt,lerp,clamp,min,max,rng,tint,surface,WHITE,PAVE,STONE,Batch} from './base'
import {wire,gilt,bronze,teal,malachite,cream,pair,leafRelief,flourish,lotusBoss,jewel,fine} from './craft'
import {plaque} from './insignia'
const dark=0x102d3f,enamel=0x0e6c74,light=0x7ffbef,stone=0xede4c8
// Recessed radial voussoirs. The end faces, bevels and opening use the same
// 10.75 metre datum as the passage, so that no rectangular corner breaks
// through an adjacent stone, even when seen from inside the arch.
export function moonFace(s,cy,d,R){
 const {b,w,p,l}=s
 const at=(a,r,h)=>[r*sin(a),cy+r*cos(a),d*(11.53+h)]
 const steps=48,rand=rng(7193),pitch=tau/steps
 const section=[[R+.024,-.41],[R+.004,.413],[R+.089,.512],[R+1.941,.512],[R+2.026,.423],[R+2.026,-.418],[R+.024,-.41]]
 for(let i=0;i<steps;i++){
   const a=tau*i/steps,k=rand(.806,1.132),c=tint(stone,k)
   b.add(surface(4,section.length-1,(u,v,m,j)=>{
      const [r,h]=section[j],q=a+(u-.5)*(pitch-.0016)
      return [...at(q,r,h),(.22+i*.37)+u*.362,r*.18,tint(c,(m===0||m===4?.798:1)*(j===2?1.104:.928))]
   }),WHITE,PAVE)
   for(const sign of pair){
     const u=a+pitch*.492*sign
     b.add(surface(3,2,(v,t)=>[...at(u,lerp(R+.028,R+2.013,v),lerp(-.39,.472,t)),v,t]),0x7a6452,PAVE)
   }
 }
 const band=(rows,n=160)=>b.add(surface(n,rows.length-1,(u,v,j,k)=>{
    const [r,h,c]=rows[k];return [...at(tau*u,r,h),u,v,c]
 }),WHITE)
 band([[10.591,.202,bronze],[10.603,.48,teal],[10.696,.585,gilt],[10.831,.606,wire],[10.872,.57,bronze],
   [11.035,.528,malachite],[11.081,.599,gilt],[11.136,.59,wire],[11.171,.506,bronze]])
 band([[12.331,.503,bronze],[12.378,.573,wire],[12.479,.581,gilt],[12.514,.525,malachite],[12.681,.593,enamel],
   [12.733,.725,wire],[12.842,.726,gilt],[12.941,.6,bronze],[13.027,.32,malachite],[13.055,-.26,dark]])
 for(const [r,h,R0,c] of [[10.925,.561,.021,light],[11.237,.543,.031,bronze],[12.282,.542,.033,gilt],[12.557,.591,.024,teal]]){
    const t=c===light?l:b;t.ring(c,0,cy,d*(11.53+h),r,R0,0,0,0,144,5)
 }
 for(let i=0;i<steps;i++){
   const a=i*pitch,r=11.764
   const pt=(u,v,h)=>at(a+u/r,r+v,.53+h)
   if(i%6===0){
     const [x,y,z]=at(a,r,.563)
     b.rod(malachite,at(a,r,.501),at(a,r,.674),.749,.694,0,12)
     b.ring(gilt,x,y,d*12.218,.684,.051,0,0,0,32,7)
     b.ring(wire,x,y,d*12.249,.548,.024,0,0,0,32,6)
     lotusBoss(b,x,y,d*12.216,.49,d<0?PI:0,8)
     for(let j=0;j<12;j++){
       const q=tau*j/12
       l.egg(j%3?0xffdc82:light,...pt(.616*sin(q),.616*cos(q),.194),.038,.038,.036,0,6)
     }
     if(i===0||i===24)continue
     for(const q of pair)fine(b,f=>{
       flourish(f,(x,y,h)=>pt(q*x*1.89,.811+.611*y,h+.059),.048,gilt)
     })
   }else{
     const q=i%3===0
     for(const dir of pair){
        leafRelief(b,pt,[0,0],[dir*.704,.016],.238,[0x1b7376,0x184551,gilt],0,7,.052)
        b.tube(0xc98c48,[[0,.318],[.181,.204],[.357,.242],[.701,.027]].map(([x,y])=>pt(dir*x,y,.039)),.029,7,4,.014)
        b.tube(0x9f662e,[[0,-.318],[.181,-.204],[.357,-.242],[.701,-.027]].map(([x,y])=>pt(dir*x,y,.039)),.029,7,4,.014)
     }
     b.box(bronze,...at(a,r,.611),q?.523:.33,q?.523:.33,.128,0,0,0,-a+PI/4)
     b.box(gilt,...at(a,r,.69),q?.437:.258,q?.437:.258,.061,0,0,0,-a+PI/4)
     b.box(malachite,...at(a,r,.731),q?.339:.192,q?.339:.192,.052,0,0,0,-a+PI/4)
     l.box(q?light:wire,...at(a,r,.769),q?.157:.091,q?.157:.091,.051,0,0,0,-a+PI/4)
   }
 }
 // Flying crest of interlocking kingfisher feathers. The metal follows
 // the outside face of the arch, never across the flight corridor.
 for(const side of pair){
   for(let k=0;k<3;k++){
     const map=(u,v,h)=>at(side*(.074+u*(.704-.12*k)),12.775+v*(1.927+.174*k)+.156*k,.325+.136*k+h)
     leafRelief(b,map,[.014,.03],[.988,1.106],.149,[teal,malachite,gilt],.263,18,.13)
     const path=Array.from({length:18},(_,j)=>{
       const u=j/17
       return map(.014+.974*u,.03+1.076*u-.172*sin(PI*u),.092)
     })
     b.tube(k===2?wire:gilt,path,.074,21,5,.007)
   }
   const pt=(u,v,h)=>at(side*(.084+u*.358),13.27+v*2.36,.516+h)
   b.tube(gilt,[[.018,.167],[.118,.164],[.272,.457],[.594,.404],[.808,.71],[.933,.732],[.991,1]].map(([u,v])=>pt(u,v,.063)),.107,23,7,.009)
 }
 plaque(s,0,cy+14.706,d*12.662,'天门',1.762,3.376,d===1?0:PI,true)
 // Carved backing returns to the cliff. It also supports the central tablet.
 b.box(0x3a5250,0,cy+14.551,d*11.021,2.149,3.505,2.742,STONE,0,0,0,.81,1)
 b.box(gilt,0,cy+16.427,d*12.47,2.319,.168,.779)
 b.box(malachite,0,cy+16.574,d*12.401,2.544,.168,.921)
 for(const sg of pair)b.egg(wire,sg*1.082,cy+16.721,d*12.493,.097,.222,.092,0,10)
}
export function innerVault(s,cy,R){
 const {b,l,p,w}=s
 const radius=z=>R+1.423*cos(z*half/11.558)
 const on=(a,z,k)=>[(radius(z)-k)*sin(a),cy+(radius(z)-k)*cos(a),z]
 for(let j=-2;j<=2;j++){
   const z=j*4.27,r=radius(z)
   const w0=j===0?.546:.32
   const section=[[-1,-.082,bronze],[-1,.093,bronze],[-.813,.207,gilt],[-.693,.218,wire],[-.601,.177,teal],
     [0,.231,malachite],[.601,.177,teal],[.693,.218,wire],[.813,.207,gilt],[1,.093,bronze],[1,-.082,bronze]]
   b.add(surface(128,section.length-1,(u,v,i,k)=>{
      const [q,h,c]=section[k]
      return [...on(u*tau,z+w0*q,h),u,v,c]
   }),WHITE)
   l.ring(j===0?light:0xffcb78,0,cy,z,r-.246,j===0?.034:.014,0,0,0,144,5)
   for(let i=0;i<24;i++){
     const a=tau*i/24
     b.rod(gilt,on(a,z,.217),on(a,z,.361),w0*.54,w0*.26,0,6)
     l.egg(i%2?0xffcd76:light,...on(a,z,.369),w0*.181,w0*.181,w0*.181,0,7)
   }
 }
 for(let i=0;i<24;i++){
    const a=i*tau/24
    const trace=(off,k)=>Array.from({length:23},(_,j)=>on(a+off,(j-11)*1.033,k))
    b.tube(malachite,trace(0,.018),i%3?.059:.119,30,6)
    b.tube(gilt,trace(0,i%3?.078:.123),i%3?.017:.034,30,5)
    if(i%3===0)for(let side of pair){
       fine(b,f=>{
          for(const z of [-6.412,-2.172,2.172,6.412]){
             const map=(u,v,h)=>on(a+side*(.012+u*.083),z+v,.088+h)
             leafRelief(f,map,[0,-1.51],[0,1.51],.116,[enamel,malachite,wire],.231,16,.041)
             const outer=[[0,-1.48],[.221,-1.012],[.664,-.598],[.86,.122],[.63,.742],[.15,1.121],[0,1.502]]
             f.tube(gilt,outer.map(([x,y])=>map(x,y,.051)),.031,16,5,.015)
             for(let q of pair)f.tube(wire,[[.069,1.21],[.487,.682],[.462,.36],[.79,.051],[1.028,.168],[.916,.46]].map(([u,v])=>map(u,v*q,.083)),.023,14,4,.007)
             const gem=map(.66,0,.13)
             l.egg(0x73deda,...gem,.074,.071,.077,0,7)
          }
       })
    }
 }
}
