'use strict'
// Observe actual draw submissions. The distance selector restores the source
// meshes after a view, so examining object.geometry after draw misses this.
const fs=require('node:fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile')
const tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'finscan'
const dir='work/review/'+tag
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const coverage=process.argv.includes('--coverage')
 if(coverage)await require('./wingpixels30.cjs')(p)
 const result=await p.evaluate(()=>{
   const {w,T,j,draw,pose}=dev
   j.start('play');w.memory.market()
   for(let i=0;i<18;i++)j.advance(1/60,{})
   draw()
   const cameras={},seen=[],shots=[],rig=w.fins,world=new T.Vector3()
   let step='',now=0,live=false
   const ledger=new Map()
   for(let item of w.stageCells){
      const o=item.o,g=o.geometry
      if(o.geometry.index.count<3*264*18&&!g.morphAttributes?.position?.length)continue
      o.updateWorldMatrix(true,false)
      ledger.set(o,[o.matrixWorld.clone(),o.name,o.parent?.name])
   }
   const queued=new Set(),moving=new Set()
   for(let [i,f] of rig.entries()){
      for(let [k,m] of f.walk.entries()){
          const prior=m.onBeforeRender.bind(m),source=m.geometry
          m.onBeforeRender=function(r,s,c,g,...a){
             if(live&&c===w.eye){
               const matched=g.morphAttributes.position===source.morphAttributes.position&&g.morphAttributes.normal===source.morphAttributes.normal&&g.morphTargetsRelative===source.morphTargetsRelative
               seen.push([step,i,k,matched,g.morphAttributes.position?.length??0,g.index.count,Math.min(g.index.count,g.drawRange.count),...m.morphTargetInfluences])
               if(!matched)queued.add(step)
             }
             return prior(r,s,c,g,...a)
          }
      }
   }
   function frame(name,x,y,z,a,b,c){
      step=name;live=true
      pose(x,y,z,Math.atan2(a-x,z-c),Math.atan2(b-y,Math.hypot(x-a,z-c)),now,0,0)
      live=false
      window.verifyFins?.(step)
      for(let [o,[M,n,p]] of ledger)if(!M.equals(o.matrixWorld))moving.add(n+' / '+p)
      if(['gate-2','gate-15','gate-30','gate-36','gate-42'].includes(name)||/side-(0|1)-[012]-(4|7|8)|side-(2|3)-[012]-(4|6|7|8)/.test(name)){
         cameras[step]={eye:w.eye.position.toArray(),target:[a,b,c],time:now,night:w.dark.value}
         shots.push([step,w.renderer.domElement.toDataURL('image/jpeg',.977).split(',')[1]])
      }
   }
   const begin=j.t,home=j.pos.clone()
   for(let i=0;i<48;i++){
      now=begin+i/60
      const u=i*Math.PI/24
      frame('gate-'+i,home.x,home.y,home.z,home.x-Math.sin(u),home.y,home.z-Math.cos(u))
   }
   for(let [i,f] of rig.entries()){
      const s=f.side
      for(let k=0;k<3;k++){
         const a=.19+k*1.73
         f.pose(.178*Math.sin(a)+.054*Math.cos(a*2.016)-.052,a)
         f.group.updateWorldMatrix(true,true)
         const origin=f.group.getWorldPosition(world)
         const X=origin.x+s*9.62,Y=origin.y,Z=origin.z
         for(let j=0;j<9;j++){
            now=begin+1+i*5+k*1.5+j/60
            frame('side-'+i+'-'+k+'-'+j,X+s*7.24,Y+6.37,Z+10.232,X+s*(j-4)*4,Y-1.53,Z-3.68)
         }
      }
   }
   return {coverage:window.finPixels,cameras,seen,fail:[...queued],shots,moving:[...moving],gl:w.renderer.getContext().getError()}
 })
 const {shots,...data}=result
 for(let [key,b] of shots)fs.writeFileSync(dir+'/'+key+'.jpg',Buffer.from(b,'base64'))
 const stats={frames:156,draws:data.seen.length,lost:data.seen.filter(q=>!q[3]).length,missFrames:data.fail.length,first:data.fail.slice(0,8),moving:data.moving}
 fs.writeFileSync(dir+'/draws.json',JSON.stringify({stats,...data},null,1))
 console.log('Fin submission',JSON.stringify(stats))
 assert(!data.gl&&stats.draws>65)
 if(coverage){
   console.log('Reference draws',JSON.stringify(data.coverage).slice(0,640))
   assert(data.coverage.compared>64&&data.coverage.frames===156)
   assert.equal(data.coverage.errors.length,0)
 }
 if(process.argv.includes('--check'))assert.equal(stats.lost,0)
},{width:mobile?756:1920,height:mobile?1088:1080,mobile})
