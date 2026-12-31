// A continuous opaque floor is a useful occluder, provided its lift well
// is excluded. Only skip complete instance draws and only in the colour
// pass. Both eyes must agree. No material, geometry or LOD is substituted.
import {T,vec,min,max} from './base'

function rows(bed,meshes,frame){
 const matrix=new T.Matrix4(),P=vec(),ext=new T.Box3()
 const warp=meshes[0].attributes.warpK,tiles=[],run=[]
 // A bilinear patch times the affine instance transform is multi-affine
 // in X,Y,Z, so each coordinate is bounded by its eight corner values.
 // Include all four tile moulds and the actual interpolated fourth vertex.
 for(const g of meshes){
    if(!g.boundingBox)g.computeBoundingBox()
    ext.union(g.boundingBox)
 }
 const a=ext.min,b=ext.max
 for(let i=0;i<bed.count;i++){
    bed.getMatrixAt(i,matrix)
    matrix.premultiply(bed.matrix)
    const box=new T.Box3()
    for(let k=0;k<8;k++){
       const x=k&1?b.x:a.x,y=k&2?b.y:a.y,z=k&4?b.z:a.z
       P.set(x,y,z)
       if(warp){
          P.x-=warp.getX(i)*x*z;P.y-=warp.getY(i)*x*z;P.z-=warp.getZ(i)*x*z
       }
       box.expandByPoint(P.applyMatrix4(matrix))
    }
    // Includes CPU/GPU float rounding at the most oblique hip.
    box.expandByScalar(.0035)
    tiles.push({box,world:box.clone().applyMatrix4(frame)})
    if(i%6===0)run.push({bounds:box.clone(),start:i,end:i+1})
    else {run.at(-1).bounds.union(box);run.at(-1).end++}
 }
 for(let j of run)j.world=j.bounds.clone().applyMatrix4(frame)
 return {bed,tiles,run,extent:ext}
}

export function lowerEaves(w,view){
 const site=w.studyFloor
 if(!site||!w.kilnRoof?.lots)return ()=>{}
 const {p,x,z,rx,rz,well,X,Z}=site
 p.updateWorldMatrix(true,false)
 const inverse=p.matrixWorld.clone().invert(),eyes=[vec(),vec()]
 const plane=site.h-.047 // inside the second solid plank of timberFloor
 const xmin=x-rx+.034,xmax=x+rx-.034,zmin=z-rz+.034,zmax=z+rz-.034
 const wx=X-well-.039,wX=X+well+.039,wz=Z-well-.039,wZ=Z+well+.039
 const tables=[]
 for(let {bed,meshes,ends}of w.kilnRoof.lots){
    if(bed.parent!==p||!bed.boundingBox)continue
    const local=bed.boundingBox.clone().applyMatrix4(bed.matrix)
    if(local.max.y>=plane-.031)continue
    tables.push(rows(bed,meshes,p.matrixWorld))
    if(ends)ends.forEach((o,i)=>{
       if(o.parent===p&&o.boundingBox)tables.push(rows(o,w.kilnRoof.ends.models[i],p.matrixWorld))
    })
 }
 const visible=({min:a,max:b})=>{
    if(b.y>=plane-.009)return true
    for(let i=0;i<view.count;i++){
       const q=eyes[i],u=(q.y-plane)/(q.y-a.y),v=(q.y-plane)/(q.y-b.y)
       const x0=q.x+(a.x-q.x)*(a.x<q.x?v:u),x1=q.x+(b.x-q.x)*(b.x>q.x?v:u)
       if(x0<xmin||x1>xmax)return true
       const z0=q.z+(a.z-q.z)*(a.z<q.z?v:u),z1=q.z+(b.z-q.z)*(b.z>q.z?v:u)
       if(z0<zmin||z1>zmax||x1>=wx&&x0<=wX&&z1>=wz&&z0<=wZ)return true
    }
    return false
 }
 function seen({tiles,run}){
    for(let j of run){
       if(!visible(j.bounds)||!view.box(j.world))continue
       for(let i=j.start;i<j.end;i++)if(visible(tiles[i].box)&&view.box(tiles[i].world))return true
    }
    return false
 }
 let hits=0
 const apply=hidden=>{
    hits=0
    if((__DEBUG__&&w.disableLowerEaves)||!view.count||view.count>2)return
    for(let i=0;i<view.count;i++){
       const q=eyes[i].copy(view.positions[i]).applyMatrix4(inverse)
       if(q.y<plane+.263||q.y>plane+3.544||q.x<xmin||q.x>xmax||q.z<zmin||q.z>zmax)return
    }
    for(let k=0;k<tables.length;k++){
       const table=tables[k],o=table.bed
       if(o.visible&&!seen(table)){o.visible=false;hidden.push(o);hits|=1<<k}
    }
 }
 if(__DEBUG__)w.lowerEaves={tables,plane,get hits(){return hits},eyes}
 return apply
}
