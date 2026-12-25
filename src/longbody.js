import {T,PI,tau,half,sin,cos,abs,max,min,clamp,lerp,smooth,vec,col,tint,group,surface,Batch,rng,WHITE} from './base'
import {X,Y,shell,sweep,side,plume,ramp,glaze,pa,gold,ice,ivory,bronze,light,ink,jade,sea,blue,deep} from './carving'

export const curls=[0x124964,0x1f879c,0x79cfce,0xdbf7ee,0xfff3c9],crest=[0x142b4e,0x1f5574,0x279da9,0x6ac6d5,0xcdf5f6]
const amber=[0x955325,0xe5a948,0xffc675,0xffecb4],white=[0x358eab,0x9cdedd,0xe6f7ed,0xfff5dd],metal=[0x482c25,0xbb732a,0xffdf88,0xfff9cd]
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
 return [sin(x)*r*h,cos(x)*r*h*(.973+.109*smooth(x,2,3.14)),z]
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
    const g=surface(small?4:6,small?3:5,(u,v,i,k)=>{
      const x=u*2-1,wide=(.913+.28*sin(PI*v))*(1-.221*v**3)
      const a=angle+step*wide*x,z=pos+len*(v*(1.634-.486*x*x)-.341+.062*cos(x*PI))
      const add=.023+v*.055+.043*sin(PI*v)*(.51+.49*cos(x*PI))-.016*x*x
      const edgeHi=v>.984
      let mix=color.clone().multiplyScalar((.53+v*.719+.121*cos(x*5))*scl)
      if(edgeHi)mix.lerp(rim,edge?.92:.51)
      else if(edge)mix.lerp(col(0xa67632),.573)
      else if(v>.186&&v<.49)mix.multiplyScalar(.736)
      return [...tube(a,z,1+add),u,v,mix]
    },true)
    s.add(g,WHITE)
  }
  let ap=PI-alpha+.136
  s.add(surface(10,4,(u,v)=>{
   const x=2*u-1,a=PI+x*ap,z=pos+len*(v*1.212-.216-.281*x*x)
   return [...tube(a,z,1.015+.06*sin(PI*v*.92)+.025*(1-x*x)),u,v,tint(v===0?0x584435:v===1?0xb17d42:abs(x)>.6?0xe3b666:0xfbedc9,.77+.31*sin(PI*v))]
  },true),WHITE)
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
 let z=1.96,i=0
 while(z<LOFT-1){
   const r=radius(z),w=r*rand(.753,1.14),a=.16*sin(i*.782),y=.54+.31*sin(i*.37)
   let pts=[[0,r*.72,z],[a,r*.967,z+.32*w],[a*.86,r+w*.56,z+w*.551],[a*.34,r+w*1.024,z+w*1.193],[0,r+w*1.127,z+w*1.837],[0,r+w*1.419,z+w*2.572]]
   plume(h,pts,w*.381,i%3===0?curls:crest,[.02,1,-.647],.032,small?9:14,.38,8)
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
   const start=[2.016,10.402,24.1,43.164][i],r=radius(start)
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
   plume(h,points,.431*scale,[crest,curls,white][i%3],[y,-x,.1],.69+.311*x,small?12:24,.272,8)
   if(i%2===0)sweep(m,points.map(([X,Y,Z],j)=>[X+x*.174,Y+y*.168,Z+j*.236]),[.032,.061,.049,.042,.016,.002],amber,1,5,24)
 }
 for(let i=0;i<7;i++){
   let k=i/6-.5
   plume(h,[[.11*k,.13,69],[k*.72,1.431,71],[k*2.96,1.914,73.8],[k*2.784,1.244,76.517],[k*1.9-.413,.384,79.2],[k*3.62-.991,1.461,82.013],[k*4.91-.712,2.732,84-.69*abs(k)]],.543,i%3?curls:white,X,-.941,22,.428,9)
 }
}
function talons(scene,material,d,rear,small){
 const root=group(scene),b=new Batch(),m=new Batch(),h=new Batch()
 const p=pts=>side(pts,d)
 const pelt=[ink,sea,0x1e9396,0x299da1,0x20758c,0x473f45]
 const y=rear?.787:0
 // The shoulder, elbow and ankle form a broken line, with the wrist swept back in flight.
 let pts=rear?[[.742,.081,.021],[1.328,-.322,-.633],[1.824,-.984,-.923],[2.196,-1.438,-.526],[2.484,-1.914,.426],[2.691,-2.495,1.6],[2.811,-2.729,2.041],[2.991,-3.418,2.251],[3.13,-3.924,2.031]]:
 [[1.011,.169,0],[1.713,-.103,.053],[2.319,-.59,.692],[2.654,-1.183,1.313],[2.872,-1.682,.811],[2.989,-2.268,-.007],[3.137,-2.674,-.613],[3.442,-3.026,-.968],[3.613,-3.453,-1.241]]
 const ws=rear?[.58,.749,.649,.448,.349,.332,.379,.247,.319]:[.693,.711,.568,.449,.393,.442,.303,.284,.383]
 sweep(b,p(pts),ws,pelt,.824,12,27,[.161,.22,1])
 for(let i=0;i<5;i++){
   const [x0,y0,z0]=pts[i+1],r=ws[i+1]
   b.egg(i%2?0x106074:0x197f87,d*(x0+r*.526),y0,z0,.368*r,.786*r,r*.925,0,10,rear?-.614:.677)
   for(let k of [-1,1])sweep(m,p([[x0+r*.43,y0+r*.36,z0+k*r*.839],[x0+r*.816,y0+r*.041,z0+k*r*.461],[x0+r*.816,y0-r*.46,z0],[x0+r*.72,y0-r*.78,z0-.061]]),[.006,.032,.04,.001],amber,.916,5,9)
 }
 let [x0,y0,z0]=pts[8]
 for(let i=0;i<4;i++){
   let [x,y,z]=pts[3+i]
   const a=p([[x-.107,y,z],[x+.09,y+.211,z+.66],[x+.275,y+.353,z+1.316],[x+.396,y+.102,z+1.94],[x+.461,y+.243,z+2.33],[x+.726,y+.38,z+3.29]])
   plume(h,a,.293+i*.036,i%2?white:curls,[.24,1,.23],d*.49,small?11:16,.47,7)
 }
 b.egg(0x1a6879,d*x0,y0,z0,.611,.432,.571,0,12,.557,-.312*d)
 for(let k=0;k<5;k++){
   const a=-1.438+k*.691,u=sin(a),v=-cos(a),dorsal=k===0
   const x=x0-.138+u*(dorsal?.596:.821),z=z0+v*(dorsal?-.82:1.22)
   let yy=y0+(dorsal?-.299:-.572+.108*k)
   sweep(b,p([[x0-.1+u*.214,y0+.121,z0+v*.172],[lerp(x0,x,.42),y0-.136,z0+.479*(z-z0)],[lerp(x0,x,.78),yy+.063,z-.211*(z-z0)],[x,yy,z],[x+.095*u,yy-.166,z+(z-z0)*.081]]),[.212,.192,.151,.143,.118],[sea,jade,0x338d90,0x695537],.945,8,13)
   const dx=u*.239,dz=(z-z0)*.146
   m.egg(0xd08c37,d*x,yy-.036,z,.163,.153,.165,0,8)
   sweep(m,p([[x,yy,z],[x+dx*.527,yy-.176,z+dz*.723],[x+dx,yy-.464,z+dz],[x+dx*.926,yy-.701,z+dz*.73],[x+dx*.647,yy-.858,z+dz*.074]]),[.137,.133,.102,.051,.001],metal,.88,8,14)
 }
 for(let i=6;i<=7;i++){
  const [x,y,z]=pts[i]
  const r=ws[i]
  m.rod(i===6?0xf4cd71:0xb7772b,p([[x-.054,y+.073,z+.066]])[0],p([[x+.054,y-.059,z-.061]])[0],r*1.173,r*1.093,0,10)
 }
 b.draw(root,material.scute).name='Curling talons'
 h.draw(root,material.hair).name='Ankle plumes'
 m.draw(root,material.metal).name='Golden claws'
 return root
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
 rig(s,mats.scute,'Overlapping jade scales')
 rig(h,mats.hair,'Dorsal fins and tail plumes')
 rig(m,mats.metal,'Swept blades and gilded rims')
 const legs=[]
 for(let rear of [false,true])for(let d of dirs){
   let at=rear?43.61:10.784
   const anchor=group(root),paw=talons(anchor,mats,d,rear,w.compact)
   legs.push({at,d,rear,anchor,paw})
 }
 return {root,bones,legs,rows,skinList,skeleton}
}

