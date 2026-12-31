// Intersect the actual two LODs at successive frames, then audit the
// volumetric fill, motion and tube-to-lip alignment independently of the GPU.
const assert=require('node:assert/strict'),es=require('esbuild'),T=require('three')
const {cross}=require('./meshclearance30.cjs')
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
const make=`
import * as T from 'three'
import {Batch} from './src/base'
import {teaBoard,kettleAt,teaRadius,bowlLip,receiving} from './src/springtray'
import {farBoard,farKettle} from './src/teadistant'
import {springPot,nozzle} from './src/springpot'
import {pouring,particle,teaAudit,capacity,volumeML,fill,bottom,full,pourStart,pourEnd,teaReady,rest} from './src/springpour'
function parts(fn,c){
   const b=new Batch()
   b.compact=c;fn(b)
   const g=b.geo();if(b.scoop)g.scoop=b.scoop
   return g
}
globalThis.ceramicTest={farBoard,farKettle,parts,teaBoard,kettleAt,springPot,nozzle,pouring,particle,teaAudit,capacity,volumeML,fill,bottom,full,pourStart,pourEnd,teaReady,rest,receiving,teaRadius,bowlLip}
`
Function(es.buildSync({stdin:{contents:make,resolveDir:process.cwd()},bundle:true,platform:'node',write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {parts,teaBoard,kettleAt,springPot,nozzle,pouring,particle,teaAudit,capacity,volumeML,fill,bottom,full,pourStart,pourEnd,teaReady,rest,receiving,teaRadius,bowlLip}=ceramicTest
const audit=teaAudit()
console.log('fluid',JSON.stringify(audit))
const m=new T.Matrix4(),v=new T.Vector3(),u=new T.Vector3(),p=new T.Vector3(),e=new T.Vector3()
const N=long?3600:720
const r={frames:N+1,peakV:0,peakA:0,mouthGap:0,dropped:0,back:0,fillLost:0,through:0,splashes:0,maxGap:0,overLip:0}
const end=rest+.169,duration=end/N
let lastHeight=bottom,prior=null,firstTime=true
for(let k=0;k<=N;k++){
   const t=end*k/N,q=pouring(t)
   m.makeRotationZ(q.a).setPosition(q.x,q.y,q.z)
   const x=v.set(nozzle.x,nozzle.y,0).applyMatrix4(m)
   if(k){
      u.copy(x).sub(p).multiplyScalar(1/duration)
      r.peakV=Math.max(r.peakV,u.length())
      if(k>1)r.peakA=Math.max(r.peakA,u.distanceTo(e)/duration)
      e.copy(u)
   }
   p.copy(x)
   if(q.h<lastHeight-1e-7)r.fillLost++
   if(q.h>bowlLip)r.overLip++
   lastHeight=q.h
   if(!q.flow)continue
   const head=particle(q.oldest,t),base=particle(q.youngest,t)
   if(q.touch){
       r.splashes++
       const offset=Math.hypot(head.wx-receiving.x,head.wz-receiving.z)
       r.maxGap=Math.max(r.maxGap,Math.abs(head.wy-q.h))
       if(offset+head.radius>teaRadius(q.h)+.00004)r.through++
   }
   if(t<=pourEnd)r.mouthGap=Math.max(r.mouthGap,Math.hypot(base.wx-x.x,base.wy-x.y,base.wz-x.z))
   if(q.oldest>q.youngest)r.back++
   for(let i=0;i<=36;i++){
      const a=particle(q.oldest+(q.youngest-q.oldest)*i/36,t)
      if(a.wy>bowlLip)continue
      const minR=teaRadius(a.wy)
      if(Math.hypot(a.wx-receiving.x,a.wz-receiving.z)+a.radius>minR+.00008)r.dropped++
   }
}
console.log('motion',JSON.stringify(r))
if(check){
   assert.ok(!audit.monotonic&&audit.entrance>.019&&audit.px>.002&&audit.inside>=-1e-8)
   assert.ok(r.peakV<2.1&&r.peakA<74&&r.maxGap<.00016&&r.mouthGap<1e-7)
   assert.equal(r.fillLost+r.back+r.dropped+r.through+r.overLip,0)
}
for(let tier of ['far','compact','near']){
   const compact=tier!=='near',far=tier==='far'
   const board=parts(far?ceramicTest.farBoard:teaBoard,compact),pot=parts(far?ceramicTest.farKettle:springPot,compact)
   const moving=pot.clone(),P=pot.attributes.position,H=moving.attributes.position
   const ticks=long?Math.ceil(rest*120):78
   const result={tier,compact,scoop:board.scoop,verts:P.count+board.attributes.position.count,faces:(board.index.count+pot.index.count)/3,frames:ticks+1,pairs:0,hits:0,deep:0,returned:0,where:[]}
   for(let i=0;i<=ticks;i++){
      const t=i*rest/ticks,q=pouring(t)
      m.makeRotationZ(q.a).setPosition(q.x,q.y,q.z)
      let low=Infinity
      for(let j=0;j<P.count;j++){
         v.fromBufferAttribute(P,j).applyMatrix4(m)
         H.setXYZ(j,v.x,v.y,v.z)
         low=Math.min(low,v.y)
      }
      result.deep=Math.min(result.deep,low-kettleAt.y)
      if(i===0||i===ticks)result.returned=Math.max(result.returned,Math.abs(low-kettleAt.y))
      if(low>bowlLip+.01)continue
      const a=cross(moving,board)
      result.hits+=a.hits;result.pairs+=a.pairs
      if(a.hits&&result.where.length<3)result.where.push([t,a.where])
   }
   console.log('clearance',JSON.stringify(result))
   if(check){
     if(far)assert.ok(result.faces<5000)
     else assert.ok(result.scoop.edge>.0029&&result.scoop.lowest>=-.000001)
     assert.equal(result.hits,0);assert.ok(result.deep>-.000005&&result.returned<.000005)
   }
}
