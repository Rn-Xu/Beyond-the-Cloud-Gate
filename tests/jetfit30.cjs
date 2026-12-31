// Reproduce the vertex displacement in chiwater. Sample intersecting
// triangle pairs at the mouth and all along the flight of every strand.
const es=require('esbuild')
globalThis.grid={};Function('window',require('./contact-grid.cjs'))(globalThis.grid)
const contents=`import {T,vec,Batch} from './src/base'
import {chiWater} from './src/chiwater'
import {castSpout,jet} from './src/chishou'
import {spring} from './src/valleystone'
const s={p:new T.Group,w:{time:{value:0},dark:{value:0},maps:{},actors:[],compact:false},spring:{head:vec()}}
chiWater(s)
const {body,source}=s.spring.jet
const casting=new Batch(),traces=new Batch()
castSpout(casting,traces)
const brass=[casting,traces].map((q,i)=>{const m=new T.Mesh(q.geo());m.name=i?'engraving':'bronze';return m})
const rig=grid.inspectContacts(T)
const {sin,cos,min,max,abs,PI}=Math
function sample(object,time,id){
 const g=object.geometry.clone(),{normal,position,uv}=g.attributes,clean=[]
 for(let i=0;i<position.count;i++){
    const x=uv.getX(i)*2*PI,t=uv.getY(i),k=t-time,life=min(1,max(0,t))
    const dr=(.003+.019*life*life)*(sin(k*26+.82*sin(x*4-k*5))+cos(56*k+5*x))
    position.setXYZ(i,position.getX(i)+normal.getX(i)*dr+sin(k*12.81+.614*cos(x*2))*.011*life,position.getY(i)+normal.getY(i)*dr,position.getZ(i)+normal.getZ(i)*dr)
 }
 const a=g.index.array
 for(let i=0;i<a.length;i+=3){
    // The active section begins just inside the lip. Retain triangles
    // straddling the threshold, excluding only the hidden supply conduit.
    if(max(...[0,1,2].map(k=>uv.getY(a[i+k]))) < (id?.043:-.167))continue
    if(min(...[0,1,2].map(k=>uv.getY(a[i+k])))>.557)continue
    clean.push(a[i],a[i+1],a[i+2])
 }
 g.setIndex(clean)
 const o=new T.Mesh(g);o.name='Flow '+id
 return o
}
const frames=process.argv.includes('--long')?211:24
const fails=[]
let contacts=0
for(let j=0;j<frames;j++){
 for(let [id,m] of source.children.entries()){
    const probe=sample(m,j*.1177,id)
    const row=rig.intersect(brass,[probe])
    if(row){contacts++;if(fails.length<4)fails.push({j,id,...row})}
 }
}
console.log(JSON.stringify({frames,streams:source.children.length,contacts,checks:rig.pairs,fails}))
if(contacts)throw Error('Stream crosses the lips.')
`
Function(es.buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}}).outputFiles[0].text)()
