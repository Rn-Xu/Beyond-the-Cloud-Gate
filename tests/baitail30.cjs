const es=require('esbuild'),T=require('three'),{cross,span,update}=require('./meshclearance30.cjs')
const small=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const code=`import {T} from './src/base';import {spiritFox} from './src/bai';globalThis.bai=spiritFox(new T.Scene(),${small})`
Function(es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,platform:'node',loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {root,rig,pose,brush}=globalThis.bai
const count=long?126:21,stats={}
function cut(o,test){
 const g=o.geometry,a=g.index.array,I=[]
 const q=new T.BufferGeometry()
 const use=[]
 for(let i=0;i<g.attributes.position.count;i++)use.push(test(g.attributes,i))
 for(let i=0;i<a.length;i+=3){
    if(use[a[i]]||use[a[i+1]]||use[a[i+2]])I.push(a[i],a[i+1],a[i+2])
 }
 q.setIndex(I)
 return o=>q.setAttribute('position',update(o).attributes.position)
}
const back=cut(rig.skin,({position:p},i)=>p.getY(i)<.344&&p.getZ(i)<-.059)
const parts=brush.row.map(({root, ...branch})=>{
 const p=root.children.filter(o=>o.isMesh)
 const mid=p.map(o=>cut(o,({skinIndex:I,skinWeight:W},i)=>{
    let station=0
    for(let k=0;k<4;k++)station+=I.array[4*i+k]*W.array[4*i+k]
    return station>3.86
 }))
 return {p,mid,root,...branch}
})
const box=new T.Box3()
let worst=20
function compare(label,g,q,k){
 const {hits,pairs,where}=cross(g,q)
 const s=stats[label]??={hits:0,pairs:0,contacts:0,peak:0}
 s.hits+=hits;s.pairs+=pairs
 if(hits)s.contacts++
 if(hits>s.peak)Object.assign(s,{peak:hits,where,k})
}
for(let k=0;k<count;k++){
 const a=Math.PI*2*k/(count/3)
 const t=k*.351,k1=count/3
 const flight=k<k1?0:k<2*k1?.562:1,extra=k<k1/2?0:1
 const params={extra,tilt:.317,look:Math.sin(a)*.856,run:a,bound:flight*Math.sin(a),flight}
 for(let i=0;i<3;i++)pose(t-(2-i)*.162,params)
 root.updateMatrixWorld(true);rig.skeleton.update()
 const hips=back(rig.skin),all=update(rig.skin)
 const previous=[]
 for(let {p,mid,root,d,skeleton} of parts){
    if(!root.visible)continue
    skeleton.update()
    const tails=[]
    for(let j=0;j<p.length;j++){
       const o=p[j],g=mid[j](o),shape=update(o),b=span(shape)
       if(flight===0)worst=Math.min(worst,b.min.y)
       box.union(b)
       compare((j?'tassels':'shaft')+'-hind',shape,hips,k)
       compare((j?'tassels':'shaft')+'-body',g,all,k)
       for(let [type,t] of previous)compare((j?'tassels':'shaft')+'-'+type,g,t,k)
       tails.push([j?'other-tuften':'other-shaft',g])
    }
    previous.push(...tails)
 }
}
console.log(JSON.stringify({small,count,stats,worst,box}))
if(process.argv.includes('--check')&&(worst<.02||Object.values(stats).some(s=>s.hits)))process.exitCode=1
