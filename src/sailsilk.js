// A woven moon, tide and vermilion bird. Drawn once per livery change,
// then pulled across the battens with the same UVs as the curved cloth.
import {T,tau,PI,half,sin,cos,smooth,lerp,abs,min,max,canvasMap,rng} from './base'

const reds=['#591838','#9a2324','#d84820','#f7903d','#6e1720']
const blues=['#101b41','#154763','#1c837f','#68d6b1','#133359']
const night=['#150f2e','#33214b','#73518e','#dd7490','#331b4d']
const gold=['#6c3317','#b7591b','#ea9b32','#ffcf74','#ac3d1f']
const silk=[reds,blues,night,gold]
const scales=['#7c2338','#086064','#36275d','#ba5720']
const border='#ffc266',thread='#ffe28a',bone='#ffebaf',ink='#40192c'
function line(c,p,color,width,fill){
   c.beginPath();c.moveTo(...p[0])
   for(let q of p.slice(1)){
      if(q.length===2)c.lineTo(...q)
      else if(q.length===4)c.quadraticCurveTo(...q)
      else c.bezierCurveTo(...q)
   }
   if(fill){c.fillStyle=fill;c.fill()}
   if(color){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function circle(c,x,y,r,k,l=0){
   c.beginPath();c.arc(x,y,r,0,tau)
   if(l){c.strokeStyle=k;c.lineWidth=l;c.stroke()}
   else{c.fillStyle=k;c.fill()}
}
function crane(c,k){
   c.save();c.translate(508,452);c.scale(.818,.818)
   const color=scales[k]
   for(let d of [-1,1]){
      c.save();c.scale(d,1)
      for(let i=0;i<10;i++){
         const x=237-i*10.97,y=-128+i*23,off=i*1.73
         line(c,[[18,61],[73+off,39,114+off,-119+23*i,x,y],[x-18,57+y,92+off,32+i*6.29,18,78]],bone,1.8,color)
      }
      for(let j=0;j<7;j++){
         let a=44+16*j,z=-41-8*j
         line(c,[[6,73],[53,7,91,z,a+37,z-3.44*j],[112,-45,85,41,6,79]],bone,1.72,color)
      }
      line(c,[[7,72],[32,-55,135,-133,199,-114],[78,-81,104,118,7,72]],color,6,color)
      for(let i=0;i<4;i++)line(c,[[11,48+7*i],[42,11,63,-31-4*i,131,-93+11*i]],border,2.5)
      c.restore()
   }
   for(let i=0;i<5;i++){
      const g=(i-2)*24
      line(c,[[0,51],[g*2,92,g-39,146,g*1.68,214-i*3],[g-91,129,29+g,121,0,51]],bone,3,color)
   }
   // A long neck and crest connect to the broad wing root.
   line(c,[[-16,96],[-62,16,32,-62,9,-122],[-7,-161,44,-176,57,-143],[108,-143],[47,-128],
     [21,-111,55,-24,25,36],[10,68,19,71,10,97]],bone,4,color)
   line(c,[[19,-131],[-19,-164,-46,-177,-64,-181],[-31,-202,33,-184,31,-143]],null,0,color)
   circle(c,39,-145,4.63,bone)
   c.restore()
}
function billow(c,x,y,q,d,k){
   c.save();c.translate(x,y);c.scale(q*d,q)
   const f=scales[k]
   for(let [X,Y,r] of [[32,-2,27],[91,-21,45],[145,1,27]]){
      circle(c,X,Y,r,f);circle(c,X,Y,r,border,2.8)
   }
   line(c,[[-46,22],[17,0,28,-2,44,-2],[75,-16,61,-65,96,-65],
    [133,-65,133,-18,158,-13],[172,-12,175,-4,271,19],[-46,22]],thread,2.51,f)
   line(c,[[10,14],[93,12,66,-43,96,-46],[132,-49,107,2,89,-17],[85,-26,96,-34,104,-27]],border,3)
   line(c,[[-94,32],[149,29],[218,38],[255,38]],thread,2.031)
   c.restore()
}
function mon(c,mark,k){
   if(!mark)return crane(c,k)
   c.lineJoin='round';c.lineCap='round'
   const p=mark.map(([x,y])=>[349+1.266*x,299+1.226*y])
   for(let n=0;n<3;n++)for(let i=0;i<48;i++){
      const w=1.036+.332*sin(PI*i/48+.263)-.067*sin(i)
      line(c,[p[i],p[i+1]],n===0?'#ffc25c':n===1?scales[k]:ink,w*[27,19,8][n])
   }
}
function design(c,k,mark){
   const r=rng(17313+k),pal=silk[k]
   const base=c.createLinearGradient(0,0,140,1024)
   pal.forEach((v,k)=>base.addColorStop([0,.154,.39,.731,1][k],v))
   c.fillStyle=base;c.fillRect(0,0,1024,1024)
   // Embroidered spokes disappear beneath the moon.
   c.save();c.translate(512,459)
   for(let i=0;i<64;i++){
      const m=335+49*sin(i*2.48)
      line(c,[[1,-206],[13,-312,0,-431,12,-m-119],[4,-349,-1,-217,-12,-206]],null,0,'#ffdc872e')
      c.rotate(tau/64)
   }
   c.restore()
   for(let i=0;i<143;i++){
      const x=r(0,1024),y=r(50,754)
      const a=r(1,4.86)
      circle(c,x,y,a,'#ffe88a98')
      if(a>4.235){
         line(c,[[x,y-3*a],[x,y+3*a]],thread,1.64)
         line(c,[[x-2*a,y],[x+2*a,y]],thread,1.64)
      }
   }
   circle(c,512,459,294,border,4)
   circle(c,512,459,286,bone,1.87)
   c.save();c.translate(512,459)
   for(let i=0;i<48;i++){
      line(c,[[0,275],[11,264],[-.4,256],[-11,264],[0,275]],bone,1.83,i%4===1?thread:0)
      c.rotate(tau/48)
   }
   c.restore()
   const sun=c.createRadialGradient(499,428,3,512,459,244)
   sun.addColorStop(0,'#fff4c3');sun.addColorStop(.699,'#ffeab0');sun.addColorStop(1,'#ffc664')
   circle(c,512,459,244,sun);circle(c,512,459,253,bone,3)
   mon(c,mark,k)
   for(const args of [[mark?36:102,222,.873,1],[912,mark?236:344,1.1,-1],[83,525,.817,1],[727,618,1.07,1]])billow(c,...args,k)
   // Stacked wave crests and caps, drawn in broad alternating bands.
   for(let i=0;i<4;i++){
      let ink=i%2===0?'#195355':'#112e40'
      for(let j=-2;j<10;j++){
         let x=j*143-80+(i%2)*72,y=894+i*62-116*Math.cos(x*.0061+i*.316)
         circle(c,x,y,115,ink);circle(c,x,y,115,border,4)
         for(let t=1;t<6;t++)circle(c,x,y,116-t*16,'#72c3a9',2.7)
         circle(c,x,y,23,thread)
      }
   }
   for(let v of [0,1]){
      c.save();if(v){c.translate(1024,1024);c.rotate(PI)}
      c.fillStyle=pal[0];c.fillRect(0,0,1024,60);c.fillRect(0,0,42,1024)
      for(let a of [0,1]){
         c.save()
         if(a){c.transform(0,1,1,0,0,0);c.scale(1,.754)}
         for(let j=0;j<18;j++){
            const x=57*j
            line(c,[[x,38],[x+6,13],[x+45,13],[x+45,37],[x+24,37],[x+24,25],[x+34,25]],thread,4)
         }
         for(let n of [6,47,52,62,81])line(c,[[0,n],[1024,n]],border,n===52?4.3:1.723)
         c.restore()
      }
      c.restore()
   }
   for(let i=0;i<1024;i+=3){
      c.fillStyle=i%2?'#ffe6ba27':'#400c1425'
      c.fillRect(0,i,1024,1);c.fillRect(i,0,1,1024)
   }
   for(let i=0;i<6171;i++){
      c.fillStyle=i%3?'#84211c26':'#fffacf36'
      const x=r(0,1024),y=r(0,1024)
      c.fillRect(x,y,r(1.2,6),r(1,3))
   }
}
export function silks(){
 const map=canvasMap(1024,1024,c=>design(c,0,null))
 map.anisotropy=4
 let last=0,old=null
 function paint(k,mark){
    k=k|0
    if(k<0||k>=silk.length)k=0
    if(k===last&&mark===old)return
    design(map.image.getContext('2d'),k,mark)
    map.needsUpdate=true
    last=k;old=mark
 }
 return {map,paint}
}
