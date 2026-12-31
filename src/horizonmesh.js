// Keep a separate deterministic index for objects on the far side
// of the valley. Ribs on the same panel share the chosen columns.
// The outermost stations, UV seams, foot and crown are never welded.
import {abs,min,max,ceil,STONE,WOOD,BARK,GLAZE,TILE,FLOWER} from './base'
function sampler(p,first,length,other,step,cross,tolerance){
 const ends=[0],limit=tolerance*tolerance
 function span(a,b){
    if(b<=a+1){ends.push(b);return}
    let error=limit,split=-1
    const stride=max(1,Math.floor(other/7))
    for(let q=0;q<=other+stride-1;q+=stride){
       const origin=(first+min(q,other)*cross)*3
       const i=origin+3*a*step,j=origin+3*b*step
       const x=p[i],y=p[i+1],z=p[i+2]
       const u=(p[j]-x)/(b-a),v=(p[j+1]-y)/(b-a),w=(p[j+2]-z)/(b-a)
       for(let h=a+1;h<b;h++){
          const k=origin+3*h*step,t=h-a
          const X=p[k]-x-u*t,Y=p[k+1]-y-v*t,Z=p[k+2]-z-w*t
          const d=X*X+Y*Y+Z*Z
          if(d>error){error=d;split=h}
       }
    }
    if(split<0)ends.push(b)
    else{span(a,split);span(split,b)}
 }
 span(0,length)
 return ends
}
function pick(arr,n,minCount){
 if(arr.length<=minCount){
    arr=Array.from({length:min(n,minCount)+1},(_,i)=>Math.round(i*n/minCount))
 }
 let j=0
 const out=[]
 for(let i=0;i<=n;i++){
    if(j+1<arr.length&&2*i>=arr[j]+arr[j+1])j++
    out.push(arr[j])
 }
 return out
}

