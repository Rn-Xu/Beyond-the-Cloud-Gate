import {jambs} from './marketcover'
import {undershell} from './fairshade'
import {belowBrow} from './aoocclusion'
import {T,vec,abs,min,max} from './base'

// Only solid boxes in the fixed architectural pass are candidates. The
// rectangles are inscribed in the narrowest cross-section. Open windows,
// moving doors, furniture animations, tree crowns and glass cannot hide
// the room behind them. A blocked box must be entirely behind ONE panel.
export function panelCapture(w,b,p){
 const scratch=new T.Matrix4()
 b.panelMatrix=m=>{
   p.updateWorldMatrix(true,false)
   const tr=scratch.multiplyMatrices(p.matrixWorld,m)
   const axes=[0,1,2].map(i=>vec().setFromMatrixColumn(tr,i)).sort((a,b)=>a.lengthSq()-b.lengthSq())
   const [n,u,v]=axes,h=u.length()/2-.046,k=v.length()/2-.046
   if(n.lengthSq()<.0006||h<.729||h*k<1.42)return
   const center=vec().setFromMatrixPosition(tr)
   ;(w.panels??=[]).push({center,n:n.normalize(),u:u.normalize(),v:v.normalize(),h,k,measure:h*k,silk:!!b.silkScreen})
 }
}
export function hides(w,view){
 const active=[],offset=vec(),n=vec(),eye=view.center,candidates=w.panels||[]
 const columns=jambs(w,view)
 const hulls=Array.from({length:12},()=>Array.from({length:10},()=>new T.Plane()))
 const brow=belowBrow(w,view),shell=undershell(w,view)
 let count=0
 function update(){
   count=0;active.length=0
   brow.update();shell.update()
   if(!view.count||view.count>2||w.renderer.shadowMap.needsUpdate||w.disablePanels)return
   for(const s of candidates){
      offset.subVectors(s.center,eye)
      let d=offset.lengthSq()
      if(d>32*32)continue
      let normal=abs(offset.dot(s.n))
      if(normal<.239)continue
      const angle=normal/Math.sqrt(d)
      s.weight=s.measure*angle/d
      if(s.silk?s.weight>.005&&shell.active:s.weight>.042)active.push(s)
   }
   active.sort((a,b)=>b.weight-a.weight)
   if(active.length>6)active.length=6
   if(shell.active){
      for(const item of columns()){
         offset.subVectors(item.center,eye)
         if(abs(offset.dot(item.n))<.64||offset.lengthSq()>23**2)continue
         active.push(item)
      }
   }
   count=min(hulls.length,active.length)
   for(let i=0;i<count;i++){
      const {center,n:axis,u,v,h,k:k0}=active[i],planes=hulls[i]
      for(let j=0;j<view.count;j++){
        const origin=view.positions[j],start=j*5
        offset.subVectors(center,origin)
        const dist=offset.dot(axis),d=abs(dist)
        n.copy(axis).multiplyScalar(dist<0?-1:1)
        planes[start].setFromNormalAndCoplanarPoint(n,center)
        for(let k=1;k<5;k++){
           const dim=k<3?u:v,sign=k%2===1?1:-1
           const p=planes[start+k]
           p.normal.copy(n).multiplyScalar((k<3?h:k0)+sign*offset.dot(dim)).addScaledVector(dim,-sign*d).normalize()
           p.constant=-p.normal.dot(origin)
        }
      }
   }
 }
 function hidden(bounds){
   if(w.disablePanels)return false
   if(shell.active&&shell.hidden(bounds)||brow.active&&brow.hidden(bounds))return true
   const a=bounds.min,b=bounds.max
   for(let k=0;k<count;k++){
      let hit=true
      const planes=hulls[k]
      for(let i=0;i<view.count*5;i++){
         const p=planes[i],{x,y,z}=p.normal
         if(x*(x>0?a.x:b.x)+y*(y>0?a.y:b.y)+z*(z>0?a.z:b.z)+p.constant<.026){hit=false;break}
      }
      if(hit)return true
   }
   return false
 }
 return {update,hidden,get local(){return shell.active&&!w.disablePanels},get count(){return count+((brow.active||shell.active)&&!w.disablePanels?1:0)}}
}
