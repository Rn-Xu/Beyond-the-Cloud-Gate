// Verify both castings, every independent link and each socket. Only
// matching sockets touch a link. No other contacts are intentional.
const T=require('three'),es=require('esbuild'),fs=require('node:fs')
const {pairs,precompute}=require('./movingclearance30.cjs')
const {inspect}=require('./meshquality.cjs')
const contents=`export * from './src/loombraid'
export * from './src/starneedle'`
const out=es.buildSync({stdin:{contents,resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'sky',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true})
const {loomModel,locus,needle,starAt}=Function('require','return '+out.outputFiles[0].text.replace(/^var sky=/,''))(require)
const assert=require('node:assert/strict'),I=new T.Matrix4()
function piece(g,first,end){
 const idx=g.index.array,p=g.attributes.position.array
 const verts=new Map(),q=new T.BufferGeometry(),tri=[],edges=new Map()
 for(const [k,b] of Object.entries(g.attributes))q.setAttribute(k,b)
 for(let i=0;i<idx.length;i++){
   let j=idx[i]
   if(j>=end||j<first)continue
   const key=p[3*j]+' '+p[3*j+1]+' '+p[3*j+2]
   if(!verts.has(key))verts.set(key,j)
   tri.push(verts.get(key))
 }
 for(let i=0;i<tri.length;i++){
    const a=tri[i],b=tri[i%3===2?i-2:i+1]
    const key=a<b?a+' '+b:b+' '+a
    const v=edges.get(key)||[0,0]
    v[0]++;v[1]+=Math.sign(b-a);edges.set(key,v)
 }
 const boundary=Array.from(edges.values()).filter(v=>v[0]!==2||v[1]!==0).length
 q.setIndex(tri)
 return {q,boundary}
}
const reports=[],log=console.log,check=process.argv.includes('--check')
for(let lite of [false,true]){
 const g=loomModel(lite),pieces=[],connections=[],shape=[],unwanted=[]
 for(let i=0;i<10;i++){
    const {q,boundary}=piece(g,g.partStarts[i],g.partStarts[i+1]||Infinity)
    let result
    try{console.log=()=>{};result=inspect('k'+i,q)}finally{console.log=log}
    pieces.push(precompute(q));shape.push({boundary,...result})
    if(!i||i===5||result.hits||result.flips)log(i,lite,boundary,result.hits,result.flips,result.invalid,result.collapsed,result.worst.toFixed(4),result.first[0])
 }
 for(let i=0;i<10;i++)for(let j=0;j<i;j++){
    const link=i>=5&&j<5&&[j,(j+1)%5].includes(i-5)
    const meet=pairs(pieces[i],I,pieces[j],I,null,2)
    if(link&&meet.hits)connections.push([j,i])
    if(!link&&meet.hits)unwanted.push([j,i])
 }
 const over=locus(0,(3-Math.sqrt(5))/2,new T.Vector3()),under=locus(2,(Math.sqrt(5)-1)/2,new T.Vector3())
 const gap=over.z-under.z-.0106
 log(lite,g.index.count/3,'links',connections.length,'strays',unwanted,'gap',gap.toFixed(6))
 reports.push({lite,shape,connections,unwanted,gap})
}
const frames=[],errors=[]
for(const [width,height] of [[393,852],[1920,1080],[768,1024],[1124,844],[852,393],[2560,1080]]){
  const size=Math.min(width*.68,height*.51)*.44
  for(const sign of [-1,1])for(let first=0;first<5;first++)for(const scale of [.61,.784,1,1.268])for(let pattern=0;pattern<4;pattern++){
    const sample=i=>starAt((first+i*sign+5)%5),g=needle()
    let ticks=0
    const count=[4,11,20,41][pattern]
    for(let i=0;i<=count*5;i++){
       const j=Math.min(4,Math.floor(i/count)),f=i/count-j
       const [x,y]=sample(j).map((a,k)=>a+(sample(j+1)[k]-a)*f+(pattern?.047*Math.cos(6.27*(k?i*.217:i*.138)):0))
       g.press(width/2+x*size*scale,height*.52-y*size*scale,width,height,!i)
       g.react(true,false,0,i*.436/count,()=>ticks++)
    }
    const q={width,height,first,sign,scale,count,progress:g.count,ticks}
    frames.push(q)
    if(g.count!==5||ticks!==5||g.first!==first||g.sign!==sign)errors.push(q)
  }
}
log(frames.length,'strokes',errors.length,errors.slice(0,1))
fs.writeFileSync('work/reports/loomfit.json',JSON.stringify({reports,cases:frames.length,errors},null,1))
if(check)for(const q of reports){
   assert(!errors.length)
   assert(q.shape.every((r,i)=>r.boundary===(i<5?38:0)&&!r.flips&&!r.invalid&&!r.hits&&!r.collapsed))
   assert(q.connections.length===10&&!q.unwanted.length&&q.gap>.014)
}
