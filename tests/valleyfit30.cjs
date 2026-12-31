// Offline fit test. Build the actual Three geometry, without drawing
// textures. Check the pine and the maple boughs and every paving pair.
const es=require('esbuild')
globalThis.grid={};Function('window',require('./contact-grid.cjs'))(globalThis.grid)
globalThis.document={createElement:()=>({getContext:()=>new Proxy({}, {get:(s,p)=>p==='createRadialGradient'?()=>({addColorStop:()=>{}}):()=>{}})})}
const contents=`import {T,vec,Batch} from './src/base'
import {hollow,meadow,linden} from './src/valleystone'
import {summerPath} from './src/summerpath'
import {fallow} from './src/stagpath'
import {streamBank} from './src/agate'
import {autumnBark} from './src/autumnbark'
import {stoneGarden} from './src/silvergarden'
const w={stageCells:[],pal:{arch:new T.MeshBasicMaterial({side:T.DoubleSide}),light:{},leaf:{}},masonry:[],heartwood:new T.MeshBasicMaterial({side:T.DoubleSide})}
const p=new T.Group(),b=new Batch(),t=new Batch(),s={data:{id:-8},b,p,w,t,elevation:meadow}
b.detail=new Batch()
streamBank(s);autumnBark(s);stoneGarden(s)
const pine=b.draw(p,w.pal.arch),leaves=t.draw(p,w.pal.arch),twi=b.detail.draw(p,w.pal.arch)
p.updateMatrixWorld(true)
pine.name='pine';leaves.name='needle'
const {body,ends}=s.autumn
const inspect=grid.inspectContacts(T);console.log(s.bed.n,b.n,t.n)
for(const o of [pine,leaves, twi]){
    const hit=inspect.intersect([o],[body,ends])
    if(hit){console.log(hit);throw Error('Maple-pine interference')}
 }
 summerPath(s)
 const road=s.soil.slates,path=fallow(s,{root:new T.Group()}),P=vec()
 const overlaps=[],low=[],N=2000
const pts=Array.from({length:N},(_,i)=>{path.sample(i/N*path.L,0,0,P);return [P.x,P.z]})
function overlap(a,b){
 if(Math.abs(a.x-b.x)>1.7||Math.abs(a.z-b.z)>1.7)return -1
 let gap=10
 for(let shape of [a,b])for(let i=0;i<shape.border.length;i++){
    const [x,z]=shape.border[i],[q,v]=shape.border[(i+1)%shape.border.length]
    const d=Math.hypot(x-q,z-v),X=(z-v)/d,Z=(q-x)/d
    const proj=p=>p[0]*X+p[1]*Z
    const l=a.border.map(proj),r=b.border.map(proj)
    gap=Math.min(gap,Math.max(...l)-Math.min(...r),Math.max(...r)-Math.min(...l))
    if(gap<0)return gap
 }
 return gap
}
for(let i=0;i<road.length;i++){
 const a=road[i],primary=a.border.length===18
 let d=10
 for(let p of pts){
    if(Math.abs(p[0]-a.x)>2||Math.abs(p[1]-a.z)>2)continue
    for(let [x,z] of a.border)d=Math.min(d,Math.hypot(x-p[0],z-p[1]))
 }
 if(d<1)low.push([i,primary,...[a.x,a.z,d].map(n=>+n.toFixed(3))])
 for(let j=0;j<i;j++){
    const b=road[j],depth=overlap(a,b)
    if(depth>0)overlaps.push([i,j,+depth.toFixed(3),primary&&b.border.length===18?'both':primary||b.border.length===18?'one':'none'])
 }
}
console.log(road.length,road.filter(a=>a.border.length===18).length,overlaps.length,overlaps.filter(t=>t[3]!=='none').slice(0,14),low.sort((a,b)=>a[4]-b[4]).slice(0,9))
 if(overlaps.length||low.some(v=>v[4]<.87))throw Error('Stone contact')
 
console.log('amount',inspect.pairs)`
Function(es.buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}}).outputFiles[0].text)()
