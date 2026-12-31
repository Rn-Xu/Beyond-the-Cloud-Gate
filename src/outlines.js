import {vec,ceil,min,max,STONE,TILE,GLAZE,BARK} from './base'
import {grid,farIndex,registerRange} from './distance'

// A silhouette index uses only points already on this particular surface.
// Keep separate seams, complete hoops and the first and last stations.
// No new position is inferred from a neighbouring roof, tooth or shell.
export function outlines(g,map,building=false,light=false,offshore=false){
 if(!map||!g.parametric?.length||!g.partStarts)return map
 const points=g.attributes.position,atlas=g.attributes.atlas?.array,p=points.array
 const spans=[],parts=g.partStarts
 let k=0
 for(const [a,n,m,type] of g.parametric){
    while(k<parts.length&&parts[k]<a)k++
    if(parts[k]!==a)continue
    const end=parts[k+1]??points.count,size=end-a
    if(type==='cylinder'?size!==6*n+4:size!==(n+1)*(m+1))continue
    const code=atlas?.[a],cliff=building&&code===STONE
    if(type==='cylinder'||type!=='sheet'&&building)spans.push([a,end])
    // A primitive that has deliberately been removed by the previous
    // level (e.g. individual nails) must never be reintroduced.
    if(map[a]===map[end-1]&&map[a]===map[(a+end)>>1])continue
    if(type==='cylinder')continue
    if(building&&(code===BARK||code===GLAZE||code===TILE))continue
    if(n<3||m<2)continue
    if(type==='sheet'&&building){
      // Long wall panels, overhanging eaves, floors and piers keep their
      // matching edges. Only independent decorative patches are reduced.
      if(m<4||n<5||size>1472)continue
      const x=p[3*a],y=p[3*a+1],z=p[3*a+2]
      let d=0
      for(let i=3*a+3;i<3*end;i+=9){
        const u=p[i]-x,v=p[i+1]-y,w=p[i+2]-z
        d=max(d,u*u+v*v+w*w)
      }
      if(d>(cliff?261:56))continue
      spans.push([a,end])
    }
    const tube=type==='tube',ring=type==='ring',sphere=type==='sphere'
    const f=offshore?.327:cliff?.647:light?.568:building?.383:.368
    const nx=min(n,max(offshore?(ring?7:tube?3:4):tube?4:cliff?8:ring?9:sphere?5:6,ceil(n*f)))
    const ny=type==='lathe'?m:min(m,max(offshore?3:cliff?6:sphere||ring?4:5,ceil(m*f)))
    if(nx===n&&ny===m)continue
    grid(map,a,n,m,nx,ny)
 }
 if(building)g.shaped=spans
 return map
}

// The figures and their tools use the same articulated hierarchy at all
// distances. A stroke, dye, nod or blink updates the full shared buffers.
export function modelDetail(w){
 const figure=(root,near,far,ordinary=false)=>{
    if(!root)return
    const center=root.getWorldPosition(vec())
    root.traverse(o=>{
      const g=o.geometry
      if(!o.isMesh||o.isInstancedMesh||!g?.partStarts||!g.index||g.index.count<3357)return
      let bounds=center
      if(ordinary){
         if(!g.boundingBox)g.computeBoundingBox()
         o.updateWorldMatrix(true,false)
         bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.08+(o.userData.flow||o.userData.envelope||0))
         ;(w.stageCells??=[]).push({o,bounds,reflect:false})
      }
      if(near){
         const map=outlines(g,farIndex(g,ordinary?.06:.011),false,true)
         if(map)registerRange(w,o,map,bounds,near,.85)
      }
      const map=outlines(g,farIndex(g,ordinary?.213:.042),false,ordinary,ordinary)
      if(map)registerRange(w,o,map,bounds,far)
    })
 }
 const {kitchen,lanternshop,ao}=w
 figure(w.cat?.root,9.17,15.31)
 const startKitchen=w.ranges?.length||0
 figure(kitchen?.p,11.34,21.8)
 if(__DEBUG__&&kitchen?.guard){
    const hare=kitchen.guard.root,set=new Set()
    hare.traverse(o=>set.add(o))
    for(let j=startKitchen;j<(w.ranges?.length||0);j++){
       const q=w.ranges[j]
       if(set.has(q.o))q.creature={root:hare.name,level:q.range===11.34?0:1}
    }
 }
 figure(lanternshop?.p,10.83,21.8)
 if(w.festivalCarp){
    const {root,parts}=w.festivalCarp,at=vec()
    const bounds={distance:p=>root.parent.visible&&root.visible?root.getWorldPosition(at).distanceTo(p):-1}
    for(let o of parts){
       const g=o.geometry
       if(!g.partStarts||!g.index||g.index.count<2290)continue
       // Preserve the real-time pigment updates, fin hinges and moving
       // silken cord. Only indices change while the fish is distant.
       const a=outlines(g,farIndex(g,.016),false,true)
       const b=outlines(g,farIndex(g,.038))
       if(a)registerRange(w,o,a,bounds,7.34)
       if(b)registerRange(w,o,b,bounds,22.44)
    }
 }
 if(ao){
    // The fins use a bounding envelope large enough for both the hinge
    // and the two bend keys. LOD retains morph buffers and only changes
    // the rendered index. The contact solver always reads the full mesh.
    const n=w.ranges?.length||0
    for(const part of [ao.base,ao.rims,ao.scales,ao.detail,ao.veins,...ao.extras])figure(part,part===ao.base||part===ao.scales?34:13.84,62,true)
    for(let fin of w.fins)for(let o of fin.walk){
       o.userData.envelope=10.64
       figure(o,34,76,true)
    }
    if(__DEBUG__)for(let j=n;j<(w.ranges?.length||0);j++){
       const q=w.ranges[j]
       q.creature={root:ao.parent.name,level:q.range<=34?0:1}
    }
 }
}
