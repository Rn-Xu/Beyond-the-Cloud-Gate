import {T,floor,BARK,FLOWER,GLAZE} from './base'
import {wareGrid} from './waregrid'
import {clipScenery} from './packets'
import {distantGrid,flagIndex} from './horizonmesh'
import {simplifyTrim} from './silhouette'
import {eyeVolume} from './eyes'
import {mapped} from './reduction'
import horn from '../assets/longHornLOD.skin'
import lite from '../assets/longHornLiteLOD.skin'

// Decimate an indexed parameter grid using a subset of its original
// vertices. Keep the UV cut and both ends on their original meridians.
export function grid(map,first,n,m,nx,ny){
 const row=Array.isArray(ny)?ny:Array.from({length:ny+1},(_,i)=>Math.round(i*m/ny))
 for(let j=0,k=0;j<=m;j++){
    if(k+1<row.length&&2*j>=row[k]+row[k+1])k++
    const src=first+j*(n+1),dst=first+row[k]*(n+1)
    for(let i=0;i<=n;i++)map[src+i]=dst+Math.round(Math.round(i*nx/n)*n/nx)
 }
}
// The GPU bends a unit sheet into a cascade. Include all sides of the
// moving sheet and the spray, and retain the lip in every distance band.
export function waterDetail(w,o,width,H,run,front,n,m,crest){
 const bounds=new T.Box3(new T.Vector3(-width-.86,-H-.85,-run-.66),
    new T.Vector3(width*1.63+.94,.87,front*1.68+1.661))
 o.updateWorldMatrix(true,false)
 bounds.applyMatrix4(o.matrixWorld)
 ;(w.stageCells??=[]).push({o,bounds,reflect:o.parent.name==='照花汀'})
 const g=o.geometry,parts=w.compact?[[17,10,17],[46,6,10]]:[[14,20,31],[33,12,18],[69,7,11]]
 for(const [range,cols,r] of parts){
    const indices=new Uint32Array(g.attributes.position.count)
    const rows=[0]
    const cap=Math.max(3,Math.round(crest*r/m))
    for(let i=1;i<cap;i++)rows.push(Math.round(i*crest/cap))
    for(let i=0;i<=r;i++)rows.push(crest+Math.round((m-crest)*i/r))
    grid(indices,0,n,m,cols,rows)
    registerRange(w,o,indices,bounds,range)
 }
}
export function surfaceIndex(g,mode,close=false){
 const starts=g.partStarts
 if(!starts||!g.index)return
 const {atlas,position,uv}=g.attributes
 const out=new Uint32Array(position.count)
 for(let i=0;i<out.length;i++)out[i]=i
 for(let k=0;k<starts.length;k++){
    const a=starts[k],size=(starts[k+1]??position.count)-a,code=atlas.getX(a)
    if(mode==='canopy'&&code===FLOWER&&size===24){
       grid(out,a,5,3,2,1)
    }else if(mode==='plant'&&code===FLOWER&&size===24){
       grid(out,a,5,3,3,2)
    }else if(mode==='bell'){
       // Keep every sculpted ring of the seal. The centre uses a fan
       // instead of independent apex vertices, so it never opens up.
       if(size===161*45)grid(out,a,160,44,close?80:48,44)
       else if(size===25*14)grid(out,a,24,13,close?12:8,13)
       else if(size===97*39)grid(out,a,96,38,48,38)
       else if(size===17*14)grid(out,a,16,13,8,13)
       else if(size===89*8)grid(out,a,88,7,close?64:48,5)
    }else if(mode==='stone'&&code===BARK){
       let stride=2
       while(stride<21&&stride<size&&uv.getY(a+stride)>0)stride++
       if(stride<5||stride>19||size%stride)continue
       const sides=stride-1,rows=size/stride-1
       if(rows<4)continue
       const r=[0,1]
       for(let j=3;j<rows-1;j+=2)r.push(j)
       r.push(rows-1,rows)
       const radial=Math.max(4,Math.ceil(sides*(close?.764:.56)))
       if(close&&sides>=9)grid(out,a,sides,rows,radial,rows)
       else grid(out,a,sides,rows,radial,r)
    }else if(mode==='stone'&&code===GLAZE&&size%41===0){
       const n=size/41-1
       if(n===48||n===36)grid(out,a,n,40,close?24:12,close?
        [0,2,3,5,7,9,10,12,14,16,17,19,20,22,24,26,28,29,31,32,33,35,36,37,39,40]:
        [0,2,5,7,10,14,17,20,23,26,29,31,33,35,37,40])
    }
 }
 return out
}

