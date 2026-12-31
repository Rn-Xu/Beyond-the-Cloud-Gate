// The only registered intersections in the lotus centre are basal roots.
// Report on the actual index ranges of every part in the live flower.
const es=require('esbuild'),fs=require('node:fs'),T=require('three'),assert=require('node:assert/strict')
const {vertexTracks,geometryRange,betweenTrees,pad}=require('./clearspan30.cjs')
const {pairs,precompute}=require('./movingclearance30.cjs')
const opt=(name,d)=>process.argv.find(q=>q.startsWith('--'+name+'='))?.split('=')[1]??d
const check=process.argv.includes('--check')
const code=es.buildSync({stdin:{contents:"export {lotusBowl} from './src/lotusbowl'",resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'flora',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true})
const {lotusBowl}=Function('require','return '+code.outputFiles[0].text.replace(/^var flora=/,''))(require)
const file='work/reports/'+opt('label','heartSpan')+'.json',results=[]
fs.mkdirSync('work/reports',{recursive:true})
const I=new T.Matrix4()
const mk=()=>new T.Vector3()
const x=mk(),y=mk(),d=mk(),e=mk(),n=mk(),temp=mk(),p=mk()
function manifold(g,vertices,start,end,stats){
   const idx=g.index.array,edges=new Map()
   for(let j=start;j<end;j+=3){
      const [a,b,c]=[vertices[idx[j]],vertices[idx[j+1]],vertices[idx[j+2]]]
      x.subVectors(b.a,a.a);y.subVectors(c.a,a.a)
      d.subVectors(b.b,a.b);e.subVectors(c.b,a.b)
      n.crossVectors(x,y).normalize()
      // Project each quadratic area onto its opening normal. Positive
      // Bernstein coefficients bound the area away from zero for all t.
      const l=n.dot(temp.crossVectors(x,y)),h=n.dot(temp.crossVectors(d,e))
      const mid=n.dot(temp.crossVectors(x,e).add(p.crossVectors(d,y)))*.5
      const value=Math.min(l,mid,h)
      if(!(value>0))stats.collapse++
      stats.minArea=Math.min(stats.minArea,value*.5)
      for(let k=0;k<3;k++){
         const u=idx[j+k],v=idx[j+(k+1)%3],key=u<v?u+','+v:v+','+u
         const q=edges.get(key)??[0,0]
         q[0]++;q[1]+=Math.sign(v-u);edges.set(key,q)
      }
   }
   for(const [count,direction]of edges.values())if(direction!==0||count!==2)stats.edge++
   stats.closed++;stats.triangles+=(end-start)/3
}
for(let q of opt('tier','210'))for(let k of opt('kind','0123')){
   const g=lotusBowl(+k,+q),index=g.index.array,verts=vertexTracks(g)
   const {seeds,calyx,stamens}=g.userData.heart,face=calyx[0]
   const stats={tier:q,kind:k,edge:0,collapse:0,minArea:1,closed:0,triangles:0,all:g.index.count/3,
     minRootY:1,attachments:0,expected:0,deep:0,groups:0,tris:0,sectors:0,unresolved:0,first:[],categories:{}}
   const slice=([a,b])=>geometryRange(g,verts,a,b)
   function checkGroup(A,B,label,i=-1,j=-1){
      const r=betweenTrees(A,B,null,2)
      stats.groups++
      stats.tris+=r.tris;stats.sectors+=r.sectors
      stats.categories[label]=(stats.categories[label]||0)+r.unresolved
      stats.deep=Math.max(stats.deep,r.deep)
      stats.unresolved+=r.unresolved
      if(r.unresolved&&stats.first.length<8)stats.first.push({label,i,j,...r.contacts[0]})
   }
   // The collar is a static ring. The .273 transition is the last
   // point to which a stamen root may be attached. Clip by the
   // receptacle's horizontal rings, not by long oblique filament faces.
   const high=(cuts,height=.264)=>{
      const c=[]
      for(let [start,end]of cuts)for(let j=start;j<end;j+=3){
         const ids=[index[j],index[j+1],index[j+2]]
         if(ids.some(i=>Math.max(verts[i].a.y,verts[i].b.y)>height)){
            c.push(...ids)
            for(let i of ids)stats.minRootY=Math.min(stats.minRootY,verts[i].a.y,verts[i].b.y)
         }
      }
      assert(c.length>0)
      return [geometryRange({index:new T.BufferAttribute(new Uint32Array(c),1)},verts),c]
   }
   for(const [a,b]of [calyx,...seeds,...stamens])manifold(g,verts,a,b,stats)
   const petals=slice([0,face]),threads=stamens.map(slice),dots=seeds.map(slice)
   const [upper]=high([calyx]),[neck]=high([calyx],.273001)
   checkGroup(petals,upper,'inner wall')
   const joiners=seeds.concat(stamens)
   for(let i=0;i<threads.length;i++){
      const u=threads[i]
      checkGroup(petals,u,'stamen/petal',i)
      checkGroup(neck,u,'stamen/pod',i)
      for(let j=0;j<i;j++)checkGroup(u,threads[j],'stamen/stamen',i,j)
      for(let j=0;j<dots.length;j++)checkGroup(u,dots[j],'stamen/seed',i,j)
   }
   for(let i=0;i<dots.length;i++){
      checkGroup(petals,dots[i],'seed/petal',i)
      for(let j=0;j<i;j++)checkGroup(dots[i],dots[j],'seed/seed',i,j)
   }
   // A socket is meant to hold a seed. Stamen bases similarly have to
   // touch the crown. Count them independently at both extremes.
   for(const attr of [g.attributes.position,g.morphAttributes.position[0]]){
      const make=([a,b])=>precompute(new T.BufferGeometry().setAttribute('position',attr).setIndex(new T.BufferAttribute(index.subarray(a,b),1)))
      const fixed=make(calyx)
      for(let cut of joiners){
         stats.expected++
         const actual=pairs(make(cut),I,fixed,I,null,1)
         if(actual.hits)stats.attachments++
      }
   }
   console.log(q,k,stats.all,'faces',stats.closed,'bodies',stats.tris,'tests',stats.unresolved,'unresolved',stats.edge,stats.collapse,'edges or flips',stats.attachments+'/'+stats.expected)
   results.push(stats)
   fs.writeFileSync(file,JSON.stringify({pad,results},null,1))
}
if(check)for(let r of results)assert(r.triangles>0&&!r.edge&&!r.collapse&&!r.unresolved&&r.attachments===r.expected)
