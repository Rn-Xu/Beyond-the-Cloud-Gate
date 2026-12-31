// Save only integer grid coordinates in the album. Terrain height and
// collision are measured again on the local mesh when entering a save.
import {PI,tau,sin,cos,hypot,abs,min,max,clamp,mod} from './base'
import {motifs} from './sealbank'

const step=PI/12
const {round}=Math
export const slots=16
export const limits={hut:1,stars:1,moon:2,bridge:1,magnolia:2,ginkgo:2,pagoda:6,spring:3}
export const reasons={
  margin:['移到纸内的平地','Move in from the edge'],
  steep:['移到溪岸平地','Aim at level grass'],
  path:['给入口和印案留路','Keep the entrance clear'],
  self:['往后退一步','Take a step back'],
  close:['稍微挪开一些','Too close to other pieces'],
  depth:['先走到水边','Stand by the stream'],
  blocked:['视线被挡住了','Move past the obstacle'],
  full:['请先收回一枚印','Recall a piece first']
}
export const frame=(x,z,rx,rz,angle=0)=>({x,z,rx,rz,angle,C:cos(angle),S:sin(angle)})
export function pointIn(box,x,z,margin=0){
   const a=x-box.x,b=z-box.z
   return abs(a*box.C-b*box.S)<box.rx+margin&&abs(a*box.S+b*box.C)<box.rz+margin
}
export function place(box,u,v){
   return [box.x+u*box.C+v*box.S,box.z-u*box.S+v*box.C]
}
function apart(p,q,margin){
   const tx=q.x-p.x,tz=q.z-p.z
   const c=abs(p.C*q.C+p.S*q.S),s=abs(p.C*q.S-p.S*q.C)
   return abs(tx*p.C-tz*p.S)>p.rx+c*q.rx+s*q.rz+margin||abs(tx*p.S+tz*p.C)>p.rz+c*q.rz+s*q.rx+margin
}
export function overlaps(p,q,margin=.161){
   return !apart(p,q,margin)&&!apart(q,p,margin)
}
export const cases=[-1,1].map(d=>frame(4.731*d,8.041,1.632,.497,-.338*d))
const reserved=[frame(0,10.251,2.191,1.817),...cases]
export const sets=motifs.map((m,i)=>({index:i,...m}))
// How much room the central opening needs *in addition* to the model's
// eaves. Preserve a path out of either door after a neighbour is moved.
function entrance(a,b){
   if(a.id!=='hut'&&a.id!=='moon'&&a.id!=='bridge')return false
   for(let sign of [-1,1]){
      const bridge=a.id==='bridge'
      const center=bridge?place(a,sign*(a.rx+.47),0):place(a,0,sign*(a.rz+.416))
      const pad=frame(...center,bridge?.51:.781,bridge?.741:.483,a.angle)
      if(overlaps(pad,b,.05))return true
   }
   return false
}
export function matches(plan,k){return plan.filter(q=>q.id===sets[k].id).length}
export function ready(plan,k){
   return plan.length<slots&&matches(plan,k)<limits[sets[k].id]
}
function trial(k,x,z,rot){
   const def=sets[k]
   if(def.id==='bridge'){x=0;z=clamp(z,2.34,5.54);rot=0}
   const tile=[k,round(x*100),round(z*100),mod(rot,24)]
   const p=frame(tile[1]*.01,tile[2]*.01,def.rx,def.rz,tile[3]*step)
   return Object.assign(p,{k,def,id:def.id,tile,y:.875})
}
function verify(p,land,plan,skip,player){
   const {x,z,rx,rz,C,S,id}=p
   const U=abs(C)*rx+abs(S)*rz,V=abs(S)*rx+abs(C)*rz
   if(abs(x)+U>16.54||z-V< -1.682||z+V>10.933)return 'margin'
   if(player&&pointIn(p,player.x,player.z,.431))return 'self'
   for(const b of reserved)if(overlaps(p,b,.18)||entrance(p,b))return 'path'
   for(let i=0;i<plan.length;i++){
      if(i===skip)continue
      const b=plan[i]
      if(overlaps(p,b)||entrance(p,b)||entrance(b,p))return 'close'
   }
   let low=100,high=-100
   const bridge=id==='bridge',tree=id==='ginkgo'||id==='magnolia'
   const W=bridge?4.81:tree?.726:id==='hut'?2.487:id==='stars'?2.372:rx*.951
   const D=bridge?1.067:tree?.726:id==='hut'?2.675:id==='stars'?2.372:rz*.916
   const n=bridge?1:Math.ceil(4*W),m=Math.ceil(4*D)
   for(let i=0;i<=n;i++){
      const u=W*(i*2/n-1)
      for(let j=0;j<=m;j++){
         const v=D*(j*2/m-1)
         const y=land.at(x+C*u+S*v,z-S*u+C*v)
         if(y<.643||y>1.175)return 'steep'
         low=min(low,y);high=max(high,y)
      }
   }
   if(high-low>.358)return 'steep'
   p.y=tree?land.at(x,z):bridge?high-.059:(high+low)*.5
   // The landing steps must meet the grass on both sides of the bridge.
   if(bridge&&high-low>.289)return 'steep'
   return ''
}
export function decode(layout,land){
   const a=[]
   if(!Array.isArray(layout))return a
   for(let tile of layout.slice(0,slots)){
      if(!Array.isArray(tile)||tile.length!==4||!tile.every(Number.isInteger))continue
      const [k,x,z,r]=tile
      if(!sets[k]||abs(x)>1800||abs(z)>1200||r<0||r>=24||!ready(a,k))continue
      const p=trial(k,x*.01,z*.01,r)
      if(p.tile.some((t,i)=>t!==tile[i]))continue
      if(!verify(p,land,a,-1,null))a.push(p)
   }
   return a
}
const shifts=[[0,0]]
for(let r of [.218,.462,.821,1.19,1.679,2.164]){
   const n=r<.5?8:16
   for(let i=0;i<n;i++){
      const a=tau*i/n
      shifts.push([r*sin(a),r*cos(a)])
   }
}
export function siteFor(k,land,plan,skip,player,dx,dz,dy,offset=null){
   const {id,rx,rz}=sets[k],bridge=id==='bridge'
   const rad=hypot(dx,dz)||1
   dx/=rad;dz/=rad
   const turn=offset??round(Math.atan2(-dx,-dz)/step)
   const D=clamp((player.y-.81)*rad/max(.122,-dy),min(5.41,rz+1.284),10.18)
   const x=player.x+dx*D,z=player.z+dz*D
   let best=null
   for(let [a,b] of shifts){
      if(bridge&&a!==0)continue
      const p=trial(k,x+a,z+b,turn)
      p.issue=verify(p,land,plan,skip,player)
      if(!p.issue&&bridge&&(abs(player.x)>13.6||hypot(x-p.x,z-p.z)>8.611))p.issue='depth'
      if(!p.issue)return p
      if(!best)best=p
   }
   return best
}