// Intermediate levels for assemblies with known seams. The nearest LOD,
// terrain, physics indices and the original GLB are never rewritten here.
// Keep cap fans and both sides of a joint together across cell boundaries.
export function fittedGrids(g,near,mid){
 if(!near||!mid||!g.parametric)return
 const p=g.attributes.position.array,spans=new Map(g.shaped||[])
 const uniform=(n,m)=>Array.from({length:m+1},(_,j)=>Math.round(n*j/m))
 function course(a,n,m,out,x,y){
    const end=a+(n+1)*(m+1)
    if(end>out.length||out[a]===out[end-1]&&out[a]===out[(a+end)>>1])return
    if(x.length>n&&(!y||y.length>m))return
    const X=pick(x,n,1),Y=y?pick(y,m,1):null
    for(let j=0;j<=m;j++){
       const src=a+j*(n+1),dst=Y?a+Y[j]*(n+1):src
       for(let i=0;i<=n;i++)out[src+i]=dst+X[i]
    }
    spans.set(a,end)
 }
 for(let [a,n,m,type,part] of g.parametric){
    if(type!=='sheet')continue
    if(part==='floor'){
       // Retain a true surface normal at the top of each rounded edge.
       if(n===9){
          const x=[0,1,2,4,5,7,8,9]
          course(a,n,m,near,x,x)
       }
       const x=[0,2,(n-1)/2,(n+1)/2,n-2,n]
       course(a,n,m,mid,x,x)
    }else if(part==='rosette'){
       // All four lobes and their inward-facing throats are knot points.
       course(a,n,m,near,uniform(n,24),[0,1,3,4,5,6])
       course(a,n,m,mid,uniform(n,24),[0,1,3,5,6])
    }else if(part==='pier'){
       // Eight flutes, never simplify through the ledges on either end.
       if(n===48)course(a,n,m,near,uniform(n,24))
       course(a,n,m,mid,uniform(n,16))
    }else if(part==='hip'&&n>=24){
       // All four hips use the very same row stations and edge curves.
       course(a,n,m,near,sampler(p,a,n,m,1,n+1,.0047))
       course(a,n,m,mid,sampler(p,a,n,m,1,n+1,.0137))
    }
 }
 for(let [a,n,m,corner] of g.distantWood||[]){
    if(corner){
       // Keep all straight runs. Remove samples only within each fillet.
       let x=[],y=[]
       for(let j=0;j<n;j+=corner){
          x.push(j,j+Math.floor(corner/2),j+corner-1)
          y.push(j,j+corner-1)
       }
       x.push(n);y.push(n)
       if(corner>3)course(a,n,m,near,x)
       course(a,n,m,mid,y)
    }else{
       // The scalloped apron has an independent return beneath its rail.
       course(a,n,m,near,sampler(p,a,n,m,1,n+1,.0035),[0,1,2,4,6,7,8,9,10,11,12,13,14,15])
       course(a,n,m,mid,sampler(p,a,n,m,1,n+1,.0092),[0,2,4,6,7,9,10,11,12,13,14,15])
    }
 }
 g.shaped=Array.from(spans).sort((a,b)=>a[0]-b[0])
}
// One cast tread, four curved corners, a centred fan at either end.
// Rows meet along the same octagon so the fillet, front and top can't
// split apart when a close set of steps crosses a draw cell boundary.
export function flagIndex(map,a,n,m,tier){
 const arc=n/4
 const rows=tier===1?[0,1,3,4,6,7,9,10,12,13,14]:tier===2?[0,1,3,9,10,12,13,14]:
            tier===3?[0,1,4,9,12,13,14]:[0,1,4,12,13,14]
 const sides=tier===1&&arc>3?3:tier===4?1:2
 for(let j=0,k=0;j<=m;j++){
   if(k<rows.length-1&&2*j>=rows[k]+rows[k+1])k++
   const start=a+j*(n+1),base=a+rows[k]*(n+1)
   for(let i=0;i<=n;i++){
      const r=i%arc,d=arc-1,t=sides===1?d/2:Math.round(Math.round(r*(sides-1)/d)*d/(sides-1))
      map[start+i]=base+(j===0||j===m?0:i===n&&sides===1?t:i-r+t)
   }
 }
}
export function distantGrid(g,out,horizon=false){
 if(!out||!g.parametric||!g.partStarts)return out
 const p=g.attributes.position.array,at=g.attributes.atlas.array
 const spans=[],parts=g.partStarts
 const stats=__DEBUG__?{}:null
 let k=0
 for(let [first,n,m,type,shape] of g.parametric){
    while(k<parts.length&&parts[k]<first)k++
    if(parts[k]!==first)continue
    const end=parts[k+1]??p.length/3,size=end-first,code=at[first]
    if(shape==='flag'){
       flagIndex(out,first,n,m,horizon?4:3)
       spans.push([first,end])
       continue
    }
    if(shape==='branch'&&size===(n+1)*(m+1)&&n>=4&&m>=5){
       // Follow the centreline independently from the ring tessellation.
       // Both caps use exactly the same meridians as the adjacent rows.
       // Never discard a stem or bridge a fork, even on the horizon.
       const r=sampler(p,first+n+1,m-2,n,n+1,1,horizon?.116:.058)
       const sides=min(n,horizon?n>=12?5:n>=8?4:3:n>=20?7:n>=9?5:n>=6?4:3)
       let old=0
       for(let j=0;j<m;j++){
          const k=first+j*(n+1)
          if(out[k]===out[k+n+1])continue
          for(let i=k;i<k+n;i++)if(out[i]!==out[i+1])old++
       }
       if(sides*(r.length+1)<old){
          const X=pick([],n,sides),Y=pick(r,m-2,1)
          for(let j=0;j<=m;j++){
             const a=first+j*(n+1),b=first+(j===0||j===m?j:Y[j-1]+1)*(n+1)
             for(let i=0;i<=n;i++)out[a+i]=b+X[i]
          }
          spans.push([first,end])
       }
       continue
    }
    if(type==='cylinder'||size!==(n+1)*(m+1)||size<52||n<3||m<2)continue
    if(out[first]===out[end-1]&&out[first]===out[(first+end)>>1])continue
    // Never simplify large sculpted terrain sheets or cross the seam
    // where a tiled covering meets its own structural fascia.
    if(type==='sheet'&&(size>6291||code===STONE&&size>1500))continue
    if(type==='sheet'&&code===BARK)continue
    const rounded=type==='ring'||type==='sphere'||type==='lathe'
    const tube=type==='tube',ripple=code===TILE||code===GLAZE
    const error=horizon?(ripple?.105:code===STONE?.229:.174):(ripple?.055:code===STONE?.102:.092)
    const cols=sampler(p,first,n,m,1,n+1,error)
    const rows=sampler(p,first,m,n,n+1,1,error)
    const h=min(n,horizon?(rounded?5:tube?3:ripple?4:3):rounded?6:tube?4:ripple?5:3)
    const v=min(m,tube?(horizon?2:3):type==='ring'||type==='sphere'?3:2)
    const nx=max(h,cols.length-1),ny=max(v,rows.length-1)
    if(nx*ny>=n*m*.824)continue
    let approximate=0
    for(let j=0;j<m&&approximate<=nx*ny;j++){
       const k=first+j*(n+1)
       if(out[k]===out[k+n+1]&&out[k+n]===out[k+2*n+1])continue
       for(let i=k;i<k+n;i++)if(out[i]!==out[i+1])approximate++
    }
    if(nx*ny>=approximate)continue
    const X=pick(cols,n,h),Y=pick(rows,m,v)
    for(let j=0;j<=m;j++){
       const base=first+Y[j]*(n+1),start=first+j*(n+1)
       for(let i=0;i<=n;i++)out[start+i]=base+X[i]
    }
    if(__DEBUG__){
       const item=code+' '+type+' '+size
       stats[item]=(stats[item]||0)+2*(n*m-nx*ny)
    }
    spans.push([first,end])
 }
 // Carved wood cannot be classified as a generic UV rectangle. Start
 // and end rows can be fans. The interior is a ruled, rounded rectangle.
 for(const [a,n,m,corner] of g.distantWood||[]){
    const end=a+(n+1)*(m+1)
    if(end>out.length||out[a]===out[end-1]&&out[a]===out[(a+end)>>1])continue
    const cols=corner?[0,corner-1,corner,2*corner-1,2*corner,3*corner-1,3*corner,n-1,n]:sampler(p,a,n,m,1,n+1,.022)
    const rows=corner?[...new Set([0,1,...sampler(p,a,m,n,n+1,1,horizon?.094:.033),m-1,m])].sort((x,y)=>x-y):[0,2,9,10,11,13,14,15]
    if(cols.length*rows.length>(end-a)*.853)continue
    const X=pick(cols,n,3),Y=pick(rows,m,3)
    for(let j=0;j<=m;j++){
       const base=a+Y[j]*(n+1),start=a+j*(n+1)
       for(let i=0;i<=n;i++)out[start+i]=base+X[i]
    }
    spans.push([a,end])
 }
 // Keep all facets tied to the same cell at a level boundary.
 if(spans.length){
    const merge=new Map()
    for(let [a,b] of g.shaped||[])merge.set(a,b)
    for(let [a,b] of spans)merge.set(a,b)
    g.shaped=Array.from(merge).sort((a,b)=>a[0]-b[0])
 }
 if(__DEBUG__)g.farGroups=stats
 return out
}
