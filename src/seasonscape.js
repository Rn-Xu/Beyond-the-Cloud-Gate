import {T,PI,tau,half,sin,cos,sqrt,min,max,abs,clamp,smooth,lerp,tint,col,vec,group,mesh,lit,flat,glow,surface,rng,WHITE,Batch,mod} from './base'
import {teal,wire,gilt,bronze,malachite,turn,weld,pair,lotusBoss,leafRelief,flourish,jewel} from './craft'
import {ramp,shell,sweep,plume,side,X,Y,pa} from './carving'
import {swallow,dragonfly,fawn,heron} from './seasonfolk'
import {spring,summer,autumn,winter} from './seasonflora'

const grounds=[0x367651,0x207064,0x913622,0xbddeef]
const water=[0x558791,0x218b91,0x4b6979,0x315684]
const skies=[
 [0x562746,0x904368,0xe97f68,0xffc982],
 [0x0f2c4b,0x097175,0x228394,0xcfe3ac],
 [0x792d2b,0xb13f23,0xf4792d,0xffd36c],
 [0x0b1935,0x11375e,0x224577,0x4f87ae]
]
const suncolor=[0xffdd8f,0xffeca7,0xffe9a4,0xd0ffff]
const bird=[0x140f27,0x0b2932,0x541926,0xd4e8d9]
const horizons=[
 [0xb64b6e,0x802243,0x5c1c36],
 [0x2c8879,0x135865,0x0e323f],
 [0xc65436,0x8f3724,0x602429],
 [0x356898,0x14436d,0x0f2a4b]
]
function landscape(k,b){
 const rand=rng(1458+81*k)
 const colors=skies[k],sky=ramp(colors),sun=k===0?[-117,114]:k===1?[149,129]:k===2?[112,159]:[-101,144]
 b.add(surface(26,23,(u,v)=>{
    const x=(u-.5)*790,y=(v-.5)*751
    const r=Math.hypot(x-sun[0],y-sun[1])
    const c=sky(1-v+.33*smooth(257-r,0,161),.918+.073*cos(x*.013+y*.006))
    c.lerp(col(suncolor[k]),(k===3?.151:.298)*(1-smooth(r,69,216)))
    return [x,y,-191+11*(2*u-1)**2,u,v,c]
 }),WHITE)
 const [X,Y]=sun,c=suncolor[k],R=k===1?69:87
 b.egg(c,X,Y,-173,R,R,6,0,44)
 for(const [i,r] of [[0,1.11],[1,1.23]])b.ring(i?gilt:wire,X,Y,-166,R*r,i?.846:1.28,0,0,0,50,4)
 for(let i=0;i<38;i++){
    const x=rand(-327,326),y=rand(36,326)
    if(x*x+y*y>340*340)continue
    const size=rand(.82,3.018)
    if(Math.hypot(x-X,y-Y)>R+4)b.egg(i%3?wire:c,x,y,-163,size,size,1.513,0,6)
 }
 for(let i=0;i<3;i++){
    const nodes=Array.from({length:17},(_,j)=>rand(-53,52)-75+178*(abs(j-8)/8)**3-72*i)
    const P=u=>[(u-.5)*769,pa(nodes,u)+27*abs(sin(26.38*u+3*i))+14*cos(127*u+.37*k),-165+i*15]
    b.add(surface(72,2,(u,v)=>{
       const [x,y,z]=P(u)
       const value=col(horizons[k][i]).lerp(col(k===3?0xd5ffff:c),.543*v**7)
       return [x,lerp(-378,y,v),z,u,v,value]
    }),WHITE)
    b.tube(k===3?0xadf7ff:wire,Array.from({length:67},(_,j)=>P(j/66)),i===1?1.679:1.1,86,5,.631)
 }
 for(let i=0;i<9;i++){
    const len=rand(23,144)
    b.egg(i%2?wire:c,rand(-278,262),rand(46,229),-158,len,rand(1,3),1.1,0,10)
 }
 if(k!==1)for(let i=0;i<6;i++){
    const x=X+32*(i-3),y=Y+19+16*sin(.95*i),r=rand(6,12)
    b.tube(bird[k],[[x-r,y+4,-145],[x-.56*r,y+6,-145],[x,y,-145],[x+r*.61,y+6,-145],[x+r,y+5,-145]],1.524,10,5,.636)
 }
}
function terrain(k,b){
 const rand=rng(3931+k)
 // Water, shore, sandbars and stones have separate silhouettes when
 // the viewer moves from the left to the right edge of the aperture.
 b.add(surface(32,26,(u,v)=>{
    const x=(u-.5)*779,z=(.5-v)*288-4
    const n=sin(v*37+x*.014)*cos(u*31.2+v*4.9)
    return [x,-296+3*n,z,u,v,tint(water[k],.871+.41*n+.212*cos(113*v))]
 }),WHITE)
 b.box(grounds[k],0,-335,-4,775,71,288)
 for(let i=0;i<18;i++){
    const x=rand(-331,326),z=rand(-91,103)
    b.egg(i%3?0xb7d6c9:wire,x,-292,z,rand(8,46),1,rand(1,3),0,9)
 }
 if(k!==1){
    for(let d of pair){
       for(let i=0;i<7;i++){
          let x=d*rand(176,343),y=rand(-290,-253),z=rand(-64,59)
          const w=rand(23,58)
          b.egg(k===3?0x4c6382:0x31454d,x,y,z,w,w*.798,w*.737,0,10,0,.671,.471*d)
          b.egg(k===3?0xeaffff:grounds[k],x,y+w*.523,z,w*.822,w*.424,w*.757,0,9)
       }
    }
 }
}
// Tiny pollen, monsoon drops, leaves and snowflakes. Exclude the
// foreground glass when shut. All paths remain behind the hinge plane.
function air(root,k){
 const count=[25,28,18,36][k]
 const b=new Batch()
 const rnd=rng(2713+k)
 if(k===3){
    for(let i=0;i<3;i++)b.box(0xdfffff,0,0,0,1.4,10,.473,0,0,0,i*PI/3)
 }else if(k===2){
    for(let i=-1;i<2;i++)b.egg(i?0xffae32:0xf84713,4*i,1,0,3.871,8,1.2,0,7,0,0,-i*.73)
 }else if(k===0)b.egg(0xffb89e,0,0,0,7.41,3.7,1.3,0,8)
 else b.egg(0xffe783,0,0,0,3.143,3.143,3.121,0,8)
 const m=flat(WHITE,{vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false})
 const snow=new T.InstancedMesh(b.geo(),m,count)
 snow.frustumCulled=false;snow.name='风物'
 root.add(snow)
 const random=Array.from({length:count},(_,i)=>[rnd(-271,271),rnd(.451,1.389),rnd(-81,108),rnd(),rnd(.428,1.31)])
 const q=new T.Object3D()
 return (t,h)=>{
    snow.visible=h>.021
    if(!snow.visible)return
    m.opacity=h
    for(let i=0;i<random.length;i++){
       const [x,r,z,p,d]=random[i],v=mod(p+t*r*.176)
       q.rotation.set(.442*cos(t*4.78+p*7),.843*sin(t*4.7+x),x+p+3*t*d)
       if(k===1){
          q.position.set(x+37*sin(t+v*6.1),-162+226*sin(t*.807+p*17),z)
          q.scale.setScalar(d*(.65+.376*cos(i+4*t)))
       }else{
          q.position.set(x+39*sin(t*d+6*v)+11*cos(t*4.137),302-v*579,z+8*r*cos(v*19))
          q.scale.setScalar(d*smooth(v,0,.076)*(1-smooth(v,.864,1)))
       }
       q.updateMatrix();snow.setMatrixAt(i,q.matrix)
    }
    snow.instanceMatrix.needsUpdate=true
 }
}
export function miniature(w,root,k){
 const sky=new Batch(),b=new Batch(),jewel=new Batch(),lamp=new Batch()
 const gold=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:43,specular:0x48241b})
 const fabric=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x221715})
 const lum=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 const ctx={w,root,k,b,jewel,lamp,gold,fabric,lum}
 landscape(k,sky);terrain(k,b)
 const garden=[spring,summer,autumn,winter][k](ctx)
 const creature=[swallow,dragonfly,fawn,heron][k](ctx)
 const wall=sky.draw(root,flat(WHITE,{vertexColors:true,side:T.DoubleSide}))
 wall.name='彩绘远山'
 b.draw(root,fabric).name='近景'
 if(jewel.i.length)jewel.draw(root,gold).name='描金'
 if(lamp.i.length)lamp.draw(root,lum).name='剪影'
 const wind=air(root,k)
 return {garden,creature,materials:[fabric,gold],pose(t,h,elapsed){
     wall.material.color.setScalar(.31+.69*h)
     const c=lum.color.setScalar(.572+.428*h)
     gold.emissive.setHex(suncolor[k]).multiplyScalar(.019*h)
     fabric.emissive.setHex(suncolor[k]).multiplyScalar(.012*h)
     garden?.(t,h,elapsed)
     creature?.(t,h,elapsed)
     wind(t,h)
 }}
}
