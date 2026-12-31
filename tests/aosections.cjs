// Locate each contiguous group of triangles in a Batch by vertex start.
function cut(g){
 const ix=g.index.array;let n=0
 return Array.from(g.partStarts,(k,i)=>{
    const m=n,end=g.partStarts[i+1]||Infinity
    while(n<ix.length&&ix[n]<end)n+=3
    return [m,n]
 })
}
module.exports={cut}
