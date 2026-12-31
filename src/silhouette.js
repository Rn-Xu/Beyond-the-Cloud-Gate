// At the horizon 1 cm occupies much less than a pixel. Drop a complete
// bead, dowel or hairline, never individual faces from an adjoining part.
// This is an extra index into the same positions. It is never used for
// collisions or exported assets. Material and texture boundaries stay put.
import {BARK,GOLD,GLAZE,TILE,WOOD,STONE} from './base'

export function simplifyTrim(g,map,limit){
 if(!map||!g.partStarts)return map
 const p=g.attributes.position.array,atlas=g.attributes.atlas.array,parts=g.partStarts
 for(let k=0;k<parts.length;k++){
    const first=parts[k],end=parts[k+1]??p.length/3
    const typ=atlas[first]
    if(typ===BARK||typ===STONE||typ===TILE||typ===GLAZE||end-first>1046)continue
    let x=Infinity,y=x,z=x,X=-x,Y=-x,Z=-x
    for(let i=3*first;i<end*3;i+=3){
       const a=p[i],b=p[i+1],c=p[i+2]
       x=a<x?a:x;X=a>X?a:X
       y=b<y?b:y;Y=b>Y?b:Y
       z=c<z?c:z;Z=c>Z?c:Z
    }
    const u=X-x,v=Y-y,w=Z-z,d=Math.max(u,v,w),r=u+v+w-d-Math.min(u,v,w)
    // Long, flat items (balcony boards, screens, silk) keep their outline.
    if(d<limit||d<limit*6.391&&r<limit*.306)map.fill(first,first,end)
 }
 return map
}
