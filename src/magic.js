import {T,PI,tau,half,cos,sin,sqrt,abs,lerp,smooth,clamp,max,min,vec,group,mesh,flat,glow,rng,Batch,WHITE} from './base'

function diagram(w,outer){
 const b=new Batch(),g=0xffdf8f,h=0x6affee
 const line=(p,q,c=g,v=.008)=>b.rod(c,p,q,v,v,0,5)
 for(const R of outer?[1,.943,.756]:[.761,.586,.237]){
    b.ring(R>.85||R<.52?g:h,0,0,0,R,.007,half,0,0,79,5)
 }
 const n=outer?8:5
 for(let i=0;i<n;i++){
    const a=tau*i/n
    if(outer){
      b.frame(0,0,0,a,()=>{
         // Eight trigrams carved in three separate lines.
         for(let j=0;j<3;j++){
            const z=.799+.054*j
            if(i&(1<<j))b.box(g,0,0,z,.197,.011,.022)
            else for(let d of [-1,1])b.box(g,.059*d,0,z,.079,.011,.022)
         }
         b.box(h,0,0,1.036,.057,.012,.057,0,0,PI/4)
         for(let k=0;k<7;k++){
            const q=tau*(k+1)/64
            line([.962*sin(q),0,.962*cos(q)],[.99*sin(q),0,.99*cos(q)],k===3?h:g,.004)
         }
      })
    }else{
      line([.73*sin(a),0,.73*cos(a)],[.73*sin(a+tau*.4),0,.73*cos(a+tau*.4)],h,.007)
      b.ring(g,.68*sin(a),.003,.68*cos(a),.055,.008,half,0,0,11,4)
    }
 }
 const material=flat(WHITE,{transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 return b.draw(null,material)
}

export function magic(w){
 const array=group(w.scene),halo=diagram(w,true),core=diagram(w,false)
 array.name='五行八卦阵'
 array.add(halo,core)
 const flecks=new T.InstancedMesh(new T.OctahedronGeometry(.022),flat(0xffe48a,{transparent:true,opacity:.947,depthWrite:false}),136)
 flecks.frustumCulled=false
 array.add(flecks)
 const dummy=new T.Object3D()
 array.visible=false
 w.actors.push(({t,pos})=>{
   const R=w.realm,S=R.casting
   if(!S||w.journey.mode!=='play'||S.trail!==w.journey.startTrail){array.visible=false;return}
   const dt=t-S.t,wind=S.type==='wind',cut=S.type==='cut',span=S.garden?1.973:wind?3.86:cut?.889:4.732
   array.visible=dt>=0&&dt<span
   if(!array.visible)return
   const entry=smooth(dt,0,cut?.104:.496),fade=1-smooth(dt,span*.521,span)
   array.position.copy(S.origin)
   array.scale.setScalar(S.garden?.389:1)
   if(cut){
      array.position.lerpVectors(S.start,S.target,smooth(dt,.114,.532))
      array.position.y-=.08
   }
   halo.visible=core.visible=!cut
   const R0=(wind?1.341:1.326)+.061*sin(2.237*dt)
   const size=(.14+.86*entry)*R0
   halo.scale.setScalar(size);core.scale.setScalar(size*.938)
   halo.rotation.y=dt*.628;core.rotation.y=-dt*.741
   halo.position.y=(wind?dt*.345:.144)*entry
   core.position.y=halo.position.y+.077*sin(dt*3.151)
   halo.material.opacity=(S.garden?.662:.911)*fade;core.material.opacity=(S.garden?.429:.695)*fade
   flecks.count=S.garden?48:136
   for(let i=0;i<flecks.count;i++){
      const phase=(i*.618+dt*(wind?.47:.389))%1
      const a=i*4.196+dt*(wind?2.912:.84)
      const r=cut?.233*phase:wind?lerp(.674,1.735,phase):lerp(2.265,.136,phase)
      dummy.position.set(r*sin(a),cut?.096*cos(a*.682):phase*(wind?6.208:1.059),r*cos(a))
      const v=(cut?.849:1.234)*sin(phase*PI)*fade*entry
      dummy.scale.set(.671*v,wind?5.733*v:1.134*v,.671*v)
      dummy.rotation.y=a;dummy.rotation.z=wind?.038:a
      dummy.updateMatrix();flecks.setMatrixAt(i,dummy.matrix)
   }
   flecks.instanceMatrix.needsUpdate=true
 })
}
