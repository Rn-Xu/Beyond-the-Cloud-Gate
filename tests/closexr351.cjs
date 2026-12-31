'use strict'
// Nearby headings around the low-clearance flight approach in free.cjs.
// Use the actual 2-eye WebXR render via IWER. Input magnitudes and fixed
// time steps are scripted for reproducibility. The matrices, collision,
// sword transforms and camera follow the normal game code.
const assert=require('node:assert/strict'),fs=require('node:fs')
const hash=v=>require('node:crypto').createHash('sha256').update(v).digest('hex')
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
const file=process.env.LAB_FILE||'work/lab.html',stage='work/review/'+label
assert(/^[a-z0-9_-]+$/i.test(label||'')&&!fs.existsSync(stage))
fs.mkdirSync(stage,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.dataset.xr==='ready')
 await p.evaluate(()=>{
    device.position.set(0,1.62,0)
    device.primaryInputMode='hand'
    device.hands.left.position.set(-.226,1.313,-.357)
    device.hands.right.position.set(.226,1.353,-.458)
 })
 await p.evaluate(require('./bladevolume351.cjs'))
 await p.locator('#vrBtn').click()
 await p.waitForFunction(()=>document.body.classList.contains('vr'))
 const data=await p.evaluate(()=>new Promise((resolve,reject)=>{
   const {w,j,T,draw,blocked}=dev
   const gl=w.renderer.getContext()
   const sword=w.blade.o,sheath=w.blade.sheath,carrier=w.blade.carrier
   const m=new T.Matrix4(),q=new T.Vector3(),rot=new T.Quaternion()
   const inspect=globalThis.measureBlade351(T)
   const head=new T.Vector3()
   const headings=[20,19,21],runs=[]
   let run,step=-82,index=0
   const timer=setTimeout(()=>reject(Error('Motion test timed out '+index+' '+step)),160000)
   const nearest=(obj,c)=>{
      if(!carrier.visible||!obj.visible)return null
      const v={points:0,inside:0,clipped:0,tight:Infinity,closest:Infinity}
      let visited=0
      const p=c.projectionMatrix.elements
      const visible=(x,y,z)=>{
         if(z>=0)return false
         const clipX=p[0]*x+p[4]*y+p[8]*z+p[12]
         const clipY=p[1]*x+p[5]*y+p[9]*z+p[13]
         const clipW=p[3]*x+p[7]*y+p[11]*z+p[15]
         return Math.max(Math.abs(clipX),Math.abs(clipY))<=clipW
      }
      obj.traverseVisible(o=>{
         const a=o.geometry?.attributes?.position
         if(!o.isMesh||!a||o.material.transparent||o.material.visible===false)return
         m.multiplyMatrices(c.matrixWorldInverse,o.matrixWorld)
         visited++
         for(let i=0;i<a.count;i++){
            q.fromBufferAttribute(a,i).applyMatrix4(m)
            const {x,y,z}=q
            v.points++
            if(!visible(x,y,z))continue
            v.closest=Math.min(v.closest,Math.sqrt(x*x+y*y+z*z))
            v.tight=Math.min(v.tight,-z)
            if(-z<p[14]/(p[10]-1))v.clipped++
            else v.inside++
         }
      })
      return visited?v:null
   }
   const aim=i=>{
      const f=Math.min(106,Math.max(0,i))
      rot.setFromEuler(new T.Euler(Math.sin(headings[index])*.188*Math.min(67,f)/45,-.38*1.783*f/30,0,'YXZ'))
      device.quaternion.set(rot.x,rot.y,rot.z,rot.w)
   }
   function remember(row){
      if(!row.visible||!(row.limit<run.minimum))return
      run.minimum=row.limit;run.at=row.i
      run.photo=w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
   }
   aim(0)
   w.renderer.setAnimationLoop((ms,frame)=>{
      try{
         if(!frame||index>=headings.length)return
         const ready=w.vr.collect(frame,step<0 ? .05 : 1/30)
         if(!ready||!j.vr)return
         if(step===-82){
            if(!w.cursors.left.hand.root.visible)return
            j.warp(2)
            j.yaw=j.goalYaw+=headings[index]*Math.PI/12
            w.vr.realign(j.yaw)
            run={k:headings[index],start:j.pos.toArray(),minimum:Infinity,at:-1,walking:0,contacts:0,rows:[]}
            runs.push(run);step++;draw()
            return
         }
         if(step<0){
            j.advance(.05,{f:1,right:step+81>51 ? .37 : 0,boost:true})
            draw();run.walking++
            if(blocked(w,...j.pos.toArray(),true))run.contacts++
            step++
            return
         }
         if(step===0)j.takeoff()
         j.advance(1/30,{f:step>79?1:0,up:0,boost:true})
         const scene=draw()
         const cameras=w.renderer.xr.getCamera().cameras
         if(cameras.length!==2||!w.vr.active)throw Error('Lost binocular frame')
         const row={i:step,pos:j.pos.toArray(),yaw:j.yaw,pitch:j.pitch,
            limit:carrier.scale.x,visible:carrier.visible,flight:j.flight,arm:j.arm,
            motion:j.motion,near:w.eye.near,veil:w.vr.state.dim,faces:scene.triangles,gl:gl.getError(),eyes:[]}
         if(blocked(w,...row.pos,true))run.contacts++
         for(let camera of cameras){
            head.setFromMatrixPosition(camera.matrixWorld)
            row.eyes.push({pos:head.toArray(),surface:inspect(camera,carrier,sword,sheath),sword:nearest(sword,camera),sheath:nearest(sheath,camera)})
         }
         row.ipd=new T.Vector3(...row.eyes[0].pos).distanceTo(new T.Vector3(...row.eyes[1].pos))
         run.rows.push(row);remember(row)
         step++
         if(step===140){
            index++
            if(index===headings.length){
               clearTimeout(timer)
               resolve({runs,logs:window.xrLog,view:[gl.drawingBufferWidth,gl.drawingBufferHeight]})
               return
            }
            step=-82
         }
         aim(step)
      }catch(e){clearTimeout(timer);index=headings.length;reject(e)}
   })
 }))
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
 const reach=[],clipped=[],frames=[],skipped=[]
 let available=0,checked=0,both=0,closest=1,minDepth=1
 for(const x of data.runs){
    const photo=Buffer.from(x.photo,'base64')
    x.photo=x.k+'.jpg'
    x.photoHash=hash(photo)
    fs.writeFileSync(stage+'/'+x.photo,photo,{flag:'wx'})
    for(const r of x.rows){
       frames.push(r)
       if(r.visible&&r.limit<.1)reach.push([x.k,r.i])
       if(r.visible){
          available++
          let count=0
          for(const [eye,q]of r.eyes.entries()){
             for(const part of ['sword','sheath']){
                const model=q[part]
                if(!model)continue
                checked+=model.points
                if(model.clipped)clipped.push([x.k,r.i,eye,part,model.clipped])
                if(model.tight!=null)minDepth=Math.min(minDepth,model.tight)
                if(model.closest!=null)closest=Math.min(closest,model.closest)
             }
             if(q.sword?.inside||q.sheath?.inside)count++
          }
          if(count===2)both++
          else if(count===0)skipped.push([x.k,r.i])
       }
    }
 }
 const record={sha:hash(fs.readFileSync(file)),driver:hash(fs.readFileSync(__filename)),rig:hash(fs.readFileSync('tests/rig.cjs')),volume:hash(fs.readFileSync('tests/bladevolume351.cjs')),
     environment:'IWER; three controlled approaches from site 2. After positioning, walk for 81 x 50 ms and check the next 140 x 1/30 s in each view. Viewport vertices do not guarantee visibility through opaque objects or physical comfort.',
     ...data,summary:{available,checked,both,closest,minDepth,reach,clipped,skipped,total:frames.length,contacts:data.runs.reduce((s,r)=>s+r.contacts,0)}}
 fs.writeFileSync(stage+'/report.json',JSON.stringify(record),{flag:'wx'})
 console.log('Tracked approaches',data.runs.map(x=>[x.k,x.minimum,x.at,x.contacts]))
 console.log({available,checked,both,closest,minDepth,near:frames[0].near,reach:reach.length,clipped:clipped.length,skipped:skipped.length,total:frames.length})
 assert.equal(frames.length,420)
 assert(data.runs.every(v=>v.rows.length===140&&v.walking===81&&v.at>=0&&!v.contacts))
 assert(frames.every(v=>!v.gl&&v.eyes.length===2&&Math.abs(v.ipd-.063)<.0001&&v.faces>0))
 assert(!data.logs.length&&available&&checked&&both)
 const meshes=frames.flatMap(t=>t.eyes.map(v=>v.surface))
 const cuts=meshes.filter(v=>v.cross||v.lost)
 console.log('Stereo surfaces',meshes.reduce((n,r)=>n+r.triangles,0),'affected views',cuts.length)
 assert(meshes.some(v=>v.triangles>0))
 assert.equal(clipped.length,0)
 assert.equal(cuts.length,0)
},{width:2016,height:1104,file,secure:true,init:require('./rig.cjs')}).catch(e=>{console.error(e);process.exitCode=1})
