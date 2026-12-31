'use strict'
const fs=require('fs')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(()=>{
    const {w,j,T}=dev
    const here=new T.Vector3(-84,28.05,90.98),sets=new Map(),total={}
    for(const a of w.ranges)if(a.bounds.distanceToPoint&&a.bounds.distanceToPoint(here)>a.range)sets.set(a.o,a.far)
    const classes=['plain','pave','stone','moss','wood','gold','tile','door','disk','pine','leaf','flower','herb','bark','glaze']
    for(let {o,bounds} of w.stageCells){
       if(bounds.distanceToPoint(here)<109||o.name==='近景细雕'||!o.geometry.originalParts)continue
       let root=o
       while(root.parent&&root.parent!==w.scene)root=root.parent
       const title=root.name,full=o.geometry,g=sets.get(o)||full
       const starts=full.originalParts,P=g.attributes.position,A=g.attributes.atlas
       const table=total[title]??={faces:0,full:0,classes:{},count:{}}
       table.faces+=g.index.count/3;table.full+=full.index.count/3
       const lookup=new Uint32Array(P.count),hits=new Uint32Array(starts.length)
       for(let i=0;i<starts.length;i++)lookup.fill(i,starts[i],starts[i+1]??P.count)
       const ids=g.index.array
       for(let i=0;i<ids.length;i+=3)hits[lookup[ids[i]]]++
       for(let k=0;k<hits.length;k++)if(hits[k]){
          const code=classes[A?.getX(starts[k])||0],count=(starts[k+1]??P.count)-starts[k]
          table.classes[code]=(table.classes[code]||0)+hits[k]
          const label=code+' '+count
          table.count[label]=(table.count[label]||0)+hits[k]
       }
    }
    return total
 })
 fs.writeFileSync('work/reports/'+(process.argv[2]||'sky-shapes')+'.json',JSON.stringify(report,null,1))
 for(let [k,v] of Object.entries(report))if(v.faces>27000){
    console.log(k,v.full,v.faces,Object.entries(v.count).sort((a,b)=>b[1]-a[1]).slice(0,8).map(a=>a.join('=')).join(' '))
 }
})
