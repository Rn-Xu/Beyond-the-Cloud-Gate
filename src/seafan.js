// A freehand stroke becomes a branching fan coral. Start the trunk at
// the lowest point, then propagate growth in *both* directions along the
// user's stroke. Extra buds grow off the sides later. Keep the original
// 49 sample drawing so every new rendering has exactly the same shape.
import {T,PI,half,tau,sin,cos,max,min,abs,sqrt,smooth,lerp,clamp,col,tint,vec,surface,group,rng,Batch,WHITE} from './base'
import {wire,gilt,pair,weld} from './craft'
import {branchMesh} from './polyp'

export const reefColors=[
 [0x113869,0x146d92,0x2cddc4,0x79fdfa,0xe8ffff],
 [0xa42a47,0xe84a37,0xff9054,0xffca66,0xfff6b7]
]
export function coralShape(mark,variant,mat,light){
 const root=group()
 const hue=reefColors[variant],rngSeed=mark.reduce((h,[x,y])=>((h+x)*833+y)%9761733,1852)
 const b=new Batch(),l=new Batch(),s=rng(rngSeed),growth=[]
 let chain=[],bottom=0
 for(let i=0;i<mark.length;i++){
   const [x,y]=mark[i]
   chain.push(vec((x-127.5)/132.1,(255-y)/135.1,.116*sin(i*.192+.76)+.018*cos(i*.473)))
   if(y>mark[bottom][1])bottom=i
 }
 // Remove consecutive duplicates in a stationary tap. If the stroke
 // doubles back, a small displacement in depth preserves the crossing.
 const old=chain
 chain=old.filter((p,i)=>!i||p.distanceToSquared(old[i-1])>.000171)
 if(chain.length<2)chain=[vec(0,0,0),vec(.01,.213,0)]
 bottom=chain.reduce((k,p,i)=>p.y<chain[k].y?i:k,0)
 const N=chain.length,end=chain[bottom],base=vec(0,-.048,0),offset=.396-.221*end.y
 for(let p of chain)p.y+=offset
 function part(at,t0,t1,f){
    const start=b.a.length,glow=l.a.length
    f()
    if(b.a.length>start)growth.push({color:0,start,end:b.a.length,at,t0,t1,last:-1})
    if(l.a.length>glow)growth.push({color:1,start:glow,end:l.a.length,at,t0,t1,last:-1})
 }
 const Y=vec(0,1,0),BL=vec(0,0,1)
 const rad=.059
 function sprout(source,way,H,R,K,age){
    const end=source.clone().addScaledVector(way,H)
    const middle=source.clone().lerp(end,.536)
    middle.x+=s(-.17,.17)*H;middle.z+=s(-.148,.151)*H
    part(source,age,age+.089,()=>{
       branchMesh(b,[source,middle,end],R,R*(K?.657:.618),K?[hue[1],hue[3]]:[hue[2],hue[4]],5,7,!K)
       if(K===0)l.egg(hue[3],end.x,end.y,end.z,R*.967,R*1.111,R*.956,0,7)
    })
    if(!K)return
    for(let d of pair){
       let q=way.clone().applyAxisAngle(BL,d*s(.224,.942)).applyAxisAngle(Y,d*s(.13,.757))
       q.y+=.312
       sprout(end.clone().lerp(middle,d<0?.514:.032),q.normalize(),H*s(.412,.658),R*.613,K-1,age+.081)
    }
 }
 part(base,0,.234,()=>{
   const a=vec(end.x*.231,end.y*.324,.067),h=vec(end.x*.826,end.y*.696,-.063)
   branchMesh(b,[base,a,h,end],.169,.085,[hue[0],hue[2]],19,13,false)
   for(let k=0;k<6;k++){
      const p=vec(.352*sin(k*2.4),-.071,.347*cos(k*2.4))
      branchMesh(b,[p,p.clone().multiplyScalar(.651).addScaledVector(Y,.096),a],.03,.073,[hue[2],hue[0]],7,7,false)
   }
 })
 // Tube rings and adjacent join bulbs are kept together. Rendering
 // selects only those pieces whose ends have started growing.
 const span=max(bottom,N-1-bottom),when=i=>.211+.464*abs(i-bottom)/span
 let bud=-10,next=0
 for(let i=0;i<N;i++){
   const p=chain[i],j=i+Math.sign(bottom-i)
   const prev=chain[j]
   if(i!==bottom)part(prev,when(j),when(i)+.004,()=>{
      const f=.062-.026*abs(i-bottom)/span
      const mid=prev.clone().lerp(p,.5)
      branchMesh(b,[prev,mid,p],f*1.048,f,[hue[2],hue[3]],3,9,false)
      const d=rad*(.854+.327*cos(8*i*PI/N)**2)
      b.egg(hue[2],p.x,p.y,p.z,d*1.136,d,d*.991,0,8)
      const a=prev.clone(),q=p.clone();a.z+=f*.971;q.z+=f*.976
      l.rod(hue[4],a,q,.016,.014,0,5)
      l.egg(hue[4],q.x,q.y,q.z,.016,.017,.016,0,5)
   })
   const v=p.distanceTo(chain[Math.max(0,i-1)])
   if(i>0)next-=v
   if(i===0||i===N-1||next<=0&&i-bud>2){
     const sign=s(0,1)>.52?1:-1
     const D=chain[min(N-1,i+2)].clone().sub(chain[max(0,i-2)])
     const orient=vec(D.y*sign,.057-D.x*sign,s(-.167,.043)).normalize()
     orient.x+=.135*p.x;orient.y+=.33;orient.z+=s(-.174,.148)
     sprout(p,orient.normalize(),s(.133,.302),.042,2,when(i)+.043)
     bud=i;next=s(.18,.349)
   }
 }
 for(let k=0;k<5;k++){
    const a=.281+k*2.376
    sprout(vec(.079*sin(a),.093,.084*cos(a)),vec(sin(a),.536,cos(a)*.774).normalize(),s(.174,.354),.044,2,.342+k*.031)
 }
 const meshes=[b.draw(root,mat),l.a.length?l.draw(root,light):null]
 const positions=meshes.map(o=>o?.geometry.attributes.position)
 let source=positions.map(g=>g?.array.slice())
 const maxTime=growth.reduce((n,p)=>max(n,p.t1),0)
 let value=1
 for(let i=0;i<growth.length;i++)growth[i].last=1
 function pose(v){
    if(v===value)return
    value=v
    if(!source)source=positions.map(g=>g?.array.slice())
    root.visible=v>.001
    for(let piece of growth){
       const {color,start,end,at,t0,t1}=piece,k=smooth(v*maxTime,t0,t1)
       if(k===piece.last)continue
       piece.last=k
       const arr=positions[color].array,p0=source[color]
       for(let n=start;n<end;n+=3){
          arr[n]=lerp(at.x,p0[n],k);arr[n+1]=lerp(at.y,p0[n+1],k);arr[n+2]=lerp(at.z,p0[n+2],k)
       }
       positions[color].needsUpdate=true
    }
    if(v===1)source=null
 }
 return {root,pose,get value(){return value},dispose(){
    root.removeFromParent()
    for(const o of meshes)if(o)o.geometry.dispose()
 },chain}
}
