// Contact graph for independent pieces of a rigid carving. Intersections
// at tenons are expected. A component with no connection warrants inspection.
const T=require('three')
const {precompute,pairs}=require('./movingclearance30.cjs')
function audit(spec){
   let parts=[],tables=[],links=[]
   const list=spec.map(([g,M,key])=>{
      const p=g.attributes.position,idx=g.index.array,starts=g.partStarts||[0]
      const part=new Uint16Array(p.count)
      for(let i=0;i<starts.length;i++){
         const id=parts.length,begin=starts[i],end=starts[i+1]||p.count
         const box=new T.Box3()
         for(let j=begin;j<end;j++)box.expandByPoint(new T.Vector3().fromBufferAttribute(p,j))
         const center=box.applyMatrix4(M).getCenter(new T.Vector3()).toArray().map(x=>+x.toFixed(3))
         part.fill(id,begin,end)
         links[id]=new Set()
         parts.push({name:key+'-'+i,n:end-begin,center,id})
      }
      return {t:precompute(g),M,part,idx}
   })
   const parent=parts.map(p=>p.id)
   const root=i=>parent[i]===i?i:parent[i]=root(parent[i])
   for(let [i,a]of list.entries())for(let b of list.slice(i)){
      const s=pairs(a.t,a.M,b.t,b.M,(m,n)=>{
         const A=a.part[a.idx[m.idx]],B=b.part[b.idx[n.idx]]
         if(A!==B){links[A].add(B);links[B].add(A)}
         const k=root(A),l=root(B)
         if(k!==l)parent[Math.max(k,l)]=Math.min(k,l)
         return true
      })
      tables.push([s.tested,s.excluded])
   }
   const groups={}
   for(const p of parts){
      const id=root(p.id)
      ;(groups[id]??=[]).push(p)
   }
   return {parts,links,count:parts.length,detached:Object.values(groups).sort((a,b)=>b.length-a.length),tables}
}
module.exports={audit}
