// Recreate the most restricted desktop approach from free.cjs, k=20.
// Run the actual game rendering loop after each input step. Test the near
// clipping plane separately from physical wall contact. A projected point
// inside the viewport is not proof of visibility through opaque geometry.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const label=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'closeblade'
const capture=process.argv.includes('--capture')
const facets=process.argv.includes('--facets')
const dir='work/review/'+label
fs.mkdirSync(dir,{recursive:true})
const frameSet=[0,12,25,36,42,46,49,50,51,52,53,54,55,56,58,60,63,67,72,76,96,113,139]
require('./browser.cjs')(async p=>{
   if(facets)await p.evaluate(require('./bladevolume351.cjs'))
   const trace=await p.evaluate(({capture,frameSet,facets})=>{
      const {w,j,T,draw,blocked}=dev
      const inspect=facets?globalThis.measureBlade351(T):null
      const k=20,id=2
      j.start('play');j.warp(id)
      j.yaw=j.goalYaw+=k*Math.PI/12
      j.vr=false
      const records=[],photos=[]
      for(let i=0;i<81;i++){
         j.advance(1/20,{f:1,right:i>51?.37:0,boost:true})
         draw()
      }
      j.takeoff()
      const sword=w.blade.o,caseMesh=w.blade.sheath,carrier=w.blade.carrier
      const q=new T.Vector3(),local=new T.Matrix4()
      function scan(root){
         let inside=0,near=0,total=0,tight=Infinity,maxX=-1,minX=1,maxY=-1,minY=1
         let highest=-Infinity
         if(!root.visible||!carrier.visible)return {inView:false}
         root.traverseVisible(o=>{
            const a=o.geometry?.attributes?.position
            if(!o.isMesh||!a||o.material.transparent||o.material.visible===false)return
            local.multiplyMatrices(w.eye.matrixWorldInverse,o.matrixWorld)
            for(let i=0;i<a.count;i++){
               q.fromBufferAttribute(a,i).applyMatrix4(local)
               total++
               if(-q.z<.001)continue
               const z=-q.z
               q.applyMatrix4(w.eye.projectionMatrix)
               highest=Math.max(highest,q.y)
               if(Math.max(Math.abs(q.x),Math.abs(q.y))>1)continue
               tight=Math.min(tight,z)
               if(z<w.eye.near){near++;continue}
               inside++;maxX=Math.max(maxX,q.x);minX=Math.min(minX,q.x)
               maxY=Math.max(maxY,q.y);minY=Math.min(minY,q.y)
            }
         })
         return {total,inside,near,tight,highest,inView:inside>0,rect:inside?[minX,maxX,minY,maxY]:null}
      }
      for(let i=0;i<140;i++){
         j.advance(1/30,{f:i>79?1:0,up:0,turn:i<106?.38:0,tilt:i<67?Math.sin(k)*.188:0,boost:true})
         draw();carrier.updateWorldMatrix(true,true)
         const held=scan(sword),sheath=scan(caseMesh)
         // Is it clipped by the guard, or would the sword already be below the
         // screen at the original size? Undo only the guard transform, compare
         // with the same camera, and restore it before the next game tick.
         const limit=carrier.scale.x
         let baseline=null
         if(carrier.visible&&limit<.1){
            carrier.scale.setScalar(1)
            carrier.updateWorldMatrix(true,true)
            baseline={held:scan(sword),sheath:scan(caseMesh)}
            carrier.scale.setScalar(limit)
            carrier.updateWorldMatrix(true,true)
         }
         const pos=j.pos.toArray(),touch=!!blocked(w,...pos,true)
         const status={i,time:j.t,phase:j.motion,flight:j.flight,arm:j.arm,pos,heading:j.yaw,pitch:j.pitch,
            limit:carrier.scale.x,visible:carrier.visible,near:w.eye.near,held,sheath,touch,baseline}
         if(inspect)status.surface=inspect(w.eye,carrier,sword,caseMesh)
         records.push(status)
         if(capture&&frameSet.includes(i))photos.push({i,data:w.renderer.domElement.toDataURL('image/jpeg',.955).split(',')[1]})
      }
      const gl=w.renderer.getContext()
      return {records,photos,gl:gl.getError()}
   },{capture,frameSet,facets})
   for(const {i,data} of trace.photos)fs.writeFileSync(dir+'/'+i+'.jpg',Buffer.from(data,'base64'))
   const a=trace.records
   const short=a.filter(t=>t.visible&&t.limit<.1)
   const min=a.filter(t=>t.visible).reduce((r,t)=>r.limit<t.limit?r:t)
   const detail={min,short:short.length,shortNoPoint:short.filter(t=>!t.held.inView).map(t=>t.i),
      belowFrame:short.filter(t=>!t.held.inView&&t.held.highest< -1&&t.baseline.held.highest< -1).map(t=>t.i),
      changed:short.filter(t=>['held','sheath'].some(k=>t[k].inView!==t.baseline[k].inView||t[k].inside!==t.baseline[k].inside)).map(t=>t.i),
      clipped:short.filter(t=>t.held.near||t.sheath.near).map(t=>t.i),body:a.filter(t=>t.touch).map(t=>t.i),
      frames:a.length,capture:trace.photos.map(t=>t.i),gl:trace.gl}
   fs.writeFileSync(dir+'/trace.json',JSON.stringify({detail,frames:a},null,1))
   console.log('Closest frame',JSON.stringify(detail))
   assert.equal(trace.gl,0);assert.equal(a.length,140)
   assert.equal(min.i>=0,true);assert(short.length>2)
   assert(!detail.body.length)
   if(facets){
      const cuts=a.filter(r=>r.surface.cross||r.surface.lost)
      console.log('Desk surfaces',a.reduce((n,r)=>n+r.surface.triangles,0),'affected steps',cuts.map(t=>t.i))
      assert(a.some(r=>r.surface.triangles>0))
      assert(!cuts.length,'Near-plane surface overlap detected')
   }
   if(process.argv.includes('--check')){
      assert.deepEqual(detail.clipped,[])
      assert.deepEqual(detail.changed,[])
      assert.deepEqual(detail.shortNoPoint,detail.belowFrame)
      assert(min.held.inView&&min.held.tight>min.near)
   }
},{width:1600,height:900})
