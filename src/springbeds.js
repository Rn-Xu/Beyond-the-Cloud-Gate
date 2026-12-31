// Ground-scale companions to the two living medicine plants. Sizes are in
// metres. The clump pivots, leaves, flower joints and seed heads all bend
// with the same wind field in herbarium.js.
import {PI,tau,cos,sin,abs,max,min,clamp,smooth,lerp,sqrt,rng,vec,col,tint,WHITE,surface} from './base'
import {sweep,ramp} from './carving'
import {herbarium,rib,fern,reed} from './herbarium'

const pink=ramp([0xdc8478,0xfdbcb6,0xffd6cc,0xffebd6])
export const curledPetals={name:'落红 · 曲瓣',distance:14.6,full:.365,skirt:.79,make(b,small){
   const random=rng(83729)
   for(let i=0;i<(small?5:9);i++){
      const a=random(0,tau),x=random(-.33,.33),z=random(-.37,.37)
      const h=random(.051,.1),w=h*random(.28,.433),lift=random(.045,.259),shade=random(.683,1.273)
      b.add(surface(4,small?3:5,(u,v)=>{
         const q=u*2-1,L=h*(v-.5),W=q*w*sin(PI*v)**.737
         return [x+W*cos(a)+L*sin(a),.006+lift*h*(q*q*.49+.817*(v-.61)**2)*(.439+sin(PI*v))+.001*sin(v*4+q),z+L*cos(a)-W*sin(a),u,v,pink(v,shade*(.897+.127*q*q))]
      },true),WHITE)
   }
}}

