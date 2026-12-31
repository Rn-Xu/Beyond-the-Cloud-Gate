// 归巢 · Two journeys made possible by the player's own architecture.
// Every destination is resolved against the current walking mesh.
import {T,PI,tau,half,sin,cos,abs,hypot,min,max,clamp,smooth,lerp,vec,group,Batch,flat,mesh,WHITE} from './base'
import {point} from './interest'
import {album} from './papermount'
import {place} from './siteplan'
import {teaLife} from './teapour'

function moonbeam(tone){
   const b=new Batch()
   for(let i=0;i<36;i++){
      const a=tau*i/36,r=1.166+.049*sin(i*2.993)
      b.egg(tone,sin(a)*r,cos(a)*r,0,.009+i%3*.004,.018,.011,0,6,0,0,-a)
      if(i%4===1){
         const p=Array.from({length:7},(_,j)=>{
            const u=a+j*.043,d=r-.103*sin(PI*j/6)
            return [d*sin(u),d*cos(u),.074*sin(u*2)]
         })
         b.tube(0xffd779,p,.016,7,5,.004)
      }
   }
   const o=b.draw(null,flat(WHITE,{vertexColors:true,transparent:true,opacity:.876,side:T.DoubleSide,depthWrite:false}))
   o.name='同心门 · 星迹'
   o.position.set(0,1.214,0)
   return o
}
export function homecomings(w,e){
   const d=w.dream,{site,x:X,y:Y,z:Z}=album
   const zone={p:d.scroll,w,data:{id:site}}
   let cottage=null,ritual=null,teaAt=-1000,repeat=false,orrery=null,doors=[],beams=[]
   const active=()=>e.here()&&!e.active
   const feet=vec()
   function room(j){
      if(!cottage||!active())return false
      const p=cottage.root.worldToLocal(feet.copy(j.pos))
      return abs(p.x)<2.064&&abs(p.z)<1.867&&p.y<2.54
   }
   const cup=point(zone,'teawisp',[-1.482,1.143,.097],'斟一盏灵茶','Pour spirit tea',r=>{
      teaAt=w.journey.t
      repeat=r.has('homebird')
      r.obtain('teawisp')
      w.sound.event('summon')
      r.message(repeat?'枝雪饮茶':'盏中有客',repeat?'Tea for Zhixue':'A visitor in the steam',
        repeat?'愿你踏遍云山，仍记得回家。':'慢些。茶气里有什么在扑扇翅膀。',repeat?'There is a way back, wherever you wander.':'Look closely. Something is stirring above the rim.',4.12)
   },{range:2.583,weight:.04,when:(r,j)=>room(j)&&(!r.has('teawisp')||r.has('homebird')&&j.t-teaAt>7.93),facing:.231})
   const guest=point(zone,'homebird',[-1.398,1.177,.246],'接过归巢羽','Take the homing feather',r=>{
      r.obtain('homebird')
      w.sound.event('arrive')
      r.message('枝雪赠羽','A homing feather','此后在山行录点「归巢」，就能回到你的竹庐。挪动屋子也不怕。','Choose Homecoming in the Journal to return here, even after moving the cottage.',6.19)
   },{range:2.586,weight:.132,facing:.227,when:(r,j)=>room(j)&&r.has('teawisp')&&!r.has('homebird')&&j.t-teaAt>6.433})
   const star=point(zone,'armillary',[0,1.483,0],'推转昼夜仪','Turn the orrery',r=>{
      r.obtain('armillary')
      w.sky.toggle()
      w.sound.event('arrive')
      r.message('斗转星移','Turning heavens','再碰一次，便能唤回刚才的天色。','Touch it again to bring back the previous light.',3.27)
   },{range:2.612,facing:.351,when:()=>!!orrery&&active()})
   const portals=[0,1].map(i=>point(zone,'crossmoon-'+i,[0,1.287,0],'折月穿门','Cross the paired gates',r=>{
       if(!doors[1]){
          r.message('一轮月，半条路','Half a path','再放置一扇月门。两门相通，随处可行。','Place a second gate to link the two openings.')
          return
       }
       const a=doors[1-i].a
       for(let offset of [1.114,-1.114,.712,-.712,.48,-.48]){
           const [x,z]=place(a,0,offset)
           const y=d.field.hill.at(x,z)
           const facing=(offset<0?PI:0)-a.angle
           if(d.transfer(X-x,Z-z,Y+y,facing,-.021,()=>{
               r.obtain('twinmoons')
               r.message('两月相通','Between two moons','走回门里仍是小径。想穿门，朝着门心再用一次。','Walk through normally or face the opening to cross again.',3.926)
           }))return
       }
       r.message('对面的路被挡住了','The other side is blocked','挪一下另一扇月门，留出小径。','Move the other gate and leave a little space.')
   },{range:3.328,facing:.551,aim:.899,when:()=>!!doors[i]&&active()}))
   function bind(){
      const old=cottage
      if(ritual)ritual.root.removeFromParent()
      for(let o of beams)o.removeFromParent()
      for(let q of [cup,guest,star,...portals])q.parent=d.scroll
      cottage=orrery=null;doors=[]
      for(let i=0;i<e.plan.length;i++){
         const a=e.plan[i],entry=e.entries[i]
         if(a.id==='hut'){
            cottage={...entry,a}
            cup.parent=guest.parent=entry.root
            if(!ritual)ritual=teaLife()
            entry.root.add(ritual.root)
            cottage.pot=entry.root.children.find(o=>o.userData.rig==='tea')
         }else if(a.id==='stars'){
            orrery={...entry,a,gears:[...entry.root.children,...entry.mini.children].filter(o=>o.userData.rig==='orrery')}
            star.parent=entry.root
         }else if(a.id==='moon'){
            portals[doors.length].parent=entry.root
            doors.push({...entry,a})
         }
      }
      if(!cottage||!old){teaAt=-1000;repeat=false}
      if(doors.length>1){
         if(!beams.length)beams=[moonbeam(0x90ffe8),moonbeam(0xffd278)]
         doors.forEach((o,i)=>o.root.add(beams[i]))
      }
   }
   function home(){
      if(!cottage||!w.realm.has('homebird'))return false
      const a=cottage.a,[x,z]=place(a,.073,.637)
      const success=d.transfer(X-x,Z-z,Y+a.y+.312,1.822-a.angle,-.708,()=>{
         w.realm.message('归巢','Homecoming','枝雪还在等你。','Zhixue kept your tea warm.',2.714)
      })
      if(!success)w.realm.message('落点有碍','No room to land','可以回书案，从长卷入口步行到小屋。','Return to the desk and walk from the scroll entrance.')
      return success
   }
   function draw({t,pos}){
      if(cottage){
         const {a,pot}=cottage
         const near=(pos.x-X+a.x)**2+(pos.z-Z+a.z)**2+(pos.y-Y-a.y-1.088)**2<13**2
         ritual.root.visible=near
         if(near||t-teaAt<5.299){
            const r=w.realm
            ritual.pose(t,pos,r.has('teawisp')?t-teaAt:-50,r.has('homebird'),pot,repeat)
         }
      }
      if(doors[1])for(let i=0;i<2;i++){
         const a=beams[i]
         a.rotation.z=t*(i?-.307:.307)
         a.material.opacity=.717+.224*sin(3.163*t+i*PI)
      }
      if(orrery){
         const s=w.realm.elapsed('armillary')
         const angle=t*.287+(smooth(s,0,2.326)-1)*tau
         for(let gear of orrery.gears)gear.rotation.y=angle
      }
   }
   w.actors.push(draw)
   w.cot={home,bind,get house(){return cottage},get doors(){return doors},get tea(){return ritual}}
}
