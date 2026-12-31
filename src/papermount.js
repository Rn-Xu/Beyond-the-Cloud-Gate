// A suspended handscroll with turned inkstones as rollers, a double silk
// backing and figured mounting. World metres. Reduced model uses the same
// vertex buffers; the seals are the same size relative to the mountains.
import {T,PI,half,tau,abs,hypot,max,min,sin,cos,lerp,smooth,sqrt,col,rng,tint,surface,Batch,vec,WHITE,GOLD,WOOD,GLAZE} from './base'
import {pair,gilt,cream,teal,bronze,wire,malachite,turn,weld,flourish,lotusBoss,leafRelief} from './craft'
export const album={x:32.813,y:10.774,z:92.485,sx:19.437,sz:13.316,sw:.0316,site:-7}
export const writing={x:-2.474,z:-1.772,y:.941}
const lacquer=0x902d27,edge=0xe59743,cyan=0x319392,lapis=0x24456b,ink=0x133147
export function paperBand(b,f){
 const {sx:X,sz:Z}=album
 // Laid paper, very slightly turned up at both rolled ends. Every blue
 // border is sewn onto the back; the gold rings stand proud of the axis.
 b.box(0x194955,0,-.179,0,X*2,.247,Z*2)
 b.box(0xe5a350,0,-.098,0,X*2+.026,.069,Z*2+.048)
 b.add(surface(62,26,(u,v)=>{
   const x=(2*u-1)*X,z=(1-2*v)*Z
   const y=.188*smooth(abs(x),X-1.772,X)
   const c=col(0xfbe9ba).lerp(col(0xc28b57),.224*smooth(abs(z),Z-1.395,Z)+.12*sin(x*2.79+cos(z*2.5))**2)
   return [x,y,z,u,v,c]
 }),WHITE)
 for(let d of pair){
   b.box(teal,0,-.092,d*(Z-.505),X*2,.203,1.027)
   b.box(wire,0,-.115,d*(Z+.003),X*2,.178,.073)
   b.box(malachite,0,-.076,d*(Z-.856),X*2,.193,.291)
   for(let z of [.097,.663,.973,1.126]){
      f.box(z===.663?edge:wire,0,.021,d*(Z-z),X*2,.016,z===.663?.081:.036)
   }
   for(let k=-21;k<=21;k++){
     if(abs(k)<=2)continue
     const x=.842*k,z=d*(Z-.411)
     f.box(k%2?gilt:cyan,x,.022,z,.264,.011,.264,0,0,PI/4)
     f.box(k%2?lapis:ink,x,.028,z,.183,.011,.183,0,0,PI/4)
     for(let v of pair)f.box(0xffc46f,x+.205*v,.027,z,.192,.015,.036)
   }
   // Scroll axle in +Z. A closed cylinder is only the low-poly stand-in
   // inside the wound silk. The shoulders and caps are turned profiles.
   const x=d*(X+.476)
   const axis=(l,r=1)=>[x,.624,l]
   b.rod(0xe4bb78,axis(-Z-.024),axis(Z+.024),.926,.926,0,32)
   for(let sign of pair){
      const point=(q,r,h=0)=>[x+sin(q)*r,.624+cos(q)*r,sign*(Z+h)]
      const profile=[[-.138,.933,edge],[-.034,.953,wire],[.01,.975,gilt],[.101,.992,bronze],
        [.146,.949,gilt],[.191,.826,0x273e49],[.215,.753,0x1e5962],[.252,.687,gilt],
        [.272,.544,0x1c4957],[.314,.51,0x153544],[.952,.487,teal],[1.052,.617,gilt],
        [1.121,.617,wire],[1.157,.531,bronze],[1.33,.454,0x226b6e],[1.54,.091,0x64ccac],[1.554,.001,gilt]]
      b.add(weld(surface(28,profile.length-1,(u,v,i,j)=>{
          const [h,r,c]=profile[j]
          return [...point(tau*u,r,h),u,v,c]
      },sign>0),28),WHITE)
      for(let p=0;p<8;p++){
         const U=u=>point((p+u)*tau/8,.513,.651)
         f.rod(gilt,point(p*tau/8,.512,.311),point(p*tau/8,.497,.947),.038,.02,0,6)
         f.egg(wire,...U(.5),.075,.069,.067,0,6)
      }
      for(let q of [0,.431,1.243,1.338,2.02,3.264,3.366]){
         f.ring(q===.431?teal:edge,x,.624,sign*(Z-q),.93,.056,0,0,0,32,5)
      }
   }
   for(let k=-7;k<=7;k++){
      for(let turn of pair){
        const z=k*1.232
        const point=(u,v)=>[x+.933*sin(u),.624+.933*cos(u),z+turn*v]
        f.tube(0xd08c46,[point(-.612,.015),point(-.313,.252),point(.071,.347),point(.214,.274),point(.11,.153),point(.012,.16)],.024,10,5,.009)
      }
   }
 }
 for(let d of pair){
   f.box(gilt,0,-.304,d*12.742,2*X,.037,.113)
   f.box(cyan,0,-.303,d*12.226,2*X,.028,.152)
   f.box(edge,d*17.56,-.301,0,.115,.027,Z*2)
   f.box(lapis,d*17.172,-.307,0,.377,.029,Z*2)
   for(let i=-2;i<=2;i++)for(let sign of pair){
      flourish(f,(u,v,l)=>[d*(16.971-7.113*u),-.324-l,i*5.093+sign*6.131*v],.087,edge,wire)
   }
 }
 for(let r of [6.212,6.568,6.873,7.231])f.ring(r===6.873?teal:gilt,0,-.334,0,r,.069,half,0,0,80,6)
 for(let i=0;i<15;i++){
    const a=i*tau/15
    const map=(u,v,k)=>[u*sin(a)+v*cos(a),-.409-k,u*cos(a)-v*sin(a)]
    leafRelief(f,map,[.621,0],[5.841,.141],.843,[gilt,teal,wire],-.527,12,.267)
    leafRelief(f,map,[3.017,.662],[5.846,1.937],.461,[cyan,lapis,0xe7c580],.178,11,.218)
 }
 f.egg(bronze,0,-.36,0,1.11,.202,1.11,0,21)
 f.egg(0x57cbb3,0,-.474,0,.807,.363,.807,GLAZE,23)
}