const broadleaf={name:'箬叶 · 青篁',distance:18.47,full:.332,make(b,small){
   const rnd=rng(2639)
   for(let k=0;k<(small?7:11);k++){
      const a=k*2.4,d=rnd(.232,.786),H=rnd(.266,.727)*(.907-.523*d),tilt=rnd(-.87,.87)
      const w=rnd(.097,.162),phase=rnd(-2.11,1.119)
      const c=ramp(k%4===1?[0x323829,0x748337,0xc1c168]:[0x1c3929,0x49773b,0x8eb356])
      b.add(surface(small?4:6,small?6:10,(u,v)=>{
          const q=u*2-1,L=d*(.57*v+.43*v*v),turn=a+tilt*v*.48
          const W=w*(sin(v*PI)**.84)*(1.18-.49*v),s=q*W
          const h=H*v+d*.359*sin(PI*v)+W*(.212*abs(q)**1.5+.459*q*sin(2*v+phase)+.042*cos(q*9))
          const color=c(v,(.89+.11*cos(10*q)+.22*(1-abs(q))**6+.213*abs(q)**6)*(.793+.279*v))
          return [L*sin(turn)+s*cos(turn),h-.017,L*cos(turn)-s*sin(turn),u,v,color]
      },true),WHITE)
   }
}}
const palette=[0xe2e4c5,0xeee2b7,0xe5eece,0xf8eecb,0xe3f6f1,0xd4e4be]
export function springBeds(s){
 const {b}=s,H=herbarium(s)
 const trees=[[7.196,-10.448,6.39,113,true],[-6.977,-10.111,5.47,251,true],
    [5.737,11.177,6.977,109,false],[-5.798,10.977,7.144,247,true],
    [12.103,5.166,4.41,124,false],[-12.204,-3.568,5.976,262,false]]
 const r=rng(1219407)
 const rejected=(x,z,R)=>{
    const X=abs(x)
    if((X/14.14)**2+(z/13.99)**2>(.984-R/13.94)**2)return true
    if(X<8.2+R&&z> -6.899-R&&z<7.586+R)return true
    if(X<3.54+R&&z> -9.991-R&&z< -7.938+R||X<2.214+R&&z< -9.44+R)return true
    if(X<2.537+R&&z>7.02-R)return true
    if((X-4.534)**2+(z+8.351)**2<(.384+R)**2)return true
    for(let [x0,z0] of [[3.437,-8.441],[3.727,-9.684]])if(abs(X-x0)<.412+R&&abs(z-z0)<.418+R)return true
    if(x>0&&z> -3.226&&z<4.092)return true
    return false
 }
 const bed=(spec,x,z,radius,a,dy=0,tone=0,tilt=0,roll=0)=>{
    const ground=spec===curledPetals
    if(rejected(x,z,(ground?.489:spec===hairgrass?.397:.682)*radius))return false
    const color=tone||palette[Math.floor(r(0,palette.length))]
    // The wood drifts sideways as it fans out of the trunk. Check the
    // actual transformed cross sections, not the original tree centre.
    let size=radius
    const reach=spec===broadleaf?.631:spec===hosta?.424:spec===fern?.524:ground?.279:.248
    for(const [X,Z,R,Y] of b.rootward||[]){
       if(Y-R>radius*.94)continue
       const dx=x-X,dz=z-Z
       if(abs(dx)>1.43||abs(dz)>1.43)continue
       const room=sqrt(dx*dx+dz*dz)-R
       if(room<reach*size)size=room/reach
    }
    if(size<radius*.69)return false
    radius=size
    H.place(spec,vec(x,-.0345+dy,z),radius,a,color,tilt,roll)
    if(!ground&&radius>.123){
       const w=radius*(spec===fern?1.96:1.492)
       b.contact(x,-.0328,z,w,w,.448,false,a)
    }
    return true
 }
 for(let [x,z,h,seed,flowering] of trees){
    b.contact(x,-.032,z,.546*h,.498*h,.67)
    const R=rng(seed*9567)
    const wind=R(0,tau)
    const amount=z< -8?1:.665
    for(let k=0;k<Math.round(11*amount);k++){
       const a=k*2.398+wind,rho=R(.513,1.479)
       const X=x+rho*sin(a),Z=z+rho*cos(a)
       if(k%5===1)bed(fern,X,Z,R(.322,.578),a+.66,0,0,R(-.137,.049))
       else if(k%3===1)bed(fivePetals,X,Z,R(.164,.263),a+.822,0,0xffead9)
       else bed(broadleaf,X,Z,R(.137,.454),a)
       for(let j=0;j<4;j++){
          let q=R(0,tau),w=R(.133,.587)
          bed(hairgrass,X+w*sin(q),Z+w*cos(q),R(.117,.343),a+j*2.65)
       }
    }
    if(!flowering)continue
    for(let j=0;j<Math.round(46*amount);j++){
       const a=R(0,tau),rho=R(.634,2.895)
       const X=x+rho*sin(a)-.281,Z=z+rho*cos(a)*.831+.213
       if(R()<.21&&j<15)continue
       bed(curledPetals,X,Z,R(.342,.813),a*2.3,0,j%5===1?0xffbdad:0xffe8d8)
    }
 }
 // Beside the raised porch the ground stays low; the taller, pale
 // blooms are on the cloud-facing side of the stones, away from the path.
 for(let d of [-1,1]){
    const east=d>0
    const add=(spec,x,z,R,a=0,tone)=>bed(spec,x*d,z,R,d*a,0,tone)
    for(let [x,z,h] of east?[[5.956,-10.124,.536],[6.533,-9.702,.399],[7.989,-9.583,.441],[8.236,-9.642,.321]]:
       [[6.471,-9.292,.625],[6.613,-9.456,.476],[4.796,-10.191,.478]])add(hosta,x,z,h,x+z,0xfff3ec)
    for(let [x,z,h] of [[5.138,-9.139,.409],[5.631,-9.098,.302],[6.28,-9.026,.43],[4.424,-9.699,.398],[7.733,-9.68,.531],[4.012,9.767,.483]]){
       add(d>0?fern:broadleaf,x,z,h,r(0,tau))
       add(hairgrass,x+.211,z+.148,h*.716,x)
    }
    for(let [X,Z,R] of [[5.414,-9.03,.37],[6.447,-9.231,.363],[4.437,-10.118,.39],[4.948,-10.323,.21],[6.537,-10.953,.29],[7.963,-9.311,.345],[8.21,-8.121,.421],[4.174,10.411,.31],[4.879,9.534,.3]]){
       const n=r(4,7),q=r(0,tau)
       for(let i=0;i<n;i++){
          const a=q+2.4*i,h=R*sqrt(i/n)
          const x=X+h*sin(a),z=Z+h*cos(a)
          if(i===0||i===2||i===4)add(fivePetals,x,z,r(.14,.316),a,i===0?0xffeee7:0xffe7cd)
          else add(hairgrass,x,z,r(.144,.382),a+.52)
       }
       if(r()>.39)add(reed,X,Z,r(.214,.351),q)
    }
    for(let k=0;k<27;k++){
       const X=r(3.86,8.57),Z=r(-7.93,-7.1)
       add(curledPetals,X,Z,r(.249,.683),r(0,tau),k%4===1?0xffafa5:0xffdfd1)
    }
    for(let i=0;i<7;i++){
       const X=r(3.942,5.6),Z=r(-9.979,-8.154)
       add(curledPetals,X,Z,r(.253,.67),r(0,tau),0xffcbb7)
    }
    // Small oasis on the far bank keeps the fox's walking line clear.
    for(let j=0;j<14;j++){
       const a=r(0,tau),R=r(.416,1.054)
       const X=4.421+R*sin(a),Z=10.399+R*.69*cos(a)
       add(j%5===0?broadleaf:hairgrass,X,Z,r(.167,.337),a)
    }
 }
 H.commit()
 if(__DEBUG__)s.w.courtBeds=s.beds
}
const grasses=[[0x293922,0x436537,0x869552],[0x233321,0x5e772e,0xbcc66e],[0x262d1d,0x465526,0x9fa251]]
export const hairgrass={name:'春芒 · 弯穗',distance:18.3,full:.193,make(b,small){
   const r=rng(28301)
   for(let i=0;i<(small?9:17);i++){
      const a=i*2.3994,w=r(.011,.038),h=r(.234,1.34),dx=.235*r(.02,1),relax=r(.041,.639)
      const hue=ramp(grasses[i%3])
      b.add(surface(2,small?3:5,(u,v)=>{
         const q=u*2-1,shift=w*q*(1-v)**.657,dist=dx+.585*relax*v*v+.096*h*v,rot=a+.296*v
         const s=sin(rot),c=cos(rot)
         return [dist*s+shift*c,-.037+h*(v-relax*v*v*.873)+w*(1-abs(q))*sin(PI*v)*.49,dist*c-shift*s,u,v,hue(v,q?.821:1.042)]
      },true),WHITE)
   }
   for(let i=0;i<2;i++){
      const a=1.73+i*3.44,x=.317*sin(a),z=.317*cos(a),h=.971-.263*i
      const stem=t=>[x*(.2+.35*t+.45*t*t),t*h-.034-.144*t*t,z*(.2+.35*t+.45*t*t)]
      sweep(b,[stem(0),stem(.47),stem(1)],[.006,.004],[0x566433,0x9c9952],1,4,5)
      for(let j=0;j<6;j++){
         const t=.802+.036*j,k=a+2.43*j,p=stem(t),s=.042-.025*j/6
         rib(b,p,[p[0]+s*sin(k),p[1]+.073,p[2]+s*cos(k)],.014,[0x947b40,0xf5cf83],2,.058)
      }
   }
}}
const primrose=[[0xbf7140,0xffcf59,0xffefae,0xfffad6],[0xc67951,0xffdb99,0xf4c8bc,0xffecda]]
export const fivePetals={name:'林下 · 报春花',distance:16.4,full:.162,make(b,small){
   const r=rng(8227)
   for(let i=0;i<6;i++){
      const a=i*2.4,k=r(.254,.589)
      rib(b,[0,-.056,0],[k*sin(a),r(.057,.344),k*cos(a)],k*.262,[0x30432d,0x54823c,0x8ca353],4,.203,.236,null,!small)
   }
   for(let i=0;i<(small?3:5);i++){
      const a=i*2.433,A=r(.196,.47),h=r(.394,.731),R=r(.118,.174),x=A*sin(a),z=A*cos(a)
      const p=[x,h,z]
      sweep(b,[[.022*sin(a),-.047,.022*cos(a)],[x*.42,h*.612,z*.66],p],[.011,.007,.004],[0x4a612b,0x889845],1,4,small?3:5)
      for(let j=0;j<5;j++){
         const angle=j*tau/5+.618*i
         const v=[x+R*sin(angle),h+.027+.041*sin(1.91*a+angle),z+R*cos(angle)]
         rib(b,p,v,.051,primrose[i%2],small?3:5,-.058,-.295,null,false,true)
      }
      b.egg(0xe29026,x,h+.006,z,.052,.024,.052,0,6)
      if(!small)for(let j=0;j<6;j++)b.egg(0xffde76,x+.036*sin(j*1.047),h+.024,z+.036*cos(j*1.047),.01,.012,.01,0,4)
   }
}}
export const hosta={name:'玉簪 · 乳白垂花',distance:24,full:.376,make(b,small){
   const r=rng(32948)
   for(let i=0;i<(small?7:13);i++){
      const a=2.397*i,d=r(.296,.584),h=r(.241,.506)
      const p=ramp(i%3?[0x1e3127,0x3e6645,0x75a161]:[0x224025,0x63823e,0x97ad5c])
      b.add(surface(small?4:8,small?5:9,(u,v)=>{
         const q=2*u-1,k=sin(v*PI)**.711,W=.129*q*k,stroke=d*(.27*v+.73*v*v)
         const H=h*(.814*v+sin(PI*v)*.397)+.03*k*(abs(q)**1.231+.129*cos(6*PI*q))
         const C=p(v,(.939+.15*cos(q*4*PI))*(1+.132*q))
         if(abs(q)>.917)C.lerp(col(0xd6d28b),.357)
         return [stroke*sin(a)+W*cos(a),-.049+H,stroke*cos(a)-W*sin(a),u,v,C]
      },true),WHITE)
   }
   for(let i=0;i<2;i++){
      const k=1-.137*i,d=i?1:-1
      const stem=t=>[d*(.024+.171*t*t),k*t-.031,t*.033+.127*sin(2.86*t)]
      sweep(b,[stem(0),stem(.339),stem(.724),stem(1)],[.018,.009,.006],[0x4c602b,0x94a95a,0xa0af80],1,small?4:6,8)
      for(let j=0;j<(small?4:6);j++){
         const a=j*2.36+i+.723,t=.628+j*.068,p=stem(t),R=.113+.033*cos(j*2.24)
         const top=[p[0]+.073*sin(a),p[1]+.045,p[2]+.073*cos(a)]
         const base=[top[0]+R*sin(a),top[1]-.137+.017*j,top[2]+R*cos(a)]
         sweep(b,[p,top,base],[.007,.009,.025,.038],[0x607638,0xa8c277,0xcdbdd1,0xfff3e1],1,6,7)
         for(let n=0;n<5;n++){
            const v=n*tau/5,c=cos(v),s=sin(v)
            const crown=[base[0]+.034*c*cos(a)+.023*sin(a),base[1]-.018+.043*s,base[2]-.034*c*sin(a)+.023*cos(a)]
            rib(b,base,crown,.014,[0xd1c1db,0xfff4e7],3,.056,-.19,[sin(a),-.812,cos(a)])
         }
         b.egg(0xe7a453,base[0]+.018*sin(a),base[1]-.014,base[2]+.018*cos(a),.014,.014,.014,0,5)
      }
   }
}}
