// A shallow curved bamboo sieve. Reed directions share the same
// crossing table. Hold the height constant over a crossing, then
// reverse the order in the open gap between adjacent strips.
import {T,PI,tau,half,cos,sin,sqrt,pow,min,max,abs,floor,lerp,col,tint,surface,WHITE,GLAZE} from './base'
import {weld,pair} from './craft'
import {FIBRE,COPPER} from './springclay'
const honey=0xe39a46,pale=0xf8cb82,toffee=0x7f3817,oak=0xa15424,seal=0x453127
export function caneSheet(r,small){
 const count=r<.21?(small?4:6):small?5:8
 const reach=r-.005,d=(r-.011)/(count+.566),edge=.206
 const strips=[]
 for(let axis of pair)for(let row=-count;row<=count;row++){
    const along=(abs(row)+edge)*d
    const limit=sqrt(reach*reach-along*along)/d
    const levels=[-limit]
    for(let j=-count-2;j<=count+2;j++){
       for(let side of pair){
          const t=j+side*.261
          if(abs(t)<limit-.001)levels.push(t)
       }
    }
    levels.push(limit)
    const cross=[[-edge,-.00051,.61],[-edge,.00032,.69],[-.15,.00069,1.036],[.147,.00069,1.116],
       [edge,.00032,.749],[edge,-.00051,.617],[-edge,-.00051,.61]]
    const color=col(axis>0?0xd4934c:0xa15e2d).lerp(col(axis>0?0xffdda2:0xe39b51),.478+.218*cos(row*2.41))
    const g=surface(6,levels.length-1,(u,v,i,j)=>{
       const [s,coat,bright]=cross[i],k=levels[j]
       const x=(axis>0?row+s:k)*d,y=(axis>0?k:row+s)*d
       const q=floor(k),lift=((row+q)&1?1:-1)*axis
       const mix=min(1,max(0,(k-q-.261)/.478))
       const raised=lift*(1-2*mix)
       const z=-.029*(1-(x*x+y*y)/(r*r))+.00267*raised+coat
       const light=bright*(.912+.182*raised+.059*sin(9*x-41*y))
       return [x,y,z,(s+.5)*.174+row*.05,k*.013,tint(color,light)]
    },axis<0)
    weld(g,6)
    delete g.gridSize
    strips.push({g,axis,row})
 }
 return {count,d,edge,strips}
}
export function sieveBand(r,small){
 const n=small?40:64
 const list=[
   [-.027,-.008,toffee],[-.024,-.016,oak],[-.015,-.017,toffee],[.005,-.017,honey],[.013,-.014,oak],
   [.016,-.01,oak],[.016,.009,honey],[.014,.015,pale],[.01,.017,0xd27b42],[.007,.017,0x924523],
   [.004,.0163,0xa6552b],[.001,.0176,0xe2a052],[-.007,.0181,honey],[-.011,.018,pale],[-.013,.017,toffee],
   [-.018,.016,oak],[-.021,.012,pale],[-.026,.011,0xce782e],[-.027,.006,toffee],[-.027,-.008,toffee]
 ]
 const g=surface(n,list.length-1,(u,v,i,j)=>{
    const a=tau*(i%n)/n,[q,z,c]=list[j]
    return [cos(a)*(r+q),sin(a)*(r+q),z,u,v*.114,tint(c,.917+.089*cos(a*9)+.046*sin(a*7+v*4))]
 })
 weld(g,n)
 const A=g.attributes.normal
 for(let i=0;i<=n;i++){
    const k=A.count-1-n+i
    const v=new T.Vector3().fromBufferAttribute(A,k).add(new T.Vector3().fromBufferAttribute(A,i)).normalize()
    A.setXYZ(k,v.x,v.y,v.z);A.setXYZ(i,v.x,v.y,v.z)
 }
 delete g.gridSize
 return g
}
export function hookPlan(y,r,side){
   const wire=.0076,ring=.037,bolt=side?.024:.0143
   const axle=side?2.855-y:r+.371
   const loop=axle-(ring-wire-bolt-.00008)
   return {wire,ring,bolt,axle,loop}
}
export function strainer(b,x,y,z,r,angle){
 const small=b.compact,side=angle===-half
 const {wire,ring,bolt,axle,loop}=hookPlan(y,r,side)
 b.frame(x,y,z,angle,()=>{
    b.lod?.push([b.n,small?40:64,19,'ware','wovenRim'])
    b.add(sieveBand(r,small),WHITE,FIBRE)
    for(let q of caneSheet(r,small).strips){
       b.lod?.push([b.n,6,q.g.attributes.position.count/7-1,'ware','reed'])
       b.add(q.g,WHITE,FIBRE)
    }
    // Short, individually bent bindings sit around the perimeter.
    for(let i=0;i<6;i++){
       const a=PI*(i+.25)/3
       for(let j of pair){
          const t=a+j*.019
          b.tube(j>0?0xf4ce8b:0xc78441,[[-.021,-.013],[-.027,.003],[-.021,.016],[.011,.019],[.017,.009],[.015,-.012],[.006,-.017]]
             .map(([q,z])=>[(r+q)*cos(t),(r+q)*sin(t),z]),.0026,small?9:14,4,.00261,FIBRE)
       }
    }
    // The central grip flares into a tenon on the frame and tapers
    // before the eye, so the peg passes through instead of behind it.
    const len=loop-r-ring
    const n=small?14:20
    const bands=[
       [.003,.041,toffee],[.011,.046,honey],[.016,.046,pale],[.024,.044,oak],[.041,.043,oak],
       [.09,.043,honey],[.13,.041,seal],[.143,.044,pale],[.162,.044,honey],[.171,.04,seal],
       [.24,.037,toffee],[.47,.032,0x92361b],[.74,.031,0x6c2e1a],[.812,.032,0x462925],
       [.819,.035,honey],[.839,.035,pale],[.85,.031,seal],[.94,.028,0x72351e],
       [.978,.02,toffee],[.994,.011,oak],[1,.006,toffee]
    ]
    const g=surface(n,bands.length-1,(u,v,i,k)=>{
       const a=tau*(i%n)/n,[t,R,c]=bands[k]
       const w=R*(1-.027*cos(5*a))
       return [w*sin(a),r+t*len,w*cos(a)*.579,u,v,tint(c,1+.084*sin(6*a+2*v))]
    })
    delete g.gridSize
    b.add(weld(g,n),WHITE,FIBRE)
    b.ring(0xe8af5c,0,loop,0,ring,wire,0,0,0,small?24:32,8)
    if(!side){
       const start=-.359/cos(angle)
       b.rod(0x75341b,[0,axle,start],[0,axle,.039],bolt,bolt,FIBRE,14)
       b.rod(0xa76a36,[0,axle,-.298],[0,axle,-.262],.052,.047,COPPER,18)
       b.rod(0xd7a458,[0,axle,.029],[0,axle,.045],.024,.021,COPPER,16)
       b.egg(0x277269,0,axle,.044,.013,.013,.004,GLAZE,12)
    }
 })
}
