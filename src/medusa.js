// Moon jellies. A double, scalloped bell and twelve independent ribbon arms
// share the same pulse. Only the thin edge of the bell uses transparent silk.
import {T,PI,tau,half,abs,sin,cos,pow,min,max,smooth,clamp,lerp,col,vec,group,lit,flat,glow,surface,WHITE,Batch} from './base'
import {gilt,wire,turn,weld,pair} from './craft'
const foam=0xfff7d6
const tides=[[0xff628a,0xffb573,0xffeb9b,0xb64279],[0x43eef9,0x84a2ff,0xe1ffff,0x386793],[0xe187fb,0xdfc8ff,0x78f2ff,0x7942b7]]
export function medusa(w,p,k){
 const [rind,main,sun,ink]=tides[k],shell=new Batch(),lines=new Batch(),silk=new Batch()
 const lod=w.compact||k>0,N=lod?42:72
 const root=group(p)
 root.name='海月 · '+['烛离','雨歇','流霞'][k]
 function umbrella(a,t,scale=1){
    const r=.347*scale*sin(1.766*t)*(1-.041*cos(a*12)*(.34+.66*t)+.021*sin(3*a+t))
    const h=cos(t*half)*.283-.018*t*t+.026*sin(12*a+half)*t**3-.022*(1-scale)
    return [r*sin(a),h,r*cos(a)]
 }
 for(let m=0;m<2;m++){
   const R=m?.897:1
   let geo=surface(N,lod?10:17,(u,t)=>{
       const a=tau*u
       const c=col(m?main:sun).lerp(col(m?ink:rind),smooth(t,.17,.952)).lerp(col(foam),max(0,cos(12*a))**6*.431)
       return [...umbrella(a,t,R),u,t,c]
   },true)
   ;(m?shell:silk).add(weld(geo,N),WHITE)
 }
 for(let i=0;i<12;i++){
   const a=tau*i/12,odd=i%2
   const vein=Array.from({length:11},(_,j)=>umbrella(a+.038*sin(j*.574),j/10))
   lines.tube(odd?main:sun,vein,.0037,13,5,.0073)
   const joint=umbrella(a,1,.982)
   lines.egg(odd?main:sun,...joint,.016,.026,.016,0,8)
   const long=i%3===1,fall=long?.957:odd?.649:.461
   const sweep=(v,u=0)=>{
     const q=a+.222*v+.141*sin(v*10+a)
     const R=lerp(.287,.17,smooth(v,.0,.893))+.041*sin(a*3+v*8.9)
     const width=(1-v*.816)*(.011+.023*long)*(1+.133*sin(17*v+.631*i))
     return [R*sin(q)+width*u*cos(q),-.026-v*fall,R*cos(q)-width*u*sin(q)]
   }
   silk.add(surface(2,19,(u,v)=>{
      const c=col(sun).lerp(col(rind),sin(PI*v)).multiplyScalar(u===.5?1.23:.73)
      return [...sweep(v,u*2-1),u,v,c]
   }),WHITE)
   lines.tube(long?sun:main,Array.from({length:19},(_,j)=>sweep(j/18)),.007,22,5,.0019)
   if(long){
      for(let h=0;h<4;h++)lines.egg(h===3?foam:main,...sweep(.427+h*.186),.012,.022,.012,0,7)
   }
   for(let d of pair)lines.tube(odd?main:sun,Array.from({length:7},(_,j)=>umbrella(a+d*j*PI/72,.964,.973)),.0059,7,4)
 }
 for(let i=0;i<5;i++){
    const a=tau*i/5
    shell.egg(sun,sin(a)*.074,.113,cos(a)*.074,.041,.082,.094,0,12,0,a)
    const tail=u=>{
       const R=.099+.034*sin(21*u+a)
       return [R*sin(a+u*2.873),.129-u*.819,R*cos(a+u*2.873)]
    }
    shell.tube(i%2?sun:main,Array.from({length:15},(_,k)=>tail(k/14)),.028,19,6,.0034)
 }
 const mats=[
    lit(WHITE,{vertexColors:true,side:T.DoubleSide,emissive:main,emissiveIntensity:.219,shininess:89,specular:0xa78266}),
    flat(WHITE,{vertexColors:true,side:T.DoubleSide}),
    lit(WHITE,{vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.556,depthWrite:false,emissive:rind,emissiveIntensity:.318,shininess:42,specular:0xffeddd})]
 for(const [j,b] of [shell,lines,silk].entries()){
    const m=mats[j]
    m.onBeforeCompile=s=>{
       s.uniforms.oceanTime=w.time
       s.uniforms.phase={value:k*2.362}
       s.vertexShader='uniform float oceanTime,phase;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
         float f=oceanTime*3.96+phase;
         float drop=max(.0,-position.y);
         float pulse=1.+.106*sin(f-.9*position.y);
         transformed.xz*=pulse;
         transformed.y+=.027*cos(f)*smoothstep(-.17,.281,position.y);
         transformed.y+=drop*.052*sin(f-position.y*3.);
         transformed.x+=drop*drop*.237*cos(f*.613+position.y*7.);
         transformed.z+=drop*drop*.159*sin(f*.73+position.y*6.29);
       `)
    }
    b.draw(root,m)
 }
 const heart=glow(root,w.maps.glow,main,0,.096,0,1.11,.627)
 return root
}
