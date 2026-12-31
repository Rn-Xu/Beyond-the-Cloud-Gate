// Include the lateral piping in each petal. The central reproductive
// assembly is a separate diagnostic with intentional root joints.
const es=require('esbuild'),fs=require('node:fs'),assert=require('node:assert/strict')
const {vertexTracks,geometryRange,betweenTrees,pad}=require('./clearspan30.cjs')
const flag=x=>process.argv.includes('--'+x)
const args=process.argv
const opt=(name,d)=>args.find(q=>q.startsWith('--'+name+'='))?.split('=')[1]??d
const src=es.buildSync({stdin:{contents:"export {lotusBowl} from './src/lotusbowl'",resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'flora',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true})
const {lotusBowl}=Function('require','return '+src.outputFiles[0].text.replace(/^var flora=/,''))(require)
const reports=[],file='work/reports/'+opt('label','lilyspan')+'.json'
fs.mkdirSync('work/reports',{recursive:true})
const tally=()=>({pairs:0,nodes:0,tris:0,sectors:0,deep:0,unresolved:0,trimmed:0,contacts:[]})
for(let lod of opt('tier','210'))for(let variety of opt('kind','0123')){
 const g=lotusBowl(+variety,+lod),parts=g.userData.tepals,pts=vertexTracks(g)
 const rank=i=>g.attributes.atlas.getX(g.index.getX(i))
 let end=parts.at(-1).end
 while(end<g.index.count&&rank(end)===6)end+=3
 assert(rank(end)===7&&parts.length===52)
 const stats={lod,kind:variety,petals:parts.length,faces:end/3,body:tally(),rim:tally(),floret:tally()}
 const centre=flag('core')?geometryRange(g,pts,end):null
 const inside=parts.map(({row,k,start,end:last},i)=>{
    const stop=parts[i+1]?.start??end
    return {row,k,face:geometryRange(g,pts,start,last),rim:geometryRange(g,pts,last,stop)}
 })
 function test(a,b,out,left,right,label){
   if(!a||!b)return
   const r=betweenTrees(a,b,null,2)
   out.pairs++
   for(const key of ['nodes','tris','sectors','unresolved','trimmed'])out[key]+=r[key]
   out.deep=Math.max(out.deep,r.deep)
   if(r.unresolved&&out.contacts.length<12)out.contacts.push({left,right,label,remaining:r.unresolved,first:r.contacts[0]})
 }
 for(let i=0;i<inside.length;i++){
   const a=inside[i]
   for(let j=i+1;j<inside.length;j++){
      const b=inside[j]
      test(a.face,b.face,stats.body,i,j,'face')
      test(a.rim,b.rim,stats.rim,i,j,'rim-rim')
      test(a.rim,b.face,stats.rim,i,j,'rim-face')
      test(a.face,b.rim,stats.rim,i,j,'face-rim')
   }
   test(a.face,centre,stats.floret,i,null,'face')
   test(a.rim,centre,stats.floret,i,null,'rim')
 }
 reports.push(stats)
 console.log('lotus',lod,variety,'faces',stats.faces,'candidates',stats.body.tris,stats.rim.tris,'open',stats.body.unresolved,stats.rim.unresolved,'core',stats.floret.unresolved,'depth',stats.body.deep,stats.rim.deep)
 fs.writeFileSync(file,JSON.stringify({pad,reports},null,1))
}
if(flag('check'))for(let r of reports)assert(!r.body.unresolved&&!r.rim.unresolved,'A pair was not proved separate at all times')
