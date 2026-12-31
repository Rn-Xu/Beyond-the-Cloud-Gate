import {lowerEaves} from './roofguard'
import {viewsThroughTree} from './treeportal'
import {starScreens} from './starshade'
import {studyPassages} from './studyportal'
import {screenedProps} from './marketcover'
import {hides} from './occlusion'
import {T,min,max,vec} from './base'

// Reject runs of opaque triangles within a large draw, without changing
// their order. A double-sided branch or cornice near the edge of either
// projection keeps the whole run. The CPU collision index is never edited.
function packets(geometry,matrix,wind,step){
 const attr=geometry.attributes.position.array,index=geometry.index.array,list=[]
 const lo=vec(),hi=vec()
 for(let i=0;i<index.length;i+=step){
   lo.setScalar(Infinity);hi.setScalar(-Infinity)
   const end=min(index.length,i+step)
   for(let j=i;j<end;j++){
      const vertex=index[j]*3,x=attr[vertex],y=attr[vertex+1],z=attr[vertex+2]
      lo.x=min(lo.x,x);lo.y=min(lo.y,y);lo.z=min(lo.z,z)
      hi.x=max(hi.x,x);hi.y=max(hi.y,y);hi.z=max(hi.z,z)
   }
   const bounds=new T.Box3(lo.clone(),hi.clone()).applyMatrix4(matrix)
   list.push({start:i,end,bounds:bounds.expandByScalar(wind),seen:false,reflected:false})
 }
 return list
}
function stream(geometry){
 const g=new T.BufferGeometry(),src=geometry.index.array
 for(const [k,a] of Object.entries(geometry.attributes))g.setAttribute(k,a)
 g.boundingBox=geometry.boundingBox;g.boundingSphere=geometry.boundingSphere
 const Index=geometry.attributes.position.count>65534?Uint32Array:src.constructor
 g.setIndex(new T.BufferAttribute(new Index(src.length),1).setUsage(T.DynamicDrawUsage))
 return g
}

// The fin hinge moves. Both relative morph keys bend in local Y only.
// Bound complete triangles per strip (including the full width of their
// seams) so only a mesh outside BOTH eyes can skip the draw call.
function finLines(w,levels,view){
 const list=[],box=new T.Box3()
 function build(g){
    const p=g.attributes.position.array,q=g.index.array,m=g.morphAttributes.position
    if(!g.morphTargetsRelative||m?.length!==2)return null
    const a=m[0].array,b=m[1].array
    for(let j=0;j<p.length;j+=3)if(a[j]||a[j+2]||b[j]||b[j+2])return null
    const strips=new Map()
    for(let j=0;j<q.length;j+=3){
       const x=3*q[j],h=Math.floor(p[x]*.295)*128+Math.floor(p[x+2]*.295)
       let s=strips.get(h)
       if(!s){
          s=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity]
          strips.set(h,s)
       }
       for(let i=j;i<j+3;i++){
          const k=3*q[i],X=p[k],Y=p[k+1],Z=p[k+2]
          s[0]=min(s[0],X);s[1]=min(s[1],Y);s[2]=min(s[2],Z)
          s[3]=max(s[3],X);s[4]=max(s[4],Y);s[5]=max(s[5],Z)
          s[6]=min(s[6],a[k+1]);s[7]=max(s[7],a[k+1])
          s[8]=min(s[8],b[k+1]);s[9]=max(s[9],b[k+1])
       }
    }
    return [...strips.values()]
 }
 for(const fin of w.fins||[])for(const o of fin.walk){
    const rows=new Map()
    for(const g of [o.geometry,...levels.get(o)||[]])rows.set(g,build(g))
    list.push({o,rows})
 }
 function visible(o,parts){
    if(!parts)return true
    const [a,b]=o.morphTargetInfluences
    o.updateWorldMatrix(true,false)
    for(const s of parts){
       const y0=s[1]+a*s[a<0?7:6]+b*s[b<0?9:8]
       const y1=s[4]+a*s[a<0?6:7]+b*s[b<0?8:9]
       box.min.set(s[0],y0,s[2]);box.max.set(s[3],y1,s[5])
       box.applyMatrix4(o.matrixWorld).expandByScalar(.024)
       if(view.box(box))return true
    }
    return false
 }
 return hidden=>{
    for(const {o,rows} of list)if(o.visible&&!visible(o,rows.get(o.geometry))){
       o.visible=false;hidden.push(o)
    }
 }
}

