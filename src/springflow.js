// Sweep a tube through the moving tea particles. The head and tail are
// sections of the same curve, so no fixed cylinder ever blinks on and off.
import {T,PI,tau,half,cos,sin,sqrt,pow,smooth,lerp,min,max,abs,vec,col,tint,mesh,Batch,surface} from './base'
import {teaThread,pearls} from './silktea'
import {TEA,CELADON} from './springclay'
import {receiving,guest,teaRadius} from './springtray'
import {pouring,particle,bottom,full,teaReady,pourStart,pourEnd} from './springpour'
function liquid(w,parent,M,N,build,reverse=false){
 const g=surface(M,N,(s,t)=>[s,t,0,s,t,build(s,t)],reverse)
 const id=new Uint8Array((M+1)*(N+1)).fill(TEA)
 g.setAttribute('atlas',new T.BufferAttribute(id,1))
 const p=g.attributes.position,n=g.attributes.normal
 p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage)
 const o=mesh(parent,g,w.pal.arch)
 o.frustumCulled=false
 o.visible=false
 return {p,n,o}
}
function thread(w,parent){
 const M=w.compact?8:14,N=w.compact?19:29
 const {p,n,o}=liquid(w,parent,M,N,(u,v)=>col(0xf3bc55).lerp(col(0xb9651f),.48+.34*cos(u*tau*2)+.174*sin(v*14)))
 const q={},d={},z=vec(),r=vec(),a=vec()
 o.name='一线春水'
 o.material=w.threadTea??=teaThread(w)
 const rows=Array.from({length:N+1},()=>({}))
 const ring=Array.from({length:M+1},(_,i)=>[cos(i*tau/M),sin(i*tau/M)])
 function spin(t,state){
    o.visible=state.flow&&state.youngest-state.oldest>.000033
    if(!o.visible)return
    let j=0
    for(let k=0;k<=N;k++){
       const u=k/N,age=lerp(state.oldest,state.youngest,u)
       particle(age,t,rows[k])
    }
    for(let k=0;k<=N;k++){
       const A=rows[max(0,k-1)],B=rows[min(N,k+1)],q=rows[k]
       // Follow the true curve, including the small motions of the ewer.
       z.set(B.wx-A.wx,B.wy-A.wy,B.wz-A.wz).normalize()
       if(k===N&&t<pourEnd)z.set(-q.tx,-q.ty,0)
       r.set(-z.y,z.x,0).normalize();a.crossVectors(z,r)
       const radius=max(.00003,q.radius*(1+.028*sin(81*t+k*.563)))
       const extension=k===N&&t<pourEnd?.0021:0
       for(const [c,s] of ring){
          const X=r.x*c+a.x*s,Y=r.y*c+a.y*s,Z=a.z*s
          p.setXYZ(j,q.wx+radius*X+extension*z.x,q.wy+radius*Y+extension*z.y,q.wz+radius*Z)
          n.setXYZ(j++,X,Y,Z)
       }
    }
    n.needsUpdate=p.needsUpdate=true
 }
 return {spin,o,rows}
}
function pool(w,parent,a,second){
 const M=w.compact?32:56,N=w.compact?8:12
 const {p,n,o}=liquid(w,parent,M,N,(s,t)=>col(second?0xb26b28:0xc07926)
    .lerp(col(0xf6c84e),.17+.688*t+.107*sin(s*tau*2.0)),true)
 o.name=second?'待客盏':'山水盏'
 o.position.set(a.x,0,a.z)
 const angles=Array.from({length:M+1},(_,i)=>[sin(tau*i/M),cos(tau*i/M)])
 function move(t,h,d){
    o.visible=h>bottom+.00014
    if(!o.visible)return
    const r=teaRadius(h),scale=second?.000038:.0015*(1-smooth(t,teaReady,teaReady+1.93))*smooth(h,bottom,bottom+.0138)
    const x0=d?.wx-a.x||0,z0=d?.wz-a.z||0
    let j=0
    for(let k=0;k<=N;k++){
       const v=k/N,R=r*(.001+v*.9995)
       for(let i=0;i<=M;i++){
          const [s,c]=angles[i],X=R*s,Z=R*c
          const x=X-x0,z=Z-z0,u=sqrt(x*x+z*z)+.000011
          const phi=u*348.-t*27.041
          const dy=scale*(sin(phi)*.6+.4*sin(u*162.-t*19.34))*(1.-v*v)
          const raised=.00052*v**12
          const slope=scale*(206.*cos(phi)+64.*cos(u*162.-t*19.34))*(1.-v*v)
          const dx=-slope*x/u-.108*s*v**11,dz=-slope*z/u-.108*c*v**11
          const l=1/sqrt(1+dx*dx+dz*dz)
          p.setXYZ(j,X,h+dy+raised,Z)
          n.setXYZ(j++,dx*l,l,dz*l)
       }
    }
    n.needsUpdate=p.needsUpdate=true
 }
 return {move,o}
}
export function leafOnTea(w,parent,pos){
 const b=new Batch()
 for(let i=0;i<2;i++)b.frame(0,0,0,i?2.75:0,()=>{
   b.add(surface(7,9,(u,v)=>{
      const k=2*u-1,d=.00028+.00546*pow(abs(sin(v*PI)),.673)
      const x=d*k+.0031*sin(v*PI),z=.0234*v,y=.00046*k*k+.00082*sin(v*PI)
      return [x,y,z,u*.012,v*.034,i?0x5f761a:0x687b31]
   },true),0xffffff)
   b.tube(0xd6a240,[[0,.0001,0],[.003,.001,.0114],[0,.00017,.0234]],.00042,7,4,.00009)
 })
 const leaf=b.draw(parent,w.pal.arch)
 leaf.position.set(pos.x+.028,full+.0001,pos.z-.008);leaf.rotation.y=.613;leaf.name='一芽二叶'
 return leaf
}
export function teaFlow(w,parent){
 const liquid0=pool(w,parent,receiving,false),jet=thread(w,parent)
 const other=pool(w,parent,guest,true)
 const mint=leafOnTea(w,parent,guest)
 other.move(0,full)
 const foam=pearls(w,parent)
 const tick=(dt,state,h)=>{
    jet.spin(dt,state)
    const point=state.touch&&jet.o.visible?jet.rows[0]:null
    foam(dt,h,point)
    liquid0.move(dt,h,state.touch&&jet.o.visible?jet.rows[0]:null)
 }
 return {tick,liquid0,other,mint,jet}
}
