import {T,PI,tau,half,sin,cos,hypot,abs,min,max,lerp,vec,col,group,mesh,lit,flat,Batch,WOOD,PAVE,WHITE} from './base'
import {pair,gilt,wire,teal,turn,fine,lotusBoss,leafRelief} from './craft'
import {penumbra} from './penumbra'
import {kettle} from './studio'
import {arcBridge,stars,moonPass,shrineLight,stoneSpring,armillary} from './gardenwork'
import {magnolia,ginkgo} from './gardentrees'
import {reedCottage} from './reedhouse'

export const motifs=[
 {id:'hut',zh:'竹庐',en:'Cottage',rx:3.225,rz:2.972,roof:4.814,build:reedCottage},
 {id:'stars',zh:'星亭',en:'Orrery',rx:2.756,rz:2.756,roof:4.572,build:stars},
 {id:'bridge',zh:'虹桥',en:'Bridge',rx:5.068,rz:1.303,build:arcBridge},
 {id:'moon',zh:'月门',en:'Moon gate',rx:3.064,rz:.684,build:moonPass},
 {id:'pagoda',zh:'引路灯',en:'Lantern',rx:.495,rz:.495,build:shrineLight},
 {id:'spring',zh:'莲泉',en:'Spring',rx:1.101,rz:1.101,build:stoneSpring},
 {id:'ginkgo',zh:'银杏',en:'Ginkgo',rx:2.508,rz:2.557,build:ginkgo},
 {id:'magnolia',zh:'玉兰',en:'Magnolia',rx:2.323,rz:2.036,build:magnolia}
]
function common(){
  const arch=lit(WHITE,{vertexColors:true,side:T.DoubleSide})
  const light=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
  return {arch,light,leaf:arch}
}
export function studioModel(def,compact=false,pal=common()){
   const root=group(),shadow=penumbra(root)
   root.name='点景 · '+def.zh
   const b=new Batch(),f=b.detail=new Batch(),s=new Batch(),l=new Batch(),t=new Batch()
   s.detail=f
   for(let q of [b,f,s,t,l]){
      q.compact=compact
      shadow.attach(q)
   }
   def.build({b,f,s,t,l})
   for(let [g,m,type,name] of [[b,pal.arch,1,'身'],[s,pal.arch,2,'台'],[f,pal.arch,0,'饰'],[l,pal.light,0,'灯'],[t,pal.leaf,0,'叶']]){
      if(!g.i.length)continue
      const o=g.draw(root,m)
      o.name=def.zh+' · '+name
      o.userData.physical=type
      g.release()
   }
   if(def.id==='hut'){
      const vessel=new Batch()
      kettle(vessel)
      const o=vessel.draw(root,pal.arch)
      o.rotation.order='YXZ';o.rotation.y=half-.141
      o.position.set(-1.616,.938,-.723)
      o.name='青瓷提梁壶';o.userData.rig='tea'
   }
   if(def.id==='stars'){
      const a=new Batch(),b=new Batch()
      armillary(a,b)
      for(let o of [a.draw(root,pal.arch),b.draw(root,pal.light)]){
         o.name='昼夜仪';o.userData.rig='orrery'
      }
   }
   shadow.finish()
   return {root,pose(){}}
}
export const ginkgoModel=()=>studioModel(motifs[6])
export const magnoliaModel=()=>studioModel(motifs[7])
export const hutModel=()=>studioModel(motifs[0])
export const domeModel=()=>studioModel(motifs[1])
export const bridgeModel=()=>studioModel(motifs[2])
export const moonModel=()=>studioModel(motifs[3])
export const lanternModel=()=>studioModel(motifs[4])
export const springModel=()=>studioModel(motifs[5])
