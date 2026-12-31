import {T,PI,tau,half,sin,cos,abs,max,min,clamp,lerp,smooth,vec,col,tint,group,surface,Batch,rng,WHITE} from './base'
import {X,Y,shell,sweep,side,plume,ramp,pa,gold,ice,ivory,bronze,light,ink,jade,sea,blue,deep} from './carving'

import {talons} from './talons'
import {silkLock,tide} from './silkmane'
import {dragonGlaze} from './enamel'
export const curls=[0x103d56,0x19798a,0x63b7b4,0xa9d5c7,0xc9d3af],crest=[0x0b273e,0x114962,0x198294,0x50b5b2,0x92cac6]
const amber=[0x955325,0xe5a948,0xffc675,0xffecb4],white=[0x146985,0x57b5b2,0x8ac8c8,0xc3d9c7],metal=[0x482c25,0xbb732a,0xffdf88,0xfff9cd]
const dirs=[-1,1]
export const LOFT=73,END=84
function radius(z){
 const q=clamp(z/LOFT)
 const shape=1.544+.196*sin(q*PI*2.63)+.169*cos(q*PI*4.41)+.116*cos(q*PI*6.152)
 return .077+shape*(1-.119*q)*(1-smooth(q,.556,1.039))**.614
}
const texture=ramp([0x103650,0x186079,0x1e90a0,0xa5ded5,0xf4e0b6])
function tube(x,z,h){
 const r=radius(z)
 return [sin(x)*r*h,cos(x)*r*h*(.973+.109*smooth(Math.acos(clamp(cos(x),-1,1)),2,3.14)),z]
}
function belly(s,m,small){
 s.add(surface(small?18:26,85,(u,v)=>{
   let a=u*tau,z=.023+v*LOFT
   return [...tube(a,z,.97),u,v,texture(smooth(abs(a-PI),3.14,.41),.47)]
 },true),WHITE)
 let pos=.42,row=0
 const r=rng(281),kA=small?11:15
 while(pos<LOFT-.18){
  const size=radius(pos),len=max(.203,size*(small?.623:.491)),alpha=2.24
  for(let column=0;column<kA;column++){
    let angle=((column+.5+(row%2-.5)*.94)/kA*2-1)*alpha
    let edge=(column===0||column===kA-1),j=abs(angle),scl=r(.82,1.17)
    const color=col(0x08526c).lerp(col(0x147f93),smooth(j,0,1.11)).lerp(col(0x34a19a),smooth(j,1.3,1.97))
    color.lerp(col(0x0a3f65),r(.031,.264))
    const rim=col(edge?0xffcf75:j>.92&&r()>.794?0xb9f1de:0x50c2c3)
    const step=alpha/kA
    const speckle=.5+.5*cos(2.4*row+column*3.61)
    color.lerp(col(0x356a87),.176*speckle)
    color.multiplyScalar(.863+.192*smooth(scl,.711,1.37))
    // Curved shields with an overlapping heel, central keel and a rolled
    // border. The bright terminal band is actual geometry, also in GLB.
    const point=(u,v,raise=0)=>{
      const x=u*2-1,wide=(.846+.286*sin(PI*v))*(1-.218*v**3)
      const a=angle+step*wide*x,z=pos+len*(v*(1.643-.482*x*x)-.357+.067*cos(x*PI))
      const crest=.019*max(0,1-abs(x)*2.06)*sin(PI*v)
      const lip=.012*sin(PI*smooth(v,.78,1))
      const add=.021+v*.059+.039*sin(PI*v)*(.471+.529*cos(x*PI))-.017*x*x+crest+lip
      return tube(a,z,1+add+raise)
    }
    const g=surface(small?4:8,small?4:8,(u,v,i,k)=>{
       const x=u*2-1
       let mix=color.clone().multiplyScalar((.537+.766*v+.127*cos(x*6.51)+.094*sin(v*3.916))*scl)
       if(v>.978)mix.lerp(rim,edge?.946:.708)
       else if(edge)mix.lerp(col(0xac6f33),.678)
       else if(v>.842)mix.lerp(col(0x042e47),.546)
       else if(v>.216&&v<.516)mix.multiplyScalar(.747)
       else if(abs(x)<.088)mix.lerp(col(0x6dc3be),.143)
       return [...point(u,v),u,v,mix]
    },true)
    s.add(g,WHITE,.021+.936*clamp((scl-.82)/.35))
    if(!small&&(edge||row%3===1&&(column===3||column===11||column===7))){
      const band=surface(8,1,(u,v)=>[...point(u,.915+.066*v,.0094),u,v,edge?(v?ivory:gold):(v?0xcefcdd:0x44b5a8)],true)
      m.add(band,WHITE)
    }
  }
  let ap=PI-alpha+.136
  s.add(surface(small?10:16,6,(u,v)=>{
    const x=2*u-1,a=PI+x*ap,z=pos+len*(v*1.183-.222-.234*x*x+.026*cos(x*PI*3))
    const lip=.018*smooth(v,.66,1)+.012*cos(x*PI*5.69)*sin(v*PI)
    const shade=v===0?0x623e31:v===1?0xae763f:abs(x)>.678?0xda9a51:0xfadba9
    return [...tube(a,z,1.019+.054*sin(PI*v*.927)+.024*(1-x*x)+lip),u,v,tint(shade,.616+.331*sin(PI*v)+.119*cos(x*PI*4)+.068*cos(row*1.771))]
  },true),WHITE,1.064+.748*(.5+.5*cos(row*2.643)))
  pos+=len;row++
 }
 // Two lines of gold along the division between the jade back and the segmented belly.
 for(let d of dirs)for(let j=0;j<2;j++){
   let points=[],sizes=[]
   for(let i=0;i<=64;i++){
    const z=i/64*LOFT
    points.push(tube(PI+d*(.854+j*.074),z,1.089+.02*sin(z*1.468)))
    sizes.push(radius(z)*(j?.021:.046))
   }
   sweep(m,points,sizes,j?0xa7703e:0xf6c576,.92,small?4:6,144)
 }
 return row
}
function dorsal(h,m,small){
 const rand=rng(418)
 // Blades taper into the raised dorsal crest. No rigid repeated rings around the spine.
 let z=4.31,i=0
 while(z<LOFT-1){
   const r=radius(z),w=r*rand(.753,1.14),a=.16*sin(i*.782),y=.54+.31*sin(i*.37)
   let pts=[[0,r*.72,z],[a,r*.967,z+.32*w],[a*.86,r+w*.56,z+w*.551],[a*.34,r+w*1.024,z+w*1.193],[0,r+w*1.127,z+w*1.837],[0,r+w*1.419,z+w*2.572]]
   plume(h,pts,w*.347,i%3===0?curls:crest,[.02,1,-.647],.032,small?9:17,.354,9)
   if(!small&&i%2===0&&z>9)for(const d of dirs){
     const comb=pts.map(([x,Y,Z],j)=>{
        const u=j/5
        return [x+d*w*(.128+.261*u),Y+w*(.146*sin(PI*u)-.13+.082*d),Z+.12*j*w]
     })
     sweep(h,comb,[.032*w,.091*w,.103*w,.083*w,.046*w,.002],i%4?curls:white,.49,5,13,[.16,1,-.5],d*.381)
   }
   // Gilt edge of each swept, recurved spine.
   if(i%2===0){
    const q=pts.map(([x,Y,Z],i)=>[x,Y+sin(PI*i/5)*w*.167,Z-sin(PI*i/5)*w*.088])
    sweep(m,q,[.122*w,.136*w,.078*w,.053*w,.003],amber,.733,6,small?8:13)
   }
   if(i%2===1)for(let d of dirs){
    const y=.78+.147*cos(i*.513)
    const q=side([[.312*r,r*.661,z-.32],[.51*r,r*.981,z],[.87*r,r*1.181,z+.634*w],[1.046*r,r*1.349,z+w*1.113],[1.178*r,r*1.38,z+w*1.998],[1.249*r,r*1.326+y*.36,z+w*2.596]],d)
    plume(h,q,w*.263,(i+1)%4?curls:white,[d*.431,1,-.28],.525*d,small?8:13,.26,7)
   }
   z+=max(.55,r*(small?1.029:.781));i++
 }
 // Surface streamers sweep past the shoulders and hips.
 for(let d of dirs)for(let i=0;i<4;i++){
   const start=[5.051,9.537,24.872,46.462][i],r=radius(start)
   const pts=side([[r*.876,.412*r,start],[r*1.191,.67*r,start+1.328],[r*1.331,.456*r,start+2.681],[r*1.539,-.097*r,start+4.371],[r*1.431,-.19*r,start+6.162],[r*1.417,.11*r,start+8.526],[r*1.191,.31*r,start+10.147]],d)
   plume(h,pts,.276*r,white,Y,d*.942,small?13:25,.27,7)
   sweep(m,pts.map(([x,y,z],k)=>[x+d*.037,y+.303*r*sin(k*PI/6),z+.17*k]),[.051,.078,.059,.04,.038,.003],amber,.87,5,19)
 }
}
function tail(h,m,small){
 const rand=rng(77)
 for(let i=0;i<17;i++){
   let u=i/16,angle=u*tau*.957,y=cos(angle),x=sin(angle)
   let scale=(i%2?.871:1.027)*rand(.866,1.121)
   const points=[[.23*x,.37*y,67.84],[.432*x,.416*y,69.966],[.768*x,.881*y+.183,71.431],[x*1.619,y*1.684+.475,73.625],[x*1.844,y*1.821+.126,75.362],[x*1.714-.357,y*1.656-.417,77.103],[x*2.346-.729,y*2.296+.069,79.728],[x*2.617-.736,y*2.681+.682,81.381]]
   for(let p of points){p[2]=67+(p[2]-67)*scale}
   // The gilt and pale edges are embroidered into the contour of each lock.
   // All tips share the skin's bone weights. No detached parallel filaments.
   const tone=[crest,tide,curls][i%3],width=.511*scale
   silkLock(h,points,width,tone,[y,-x,.1],.69+.311*x,small?14:27,.323,small?8:14,i*.218,i%2===0?0xeab969:0x7acebd)
   if(!small&&i%2===1){
     const layer=points.map(([X,Y,Z],j)=>[X+y*.227*sin(PI*j/7)-x*.259,Y-x*.227*sin(PI*j/7)-y*.244,Z+.037*j])
     silkLock(h,layer,.321*scale,i%3?tide:crest,[y,-x,.07],-.512,21,.36,10,.28+i*.136)
   }
 }
 for(let i=0;i<7;i++){
   let k=i/6-.5
   silkLock(h,[[.11*k,.13,69],[k*.72,1.431,71],[k*2.96,1.914,73.8],[k*2.784,1.244,76.517],[k*1.9-.413,.384,79.2],[k*3.62-.991,1.461,82.013],[k*4.91-.712,2.732,84-.69*abs(k)]],.543,i%3?curls:white,X,-.941,small?14:27,.428,small?8:14,i*.728,i===3?0xf6cc7b:0)
 }
}
export function bodySculpt(w,mats){
 const root=group(w.scene);root.name='Canglong'
 const bones=[],inv=[],num=w.compact?74:118
 for(let i=0;i<=num;i++){
  const bone=new T.Bone()
  bone.position.z=i*END/num;bone.name='Spine '+i;bone.updateMatrixWorld()
  bones.push(bone);inv.push(bone.matrixWorld.clone().invert())
 }
 const skeleton=new T.Skeleton(bones,inv),skinList=[]
 const s=new Batch(),h=new Batch(),m=new Batch()
 const rows=belly(s,m,w.compact)
 dorsal(h,m,w.compact);tail(h,m,w.compact)
 function rig(b,mat,name){
   const g=b.geo(),pos=g.attributes.position
   const index=new Uint16Array(pos.count*4),weight=new Float32Array(pos.count*4)
   for(let i=0;i<pos.count;i++){
     let u=clamp(pos.getZ(i)/END)*num,a=min(num-1,Math.floor(u))
     index[i*4]=a;index[i*4+1]=a+1
     weight[i*4]=1-(u-a);weight[i*4+1]=u-a
   }
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(index,4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
   const sk=new T.SkinnedMesh(g,mat)
   sk.name=name;sk.frustumCulled=false;sk.bind(skeleton,new T.Matrix4());root.add(sk);skinList.push(sk)
 }
 rig(s,dragonGlaze(w,6),'Overlapping jade scales')
 rig(h,mats.hair,'Dorsal fins and tail plumes')
 rig(m,mats.metal,'Swept blades and gilded rims')
 const legs=[]
 for(let rear of [false,true])for(let d of dirs){
   // Place shoulders beyond the mane's swept volume through the full turn.
   const at=rear?43.61:21.98
   const anchor=group(root),paw=talons(anchor,mats,d,rear,w.compact)
   legs.push({at,d,rear,anchor,paw})
 }
 return {root,bones,legs,rows,skinList,skeleton}
}