// Preserve both meridians, both cap loops and the full contour of each
// turned section. Grid choices are per primitive, never across a material
// seam. All eyes and all draw cells use the same input vertex buffer.
export function turnedIndex(g,map,close,micro=null){
 const p=g.attributes.position.array,parts=g.partStarts
 if(!map||!g.parametric?.length||!parts)return map
 let k=0
 const spans=[]
 const base=new T.Vector3(),q=new T.Vector3()
 for(const [a,n,m,type,shape] of g.parametric){
    if(shape==='flag'||shape==='enamel'){
       spans.push([a,a+(n+1)*(m+1)])
       if(shape==='flag')flagIndex(map,a,n,m,close?1:2)
       else if(close)grid(map,a,n,m,15,[0,2,4,6,9,11,12,14,16,17])
       else map.fill(a,a,a+(n+1)*(m+1))
       continue
    }
    if(type==='ware'){
       spans.push([a,a+(n+1)*(m+1)])
       wareGrid(map,a,n,m,shape,close)
       continue
    }
    if(type==='sheet')continue
    while(k<parts.length&&parts[k]<a)k++
    if(parts[k]!==a)continue
    const end=parts[k+1]??p.length/3,count=end-a
    const tube=type==='tube',ring=type==='ring',cyl=type==='cylinder'
    if(cyl?count!==6*n+4:count!==(n+1)*(m+1))continue
    // A long roof spar or a large stone ring keeps its silhouette.
    base.fromArray(p,a*3)
    let d=0
    for(let i=a+1;i<end;i+=2)d=Math.max(d,q.fromArray(p,i*3).distanceToSquared(base))
    const big=d>1.08
    if(d>44||d>12&&ring)continue
    spans.push([a,end])
    if(cyl){
       // CylinderGeometry uses two independent banks of fan vertices.
       // Keep the same distinct angular samples on both rims and caps.
       const target=Math.min(n,Math.max(close?7:5,Math.ceil(n*(close?.724:.445))))
       const shift=2*(n+1)
       for(let i=0;i<=n;i++){
          const j=Math.round(Math.round(i*target/n)*n/target)
          for(const start of [a,a+n+1,a+shift+n,a+shift+3*n+1])map[start+i]=start+j
       }
       continue
    }
    const factor=close?big?.84:.659:big?.659:.41
    const radial=tube?close?5:4:ring?10:close?7:5
    const cols=Math.min(n,Math.max(radial,Math.round(n*factor)))
    const rows=type==='lathe'?m:Math.min(m,Math.max(close?5:4,Math.round(m*factor)))
    grid(map,a,n,m,cols,rows)
 }
 // Subpixel collections (finial beads and studs) span many primitives.
 // Collapse the *entire* collection last, including every cap fan centre.
 // Restoring only the cap perimeter afterwards links unrelated posts.
 if(micro)for(const [a,b] of micro)map.fill(a,a,b)
 g.shaped=spans
 return map
}

