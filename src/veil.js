// Two draw-curtains with fixed fold counts. The tied and relaxed shapes
// share a seam layout. Cords and trim move with the silk, not a rigid rail.
import {PI,tau,sin,cos,sqrt,pow,lerp,abs,clamp,smooth,vec,col,tint,mesh,surface,Batch,GLAZE,WHITE} from './base'
import {gilt,wire,bronze,teal,pair,turn,lotusBoss} from './craft'
const hemp=0xffcf88,carmine=0xd13c2b,turquoise=0x199395
const gathers=(v)=>Math.exp(-((v-.668)**2)/.037)
function forward(b,side,amount,N){
 const shape=(u,v,d=0)=>{
    const knot=gathers(v)
    const p=sin(v*PI),wave=u*6*tau+.83*sin(v*5+u*2+.137*side)*p
    const over=cos(wave)*.45+.43
    const a=.16+.342*pow(p,1.741)+.088*knot+.062*v*v
    const part=.865+.291*sqrt(clamp(p))-.051*v
    const edge=lerp(a,part,amount)
    const x=(1.337-(1.337-edge)*u)
    const y=2.593-(2.174-.218*amount-.079*p)*v+.212*(1-u)*v**5+.021*over*v
    const z=.982+.113*p+.031*v*v+.018*amount*p+(.047-.031*knot)*(over*2-1)+d
    return [side*x,y,z]
 }
 b.add(surface(N,31,(u,v)=>{
   const thread=u>.945||u<.028||v>.977
   const c=col(thread?hemp:turquoise)
   if(!thread)c.lerp(col(v>.917?0xb8ede5:0x124263),.61+.374*cos(3.94*v))
   c.multiplyScalar(.884+.187*cos(6*tau*u+.686*sin(v*5+u*2)))
   return [...shape(u,v),u,v,c]
 }),WHITE)
 // Integral edges on front and back.
 for(let q of [1,.932]){
   b.tube(q===1?wire:gilt,Array.from({length:30},(_,k)=>shape(q,k/29,.0039)),q===1?.009:.0046,31,5)
 }
 for(let q of [.944,1]){
   b.tube(q===1?gilt:hemp,Array.from({length:N+1},(_,k)=>shape(k/N,q,.0046)),q===1?.009:.006,N,5)
 }
 for(let i=0;i<7;i++){
   const [x,y,z]=shape(i/6,0,0)
   b.ring(gilt,x,y+.017,z,.034,.007,0,PI*.5,0,10,5)
 }
 // Rope, pendant, fluted silk tassel.
 for(let a of [-1,0,1]){
   const pt=Array.from({length:9},(_,i)=>{
      const [x,y,z]=shape(i/8,.668)
      return [x,y-.057*sin(PI*i/8)+a*.014,1.181+.017*sin(PI*i/8)]
   })
   b.tube(a?hemp:carmine,pt,.011,10,5)
 }
 const [x,y]=shape(.882,.668),z=1.213
 lotusBoss(b,x,y-.031,z,.082,0,7)
 b.tube(carmine,[[x,y-.04,z],[x,y-.158,z+.021],[x-.027*side,y-.191,z+.026]],.007,7,5)
 turn(b,x-.027*side,y-.411,z+.026,[[0,.034,carmine],[.054,.032,0xd54936],[.154,.013,0x98242c],
   [.164,.023,hemp],[.176,.024,gilt],[.186,.013,bronze],[.216,.012,wire]],18,(a,v)=>.09*cos(7*a)*(1-v))
 b.egg(0x78ede0,x-.027*side,y-.193,z+.027,.027,.034,.027,GLAZE,9)
}
function swag(b,width,z,S,count){
 for(let j=0;j<count;j++){
   const X=width*(j+.5-count*.5)
   const at=(u,v)=>{
      const wave=pow(clamp(sin(PI*u)),.706)
      const fold=tau*(3*v+.167*wave)
      return [X+width*(u-.5),2.622-v*.079-wave*(.103+.142*v+.012*sin(fold)),
        z+.035*wave+.009*v+.033*cos(fold)*(.173+.82*wave)]
   }
   b.add(surface(28,11,(u,v)=>[...at(u,v),u,v,tint(v>.964?hemp:0xe46145,.914+.212*cos(6*PI*v))]),WHITE)
   b.tube(wire,Array.from({length:23},(_,k)=>at(k/22,1)),.0087,26,5)
   for(let i=0;i<=4;i++){
     const [x,y,d]=at(.193+.154*i,1)
     b.egg(i===2?hemp:0x82f3d3,x,y-.023,d,.012,.026,.012,GLAZE,7)
   }
 }
}
function flounces(b,compact){
 const N=compact?24:36
 for(let k=0;k<4;k++){
   const D=k%2?.964:1.358
   b.frame(0,0,0,PI*.5*k,()=>{
     const z=(k%2?1.347:.971)+(k===0?.15:.017)
     swag(b,D*2/(k%2?3:4),z,D,k%2?3:4)
     if(k!==0)for(let d of pair){
       const shape=(u,v)=>{
          const p=sin(PI*v),c=pow(clamp(p),.72),w=cos(tau*4*u+.553*p*u)
          return [(D-.043-u*((1-c)*D*.741+.158))*d,2.592-v*2.149+.124*v*v*u,z-.025+.055*smooth(v,0,.173)+w*(.033-.024*p)]
       }
       b.add(surface(N,18,(u,v)=>[...shape(u,v),u,v,tint(u>.973?wire:0x2d898e,.819+.222*cos(tau*4*u+.553*sin(PI*v)*u))]),WHITE)
       b.tube(gilt,Array.from({length:23},(_,i)=>shape(1,i/22)),.0083,24,5)
     }
   })
 }
}
export function veils(base,mat,compact){
 const n=compact?36:48
 const layer=amount=>{
   const b=new Batch()
   for(let d of pair)forward(b,d,amount,n)
   return b.geo()
 }
 const g=layer(0),dst=layer(1)
 for(let name of ['position','normal'])g.morphAttributes[name]=[dst.attributes[name]]
 g.computeBoundingSphere()
 const cloth=mesh(base,g,mat)
 cloth.name='合欢帐 · 束带与流苏'
 const b=new Batch()
 flounces(b,compact)
 const folds=b.draw(base,mat)
 folds.name='罗帷 · 垂花楣'
 return {cloth,folds,pose:v=>{cloth.morphTargetInfluences[0]=v}}
}