export function clipScenery(w,view){
 const eaves=lowerEaves(w,view)
 const panels=hides(w,view),tree=viewsThroughTree(w,view),study=studyPassages(w,view),tower=starScreens(w,view)
 const items=[],restore=[],levels=new Map(),screened=[]
 for(const {o,far} of w.ranges||[]){
    if(!levels.has(o))levels.set(o,[])
    levels.get(o).push(far)
 }
 const backstage=screenedProps(w,view,panels,screened)
 const flippers=finLines(w,levels,view)
 const step=3*(w.compact?364:264)
 for(const {o,bounds} of w.stageCells||[]){
    // A displaced water sheet has bounds in world space, while its input
    // mesh is just a UV grid. It must never be sliced into input-space runs.
    if(o.material?.uniforms?.front||o.geometry.index.count<step*18)continue
    // A moving flipper and its bracers share two morph keys. Its broad
    // envelope is valid, while these rest-pose triangle packets are not.
    // Leave animated parts on their own indexed LOD and motion buffers.
    if(o.isSkinnedMesh||o.geometry.morphAttributes.position?.length||o.geometry.morphAttributes.normal?.length)continue
    o.updateWorldMatrix(true,false)
    const wind=o.userData.windRange??((o.material===w.pal.leaf||o.material===w.pal.mountainPine)?.166:.011)
    const data=new Map()
    for(const g of [o.geometry,...levels.get(o)||[]]){
       if(g.index.count<step*12)continue
       data.set(g,packets(g,o.matrixWorld,wind,step))
    }
    items.push({o,bounds,data,full:o.geometry,source:null,active:null})
 }
 // The pearl, swept rings and shrine sword move inside fixed courts.
 // Derive current bounds from the actual rigid geometry, never from a
 // previous animation sample. Particles and emissive billboards are not
 // included and keep their own draw tests.
 const dancers=new Set(),envelope=new T.Box3()
 function rigid(o){
    if(!o?.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.material.transparent||
       o.geometry?.morphAttributes?.position||!o.geometry?.attributes?.position||
       o.geometry.attributes.position.usage!==T.StaticDrawUsage)return
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    dancers.add(o)
 }
 for(const {nodes} of w.relics||[])for(const node of nodes)node.traverse(rigid)
 for(const {o} of w.movingParts||[])rigid(o)
 for(const lift of w.lifts||[])if(lift.key.startsWith('stars')||lift.key==='hallW')lift.root.traverse(rigid)
 // The small suspended bells have three rigid, freely turning sections.
 // A sphere with the sum of the pivot lengths surrounds every articulation,
 // including the response to wind from a passing sword.
 const chimes=[]
 if(w.chimeWare){
    const reach=[0,0,0]
    for(const level of w.chimeWare)level.forEach((g,i)=>{
       if(!g.boundingSphere)g.computeBoundingSphere()
       const s=g.boundingSphere
       reach[i]=max(reach[i],s.center.length()+s.radius)
    })
    for(const {o,at,s,joint,tail} of w.chimes||[]){
       const r=s*max(reach[0],joint.position.length()+max(reach[1],tail.position.length()+reach[2]))+.076
       const bounds=new T.Box3(at.clone().addScalar(-r),at.clone().addScalar(r))
       chimes.push({o,bounds})
    }
 }
 // Both passes start with the same immutable vertices and LOD. They
 // share conservative packet bounds, never the changed flags, dynamic
 // index or visibility mask. The water view is clipped against its own
 // oblique near plane before being restored for the normal view.
 function slice(rec,original,parts,changed,count,undo,wet){
    const {o}=rec,index=original.index.array
    if(changed)rec.source=null
    if(index.length-count<9300||count>index.length*.896)return
    undo.push(rec)
    rec.previous=original
    if(!count){o.visible=false;return}
    const output=rec.active??=stream(rec.full)
    if(changed){
       const buffer=output.index
       let n=0,first=-1
       for(const p of parts){
          if(wet?p.reflected:p.seen){if(first<0)first=p.start}
          else if(first>=0){
             buffer.array.set(index.subarray(first,p.start),n)
             n+=p.start-first;first=-1
          }
       }
       if(first>=0)buffer.array.set(index.subarray(first),n)
       buffer.clearUpdateRanges();buffer.addUpdateRange(0,count)
       buffer.needsUpdate=true
       output.setDrawRange(0,count)
       rec.source=original
    }
    o.geometry=output
 }
 function unwind(undo){
    for(const rec of undo){
       rec.o.geometry=rec.previous
       rec.o.visible=true
    }
    undo.length=0
 }
 if(!w.compact){
    const wet=[],bySite=new Map(),vp=new T.Matrix4(),volume=new T.Frustum()
    for(const {o,data,full} of items){
       const parent=o.parent
       if(!bySite.has(parent))bySite.set(parent,[])
       bySite.get(parent).push({o,data,full,active:null,source:null})
    }
    w.waterTrim=(court,cam)=>{
       if(__DEBUG__&&w.disableStarScreen)return
       const cells=bySite.get(court)
       if(!cells||w.renderer.shadowMap.needsUpdate)return
       volume.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
       for(const plane of volume.planes)plane.constant+=.054
       for(const rec of cells){
          const {o}=rec
          if(!o.visible)continue
          const original=o.geometry,parts=rec.data.get(original)
          if(!parts)continue
          let changed=rec.source!==original,count=0
          for(const p of parts){
             const on=volume.intersectsBox(p.bounds)
             if(p.reflected!==on){changed=true;p.reflected=on}
             if(on)count+=p.end-p.start
          }
          slice(rec,original,parts,changed,count,wet,true)
       }
    }
    w.waterReset=()=>unwind(wet)
 }
 // The shadow atlas needs the full index even for a caster behind the eye.
 function trim(){
   if(w.renderer.shadowMap.needsUpdate)return
   eaves(screened)
   flippers(screened)
   panels.update();backstage(true)
   const loft=study.update(),island=!loft&&tower.update()
   const portal=loft?study:island?tower:tree
   const room=loft||island||tree.update()
   if(room||panels.count)for(const {o,bounds} of w.stageCells||[]){
      if(o.visible&&(room&&portal.hidden(bounds)||panels.count&&panels.hidden(bounds))){o.visible=false;screened.push(o)}
   }
   for(const {o,bounds} of w.performers||[]){
      // Articulated puppets cannot use the static per-triangle stream.
      // Cull only when an entire performance envelope lies behind timber.
      if(o.visible&&(!view.box(bounds)||room&&portal.hidden(bounds)||panels.count&&panels.hidden(bounds))){
         o.visible=false;screened.push(o)
      }
   }
   if(room||panels.count){
      for(const o of dancers){
         if(!o.visible||!o.geometry.boundingBox)continue
         o.updateWorldMatrix(true,false)
         const bounds=envelope.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).expandByScalar(.142)
         if(room&&portal.hidden(bounds)||panels.count&&panels.hidden(bounds)){
            o.visible=false;screened.push(o)
         }
      }
      for(const {o,bounds} of chimes){
         if(o.visible&&(room&&portal.hidden(bounds)||panels.count&&panels.hidden(bounds))){
            o.visible=false;screened.push(o)
         }
      }
   }
   for(const rec of items){
      const {o,bounds}=rec
      if(!o.visible||!room&&!panels.count&&view.inside(bounds))continue
      const original=o.geometry,parts=rec.data.get(original)
      if(!parts)continue
      let changed=rec.source!==original,count=0
      for(const p of parts){
         const visible=view.box(p.bounds)&&(!room||!portal.hidden(p.bounds))&&(!panels.count||!panels.hidden(p.bounds))
         if(visible!==p.seen){changed=true;p.seen=visible}
         if(visible)count+=p.end-p.start
      }
      slice(rec,original,parts,changed,count,restore,false)
   }
 }
 function reset(){
   backstage(false)
   for(const o of screened)o.visible=true
   screened.length=0
   unwind(restore)
 }
 return {trim,reset}
}
