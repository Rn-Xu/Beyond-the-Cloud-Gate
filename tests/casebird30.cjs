const es=require('esbuild'),T=require('three'),assert=require('node:assert/strict')
const {cross,span}=require('./meshclearance30.cjs')
const js=`
import {foldedCrane} from './src/foldedcrane'
import {cradle,creasing,foldPose,raised} from './src/firstflight'
import {T,Batch} from './src/base'
import {casket,hingeY,hingeZ,padAt} from './src/giltcase'
import {casketLid,lockTongue,boltPin,releaseCatch} from './src/casecover'
globalThis.assemble=compact=>{
 const make=fn=>{const b=new Batch();b.compact=compact;fn(b);return b.geo()}
 const base=make(casket),cover=make(casketLid),hasp=make(lockTongue),pin=make(boltPin)
 const rig=foldedCrane({scene:new T.Group(),compact})
 const deck=new T.Group(),origin=new T.Vector3()
 const animate=t=>{
    const p=foldPose(t)
    cradle(rig.root,origin,p)
    rig.root.rotation.y-=Math.PI
    rig.root.position.x*=-1;rig.root.position.z*=-1
    creasing(rig.wings,rig.sachet,p);rig.root.updateMatrixWorld(true)
 }
 return {base,cover,hasp,pin,releaseCatch,hingeY,hingeZ,padAt,animate,rig,raised}
}`
Function(es.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',loader:{'.skin':'binary','.png':'dataurl'},write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {precompute,pairs}=require('./movingclearance30.cjs')
const check=process.argv.includes('--check'),steps=process.argv.includes('--long')?483:104
function test(compact){
 const {base,cover,hasp,pin,releaseCatch,hingeY,hingeZ,padAt,rig,animate,raised}=assemble(compact)
 const tree=[base,cover,hasp,pin].map(precompute),objects=[]
 rig.root.traverse(a=>{if(a.isMesh)objects.push({o:a,tree:precompute(a.geometry),name:a.parent.name+' '+a.name})})
 const I=new T.Matrix4(),L=new T.Matrix4(),P=new T.Matrix4()
 const mat=[I,L,L,P],r={steps,compact,birdTris:objects.map(o=>o.tree.triangles),bad:0,worst:0,low:1,clearance:1,pairs:0,where:{}}
 const previous=new Map(),vec=new T.Vector3(),bounds=new T.Box3()
 for(let i=0;i<steps;i++){
    const t=i*raised/(steps-1),q=releaseCatch(t)
    L.makeRotationX(-q.open).setPosition(0,hingeY,hingeZ)
    P.makeTranslation(q.slide,.381,.441)
    animate(t)
    for(let {o,tree:a,name} of objects){
       if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
       bounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
       r.low=Math.min(r.low,bounds.min.y)
       if(name.includes('衔书 · 信筒')&&t<1.483){
          const p=o.geometry.attributes.position
          for(let k=0;k<p.count;k++){
             vec.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld)
             r.clearance=Math.min(r.clearance,vec.y-padAt(vec.x,vec.z))
          }
       }
       for(let j=0;j<tree.length;j++){
          const result=pairs(tree[j],mat[j],a,o.matrixWorld)
          r.bad+=result.hits;r.pairs+=result.tested
          if(!result.hits)continue
          const k=name+' x '+j
          if(!r.where[k])r.where[k]={start:t,where:result.where,count:0}
          r.where[k].count++
          r.where[k].end=t
       }
       const key=name+' '+o.id,x=previous.get(key)
       if(x)r.worst=Math.max(r.worst,x.distanceTo(o.getWorldPosition(vec))*(steps-1)/raised)
       else previous.set(key,new T.Vector3())
       o.getWorldPosition(previous.get(key))
    }
 }
 console.log(JSON.stringify(r))
 if(check){assert.equal(r.bad,0);assert.ok(r.low>.252&&r.worst<1.97&&objects.length===4)}
}
for(let c of [true,false])test(c)
