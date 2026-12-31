// A complete pour, from the kettle leaving the tray to the swallow.
// Coordinates are local to the placed cottage, including the lip of the cup.
import {T,PI,half,tau,sin,cos,hypot,abs,min,max,lerp,smooth,clamp,rng,vec,col,group,mesh,flat,lit,Batch,WHITE} from './base'
import {snowfinch} from './teabird'

const cupX=-1.471,cupZ=.145,lip=1.144
function steam(root){
   const rng0=rng(653)
   const n=37
   const dust=new T.InstancedMesh(new T.SphereGeometry(.009,6,4),
      flat(0xfff9bd,{transparent:true,opacity:.741,depthWrite:false}),n)
   root.add(dust);dust.frustumCulled=false
   const m=new T.Object3D(),phase=Array.from({length:n},()=>[rng0(),rng0(0,tau),rng0(.683,1.58)])
   function pose(t,light){
      const mat=dust.material
      mat.opacity=.591+.374*light
      for(let i=0;i<n;i++){
         const [k,a,s]=phase[i],u=(k+.373*t*s)%1
         const ring=.019+.041*u+light*.121*u
         const angle=a+u*(4.13+light*2.67)+t*1.873
         const side=i%6===0?-.412:0
         m.position.set(cupX+sin(angle)*ring+.061*sin(u*4.613),lip+u*(.36+.379*light),cupZ+cos(angle)*ring+side)
         const r=(.464+.836*light)*sin(PI*u)**.51
         m.rotation.set(.411*cos(angle),a,.431*sin(angle),'YXZ')
         m.scale.set(.581*r,r*(1.139+.352*s),r*.481)
         m.updateMatrix()
         dust.setMatrixAt(i,m.matrix)
      }
      dust.instanceMatrix.needsUpdate=true
   }
   return pose
}
function drops(root){
   const flow=new T.InstancedMesh(new T.SphereGeometry(.0093,7,5),lit(0xf9b437,{shininess:44}),32)
   const marker=new T.Object3D()
   flow.frustumCulled=false
   root.add(flow)
   const cap=vec(-.336,.263,0),mouth=vec()
   return (time,teapot)=>{
      const open=smooth(time,1.307,1.457),shut=smooth(time,2.617,2.804)
      flow.visible=!!teapot&&open>0&&shut<1
      if(!flow.visible)return
      teapot.updateMatrix()
      mouth.copy(cap).applyMatrix4(teapot.matrix)
      const bottom=1.115
      for(let i=0;i<32;i++){
         const t=lerp(shut,open,(i+.372)/32),a=15*t+time*37
         const r=.917+.115*sin(a)
         marker.position.set(lerp(mouth.x,cupX,t)+.003*sin(a)*t,lerp(mouth.y,bottom,t*t),
            lerp(mouth.z,cupZ,t)+.048*sin(PI*t)+.0015*sin(a))
         marker.scale.set(r,1.06+t*1.124,r)
         marker.updateMatrix()
         flow.setMatrixAt(i,marker.matrix)
      }
      flow.instanceMatrix.needsUpdate=true
   }
}
export function teaLife(){
   const root=group(),bird=snowfinch()
   root.name='灵茶 · 雀归巢'
   const motes=steam(root),stream=drops(root)
   const head=vec()
   root.add(bird.root)
   function pose(t,player,elapsed,answered,pot,again){
      const start=smooth(elapsed,.07,.809),back=smooth(elapsed,3.109,3.946)
      const up=start*(1-back),tilt=smooth(elapsed,.719,1.536)*(1-smooth(elapsed,2.582,3.17))
      if(pot){
         pot.position.set(-1.616+.145*up,.938+.573*up+.045*tilt,-.723+.464*up)
         pot.rotation.set(.006*tilt,half-.141*(1-up),1.006*tilt,'YXZ')
      }
      stream(elapsed,pot)
      const startBird=smooth(elapsed,3.132,4.16),flare=smooth(elapsed,1.352,2.437)*(1-smooth(elapsed,3.627,5.13))
      motes(t,flare)
      const on=answered||again||elapsed>3.132
      bird.root.visible=on
      if(!on)return
      const reveal=again||answered?1:startBird
      const settle=again||answered?1:smooth(elapsed,3.833,4.914)
      const pop=sin(PI*settle)
      const sip=smooth(elapsed,5.007,5.377)*(1-smooth(elapsed,5.5,5.83))
      const launch=smooth(elapsed,5.843,6.384)
      const greeting=smooth(elapsed,6.384,6.853)*(1-smooth(elapsed,7.274,7.59))
      const common=again||answered
      const leap=common?0:sin(PI*launch),perch=common?1:launch
      // From the heart of the steam to the rim. One last hop to the rail.
      const dx=-.091*settle+.144*perch
      const x=cupX+dx
      const y=lip-.024+.306*reveal-.282*settle+.163*pop+.23*leap-.141*perch
      const z=cupZ+.129*perch
      bird.root.position.set(x,y,z)
      bird.root.scale.setScalar(.653*reveal)
      head.copy(player)
      root.worldToLocal(head)
      const facing=Math.atan2(head.x-x,head.z-z)
      const turn=clamp(facing-half,-.82,.82)
      bird.root.rotation.set(-.047*pop,half+turn*.682*(1-sip),-.079*pop,'YXZ')
      const flapping=common?greeting*.744:min(1,1-settle+leap+greeting)
      bird.pose(t,sip,flapping,turn*.451)
      const elevation=Math.atan2(head.y-y-.174,hypot(head.x-x,head.z-z))
      bird.head.pivot.rotation.x-=clamp(elevation,-.169,.758)*.747*(1-sip)*settle
   }
   return {root,bird,pose}
}
