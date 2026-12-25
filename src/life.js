import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
import {sites,GATE,localToWorld} from './places'

function crane(w){
 const p=group(w.scene),b=new Batch(),parts=[]
 const milk=0xfdfbfa,ink=0x283345
 b.egg(milk,0,0,.074,.179,.157,.443,0,10)
 b.tube(milk,[[0,.014,-.242],[0,.124,-.46],[0,.201,-.689],[0,.243,-.89]],.082,7,6,.047)
 b.egg(ink,0,.229,-.852,.069,.054,.176)
 b.egg(milk,0,.251,-.933,.093,.076,.119)
 b.egg(0xde391e,0,.309,-.921,.061,.039,.071)
 b.rod(0x66462c,[0,.251,-1.02],[0,.239,-1.312],.038,.003)
 for(let d of [-1,1]){
  b.rod(ink,[.052*d,-.052,.27],[.078*d,-.01,.982],.019,.011)
  b.egg(ink,.043*d,.065,.39,.088,.051,.238,0,7,.089,d*.141)
  const wing=group(p,.096*d,.048,0),hand=group(wing,.532*d,.051,.041)
  const root=new Batch(),tip=new Batch()
  root.add(surface(6,3,(u,v)=>[d*u*.567,.062*sin(PI*v)+u*.074,-.266+v*.555+.053*u*(1.-v)]),milk)
  for(let i=0;i<8;i++){
   let a=i/7,x=d*a*.531
   root.egg(i<2?0xaeb5bf:milk,x,.017+a*.055,.183,.108,.035,.207,0,6,.131,a*.195*d)
   tip.egg(i<5?ink:0x536274,d*(.401-a*.237),-.007-a*.053,.429-a*.55,.102,.033,.347,0,6,.12,d*(1.23-a*.93))
  }
  tip.add(surface(5,3,(u,v)=>[d*u*.446,-.023*u+.026*sin(PI*v),-.211+v*.511+.145*u]),0xecebe7)
  root.draw(wing,w.pal.arch);tip.draw(hand,w.pal.arch)
  parts.push({wing,hand,d})
 }
 b.draw(p,w.pal.arch)
 return {p,flap:(a,f)=>{for(let {wing,hand,d} of parts){
   wing.rotation.z=d*(.071+f*.473*sin(a))
   hand.rotation.z=d*(-.089+f*.63*sin(a-1.01))
 }}}
}
function cranes(w){
 const rand=rng(371)
 let packs=[]
 for(let i=0;i<10;i++){
  let {p,flap}=crane(w)
  const near=i<3,leader=i===0||i===3,index=i<3?i:i-3
  p.scale.setScalar(near?1.07:1.2)
  const radius=near?24.61+rand(-1.96,1.96):38+rand(-3,3)
  let phase=near?-2.689-index*.139:rand(-.87,-.521)+index*.111,
   x=near?-.5:31,z=near?1:-93,y=near?7.13+rand(-1.311,1.921):21.39+rand(-2,5)
  packs.push({flap,p,x,y,z,phase,radius,near,i})
 }
 w.actors.push(({t})=>{
  for(let {flap,p,x,y,z,phase,radius,near,i} of packs){
   const a=phase-(near?.198:.167)*t,dx=x+sin(a)*radius,dz=z+cos(a)*radius
   let h=y+sin(a*2.6)*1.42+sin(a*5+i)*.341
   p.position.set(dx,h,dz)
   p.rotation.set(-.056*cos(a*2.6),a+half,-.181,'YXZ')
   flap(t*4.632+i*2.353,.16+.84*smooth(sin(t*1.126+i*.71),-.513,.311))
  }
 })
}
function drifting(w){
 const r=rng(138),rand=r,mat=flat(WHITE,{side:T.DoubleSide,vertexColors:false})
 const petal=surface(5,6,(u,v)=>[(u-.5)*sin(PI*v)**.62,.168*sin(PI*v)+.242*(u-.5)**2,(v-.5)*1.44])
 const spots=[[0,1,-4,7.26,7,74],[-86,7,-54,14,12,193],[32,34,-91,14,8,86]]
 const petals=[],suns=[]
 const N=w.compact?56:133
 for(let [X,Y,Z,R,H,n] of spots)for(let i=0;i<n;i++){
    let a=rand()>.5?1:-1
    petals.push({X,Y,Z,R,H,x:r(-R,R),y:r(0,H),z:r(-R,R),size:r(.033,.103),a:r(0,6.28),s:r(.4,1.262)})
 }
 const cloud=new T.InstancedMesh(petal,mat,petals.length+N)
 cloud.frustumCulled=false;w.scene.add(cloud)
 const dummy=new T.Object3D(),colors=[0xffa899,0xffd1d6,0xff8586,0xffe5d9,0xffbdb8]
 for(let i=0;i<petals.length+N;i++)cloud.setColorAt(i,col(colors[floor(rand(0,colors.length))]))
 for(let i=0;i<N;i++)suns.push([r(-12,12),r(-7,7),r(-12,12),r(.031,.118),r(0,6)])
 let points=[],speed=[],tint=[]
 for(let i=0;i<(w.compact?493:1100);i++){
  let x=rand(-16,16),y=rand(-8,10),z=rand(-16,16)
  points.push(x,y,z);speed.push(rand(.28,.732));tint.push(1.34,rand(.672,1.13),rand(.318,.913))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 const glitter=new T.Points(g,new T.PointsMaterial({vertexColors:true,size:.081,map:w.maps.glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.776}))
 glitter.frustumCulled=false;w.scene.add(glitter)
 w.actors.push(({t,pos,velocity=0,flight=0})=>{
  let i=0
  for(let {X,Y,Z,R,H,x,y,z,size,a,s} of petals){
    const phase=s*t+a
    let dx=X+mod(x+phase*.814,2*R)-R,dy=Y-.285+mod(y-t*s*.613,H),dz=Z+z+sin(phase)*.844
    let dist=(dx-pos.x)**2+(dy-pos.y)**2+(dz-pos.z)**2
    if(dist>1344)continue
    dummy.position.set(dx,dy,dz)
    dummy.rotation.set(phase*1.843,phase*1.26,a+sin(phase)*1.306)
    dummy.scale.setScalar(size*smooth(dy-Y,-.3,.48))
    dummy.updateMatrix();cloud.setMatrixAt(i++,dummy.matrix)
  }
  if(flight>.05)for(let [x,y,z,size,a] of suns){
    let ax=mod(x-pos.x+t*.871,24)-12,ay=mod(y-pos.y-t*.54,14)-7,az=mod(z-pos.z,24)-12
    let r=hypot(ax,ay,az)
    let wind=velocity*clamp(1-r/8)*.18
    dummy.position.set(pos.x+ax+sin(a+t)*wind,pos.y+ay+cos(t*2.3+a)*wind,pos.z+az)
    dummy.rotation.set(a+t*1.829,t*.91,cos(a+2*t))
    dummy.scale.setScalar(size*flight*(1-smooth(r,8,12))*smooth(r,.3,1.4))
    dummy.updateMatrix();cloud.setMatrixAt(i++,dummy.matrix)
  }
  cloud.count=i;cloud.instanceMatrix.needsUpdate=true
  let arr=g.attributes.position.array
  for(let j=0;j<arr.length;j+=3){
    arr[j]=pos.x+mod(points[j]-pos.x+t*speed[j/3],32)-16
    arr[j+1]=pos.y+mod(points[j+1]-pos.y+t*.24,18)-9
    arr[j+2]=pos.z+mod(points[j+2]-pos.z,32)-16
  }
  g.attributes.position.needsUpdate=true
 })
 const mulch=new Batch()
 for(let [x,y,z,n] of [[0,.013,0,111],[-3.8,.075,-5.69,56],[-86,6.025,-54,206],[32,33.02,-91,138]]){
  for(let i=0;i<n;i++){
    let xx=rand(-2.97,2.96),zz=rand(-2.121,1.287),s=rand(.026,.064)
    if(y<.1&&z===0&&abs(xx)<.98)continue
    if(z< -25){xx*=3.2;zz*=4.8}
    mulch.plane(colors[floor(rand(0,5))],x+xx,y+rand(.0,.007),z+zz,s,s*1.47,0,-half,rand(0,tau),0)
  }
 }
 mulch.draw(w.scene,w.pal.light)
}
function streamers(w){
 const b=new Batch(),rand=rng(609),positions=[]
 const list=[[0,2.713,0,-8.052,2.84],[0,-6.14,-.01,-4.112,2.954],[1,6.302,0,10.89,3.81],[1,-6.302,0,10.89,3.81],[1,-26.33,-14.65,16.28,4.1],[1,26.33,-14.65,16.28,4.1],[3,-3.013,.13,8.32,3.58],[3,3.013,.13,8.32,3.58],[4,3.611,.11,7.01,3.258],[4,-3.621,.11,7.02,3.251]]
 for(let [id,x,y,z,h] of list){
  let base=localToWorld(id,[x,y,z]),p=base.clone().add(vec(0,h,0))
  b.rod(0xb57242,base,p,.071,.043,WOOD)
  b.egg(0xf3c46e,p.x,p.y,p.z,.091,.232,.091)
  for(let k=0;k<3;k++){
   let L=rand(1.822,3.874),W=k?.061:.174,ph=rand(0,4)
   const g=surface(21,1,(u,v)=>[u*L,-u*.512+v*W,0])
   const a=g.attributes.position,orig=Float32Array.from(a.array)
   let f=mesh(w.scene,g,flat(k===0?0xbe3427:k===1?0xdd6739:0xf3cf72,{side:T.DoubleSide}),p.x,p.y-.34-k*.088,p.z)
   if(id===3||id===4)f.rotation.y=x<0?-2.47:-.672
   positions.push({f,g,a,orig,L,W,ph})
  }
 }
 b.draw(w.scene,w.pal.arch)
 w.actors.push(({t})=>{
  for(let {f,g,a,orig,L,W,ph} of positions){
   for(let i=0;i<a.count;i++){
    let x=orig[i*3],u=x/L,wave=t*3.43-x*3.42+ph
    a.setXYZ(i,x*(.72+.06*sin(wave)),orig[i*3+1]+u*(.138*sin(wave)+.202*cos(x*2+t*1.921)),u*(.62*sin(phase(t,ph))+.21*sin(wave-.46)))
   }
   a.needsUpdate=true
  }
 })
}
function phase(t,ph){return t*.81+ph}
export function breathe(w){cranes(w);drifting(w);streamers(w)}

