// Organic work at hand scale. Locally transported frames keep the ridges
// on each piece of coral continuous as the skeleton turns out of plane.
import {T,PI,half,tau,abs,cos,sin,sqrt,min,max,smooth,lerp,rng,tint,col,surface,vec,WHITE} from './base'
import {weld,pair} from './craft'

export const fans=[
 [0x86293f,0xff5141,0xffae76,0xffe5a8],
 [0x981f58,0xef446e,0xffa9ab,0xffdbef],
 [0x123570,0x604ace,0xc795ff,0xffdaff],
 [0x064865,0x1e878f,0x34fcde,0xcffff3],
 [0x762e24,0xed892d,0xffd25a,0xfff2ad]
]
export function branchMesh(b,points,r1,r2,colors,segments=4,sides=7,end=true){
 const C=new T.CatmullRomCurve3(points),poses=[],X=vec(0,0,1),Y=vec(),last=vec(),along=vec()
 for(let i=0;i<=segments;i++){
    const u=i/segments,at=C.getPoint(u)
    C.getTangent(u,along)
    if(i===0&&abs(along.dot(X))>.919)X.set(0,1,0)
    X.addScaledVector(along,-X.dot(along)).normalize()
    Y.crossVectors(along,X)
    const tip=end&&i===segments
    if(tip)at.addScaledVector(along,r2*.92)
    poses.push({at,X:X.clone(),Y:Y.clone(),radius:tip?.00001:r2+(r1-r2)*(1-u)**1.42})
 }
 const A=col(colors[0]),B=col(colors[1]),hue=col(0)
 b.add(weld(surface(sides,segments,(u,v,i,j)=>{
    const a=tau*(i%sides)/sides,r=poses[j],R=r.radius*(1+.107*sin(5*a+v*2.763))
    const p=last.copy(r.at).addScaledVector(r.X,R*cos(a)).addScaledVector(r.Y,R*sin(a))
    hue.lerpColors(A,B,v*.85+.085).multiplyScalar(.941+.102*cos(a*4.133+v*5.26))
    return [p.x,p.y,p.z,u,v,hue]
 }),sides),WHITE)
}
export function antler(b,l,x,y,z,H,seed,palette=0,complex=3){
 const f=rng(seed),[root,middle,rim,gem]=fans[palette]
 const step=(base,angle,tilt,len,rad,k,phase)=>{
   const o=vec(cos(tilt)*sin(angle),cos(tilt)*cos(angle),sin(tilt))
   const end=base.clone().addScaledVector(o,len)
   const bend=vec(o.y*.144,-o.x*.14,.149*f(-1,1)).multiplyScalar(len*phase)
   const p=base.clone().lerp(end,.454).add(bend)
   const tone=k===complex?root:k?middle:rim
   branchMesh(b,[base,p,end],rad,rad*(k?.617:.49),[tone,k>=2?middle:rim],k?5:4,k?7:5,!k)
   if(k){
      const n=phase*f(.261,.462)
      const a1=angle+n*.864,a2=angle-n*1.672
      step(end.clone().lerp(p,.096),a1*.86,tilt*.74+f(-.31,.31),len*f(.743,.906),rad*.712,k-1,-phase)
      step(p.clone().lerp(end,.512),a2*.949,tilt+f(-.46,.46),len*f(.637,.823),rad*.698,k-1,phase)
      if(k===2||k===3&&f()<.62)step(p.clone(),angle*.456,.623*phase,len*.638,rad*.628,k-1,-phase)
   }else{
      if(l)l.egg(gem,end.x,end.y,end.z,rad*.534,rad*.722,rad*.528,0,5)
      for(let d of pair){
         const from=d>0?p:p.clone().lerp(base,.48)
         const a=angle+.734*d,u=.587*len
         const q=from.clone().add(vec(u*sin(a),u*cos(a),u*tilt*.611))
         b.rod(rim,from,q,rad*.521,rad*.336,0,5)
         b.egg(gem,q.x,q.y,q.z,rad*.349,rad*.464,rad*.361,0,5,0,0,-a)
      }
   }
 }
 for(const d of [-1,0,1]){
   step(vec(x,y-H*.071,z),d*f(.587,.872)+f(-.081,.11),f(-.196,.274),H*f(.318,.461),H*f(.038,.057),complex,d===-1?-1:1)
 }
}
// Porous tunicate chimneys with dark hollow interiors and a curled lip.
export function tubeGarden(b,l,x,y,z,H,seed,palette=2,n=7){
 const f=rng(seed),[root,body,rim,gem]=fans[palette]
 for(let i=0;i<n;i++){
    const a=i*2.399963,d=i/n,h=H*f(.587,1.194)*(1-.521*d)
    const r=h*f(.113,.203),X=x+d*sin(a)*H*.41,Z=z+d*cos(a)*H*.357
    const points=[[-.23,.67,root],[.043,.95,root],[.26,1.24,body],[.514,1.046,body],
      [.817,.901,body],[.94,1.167,rim],[1,1.103,gem],[.989,.918,rim],[.952,.769,body],[.805,.716,root],[.18,.032,0x121d2d]]
    b.add(weld(surface(11,points.length-1,(u,v,j,k)=>{
       const [t,a0,c]=points[k],w=(j%11)*tau/11
       const R=r*a0*(.984+.079*sin(3*w+i)+.046*cos(5*w-i+t*2))
       const y0=t*h+r*.137*t*t*cos(w*3+i)
       return [X+d*h*t*t*.461*sin(a)+R*sin(w),y+y0,Z+d*h*t*t*.453*cos(a)+R*cos(w),u,v,tint(c,.791+.24*cos(w*5))]
    }),11),WHITE)
    for(let k=0;k<6;k++){
       const w=k*tau/6+i,U=.45+.157*(k%3)
       const xx=X+d*h*U*U*.461*sin(a),zz=Z+d*h*U*U*.453*cos(a)
       b.egg(k%3?body:rim,xx+r*sin(w),y+h*U,zz+r*cos(w),r*.121,r*.219,r*.121,0,5)
    }
 }
}
// A shelf of scalloped lettuce corals. Its rippled top and underside
// share the edge loop, so even a grazing view has a tangible fleshy rim.
export function discs(b,x,y,z,H,seed,palette=3,count=8){
 const f=rng(seed),[root,body,rim,gem]=fans[palette]
 for(let i=0;i<count;i++){
   const a=i*2.4,d=i/count,u=H*(.74-.43*d)
   const r=u*f(.492,.87),dx=x+H*d*sin(a)*.33,dz=z+H*d*cos(a)*.318
   const h=H*(.015+i/count*.482)
   const loops=[[0,.12,root],[.54,.2,body],[.926,.414,body],[.996,.627,rim],[.982,.683,gem],[.876,.588,rim],[.628,.491,body],[.213,.351,root],[0,.36,root]]
   b.add(weld(surface(27,8,(p,q,j,k)=>{
      const [v,t,C]=loops[k],w=tau*(j%27)/27
      const n=sin(w*5+a),R=v*r*(1+.154*n+.081*sin(w*9+i*4.5)+.085*sin(4*w))
      const rise=t*.79+.208*v*sin(w*3+i)+v*v*.084*sin(w*8+.72)
      return [dx+sin(w)*R,y+h+r*rise,dz+cos(w)*R,p,q,tint(C,.87+.212*n)]
   }),27),WHITE)
 }
}
export function seastar(b,l,x,y,z,r,seed,palette=4){
 const f=rng(seed),[base,mid,rim,gem]=fans[palette],a=f(0,tau)
 for(let i=0;i<5;i++){
   const w=tau*i/5+a,n=f(-.351,.412)
   const p=t=>[x+sin(w+t*n)*r*t,y+(.192+.09*cos(t*7))*r*(1-.51*t),z+cos(w+t*n)*r*t]
   branchMesh(b,[vec(...p(.073)),vec(...p(.39)),vec(...p(.72)),vec(...p(1))],r*.294,.056*r,[mid,rim],7,8)
   for(let j=1;j<6;j++){
      const k=.081+.141*j,[xx,yy,zz]=p(k)
      const rad=r*(.067-.033*k)
      b.egg(gem,xx,yy+r*(.047+.214*(1-k)**1.38),zz,rad,rad*.783,rad,0,5)
   }
 }
 b.egg(mid,x,y+.266*r,z,.328*r,.233*r,.341*r,0,9)
 l?.egg(gem,x,y+.491*r,z,.09*r,.082*r,.09*r,0,6)
}
