// Fixed downward planting probes. Instead of casting against every face
// on the island for each frond, index one conservative XZ column per
// query. Keep the original vertices, transform, material, order and Three
// ray-triangle test. No LOD geometry participates in planting.
import {T,vec,min,max,floor} from './base'
export function soilProbe(o,spacing=.718){
   const cast=new T.Raycaster(),down=vec(0,-1,0)
   const full=o.geometry,src=full.index?.array,p=full.attributes.position
   const audit=__DEBUG__&&globalThis.__checkPlanting
   if(!src||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||full.morphAttributes.position||
      full.drawRange.start||full.drawRange.count<src.length)return origin=>{
         cast.set(origin,down)
         return cast.intersectObject(o,false)[0]
      }
   const bucket=new Map(),k=(x,z)=>x*65536+z,unit=1/spacing
   const M=o.matrixWorld.elements
   const X=new Float64Array(p.count),Z=new Float64Array(p.count)
   for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      X[i]=(M[0]*x+M[4]*y+M[8]*z+M[12])*unit
      Z[i]=(M[2]*x+M[6]*y+M[10]*z+M[14])*unit
   }
   for(let j=0;j<src.length;j+=3){
      const a=src[j],b=src[j+1],c=src[j+2]
      const first=floor(min(X[a],X[b],X[c])-.00001),last=floor(max(X[a],X[b],X[c])+.00001)
      const left=floor(min(Z[a],Z[b],Z[c])-.00001),right=floor(max(Z[a],Z[b],Z[c])+.00001)
      for(let x=first;x<=last;x++)for(let z=left;z<=right;z++){
          const id=k(x,z)
          let row=bucket.get(id)
          if(!row)bucket.set(id,row={offsets:[],ids:null})
          row.offsets.push(j)
      }
   }
   const g=new T.BufferGeometry()
   for(const [name,data]of Object.entries(full.attributes))g.setAttribute(name,data)
   g.boundingBox=full.boundingBox;g.boundingSphere=full.boundingSphere
   const proxy=new T.Mesh(g,o.material)
   proxy.matrixWorld.copy(o.matrixWorld)
   return origin=>{
      cast.set(origin,down)
      const row=bucket.get(k(floor(origin.x*unit),floor(origin.z*unit)))
      let hit
      if(row){
         if(!row.ids){
            const idx=new src.constructor(row.offsets.length*3)
            for(let i=0;i<row.offsets.length;i++){
               const j=row.offsets[i]
               idx[3*i]=src[j];idx[3*i+1]=src[j+1];idx[3*i+2]=src[j+2]
            }
            row.ids=new T.BufferAttribute(idx,1)
         }
         g.setIndex(row.ids)
         hit=cast.intersectObject(proxy,false)[0]
         if(hit){
            hit.faceIndex=row.offsets[hit.faceIndex]/3
            hit.object=o
         }
      }
      if(audit){
         const oracle=cast.intersectObject(o,false)[0]
         const item=audit[o.name]??={n:0,hits:0,variants:0,plain:0,binned:0}
         item.n++;item.plain+=src.length/3;item.binned+=row?.offsets.length||0
         if(oracle)item.hits++
         if(!!hit!==!!oracle||hit&&(hit.faceIndex!==oracle.faceIndex||!hit.point.equals(oracle.point)||!hit.face.normal.equals(oracle.face.normal)))item.variants++
      }
      return hit
   }
}
