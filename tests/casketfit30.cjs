const es=require('esbuild'),T=require('three'),assert=require('node:assert/strict')
const {cross,span}=require('./meshclearance30.cjs')
const js=`
import {Batch} from './src/base'
import {casket,hingeY,hingeZ} from './src/giltcase'
import {casketLid,lockTongue,boltPin,releaseCatch} from './src/casecover'
globalThis.assemble=compact=>{
 const make=fn=>{const b=new Batch();b.compact=compact;fn(b);return b.geo()}
 const base=make(casket),cover=make(casketLid),hasp=make(lockTongue),pin=make(boltPin)
 return {base,cover,hasp,pin,releaseCatch,hingeY,hingeZ}
}`
Function(es.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',loader:{'.skin':'binary','.png':'dataurl'},write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {precompute,pairs}=require('./movingclearance30.cjs')
const check=process.argv.includes('--check'),steps=process.argv.includes('--long')?457:76
function test(compact){
 const {base,cover,hasp,pin,releaseCatch,hingeY,hingeZ}=assemble(compact)
 const tree=[base,cover,hasp,pin].map(precompute)
 const I=new T.Matrix4(),L=new T.Matrix4(),P=new T.Matrix4()
 const mat=[I,L,L,P],c=new T.Vector3(),d=new T.Vector3()
 const probes=[[0,1,'cover'],[0,2,'catch'],[0,3,'pin'],[1,3,'bolt'],[2,3,'eyelet']]
 const r={compact,steps,triangles:tree.map(x=>x.triangles),peakAngle:0,peakSpeed:0,peakShift:0,pairs:0,excluded:0,hits:0,issue:{}}
 // Check the bore against the hinge pin as well as the outer shell.
 const dt=1.886/(steps-1)
 let last=releaseCatch(-1)
 for(let i=0;i<steps;i++){
    const t=dt*i,q=releaseCatch(t)
    r.peakAngle=Math.max(q.open,r.peakAngle)
    r.peakSpeed=Math.max(Math.abs(q.open-last.open)/dt,r.peakSpeed)
    r.peakShift=Math.max(Math.abs(q.slide-last.slide)/dt,r.peakShift)
    last=q
    L.makeRotationX(-q.open).setPosition(0,hingeY,hingeZ)
    P.makeTranslation(q.slide,.381,.441)
    if(check&&q.open>0)assert.ok(q.slide>=.0929)
    for(let [a,b,n] of probes){
       const result=pairs(tree[a],mat[a],tree[b],mat[b])
       r.hits+=result.hits;r.pairs+=result.tested;r.excluded+=result.excluded
       if(!result.hits)continue
       if(!r.issue[n])r.issue[n]={first:t,where:result.where,count:0}
       r.issue[n].last=t;r.issue[n].count++
    }
 }
 console.log(JSON.stringify(r))
 if(check){
    assert.equal(r.hits,0)
    assert.ok(r.peakAngle<1.504&&r.peakSpeed<2.7&&r.peakShift<.506)
 }
}
for(let compact of [true,false])test(compact)
