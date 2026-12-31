'use strict'
// Trace sharp contractions during the rail-grid departure. Only measure
// the existing queries, without changing the inputs or their return values.
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.env.LAB_FILE||'work/lab.html',label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_-]+$/.test(label||''))
const hash=t=>require('node:crypto').createHash('sha256').update(t).digest('hex')
const folder='work/reports',out=folder+'/'+label+'.json'
fs.mkdirSync(folder,{recursive:true});assert(!fs.existsSync(out))
require('./browser.cjs')(async p=>{
 const result=await p.evaluate(()=>{
   const {w,j,T}=dev,{o,carrier}=w.blade
   j.start('play')
   const groups=[],V=new T.Vector3(),trace=w.sight,box=w.collision.limitBox
   let snap=null
   w.sight=function(...params){
     const r=trace.apply(this,params)
     if(snap)snap.sight.push([params[3].toArray(),params[4],params[5],r])
     return r
   }
   w.collision.limitBox=function(origin,part,limit){
     const r=box.apply(this,arguments)
     if(snap){
        const last=snap.limits.at(-1)
        if(!last||V.fromArray(last.at).distanceToSquared(origin)>1e-9)
          snap.limits.push({at:origin.toArray(),dist:j.pos.distanceTo(origin),from:limit,to:r})
        else last.to=r
     }
     return r
   }
   for(const [walk,id,k] of [[1,3,11],[0,4,18],[1,1,5],[1,0,0],[0,3,7],[1,2,6],[0,0,0],[0,4,7],[0,1,7],[0,2,15]]){
      j.warp(id)
      j.yaw=j.goalYaw+=k*Math.PI/12
      j.vr=!!walk
      const rows=[],record={walk,id,k,rows,peak:0}
      groups.push(record)
      for(let i=0;i<81;i++){
         const dt=[1/20,1/45,1/60,1/26][k%4]
         j.advance(dt,{f:1,right:i>51?.37:0,boost:(k%2)===0})
      }
      j.vr=true
      w.vr.palm.fromArray([[.24,-.32,-.425],[.17,-.425,-.518],[.05,-.16,-.36],[.361,-.247,-.493]][(walk+k)%4])
      j.takeoff()
      let prior=null
      for(let i=0;i<140;i++){
         const r=i>79
         j.advance(1/30,{f:r?1:0,up:r?(k%3===0?.45:k%3===1?-.16:0):0,turn:i<106?.38:0,tilt:i<67?Math.sin(k)*.188:0,boost:j.vr||k%4===0})
         const {t,yaw,pitch,flight,arm,vr,pos,turn,speed}=j
         snap={i,t,flight,arm,pos:pos.toArray(),vel:j.vel.toArray(),yaw,dock:j.dock,turn,sight:[],limits:[]}
         w.blade.sync({t,yaw,pitch,flight,arm,vr,pos,turn,velocity:speed})
         carrier.updateMatrixWorld(true)
         const grip=new T.Vector3(0,0,.86).applyMatrix4(o.matrixWorld).sub(pos)
         const jump=prior?grip.distanceTo(prior):0
         if(jump>record.peak){record.peak=jump;record.at=i}
         prior=carrier.visible?grip:null
         Object.assign(snap,{jump,size:carrier.scale.x,grip:grip.toArray(),shift:V.copy(carrier.position).sub(pos).toArray()})
         rows.push(snap)
         snap=null
      }
   }
   w.sight=trace;w.collision.limitBox=box
   return groups
 })
 fs.writeFileSync(out,JSON.stringify({page:hash(fs.readFileSync(file)),driver:hash(fs.readFileSync(__filename)),result}),{flag:'wx'})
 console.log('Ramp',result.map(q=>[q.walk,q.id,q.k,q.at,+q.peak.toFixed(4)]))
 assert(result.length===10&&result.every(q=>q.rows.length===140))
},{file,width:1114,height:644}).catch(e=>{console.error(e);process.exitCode=1})
