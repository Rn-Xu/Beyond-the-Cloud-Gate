// Reproducible world-space collision signatures across independent builds.
// Chrome process per build. Interleave dry ground, water, crests, doors
// and triangles in the moving and stationary markets.
const fs=require('fs'),crypto=require('crypto'),assert=require('assert'),browser=require('./browser.cjs')
const file=process.env.SOLIDS_FILE||'work/lab.html',tag=process.env.TAG||'solid',mobile=!!Number(process.env.COMPACT)
browser(async p=>{
 const row=await p.evaluate(()=>{
   const {w,j,T,platform,blocked}=dev
   j.start('play')
   const dir=new T.Vector3(),data=[]
   let seed=718849
   let rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const F=(v)=>v===undefined?null:v
   const bands=[[0,6,15],[0,40,19],[-86,-54,21],[32,-91,39],[89,-30,25],[27,-176,16],[89,99,15],[-84,97,31],[0,33.22,5],[-86,-62,8],[-77,97,6],[-91,97,6]]
   for(let [a,b,width] of bands){
      for(let i=0;i<4600;i++){
        const x=a+(2*rnd()-1)*width,z=b+(2*rnd()-1)*width
        const ceiling=i%3===2?rnd()*86:100
        const ground=w.collision.terrain(x,z,ceiling)
        const floor=platform(w,x,z,ceiling)
        const y=(floor?.y??0)+1.65+((rnd()-.373)*(i%2===1?.7:6.39))
        const hit=w.collision.body(x,y,z,!!(i%2))
        const near=w.collision.body(x,y,z,true,false,.318)
        const ray=dir.set(rnd()-.5,rnd()-.66,rnd()-.5).normalize()
        const cast=w.collision.cast(x,y,z,ray,2.63)
        const high=w.collision.skyline(x,z,.195,y-2.5)
        data.push([F(ground?.y),ground?.site,floor?.y,floor?.site,hit?.x,hit?.y,hit?.z,near,cast,high])
      }
   }
   return {data,stats:w.collision.stats}
 })
 const stats={bands:row.data.length,contacts:row.data.filter(a=>a[4]!=null).length,terrain:row.data.filter(a=>a[0]!=null).length,sha:crypto.createHash('sha256').update(JSON.stringify(row.data)).digest('hex')}
 console.log(file,row.stats,stats)
 fs.mkdirSync('work/probe',{recursive:true})
 const name=k=>'work/probe/'+k+'-solid-'+(+mobile)+'.json'
 fs.writeFileSync(name(tag),JSON.stringify(stats))
 if(process.env.MATCH)assert.deepStrictEqual(stats,JSON.parse(fs.readFileSync(name(process.env.MATCH))))
},{file,mobile,width:mobile?411:1280,height:mobile?814:720})
