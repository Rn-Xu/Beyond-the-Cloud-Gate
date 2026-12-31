// Count actual triangles after frustum culling and the distance selector.
// Run on the existing diagnostic build with no change to application code.
const fs=require('node:fs'),ref=require('./viewpoints.json')
const cases=process.argv.slice(2).filter(v=>!v.startsWith('--'))
const label=process.env.BENCH||'complexity'
const poses=Object.fromEntries((cases.length?cases:['gate','hero','profile','rear','tree','petals','arch','lotus','bell','chime','moon','range','far','night']).map(k=>[k,ref[k]]))
require('./browser.cjs')(async p=>{
 const score=await p.evaluate(poses=>{
   const {w,j,draw}=dev
   let table=null
   w.scene.traverse(o=>{
     if(!o.isMesh)return
     let root=o
     while(root.parent&&root.parent!==w.scene)root=root.parent
     const group=root.name||'world'
     const item=o.name||['sculpt','leaf','arch','light','highland'].find(a=>w.pal[a]===o.material)||'other'
     const key=group+' • '+item
     const base=o.onBeforeRender.bind(o)
     o.onBeforeRender=(r,s,c,g,...rest)=>{
       base(r,s,c,g,...rest)
       if(table&&c===w.eye){
          const n=Math.min(g.drawRange.count,(g.index||g.attributes.position).count)/3*(o.isInstancedMesh?o.count:1)
          const acc=table[key]??=[0,0]
          acc[0]+=n;acc[1]++
       }
     }
   })
   const report={}
   for(const [key,v] of Object.entries(poses)){
     j.resetEvents();j.start('play')
     w.sky.set(v.night>.5,0)
     Object.assign(j,{t:v.t,yaw:v.yaw,pitch:v.pitch,dragon:v.dragon,motion:'',fly:false,flight:0,arm:0,dock:-1,stow:1})
     j.pos.set(...v.position)
     for(const n of w.nodes)if(n){
        n.when=v.events[n.id]??-100;n.active=n.when>=0
        n.accents=n.active&&v.t-n.when<6?[n.when]:[]
     }
     draw()
     table={}
     const stat=draw()
     report[key]={tris:stat.triangles,calls:stat.calls,table}
     table=null
   }
   return report
 },poses)
 fs.mkdirSync('work/remaster',{recursive:true})
 fs.writeFileSync('work/remaster/'+label+'.json',JSON.stringify(score,null,1))
 for(const [id,row] of Object.entries(score)){
   const top=Object.entries(row.table).sort((a,b)=>b[1][0]-a[1][0]).slice(0,7).map(([k,[n,c]])=>k+' '+Math.round(n/1000)+'k').join(' | ')
   console.log(id,row.tris,row.calls,top)
 }
},{file:process.env.REVIEW_BUILD||'work/lab.html',width:1280,height:720,mobile:process.argv.includes('--compact')})
