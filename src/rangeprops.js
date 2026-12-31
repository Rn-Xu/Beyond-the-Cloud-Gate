// The ship sails through the entire world. Its distance is measured in
// the live mooring frame. The model in the workshop shares every drawing
// buffer, but occupies less than five percent of the real ship's height.
import {T,vec} from './base'
import {farIndex,registerRange,turnedIndex,grid} from './distance'
import {distantGrid} from './horizonmesh'
import {simplifyTrim} from './silhouette'

function details(w,o,bounds,near,far,scale,fraction,copy=null,draft=null){
 const g=o.geometry
 if(!g?.partStarts||!g.index||!g.attributes.atlas||g.index.count<2754)return
 for(const [range,small,close] of [[near,scale,true],[far,fraction,false]]){
    const mapping=simplifyTrim(g,turnedIndex(g,farIndex(g,small*.518),close),small)
    const r=registerRange(w,o,mapping,bounds,range,.94)
    if(copy&&r)w.ranges.push({...r,o:copy,bounds:draft,range:close?.676:1.721})
 }
}
// The hollow maple and its rocks are independent of the architectural
// cells. All moving sprays keep their texture cut, ends and wind weights.
// Only the long-distance render index changes, including for stereo.
function stagwoodHorizon(w){
 for(const {o,bounds} of w.stageCells){
    const {walkSite,horizonBark,horizonLeaves}=o.userData
    if(!horizonBark&&!horizonLeaves&&walkSite!==-8)continue
    const g=o.geometry
    if(!g.partStarts||!g.index||g.index.count<4211)continue
    const map=new Uint32Array(g.attributes.position.count)
    for(let i=0;i<map.length;i++)map[i]=i
    if(horizonLeaves){
       const [cols,rows]=horizonLeaves,step=(cols+1)*(rows+1)
       for(let start of g.partStarts)if(start+step<=map.length)grid(map,start,cols,rows,2,2)
    }else{
       distantGrid(g,map)
       g.shaped=null
    }
    const level=registerRange(w,o,map,bounds,horizonLeaves?113:104,.951)
    if(level)level.sceneRange=true
 }
}
export function rangeProps(w){
 stagwoodHorizon(w)
 for(const {o,bounds,grids} of w.inlets||[]){
    for(const far of [false,true]){
       const map=new Uint32Array(o.geometry.attributes.position.count)
       for(let {from,n,m,stone} of grids){
          const cols=stone?Math.max(far?5:7,Math.ceil(n*(far?.321:.581))):far?2:4
          const rows=stone?far?4:5:far?4:7
          grid(map,from,n,m,Math.min(n,cols),Math.min(m,rows))
       }
       registerRange(w,o,map,bounds,far?24:10,.987)
    }
 }
 // The lunar altar is visible from the courtyard over 85 m away.
 // Retain the apertures and the same moving parts. Discard minute
 // embossing at distance, while leaving the real collision faces intact.
 if(w.lunarAltar){
    const root=w.lunarAltar
    root.updateWorldMatrix(true,true)
    const center=root.getWorldPosition(vec())
    const distance={distance:p=>Math.max(0,p.distanceTo(center)-6.39)}
    for(let o of root.children)if(o.isMesh&&o.name.startsWith('承月 · ')){
       details(w,o,distance,11.752,29.346,.027,.079)
       const g=o.geometry
       if(!g.boundingBox)g.computeBoundingBox()
       const bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.078)
       ;(w.performers??=[]).push({o,bounds})
    }
 }
 const ship=w.ship
 if(ship){
    const anchor=ship.root.position
    const instrument=ship.miniatures
    const point=instrument?.center.getWorldPosition(vec())
    for(const [key,o] of Object.entries(ship.pieces)){
       // Keep the underside, rudders and cabin intact all around the boat.
       details(w,o,anchor,17.63,39.31,.0235,.067,instrument?.pieces[key],point)
    }
 }
 if(w.smith){
    const {model,origin}=w.smith
    model.root.traverse(o=>{
       if(o.geometry)details(w,o,origin,8.71,17.32,13.74,31.17)
    })
 }
 const {banks,reef}=w
 if(banks){
    // These are the submerged plantings only. Both walkable cutaways,
    // surrounding rocks and the two pairs of doorways stay outside them.
    const point=banks.getWorldPosition(vec())
    point.y-=7.242
    const level={distance:p=>p.y>point.y+5.38?Math.max(18,p.distanceTo(point)):p.distanceTo(point)}
    banks.traverse(o=>{
       if(o.geometry)details(w,o,level,12.37,18.884,.023,.061)
    })
    const origin=banks.getWorldPosition(vec())
    const crab=reef.king.root
    const pin=vec(),king={distance:p=>p.distanceTo(pin.copy(origin).add(crab.position))}
    crab.traverse(o=>{
       if(o.geometry)details(w,o,king,8.75,13.37,.014,.027)
    })
    const holes=[-1,1].map(d=>new T.Box3(
       vec(d*3.4625-1.289,-2.818,2.663).add(origin),
       vec(d*3.4625+1.289,-2.131,7.612).add(origin)))
    const submerged=[banks,crab]
    // Run only inside the main render pass. Logic and both sets of
    // collision probes still see the original visibility and geometry.
    w.clipAbyss=(view,hidden)=>{
       if(view.center.y<=origin.y-.17||view.box(holes[0])||view.box(holes[1]))return
       for(let o of submerged)if(o.visible){hidden.push(o);o.visible=false}
    }
 }
}
