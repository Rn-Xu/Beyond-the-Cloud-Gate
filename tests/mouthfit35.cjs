// Inspect the actual game indexes, including both distance bands. Only
// weld the duplicated UV seam and the two lathe poles for diagnostics.
const create=require('./kunrig.cjs'),{inspect}=require('./meshquality.cjs')
const check=process.argv.includes('--check'),fast=process.argv.includes('--fast'),whole=process.argv.includes('--whole'),long=process.argv.includes('--long')
for(let compact of [false,true]){
 const {T,w,root,part,currentAt,muzzleGrid,positions,pose}=create(compact)
 const o=part('云脊'),head=o.geometry
 const gr=muzzleGrid(compact),{n,m}=gr
 const g=head.attributes.position,S=n+1
 if(g.count!==S*(m+1))throw Error('unexpected array in the hull')
 const atlas=Array.from({length:g.count},(_,k)=>k<S?0:k>=S*m?S*m:k%S===n?k-n:k)
 const d=new T.Vector3(),q=d.clone(),v=d.clone()
 const edgeKey=(i,j)=>Math.min(i,j)*g.count+Math.max(i,j)
 const rims=new Set()
 for(const P of root.userData.ports)P.hull.forEach((i,k,a)=>rims.add(edgeKey(i,a[(k+1)%a.length])))
 let gap=0
 for(let i=0;i<atlas.length;i++)if(i!==atlas[i])gap=Math.max(gap,d.fromBufferAttribute(g,i).distanceTo(q.fromBufferAttribute(g,atlas[i])))
 const list=[o.geometry,...w.ranges.filter(q=>q.o===o).map(q=>q.far)]
 for(let [level,entry] of list.entries()){
    const idx=entry.index.array,all=[],front=[],edges=new Map(),used=new Set(),examples=[]
    let bad=0
    for(let p=0;p<idx.length;p+=3){
       const a=atlas[idx[p]],b=atlas[idx[p+1]],c=atlas[idx[p+2]]
       if(a===b||b===c||a===c){bad++;continue}
       all.push(a,b,c)
       if(whole||[a,b,c].some(i=>g.getZ(i)>2.087&&g.getY(i)<.22&&g.getY(i)>-.797))front.push(a,b,c)
       const p3=[a,b,c]
       p3.forEach((i,j)=>{
          used.add(i)
          const k=p3[(j+1)%3],id=edgeKey(i,k)
          edges.set(id,(edges.get(id)||0)+(i<k?17:15))
       })
    }
    let single=0,internal=0,open=0,misoriented=0
    for(let [id,s] of edges){
       if(s===32){internal++;continue}
       const expect=rims.has(id)
       if((s===17||s===15)&&expect){single++;continue}
       if(s===17||s===15)open++
       else misoriented++
       if(examples.length<3)examples.push([Math.floor(id/g.count),id%g.count,s])
    }
    const chi=used.size-edges.size+all.length/3
    console.log(JSON.stringify({compact,level,gap,n,m,bad,chi,single,expected:rims.size,internal,open,misoriented,examples,all:all.length/3,front:front.length/3}))
    if(check&&(Math.abs(gap)>1.e-6||bad||chi!==-2||single!==rims.size||open||misoriented))process.exitCode=1
    const draw=new T.BufferGeometry()
    draw.setIndex(front)
    const phases=long?21:fast?1:4
    for(let k=0;k<phases;k++){
       const t=.31+1.961*k
       if(!k){
          draw.setAttribute('position',g)
          draw.setAttribute('normal',head.attributes.normal)
       }else{
          draw.setAttribute('position',positions(o,t).attributes.position)
          // Don't let a diagnostic write back into the near mesh.
          draw.deleteAttribute('normal')
          draw.computeVertexNormals()
       }
       const s=inspect([compact?'compact':'large',level,k].join('-'),draw)
       if(check&&(s.hits||s.flips||s.collapsed||s.invalid))process.exitCode=1
    }
 }
}