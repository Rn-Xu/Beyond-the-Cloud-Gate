// Small opaque parts of the market. Test an inscribed plane in the
// narrowest section of the turned gate posts and the shutter sills.
// No back projection through a lattice or through the working doors.
import {aoPort} from './aoprofile'
import {T,abs,vec,max,min} from './base'
export function jambs(w,view){
 const rails=[]
 function sill(x0,x1,z,top=1.202){
    const a=(x0+x1)*.5,h=top-.309
    rails.push({x:a,y:.309+.5*h,z,w:(x1-x0)*.5-.061,h:h*.5,r:0})
 }
 for(let d of [-1,1]){
    rails.push({x:d*2.649,y:2.416,z:9.183,w:.218,h:1.902,r:.218})
    sill(d<0?-10.287:6.529, d<0?-6.529:10.287,4.556)
    sill(d<0?-10.287:4.525,d<0?-7.484:7.844,-3.92)
    // One fixed full-height rear light per shop has a continuous disc.
    // Only use its waist here; all pierced work above remains open.
 }
 const list=[]
 for(let {x,y,z,w:width,h,r}of rails){
    const center=vec(x+aoPort.x,y+aoPort.y,z+aoPort.z)
    list.push({center,n:vec(0,0,1),u:vec(1,0,0),v:vec(0,1,0),h:width,k:h,r,measure:width*h})
 }
 return ()=>{
    const eye=view.center
    for(let item of list)if(item.r){
       const {center,n,u}=item
       n.set(eye.x-center.x,0,eye.z-center.z).normalize()
       u.set(n.z,0,-n.x)
    }
    return list
 }
}

// The engine has updated all world transforms when onBeforeRender runs,
// including the articulated birds. The ordinary eye and dual view share
// the same occlusion gate. All the mirror and shadow passes are excluded.
export function screenedProps(w,view,panels,undo){
 const nodes=[],box=new T.Box3(),coords=vec()
 const cells=new Set((w.stageCells||[]).map(q=>q.o))
 const plain=T.Material.prototype.onBeforeCompile
 function admits(o){
   const m=o.material
   if(!m||m.transparent||!m.depthWrite||!o.frustumCulled||o.isSkinnedMesh||o.isInstancedMesh||o.isBatchedMesh)return false
   if(m===w.pal.arch||m===w.pal.light)return true
   return (m.isMeshBasicMaterial||m.isMeshPhongMaterial)&&!m.displacementMap&&m.onBeforeCompile===plain
 }
 w.scene.traverse(o=>{
    if(o.isMesh&&!o.children.length&&!cells.has(o)&&admits(o))nodes.push(o)
 })
 const before=w.scene.onBeforeRender
 let armed=false
 const counts={props:0,tri:0,size:nodes.length}
 if(__DEBUG__)w.farProps=counts
 w.scene.onBeforeRender=function(renderer,scene,cam,target){
    before.call(this,renderer,scene,cam,target)
    if(!armed||renderer.shadowMap.needsUpdate||renderer!==w.renderer)return
    if(cam!==w.eye&&(!cam.isArrayCamera||!renderer.xr.isPresenting||cam!==renderer.xr.getCamera()))return
    const eye=view.center
    for(let o of nodes){
       if(!o.visible||!admits(o))continue
       let g=o.geometry
       if(!g?.boundingSphere||g.morphAttributes.position||g.attributes.position?.usage!==T.StaticDrawUsage)continue
       let p=o.parent
       while(p&&p.visible&&p!==scene)p=p.parent
       if(p!==scene)continue
       const sphere=g.boundingSphere,m=o.matrixWorld,a=m.elements
       coords.copy(sphere.center).applyMatrix4(m)
       if(coords.distanceToSquared(eye)<13**2)continue
       // Exact half-width of the transformed ball on each world axis.
       // Use row lengths; a non-uniformly scaled parent can cause shear.
       const r=sphere.radius
       const x=r*Math.sqrt(a[0]**2+a[4]**2+a[8]**2)+.063
       const y=r*Math.sqrt(a[1]**2+a[5]**2+a[9]**2)+.063
       const z=r*Math.sqrt(a[2]**2+a[6]**2+a[10]**2)+.063
       box.min.set(coords.x-x,coords.y-y,coords.z-z)
       box.max.set(coords.x+x,coords.y+y,coords.z+z)
       if(!view.box(box)||!panels.hidden(box))continue
       undo.push(o)
       o.visible=false
       if(__DEBUG__){counts.props++;counts.tri+=(g.index?.count||g.attributes.position.count)/3}
    }
 }
 return enable=>{
   armed=enable&&panels.local
   if(enable){counts.props=counts.tri=0}
 }
}
