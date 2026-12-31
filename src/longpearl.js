import {T,PI,tau,sin,cos,group,mesh,glow,flat,Batch,WHITE} from './base'
import {gilt,malachite,bronze,wire,leafRelief,pair} from './craft'
import {sweep} from './carving'

// The little flaming pearl ahead of the dragon. Each shell occupies a
// disjoint radial band so the two jewelled hoops may spin independently.
export function dragonPearl(w,material){
 const orb=group(w.scene),bezel=new Batch(),lights=new Batch()
 orb.name='骊珠'
 const gold=0xf8ad43,amber=0xf37b24,lime=0x5dd6c8
 const gemstone=flat(WHITE,{vertexColors:true})
 gemstone.onBeforeCompile=s=>{
   s.uniforms.clock=w.time
   s.vertexShader='varying vec3 pearlDirection;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npearlDirection=normal;')
   s.fragmentShader='uniform float clock;varying vec3 pearlDirection;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     vec3 n=normalize(pearlDirection);
     float swirl=sin(4.*n.x+7.*n.y+clock*1.91)+cos(3.*n.y+7.*n.z-clock);
     float lacquer=.5+.5*cos(7.*swirl+13.*n.z+3.*clock);
     float spark=pow(lacquer,4.);
     diffuseColor.rgb=mix(vec3(1.,.27,.046),vec3(1.82,1.18,.491),.5+.32*sin(swirl)+.17*spark);
     diffuseColor.rgb+=vec3(.28,.58,.95)*spark*spark;
   `)
 }
 // MeshBasicMaterial multiplies by the silk colour in the custom shader.
 gemstone.vertexColors=false
 mesh(orb,new T.SphereGeometry(.402,40,28),gemstone).name='Sunstone'
 const onSphere=(a,v,r)=>[r*sin(a)*cos(v),r*sin(v),r*cos(a)*cos(v)]
 for(const d of pair){
    for(let j=0;j<8;j++){
      const a=tau*j/8
      const map=(u,v,h)=>onSphere(a+u+.328*v,d*(.138+1.211*v),.411+h)
      leafRelief(bezel,map,[0,.061],[0,.947],.172,[gold,bronze,wire],.089,12,.015)
      for(const k of pair){
        const p=Array.from({length:11},(_,i)=>map(k*.264*sin(PI*i/10),i/10,.007))
        bezel.tube(wire,p,.009,12,5,.004)
      }
      bezel.egg(malachite,...map(0,.262,.013),.027,.029,.029,0,7)
      lights.egg(lime,...map(0,.262,.034),.016,.019,.018,0,7)
    }
    bezel.ring(gilt,0,d*.039,0,.414,.013,PI*.5,0,0,60)
 }
 bezel.draw(orb,material.metal).name='Pearl • calyx'
 lights.draw(orb,w.pal.light).name='Pearl • beads'
 const rings=pair.map(d=>{
    const p=group(orb),band=new Batch(),glass=new Batch(),r=d===1?.721:.562
    band.ring(gold,0,0,0,r,.024,0,0,0,72,7)
    for(const k of pair)band.ring(wire,0,0,.014*k,r+.017,.008,0,0,0,72,5)
    const N=d===1?12:8
    for(let j=0;j<N;j++){
       const a=j*tau/N,at=(h,R,z=0)=>[sin(a+h)*R,cos(a+h)*R,z]
       band.egg(malachite,...at(0,r),.042,.042,.043,0,10)
       for(const k of pair){
          band.ring(wire,...at(0,r,.033*k),.029,.007,0,0,0,12,4)
          glass.egg(j%2?lime:wire,...at(0,r,.036*k),.023,.023,.017,0,7)
       }
       if(d===1){
         const path=[at(.047,r),at(.124,r+.078,.017),at(.227,r+.136,.022),at(.287,r+.227,.0)]
         sweep(band,path,[.012,.039,.03,.002],[bronze,gold,wire,amber],.53,9,13,[sin(a),cos(a),0])
         band.tube(wire,[at(.037,r+.028),at(.079,r+.109),at(.156,r+.183),at(.182,r+.236)],.011,9,5,.001)
       }
    }
    band.draw(p,material.metal).name='Pearl • solar halo'
    glass.draw(p,w.pal.light).name='Pearl • halo studs'
    return p
 })
 const gleam=glow(orb,w.maps.glow,0xffaa48,0,0,0,4.21,.404)
 const halo=glow(orb,w.maps.glow,0xffda71,0,0,0,1.83,.544)
 function spin(t){
    rings[0].rotation.set(.836,t*.414,-t*1.13,'YXZ')
    rings[1].rotation.set(-.561,-t*.593,t*.771,'YXZ')
    gleam.material.opacity=.384+.144*sin(t*1.817)
    halo.material.opacity=.411+.06*cos(t*3.22)
 }
 return {orb,spin}
}
