import {T,PI,half,tau,sin,cos,sqrt,max,min,clamp,smooth,lerp,vec,col,group,mesh,lit,flat,glow,surface,Batch,WHITE} from './base'
import {goalFor} from './journal'
import {paperBird} from './foldedcrane'
import {foldPose,raised,depart,cradle,creasing} from './firstflight'
import {guideCrane} from './cranelead'
export function companion(w){
 const {root,wings,sachet,halo}=paperBird(w),j=w.journey
 const scratch=vec(),look=vec(),chest=w.craneCase.center,wish=vec(),v=vec()
 const feathers=new T.InstancedMesh(new T.OctahedronGeometry(.021),flat(0xffdc74,{transparent:true,depthWrite:false}),22)
 const history=[],temp=new T.Object3D(),steer=guideCrane(w,root),q={}
 feathers.frustumCulled=false
 w.scene.add(feathers)
 let waiting=true,epoch=-1,when=-1,trail=-1,call=0
 root.visible=feathers.visible=false
 let faint=0
 w.callCrane=()=>{call=j.t+13;w.realm.sleeping=false;w.realm.save()}
 const advance=state=>{
   const {t,pos,yaw,flight,velocity,vr}=state
   const r=w.realm
   if(w.borrow?.on||!r.has('crane')||r.sleeping||j.mode!=='play'){
     root.visible=feathers.visible=false;epoch=-1;call=0;return
   }
   const since=r.elapsed('crane')
   const opening=since<depart&&pos.distanceToSquared(chest)<144
   const blend=opening?smooth(since,raised,depart):1
   if(opening){
      foldPose(since,t,q)
      if(blend===0){
         cradle(root,chest,q)
         creasing(wings,sachet,q)
         halo.material.opacity=.051+.051*smooth(since,1.173,1.916)
         root.visible=true;feathers.visible=false
         history.length=0;trail=-1;epoch=j.startTrail;faint=1;when=t;waiting=true
         return
      }
   }
   let dt=clamp(t-when,0,.112),fresh=epoch<0||t-when>.424||t<when
   if(fresh||epoch!==j.startTrail){
      history.length=0;trail=-1;epoch=j.startTrail;if(fresh)faint=0
   }
   when=t
   const dx=sin(yaw),dz=-cos(yaw),lateral=(vr?1.227:1.171)+.166*sin(1.69*t)+.27*flight
   const distance=(vr?2.17:2.014)+.221*cos(t*1.74)+1.286*flight
   wish.copy(pos).add(vec(dx*distance+dz*lateral,.182+.131*sin(t*2.181)+flight*.166,dz*distance-dx*lateral))
   const goal=goalFor(j,w)
   if(goal&&t<call){
      // The guide indicates the target line; retain a local shoulder offset
      // so the companion never sits over the player's sight or controller.
      look.copy(goal.pos)
      const D=scratch.subVectors(look,pos).length()
      if(D>.01)wish.lerp(v.copy(pos).addScaledVector(scratch,min(2.856/D,.886)),.741)
   }else look.copy(pos).add(vec(dx*5.63+.36*cos(t),.12,dz*5.63+.41*sin(t)))
   const extent=steer(state,wish,look,dt,fresh,opening&&waiting&&!fresh,since,blend)
   waiting=false
   const p=root.position
   faint=opening?1:lerp(faint,1,1-Math.exp(-dt*5))
   root.visible=true
   const rate=t*7.69+sin(1.831*t)
   creasing(wings,sachet,opening?q:{wing:0,ribbon:0},blend,.19+sin(rate)*.68+.05*sin(rate*2.19),.439+.36*flight+.142*cos(4.831*t))
   halo.material.opacity=.134+.051*cos(t*3.01)+(t<call?.187:0)
   if(t-trail>.031||trail<0){
     history.unshift(p.clone());trail=t
     if(history.length>22)history.pop()
   }
   feathers.visible=faint>.021&&!opening;feathers.count=history.length
   for(let i=0;i<history.length;i++){
     temp.position.copy(history[i])
     temp.position.y-=.084+.0022*i
     temp.position.x+=.04*sin(t*9.22-i*.358)
     temp.scale.setScalar((1-i/22)*faint*extent*(.394+.61*flight))
     temp.updateMatrix();feathers.setMatrixAt(i,temp.matrix)
   }
   feathers.instanceMatrix.needsUpdate=true
 }
 w.actors.push(advance)
 if(__DEBUG__)w.paperCrane={root,wings,sachet,feathers,halo,advance}
}
