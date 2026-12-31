// Fixed roof sculpture. Unlike a billboard the silhouette, contacts and
// flight surfaces survive a change of camera, including stereo cameras.
import {T,vec,clamp,min,max,hypot,sin,cos,lerp,PI} from './base'
import {roofModel} from './rooffire'
import {kilnMaterial} from './roofsheen'
const names=['吞脊 · 龙鱼','归凤 · 垂兽','鹿鸣 · 捧玉','月白 · 迎客','游衡 · 出水']
function place(b,kind,P,yaw,pitch,size,x=size,z=size){
 const {w,p}=b.clay
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,0,'YXZ'))
 m.scale(vec(x,size,z)).setPosition(...P)
 if(b.matrix)m.premultiply(b.matrix)
 const item={kind,p,local:m,scale:size}
 if(__DEBUG__){item.audit=b.audit;item.span=b.crestSupport}
 ;(w.ridgeFigures??=[]).push(item)
 return item
}
export function ridgeEnd(b,x,y,z,sg,s,r){
 const depth=min(s,r/.564)
 place(b,0,[x,y,z],sg*PI/2,0,s,1.021,depth)
}
export function parade(b,point,yaw,H,extent){
 const start=point(0),end=point(1)
 const length=hypot(start[0]-end[0],start[2]-end[2])
 // On a cut-back lower roof the last seat stays well away from the
 // timber of the upper floor. Short roofs have one or two guardians.
 const cut=extent<.96
 const n=length<2.53?1:length<3.49||cut?2:3
 const space=min(.121*length,max(.481,(length*(cut?.571:.657)-.391)/n),1.249)
 const s=clamp(min(H*.553,.57+length*.084,space*1.69),.568,1.105)
 const size=clamp(min(.519+.083*length,(space-.059)/.597),.611,1.058)
 const offset=max(.149*length,.562*s+.305*size+.151)
 const toe=[start[0],start[1]+.159,start[2]]
 place(b,1,toe,yaw,0,s)
 for(let j=0;j<n;j++){
    const u=(offset+j*space)/length
    const [x,y,z]=point(u)
    const pitch=Math.atan2(point(u+.001)[1]-point(u-.001)[1],.002*length)
    const crown=.185-.025*u-.038*size
    const kind=n===3?2+j:2+((b.site+12+j)%3+3)%3
    place(b,kind,[x,y+crown,z],yaw,pitch,size)
 }
}
export function installCrowns(w){
 const figures=w.ridgeFigures||[]
 if(!figures.length)return
 const material=kilnMaterial(w)
 const stock=names.map((name,kind)=>{
    const model=roofModel(kind)
    const count=figures.filter(x=>x.kind===kind).length
    const groups=model.map((g,level)=>{
       const o=new T.InstancedMesh(g,material,count)
       o.name=name+' · '+level
       o.matrixAutoUpdate=o.frustumCulled=false
       o.receiveShadow=true
       o.castShadow=level>1
       o.visible=false
       o.count=0
       o.instanceMatrix.setUsage(T.DynamicDrawUsage)
       w.scene.add(o)
       return o
    })
    return {model,groups}
 })
 for(const f of figures){
    const {p,local,kind}=f
    p.updateWorldMatrix(true,false)
    f.m=new T.Matrix4().multiplyMatrices(p.matrixWorld,local)
    const {model,groups}=stock[kind]
    f.bounds=model[0].boundingBox.clone().applyMatrix4(f.m).expandByScalar(.019)
    f.sphere=f.bounds.getBoundingSphere(new T.Sphere())
    f.groups=groups
    f.size=f.scale*(kind<2?1:.693)
    f.isPond=p.name==='照花汀'
    // The last solid tier retains jaws, wings, horns and feet. Unlike a
    // box trigger it does not wall off the air between two sculptures.
    const hull=new T.Mesh(model[3],material)
    hull.matrixAutoUpdate=false
    hull.matrix.copy(f.m)
    hull.name=names[kind]+' · 碰撞'
    w.masonry.push(hull)
    if(__DEBUG__)f.hull=hull
 }
 const all=stock.flatMap(row=>row.groups)
 ;(w.closeSprays??=[]).push(view=>{
    const shadow=w.renderer.shadowMap.needsUpdate
    const mirror=!w.compact&&!w.renderer.xr.isPresenting
    const scale=w.compact?1.521:1
    for(let o of all)o.count=0
    for(let f of figures){
       const d=f.bounds.distanceToPoint(view.center)
       const radius=f.size
       if(d>radius*(w.compact?64:84))continue
       const seen=view.sphere(f.sphere)
       if(!seen&&!shadow&&!(mirror&&f.isPond&&d<26))continue
       const v=scale*d/radius
       const k=!seen?3:v<1.994&&!w.compact?0:v<4.115?1:v<11.86?2:3
       const o=f.groups[k]
       o.setMatrixAt(o.count++,f.m)
    }
    for(let o of all){
       o.visible=o.count>0
       if(o.visible){
          const a=o.instanceMatrix
          a.clearUpdateRanges()
          a.addUpdateRange(0,16*o.count)
          a.needsUpdate=true
       }
    }
 })
 if(__DEBUG__)w.crownStock=stock
}
