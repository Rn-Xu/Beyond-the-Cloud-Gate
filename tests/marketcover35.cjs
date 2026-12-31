'use strict'
// Read the market masonry stream *before* it is partitioned into cells.
// Check both LOD indices that can be active at 23 m (49*.835 > 23).
// The inscribed planes come from the production module, not from a second
// table of measurements. Coordinates of the support geometry are Float32.
const fs=require('node:fs'),es=require('esbuild'),assert=require('node:assert/strict'),T=require('three')
const mod={}
Function('module','require',es.buildSync({stdin:{contents:"export {jambs} from './src/marketcover';export {aoPort} from './src/aoprofile'",resolveDir:process.cwd()},format:'cjs',bundle:true,write:false,external:['three'],platform:'node',define:{__DEBUG__:'true'}}).outputFiles[0].text)(mod,require)
const {jambs,aoPort}=mod.exports
const planes=jambs({},{center:new T.Vector3(0,0,1)})().map(({center,r,h,k})=>({x:center.x-aoPort.x,z:center.z-aoPort.z,y:center.y-aoPort.y,r,h,k}))
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)||'jambs35',mobile=process.argv.includes('--mobile')
const install=()=>{
 window.selected=[]
 window.__inspectLods=(name,tag,g,levels)=>{
   if(!g.partStarts||name!=='鳌背集'||tag!=='stone')return
   const v=g.attributes.position,S=g.partStarts,idx=g.index.array
   let j=0
   for(let i=0;i<S.length;i++){
      const lo=S[i],hi=S[i+1]??v.count
      const start=j
      while(j<idx.length&&idx[j]<hi)j+=3
      if(![24,147].includes(hi-lo))continue
      const P=[]
      for(let k=lo;k<hi;k++)P.push([v.getX(k),v.getY(k),v.getZ(k)])
      const bounds=[0,1,2].map(a=>[Math.min(...P.map(v=>v[a])),Math.max(...P.map(v=>v[a]))])
      const [[x,X],[y,Y],[z,Z]]=bounds
      if(hi-lo===147?Math.abs(Z+z-18.366)>.001||Y-y<3.97:Math.abs(Z-z-.102)>.001||Math.abs(Y-y-1.042)>.001)continue
      const L=[null,levels[0]].map(map=>{
          const A=[]
          for(let k=start;k<j;k+=3){
             const f=[0,1,2].map(a=>(map?map[idx[k+a]]:idx[k+a])-lo)
             if(new Set(f).size===3)A.push(f)
          }
          return A
      })
      window.selected.push({P,bounds,L})
   }
 }
}
require('./browser.cjs')(async p=>{
 const g=await p.evaluate(()=>window.selected)
 const report={label,mobile,bounds:g.map(b=>b.bounds),planes,passes:[]}
 console.log('selected',g.length,g.map(q=>[q.P.length,q.L[0].length,q.L[1].length,q.bounds.map(([x,X])=>+(X-x).toFixed(4))]))
 for(let k=0;k<2;k++)for(let plane of planes){
    const {x,y,z,r,h,w}=plane,vertical=plane.k
    const item={k,x,y,z}
    if(r){
       const hit=g.find(({P,bounds:[[a,b]]})=>P.length===147&&Math.abs((a+b)/2-x)<.001)
       assert(hit)
       const {P,bounds:[,[a,b]],L}=hit
       item.vertical=Math.min(y-vertical-a,b-y-vertical)
       assert(item.vertical>.02)
       const B=[],heights=new Set()
       for(let f of L[k]){
          const poly=f.map(i=>P[i].map((v,j)=>v-[x,0,z][j]))
          let [u,v,w]=poly
          let turn=0
          for(let i=0;i<3;i++){
             const [x,y,z]=poly[i], [X,Y,Z]=poly[(i+1)%3]
             heights.add(y)
             const dx=X-x,dz=Z-z
             const t=Math.max(0,Math.min(1,(-x*dx-z*dz)/(dx*dx+dz*dz||1)))
             B.push(Math.hypot(x+t*dx,z+t*dz))
             turn+=Math.atan2(x*Z-z*X,x*X+z*Z)
          }
          assert(Math.abs(turn)<1e-5)
       }
       // Every open interval between rows must wind completely around
       // the post. A collapsed longitudinal strip is not a solid.
       const H=[...heights].sort((a,b)=>a-b)
       let rings=[]
       for(let a=1;a<H.length;a++){
          const y=(H[a-1]+H[a])*.5
          let angle=0,count=0
          for(let f of L[k]){
             const cuts=[]
             for(let i=0;i<3;i++){
                const [a,b,c]=P[f[i]],[d,e,h]=P[f[(i+1)%3]]
                if((b>y)===(e>y))continue
                const t=(y-b)/(e-b)
                cuts[+(e>b)]=[a+t*(d-a)-x,c+t*(h-c)-z]
             }
             if(cuts.length){
                const [[a,b],[d,e]]=cuts
                angle+=Math.atan2(a*e-b*d,a*d+b*e);count++
             }
          }
          rings.push([count,angle])
          assert(Math.abs(Math.abs(angle)-Math.PI*2)<.00004)
       }
       item.rings=rings;item.faces=L[k].length
       item.radial=Math.min(...B)-r
       assert(item.radial>.002,JSON.stringify(item))
    }else{
       const slats=[]
       for(let {bounds:[[a,b],[c,d],[e,f]],P,L} of g){
          if(P.length!==24||e>z-.04||f<z+.04||a>x+h||b<x-h)continue
          const rects=[]
          for(let q of [e,f]){
            const faces=L[k].map(line=>line.map(i=>P[i])).filter(face=>face.every(p=>Math.abs(p[2]-q)<1e-6))
            assert.equal(faces.length,2)
            const area=faces.reduce((t,[[x,y],[u,v],[a,b]])=>t+Math.abs((u-x)*(b-y)-(v-y)*(a-x))*.5,0)
            assert(Math.abs(area-(b-a)*(d-c))<1e-6)
            rects.push(area)
          }
          slats.push({a,b,vertical:Math.min(y-vertical-c,d-y-vertical),depth:Math.min(z-e,f-z),rects})
       }
       slats.sort((a,b)=>a.a-b.a)
       item.slats=slats;item.margin=Math.min(x-h-slats[0].a,slats.at(-1).b-x-h)
       item.seam=Math.max(0,...slats.slice(1).map((s,i)=>s.a-slats[i].b))
       assert(slats.every(o=>o.vertical>.05&&o.depth>.04))
       assert(item.seam===0&&item.margin>.055,JSON.stringify(item))
    }
    report.passes.push(item)
 }
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(report))
 console.log('PASS',report.passes.map(({radial,margin})=>+(1000*(radial??margin)).toFixed(4)))
},{init:install,mobile})
