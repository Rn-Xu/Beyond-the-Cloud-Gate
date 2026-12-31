// A few instance streams per view, including both XR eyes. The shadow pass
// and the moving camera share the same lamp body, paper and collar origin.
import {T,PI,tau,sin,cos,abs,smooth,vec,group} from './base'
import {flames,lamplight} from './amberpool'
import {framework,shade,bambooHull,pivot} from './lampbones'
import {wickMaterial,paperMaterial} from './cloudwick'
const out=new T.Matrix4(),forward=new T.Matrix4(),back=new T.Matrix4(),turn=new T.Matrix4()
const angles=new T.Euler(0,0,0,'YXZ')
export function swing(f,t){
 if(!f.hanging)return f.m
 const clock=t*.937+f.phase
 const twitch=.72*sin(clock*1.663)+.23*sin(clock*2.471)+.19*sin(.641*t)
 const sway=f.inside?.0137:.0241
 angles.set(sway*(.213+.633*cos(clock*1.253)),.019*sin(.87*clock),sway*twitch,'YXZ')
 forward.makeTranslation(0,pivot,0);back.makeTranslation(0,-pivot,0)
 turn.makeRotationFromEuler(angles)
 return out.copy(f.m).multiply(forward).multiply(turn).multiply(back)
}
export function lightCourt(w){
 const all=w.wicks
 if(!all?.length)return
 const shadeMat=paperMaterial(w),frameMat=wickMaterial(w)
 const painted=[],chassis=[],shapes=[bambooHull(false),bambooHull(true)]
 function batch(g,mat,name){
    const o=new T.InstancedMesh(g,mat,all.length)
    o.name=name
    o.matrixAutoUpdate=o.frustumCulled=false
    o.visible=false;o.count=0
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    w.scene.add(o)
    return o
 }
 for(let i=0;i<4;i++){
    const g=shade(i),drawing=new T.InstancedBufferAttribute(new Float32Array(all.length),1)
    drawing.setUsage(T.DynamicDrawUsage)
    g.setAttribute('drawing',drawing)
    painted.push(batch(g,shadeMat,'风入画 · 绢面 '+i))
    for(let h=0;h<2;h++){
       const s=batch(framework(i,!!h),frameMat,(h?'佩玉宫灯':'荷叶座灯')+' · '+i)
       s.receiveShadow=true;s.castShadow=i>1
       chassis.push(s)
    }
 }
 const streams=painted.concat(chassis)
 for(let f of all){
    f.p.updateWorldMatrix(true,false)
    f.m.premultiply(f.p.matrixWorld)
    const a=f.hanging?1:0,hull=new T.Mesh(shapes[a],frameMat)
    f.a=a
    f.at=vec().setFromMatrixPosition(f.m)
    f.sphere=new T.Sphere(f.at,.914*f.size)
    hull.matrixAutoUpdate=false;hull.matrix.copy(f.m)
    hull.name='灯体 · 纸与竹'
    w.masonry.push(hull)
    if(__DEBUG__){f.hull=hull;f.last=new T.Matrix4()}
 }
 flames(all)
 ;(w.closeSprays??=[]).push(view=>{
    const shadow=w.renderer.shadowMap.needsUpdate,t=w.journey?.t??0
    for(let o of streams)o.count=0
    for(let f of all){
       const dist=f.at.distanceTo(view.center)
       const seen=view.sphere(f.sphere)
       if(f.glow){
          f.glow.visible=seen&&dist<35
          f.glow.material.opacity=(f.inside?.103:.148)*(.959+.042*sin(t*4.097+f.phase))*(1.-smooth(dist,25,35))
       }
       if(__DEBUG__)f.lod=-1
       const M=swing(f,t)
       if(f.fire&&dist<68)lamplight(f,M,t)
       if(!seen&&!shadow||dist>97)continue
       const d=dist*(w.compact?1.41:1.)/f.size
       const k=!seen?3:d<2.691&&!w.compact?0:d<5.367?1:d<13.772?2:3
       const paper=painted[k],frame=chassis[k*2+f.a]
       paper.geometry.attributes.drawing.setX(paper.count,f.design)
       paper.setMatrixAt(paper.count++,M);frame.setMatrixAt(frame.count++,M)
       if(__DEBUG__){f.last.copy(M);f.lod=k}
    }
    for(let o of streams){
       if(!(o.visible=o.count>0))continue
       const attr=o.instanceMatrix
       attr.clearUpdateRanges();attr.addUpdateRange(0,o.count*16);attr.needsUpdate=true
       if(o.geometry.attributes.drawing)o.geometry.attributes.drawing.needsUpdate=true
    }
 })
 if(__DEBUG__)w.lampTiers={painted,chassis}
}
