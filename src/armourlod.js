import {T,min,max} from './base'
import {crestLod} from './crestlod'

// Keep the actual dragon, skin weights and all of its scales in both eyes.
// At a distance sample fewer interior vertices of each plate while retaining
// the rolled lip and the outline. Work in short spine sections so inspecting
// the tail never forces a reduction at the face or on the nearest scales.
export function armourLod(w,body){
 if(w.compact)return
 const crests=crestLod(body)
 w.resetCrests=crests.reset
 const {bones,skinList,root}=body,mesh=skinList[0],full=mesh.geometry
 const src=full.index.array,parts=full.partStarts,{skinIndex,position}=full.attributes
 const box=new T.Box3()
 const active=new T.BufferGeometry()
 for(const [k,v] of Object.entries(full.attributes))active.setAttribute(k,v)
 const buffer=new src.constructor(src.length)
 active.setIndex(new T.BufferAttribute(buffer,1).setUsage(T.DynamicDrawUsage))
 const groups=[]
 let p=0,section=null
 while(p<src.length&&src[p]<parts[1])p++
 const prefix=src.subarray(0,p)
 function addGrid(output,base,stride,cols,rows){
    for(let j=1;j<rows.length;j++)for(let i=1;i<cols.length;i++){
      const top=base+stride*rows[j-1],bot=base+stride*rows[j],left=cols[i-1],right=cols[i]
      output.push(top+left,bot+left,top+right,top+right,bot+left,bot+right)
    }
 }
 for(let i=1;i<parts.length;i++){
    const a=parts[i],end=parts[i+1]??skinIndex.count,n=end-a
    if(!section||section.count===160){
       section={radius:0,start:p,lo:bones.length,hi:0,count:0,medium:[],low:[],level:-1}
       groups.push(section)
    }
    while(p<src.length&&src[p]<end)p++
    for(let k=a;k<end;k++){
       const joint=skinIndex.getX(k)
       section.lo=min(section.lo,joint);section.hi=max(section.hi,joint+1)
       const dz=max(Math.abs(position.getZ(k)-bones[joint].position.z),Math.abs(position.getZ(k)-bones[joint+1].position.z))
       section.radius=max(section.radius,dz*dz+position.getX(k)**2+position.getY(k)**2)
    }
    section.count++;section.stop=p
    if(n===81){
      addGrid(section.medium,a,9,[0,1,2,4,6,7,8],[0,2,4,6,7,8])
      addGrid(section.low,a,9,[0,2,4,6,8],[0,4,6,7,8])
    }else if(n===119){
      addGrid(section.medium,a,17,[0,1,2,4,6,8,10,12,14,15,16],[0,2,4,5,6])
      addGrid(section.low,a,17,[0,2,4,8,12,14,16],[0,2,4,5,6])
    }else throw Error('Unhandled scale grid '+n)
 }
 // The uninterrupted darker under-skin never changes tessellation.
 buffer.set(prefix)
 for(const group of groups){
    group.data=[src.subarray(group.start,group.stop),
       new src.constructor(group.medium),new src.constructor(group.low),new src.constructor(0)]
    group.radius=Math.sqrt(group.radius)+.083
    delete group.medium;delete group.low
 }
 // Update one shared element buffer only when a section changes distance
 // class. Thirty frames with a stationary head perform no index uploads.
 const resource={groups,mesh,full,active}
 if(__DEBUG__)w.armourDetail=resource
 w.armourLod=(eye,view)=>{
    if(!root.visible)return
    crests.choose(eye,view)
    let changed=false,fine=true
    for(const group of groups){
       let d=Infinity
       // Each transformed vertex is a convex combination of two points
       // inside the expanded joint box, even during a sharp bank.
       box.makeEmpty()
       for(let k=group.lo;k<=group.hi;k++){
          const pin=bones[k].position
          d=min(d,pin.distanceToSquared(eye))
          box.expandByPoint(pin)
       }
       const level=!view.box(box.expandByScalar(group.radius))?3:d<21*21?0:d<47*47?1:2
       if(level!==group.level)changed=true
       if(level)fine=false
       group.level=level
    }
    if(fine)return
    if(changed){
       let n=prefix.length
       for(const g of groups){
         const indices=g.data[g.level]
         buffer.set(indices,n);n+=indices.length
       }
       active.setDrawRange(0,n)
       active.index.clearUpdateRanges()
       active.index.addUpdateRange(0,n)
       active.index.needsUpdate=true
    }
    mesh.geometry=active
    return resource
 }
}
