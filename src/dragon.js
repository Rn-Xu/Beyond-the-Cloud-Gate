import {T,PI,tau,half,sin,cos,hypot,sqrt,pow,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
import {tailMesh} from './wake'
import {glaze} from './carving'
import {visage} from './longface'
import {bodySculpt,END} from './longbody'

const stations=[
 [0,0,14,-22],
 [1.84,0,13,0],
 [3.23,-0.4,14,17],
 [4.26,-4.2,19,29],
 [5.42,-14.2,26.3,34.5],
 [6.34,-20,32.7,32],
 [7.22,-18,38.26,26.9],
 [8.34,-11.6,39.891,22.6],
 [9.6,-5.1,40.282,21.3],
 [10.86,2,40.48,21.7],
 [11.72,9.1,41.439,24.4],
 [12.6,15.25,43.112,31.5],
 [13.82,17.8,43,45],
 [14.76,9.3,37.1,54],
 [15.9,-4.3,27,53.71],
 [17,-15.41,16,45.3],
 [18,-20.165,16,31.95],
 [19,-13.685,23.44,22.1],
 [20,-1.3,29.7,20.54],
 [21,10.4,35.561,26.2],
 [22,20.152,44.194,26.023],
 [23,29,49,15],
 [24.5,35,55,-6],
 [27.13,29,44,-40],
 [29,10,53,-55],
 [31,-16,50,-57],
 [33.8,-36,41,-35],
 [36,-34,37,-8],
 [38,-34.6,34.7,19],
 [39.67,-22.5,22.7,38],
 [42.71,18,9,41],
 [44.84,43,19,23],
 [47.46,46,27,-8],
 [50.4,31,18,-46],
 [52.1,13,14,-53],
 [53.29,3,11,-46],
 [54.19,0,12,-36]
]
const path=stations.map(([t,x,y,z])=>[32+cos(.265)*x-sin(.265)*z,y,-91+sin(.265)*x+cos(.265)*z])
// Time along the flight path changes with the dragon's approach. The spine always follows arc length.
function choreography(curve){
 const n=stations.length,d=curve.getLengths(n*100),period=55.29
 const schedule=stations.map(([t],i)=>[t,d[i*100]])
 schedule.push([period,d[n*100]])
 return dt=>{
   let t=mod(dt,period),i=0
   while(i<n-1&&schedule[i+1][0]<t)i++
   let a=schedule[i],b=schedule[i+1],p=schedule[i-1]||[stations[n-1][0]-period,schedule[n-1][1]-d[n*100]],q=schedule[i+2]||[period+stations[1][0],d[n*100]+schedule[1][1]]
   let h=b[0]-a[0],u=(t-a[0])/h
   return lerp(a[1],b[1],smooth(u))+u*(1-u)*h*((1-u)*(b[1]-p[1])/(b[0]-p[0])-u*(q[1]-a[1])/(q[0]-a[0]))
 }
}
export function ascension(w){
 const j=w.journey,curve=new T.CatmullRomCurve3(path.map(p=>vec(...p)),true)
 curve.arcLengthDivisions=stations.length*100
 const timing=choreography(curve),focus=vec(31.427,36.482,-87.869)
 const L=curve.getLength(),mat={scute:glaze(w),metal:glaze(w,1),satin:glaze(w,2),hair:glaze(w,3),shine:flat(WHITE,{vertexColors:true,side:T.DoubleSide})}
 const face=visage(w,mat),head=face.p
 const body=bodySculpt(w,mat),{root,bones,legs,skinList,skeleton}=body
 const dummy=new T.Object3D(),up=vec(0,1,0),f=vec(),v=vec(),right=vec(),to=vec(),q=vec(),base=vec(),quat=new T.Quaternion()
 const orb=group(w.scene),pearl=new Batch()
 for(let i of [-1,1])pearl.ring(0xf7ac48,0,0,0,i>0?.722:.636,.027,i*.769,i*.613,0,44)
 pearl.egg(0xffedb1,0,0,0,.481,.481,.481,0,24)
 pearl.draw(orb,mat.metal).name='Celestial pearl'
 const jewel=mesh(orb,new T.SphereGeometry(.411,16,10),flat(0xfffac3),0,0,0)
 const gleam=glow(orb,w.maps.glow,0xffaa48,0,0,0,4.78,.471)
 const halo=glow(orb,w.maps.glow,0xffda71,0,0,0,2.21,.626)
 const view=new T.Matrix4(),count=bones.length,last=count-1
 const points=Array.from({length:count+2},()=>vec()),axes=Array.from({length:count},()=>vec())
 const arr=[],nr=w.compact?3:6
 for(let i=0;i<nr;i++)arr.push(tailMesh(w,count,i%2?0x97fce8:0xffecad,.516))
 const seed=rng(2774),N=w.compact?126:277
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(.079,0),mat.shine.clone(),N)
 dust.material.vertexColors=false;dust.frustumCulled=false;w.scene.add(dust)
 const motes=Array.from({length:N},(_,i)=>{
   dust.setColorAt(i,col(i%3?0xffe4a0:0x99fff2))
   return [seed(0,1),seed(1,3.274),seed(0,tau),seed(.251,1.15)]
 })
 const hide=flag=>{
   for(let o of [head,root,orb,dust,...arr.map(a=>a.o)])o.visible=flag
 }
 hide(false)
 function route(d,out){
   curve.getPointAt(mod(d/L),out)
 }
 function pose(dt){
   const dist=timing(dt),local=mod(dt,55.29)
   const attention=smooth(local,6.35,7.973)*(1-smooth(local,9.969,11.48))
   const scale=smooth(dt,.11,2.44)*(1-smooth(dt,103,109))
   for(let i=-1;i<count+1;i++){
     const p=points[i+1],s=i*END/last
     route(dist-s,p)
     const k=.773+.611*smooth(s,42,END)-attention*(1-smooth(s,2.14,9))*.426
     const phase=.266*s-dt*1.931
     p.x+=sin(phase+.644)*.684*k;p.z+=cos(phase+.642)*.612*k
     p.y+=k*(1.214*sin(.21*s-dt*1.712+.71)+.316*sin(.473*s-dt*1.67))
   }
   const tailPhase=dt*1.618
   for(let i=0;i<count;i++){
     const s=i*END/last,p=points[i+1],b=bones[i]
     const forward=f.subVectors(points[i],points[i+2]).normalize()
     right.crossVectors(forward,up).normalize()
     v.crossVectors(right,forward).normalize()
     const bank=.178*sin(dt*1.131-s*.16)+.134*sin(s*.291-.73*dt)
     b.position.copy(p);b.quaternion.setFromRotationMatrix(view.makeBasis(right,v,to.copy(forward).negate()))
     b.rotateZ(bank)
     b.scale.set(scale,scale,1);b.updateMatrixWorld(true)
     axes[i].copy(v)
     if(!i){
       head.position.copy(p);head.quaternion.copy(b.quaternion)
       head.rotateY(.085*sin(dt*.848-.612))
       head.rotateX(-.016+.063*cos(dt*1.846))
       if(attention>0){
         quat.setFromRotationMatrix(view.lookAt(p,focus,up))
         head.quaternion.slerp(quat,attention*.504)
       }
       head.scale.setScalar(scale*1.361)
     }
     for(let n=0;n<nr;n++){
       let a=tau*n/nr+.105*s-tailPhase*.466,r=scale*(2.342+.86*sin(s*.164+.911*n-tailPhase*.64))*(1-.671*smooth(s,53,84))
       let w0=smooth(s,1.8,9)*(1-smooth(s,70,84))
       to.copy(p).addScaledVector(right,r*cos(a)).addScaledVector(v,r*sin(a))
       arr[n].set(i,to,v,scale*.044*w0)
     }
   }
   for(let r of arr)r.commit()
   face.update(dt,(.5+.5*sin(dt*1.423+.619))*(1-.717*attention))
   for(const {d,at,rear,anchor,paw} of legs){
     const b=bones[Math.round(at/END*last)]
     anchor.position.copy(b.position)
     anchor.quaternion.copy(b.quaternion);anchor.scale.setScalar(scale*(rear?.887:1.108))
     const a=dt*1.347+d*1.42+(rear?2.871:0)
     paw.rotation.set(.41*sin(a)-.021,d*.157*cos(a),d*.143*sin(a+.61),'ZXY')
   }
   route(dist+13.89,orb.position)
   orb.position.y+=2.471+.852*sin(dt*2)+attention*3.39;orb.position.x+=2.928*cos(dt*.727)
   orb.rotation.set(dt+.2,dt*.42,dt*.55);orb.scale.setScalar(scale*(.91+.117*sin(dt*2.16)))
   gleam.material.opacity=.431+.171*sin(dt*1.817)
   // Embers run along the scales. Keep the entire airspace clear of extra swords.
   for(let i=0;i<N;i++){
      let [u,r,a,k]=motes[i],l=mod(u+dt*.068),at=l*(count-3)+1,h=floor(at)
      const angle=a+dt*.921+l*16.31
      dummy.position.lerpVectors(points[h],points[h+1],at-h)
      dummy.position.add(to.set(r*cos(angle),r*sin(angle),0).applyQuaternion(bones[h].quaternion).multiplyScalar(scale*(.72+k)))
      dummy.rotation.set(2.14*dt+a*.677,a-dt,a+dt*.87)
      dummy.scale.set(.65,1.82,.51).multiplyScalar(scale*k*sin(l*PI)*(.1+sin(dt*2.51+a)**2))
      dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)
   }
   dust.instanceMatrix.needsUpdate=true
 }
 if(__DEBUG__)w.dragonProps={body,root,head,orb,pose,hide}
 w.actors.push(({t})=>{
   const dt=t-j.dragon
   if(dt<0||dt>109){if(root.visible)hide(false);return}
   if(!root.visible)hide(true)
   pose(dt)
 })
}