// Cluster subpixel bevels inside one primitive only. Never weld a ridge
// across two parts, a texture seam, or a separate moving hinge. Full vertex
// data stays shared with the close-up, the collision shell and the GLB.
export function farIndex(g,step,base=null){
 const starts=g.partStarts
 if(!starts||!g.index)return
 const p=g.attributes.position,at=g.attributes.atlas?.array
 const redirect=base||new Uint32Array(p.count)
 const size=1/step,cells=new Map(),xyz=p.array
 for(let k=0;k<starts.length;k++){
   const left=starts[k],end=starts[k+1]??p.count
   if(base&&(at?.[left]===BARK||at?.[left]===GLAZE))continue
   const keep=at?.[left]||end-left<19
   if(keep){
     for(let i=left;i<end;i++)redirect[i]=i
     continue
   }
   cells.clear()
   for(let i=left;i<end;i++){
     const x=floor(xyz[3*i]*size+.5),y=floor(xyz[3*i+1]*size+.5),z=floor(xyz[3*i+2]*size+.5)
     const key=x*67108864+y*8192+z
     const v=cells.get(key)
     if(v===undefined){cells.set(key,i);redirect[i]=i}
     else redirect[i]=v
   }
 }
 return redirect
}
export function registerRange(w,o,mapping,bounds,range=72,threshold=.91){
 const full=o.geometry,idx=full.index.array
 // Shared position buffers may exceed 16 bits even when the current cell
 // references only low indices. Its remap can access the next meridian.
 const Index=full.attributes.position.count>65534?Uint32Array:idx.constructor
 const out=new Index(idx.length)
 let n=0
 for(let i=0;i<idx.length;i+=3){
    const a=mapping[idx[i]],b=mapping[idx[i+1]],c=mapping[idx[i+2]]
    if(a===b||a===c||b===c)continue
    out[n++]=a;out[n++]=b;out[n++]=c
 }
 if(n>idx.length*threshold||n<24)return
 const far=new T.BufferGeometry()
 for(const [k,a] of Object.entries(full.attributes))far.setAttribute(k,a)
 far.setIndex(new T.BufferAttribute(out.slice(0,n),1))
 if(full.morphAttributes?.position?.length){
    far.morphAttributes=full.morphAttributes
    far.morphTargetsRelative=full.morphTargetsRelative
 }
 far.boundingSphere=full.boundingSphere;far.boundingBox=full.boundingBox
 w.ranges??=[]
 const item={o,full,far,bounds,range}
 w.ranges.push(item)
 return item
}
// A rigid limb can pass the viewer while the rest of the dragon is still
// on the horizon. Select it independently, from the live bone transform.
export function rigidDetail(w,body,head){
 const point=new T.Sphere(),common=new Map()
 for(const {paw} of body.legs){
    const sphere=new T.Sphere()
    for(const o of paw.children)sphere.union(o.geometry.boundingSphere)
    common.set(paw,sphere)
 }
 const objects=body.legs.flatMap(e=>e.paw.children)
 for(const name of ['Cloud mane','Beard','Facial plates and snout','Carved antlers and gold inlay','Jade jaw','Amber eyes and forehead stone']){
    objects.push(head.getObjectByName(name))
 }
 // Both halves of the waterline must choose the same angular samples,
 // using one shared reference, even from opposite sides or in stereo.
 const fixed={distance:p=>body.root.visible?Math.max(0,head.position.distanceTo(p)-6.577):-1}
 for(const o of objects){
    const g=o.geometry,start=g.partStarts,uv=g.attributes.uv
    if(!start)continue
    const face=!common.has(o.parent)
    const bounds=face?fixed:{distance:center=>{
       if(!body.root.visible)return -1
       o.parent.updateWorldMatrix(true,false)
       return point.copy(common.get(o.parent)).applyMatrix4(o.parent.matrixWorld).distanceToPoint(center)
    }}
    const cuts=new Map((g.parametric||[]).filter(r=>r[3]==='sheet').map(r=>[r[0],r.slice(1,3)]))
    for(let level=0;level<(w.compact?1:2);level++){
       const reduced=w.compact||level===1
       const index=new Uint32Array(uv.count)
       for(let i=0;i<index.length;i++)index[i]=i
       for(let k=0;k<start.length;k++){
          const a=start[k],size=(start[k+1]??uv.count)-a
          if(size<80)continue
          if(g.racks?.includes(a)){
             mapped(w.compact?lite:horn,level,index,a)
             continue
          }
          const shape=cuts.get(a)
          if(!shape&&(uv.getX(a)!==0||uv.getX(a+1)<=0))continue
          const n=shape?.[0]||Math.round(1/uv.getX(a+1)),m=size/(n+1)-1
          if(!Number.isInteger(m)||n<6||n>230||m<4||m>182)continue
          if(!shape&&(uv.getX(a+n)!==1||uv.getX(a+size-1)!==1))continue
          const socket=g.orbitSeam?.includes(a)
          const frac=reduced?.392:face?.704:.571
          const cols=socket?(reduced?48:96):Math.max(n>=16?8:5,Math.ceil(n*frac))
          const rows=Math.max(4,Math.round(m*(reduced?.486:.711)))
          grid(index,a,n,m,cols,rows)
       }
       const range=face?(w.compact?28:level?51:23.7):(w.compact?15.93:level?38.7:14.04)
       const entry=registerRange(w,o,index,bounds,range)
       if(entry&&__DEBUG__)entry.guardian={level,face}
    }
 }
}
function horizonBell(w,o,at){
   const g=o.geometry
   if(!g.castingRows&&!g.hanger)return
   const out=farIndex(g,.068)
   if(!out)return
   if(g.castingRows)grid(out,0,128,g.castingRows,32,g.castingRows)
   else{
      const [start,end,handle]=g.hanger
      out.fill(0,0,start)
      out.fill(end,end,handle)
      let i=0
      for(let a=start;a<end;){
         const n=i<5?92:88,m=i<5?5:7,next=a+(n+1)*(m+1)
         if(i%2===0)grid(out,a,n,m,24,4)
         else out.fill(a,a,next)
         i++;a=next
      }
   }
   registerRange(w,o,out,at,87)
}
// In stereo, use the sharper eye's pixels per radian for the distant
// scenery. Both eyes always receive the same index. The interactive
// and walkable foreground keeps its full-resolution representation.
function siteFocus(w){
 const xr=w.renderer.xr
 if(!xr.isPresenting)return (w.compact?.835:1)*(1+.185*(w.journey.zoom||0))
 const eyes=xr.getCamera().cameras
 let pixels=0
 for(const eye of eyes){
    const v=eye.viewport,p=eye.projectionMatrix.elements
    if(v)pixels=Math.max(pixels,.5*v.z*Math.abs(p[0]),.5*v.w*Math.abs(p[5]))
 }
 return pixels>0?Math.min(1.35,Math.max(.647,pixels/916)):1
}
export function distantDetail(w,lens){
 for(const {at,nodes} of w.relics)for(const node of nodes)node.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh)return
   if(o.material?.customProgramCacheKey()==='bell-filigree'&&o.geometry.attributes.position.count>28000){
      registerRange(w,o,surfaceIndex(o.geometry,'bell',true),at,9)
      registerRange(w,o,farIndex(o.geometry,.027),at,26)
   }else{
      const map=farIndex(o.geometry,.044)
      if(map)registerRange(w,o,map,at,46)
   }
   horizonBell(w,o,at)
   // The ecliptics, sword shrine and lotus spin independently. Sample
   // each rigid part on its own original UV grid. Their nearby engraving,
   // the shrine's sword and the emitting bodies are preserved.
   const g=o.geometry
   if(g.parametric?.length&&g.partStarts&&g.attributes.atlas&&!g.castingRows&&!g.hanger&&
      g.index?.count>3012&&o.material.customProgramCacheKey()!=='bell-filigree'){
      const light=o.material===w.pal.light
      const base=turnedIndex(g,farIndex(g,light?.03:.059),false)
      const far=distantGrid(g,base)
      if(!light)simplifyTrim(g,far,.103)
      const level=registerRange(w,o,far,at,o.userData.horizonRange||96,.938)
      if(level)level.sceneRange=true
      g.shaped=null
   }
 })
 w.scene.traverse(o=>{const g=o.geometry;if(g?.parametric)g.parametric=null})
 const picture=lens.picture,list=w.ranges||[],active=[]
 const view=eyeVolume(w),hidden=[]
 const crop=clipScenery(w,view)
 w.trimScenery=()=>{
   crop.trim()
   if(!w.renderer.shadowMap.needsUpdate)w.clipAbyss?.(view,hidden)
   for(const {peak,mask} of w.ridgeDepth||[]){
      mask.visible=peak.visible
      mask.geometry=peak.geometry
   }
 }
 if(__DEBUG__)w.eyeVolume=view
 lens.picture=warmView=>{
   view.update(warmView)
   const {center}=view,skin=w.armourLod?.(center,view),focus=siteFocus(w)
   if(__DEBUG__)w.lastSiteFocus=focus
   try{
     for(const update of w.closeSprays||[])update(view)
     if(!w.renderer.shadowMap.needsUpdate){
        // The water pass has its own camera. Keep all contributors to
        // that reflection, even when they are behind the visitor.
        const reflect=!w.compact&&lens.enabled&&!w.renderer.xr.isPresenting
        for(const {o,bounds,reflect:mirrored} of w.stageCells||[]){
           if(!o.visible||(reflect&&mirrored)||view.box(bounds))continue
           hidden.push(o);o.visible=false
        }
     }
     for(const item of list){
       const {bounds,range,o,far}=item
       if(!o.visible)continue
       const d=bounds.distance?bounds.distance(center):bounds.isBox3?bounds.distanceToPoint(center):center.distanceTo(bounds)
       const threshold=item.sceneRange?Math.max(31.25,range*focus):range*(w.compact?.835:1)
       if(d>threshold){
         active.push(item)
         o.geometry=far
       }
     }
     return picture(warmView)
   }finally{
     // Inspection, animation sampling, and exporters only see the full mesh.
     crop.reset()
     for(const {peak,mask} of w.ridgeDepth||[]){
        mask.visible=false;mask.geometry=peak.geometry
     }
     if(skin)skin.mesh.geometry=skin.full
     w.resetCrests?.()
     for(const o of hidden)o.visible=true
     hidden.length=0
     for(const {o,full} of active)o.geometry=full
     active.length=0
   }
 }
 return lens
}
