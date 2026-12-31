// Independent mesh tests on each rigid paw. Widened finger roots are
// embedded in the palm intentionally, the nail and the toe share a loop.
const fs=require('node:fs'),assert=require('node:assert/strict')
const compact=process.argv.includes('--compact'),strict=process.argv.includes('--check')
require('./browser.cjs')(async page=>{
 await page.evaluate(require('./geometry.cjs'))
 const swept=process.argv.includes('--curl')
 for(const curl of swept?[0,.25,.5,.75,1]:[0]){
 const report=await page.evaluate(curl=>{
    const {T,w}=dev
    const v=()=>new T.Vector3(),R=new T.Ray(),D=v(),H=v(),I=new T.Matrix4()
    const pos=new Map(),normals=new Map(),edge=new Map()
    const stats={self:0,flat:0,overlaps:0,seams:0,open:0,normalError:0,measured:0,meshPairs:0,nailContacts:0,nailGap:2,extra:{},limbs:[]}
    const key=p=>p.toArray().join(',')
    function pieces(mesh){
       const {partStarts,attributes:{position:P},index:{array:J}}=mesh.geometry
       let cursor=0
       return Array.from(partStarts,(base,i)=>{
          const first=cursor,limit=partStarts[i+1]??P.count
          while(cursor<J.length&&J[cursor]<limit)cursor+=3
          return {mesh,first,end:cursor,base,limit}
       })
    }
    function crosses(x,y){
       for(let i=0;i<3;i++){
          D.subVectors(x.p[(i+1)%3],x.p[i])
          const range=D.length()
          R.set(x.p[i],D.normalize())
          if(R.intersectTriangle(...y.p,false,H)){
            const t=H.distanceTo(x.p[i])
            if(t>1e-8&&t<range-1e-8)return true
          }
       }
       return false
    }
    function inspect(group,name){
       edge.clear()
       const records=[]
       for(const {mesh,first,end,base,limit} of group){
          const {attributes:{position:P,normal:N},index:{array:J}}=mesh.geometry
          const vtx=[],ids=[]
          for(let i=base;i<limit;i++){
             const p=v().fromBufferAttribute(P,i),id=key(p),normal=v().fromBufferAttribute(N,i)
             if(!Number.isFinite(normal.z+p.x+p.z+normal.y)||normal.length()<.99)stats.normalError++
             if(pos.has(id)&&normal.distanceTo(normals.get(id))>1e-6)stats.normalError++
             pos.set(id,p);normals.set(id,normal)
             vtx.push(p);ids.push(id)
          }
          for(let i=first;i<end;i+=3){
             const tri=[J[i]-base,J[i+1]-base,J[i+2]-base]
             const p=tri.map(i=>vtx[i]),k=tri.map(i=>ids[i])
             const bb=new T.Box3().setFromPoints(p)
             if(new T.Triangle(...p).getArea()<1e-11)stats.flat++
             records.push({p,k,bb,row:tri[0],first:base})
             for(let j=0;j<3;j++){
                const a=k[j],b=k[(j+1)%3],q=a<b?a+'|'+b:b+'|'+a
                const r=edge.get(q)||{count:0,w:0}
                r.count++;r.w+=a<b?1:-1;edge.set(q,r)
             }
          }
       }
       for(const e of edge.values())if(e.w||e.count!==2)stats.open++
       records.sort((a,b)=>a.bb.min.y-b.bb.min.y)
       for(let i=0;i<records.length;i++)for(let j=i+1;j<records.length;j++){
          let a=records[i],b=records[j]
          if(b.bb.min.y>a.bb.max.y)break
          if(!a.bb.intersectsBox(b.bb)||a.k.some(k=>b.k.includes(k)))continue
          stats.measured++
          if(crosses(a,b)||crosses(b,a)){
             stats.self++
             const box=stats.extra[name]??=[]
             if(box.length<3)box.push([a.row,b.row,a.p[0].toArray(),b.p[0].toArray()])
          }
       }
       return records.length
    }
    for(const {d,rear,paw} of w.dragonProps.body.legs){
       for(const mesh of paw.children)if(mesh.geometry.morphAttributes.position){
          const g=mesh.geometry
          for(let tag of ['position','normal']){
             const source=g.attributes[tag]
             const ref=source._test||=source.clone(),delta=g.morphAttributes[tag][0]
             for(let k=0;k<ref.count;k++){
                const q=v().fromBufferAttribute(ref,k).addScaledVector(D.fromBufferAttribute(delta,k),curl)
                if(tag==='normal')q.normalize()
                source.setXYZ(k,q.x,q.y,q.z)
             }
          }
       }
       const [arm,...toes]=pieces(paw.getObjectByName('Curling talons'))
       const nails=pieces(paw.getObjectByName('Golden claws'))
       const plume=pieces(paw.getObjectByName('Ankle plumes'))
       if(toes.length!==5||nails.length!==5||plume.length!==4)throw Error('topology changed')
       const id=(rear?'rear':'fore')+(d===1?'R':'L')
       pos.clear();normals.clear()
       let n=inspect([arm],id+' arm')
       for(let i=0;i<5;i++){
          const nail=nails[i],toe=toes[i]
          n+=inspect([toe,nail],id+' toe '+i)
          const unique=item=>{
             const xyz=item.mesh.geometry.attributes.position,pts=new Set()
             for(let j=item.base;j<item.limit;j++)pts.add(key(v().fromBufferAttribute(xyz,j)))
             return pts
          }
          const top=unique(toe),other=unique(nail),shared=[...top].filter(k=>other.has(k))
          if(shared.length<12)throw Error('unwelded cuticle')
          stats.seams+=shared.length
          const staticSet=[arm,...plume,...toes.filter((_,j)=>j!==i),...nails.slice(i+1)]
          const g=measureTriangles(staticSet,[nail]).at(I,.6)
          stats.nailContacts+=g.hits;stats.meshPairs+=g.pairs
          stats.nailGap=Math.min(stats.nailGap,g.distance)
          if(g.hits)stats.extra[id+' gap '+i]=g
       }
       for(let i=0;i<plume.length;i++)n+=inspect([plume[i]],id+' silk '+i)
       stats.limbs.push({id,triangles:n})
    }
    stats.curl=curl
    return stats
 },curl)
 fs.writeFileSync('work/remaster/talons'+(compact?'-compact':'')+(curl?'-'+curl:'')+'.json',JSON.stringify(report,null,1))
 console.log(JSON.stringify(report).slice(0,2900))
 if(strict){
    for(const k of ['self','flat','open','normalError','nailContacts'])assert.equal(report[k],0,k)
    assert(report.nailGap>.05)
    assert.equal(report.limbs.length,4)
    assert.equal(report.seams,20*(compact?12:20))
 }
 }
},{width:1024,height:576,mobile:compact})
