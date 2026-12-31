'use strict'
// Are the conservative same-wall near-plane intersections big enough to
// change a raster sample? Retain the original failure in all cases. Replay
// the trajectory, copy its actual opaque triangles, and render only their
// near-side portions to a separate WebGL 2 diagnostic surface. A covered
// sample means potential coverage; it says nothing about later occlusion.
const fs=require('node:fs'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex')
const file=process.env.LAB_FILE||'work/lab.html'
const folder=key=>{
   const n=process.argv.find(t=>t.startsWith('--'+key+'='))?.slice(key.length+3)
   assert(n&&/^[A-Za-z0-9_-]+$/.test(n))
   return 'work/review/'+n
}
const base=folder('wall'),out=folder('label')
const study=process.argv.includes('--study'),movie=process.argv.includes('--movie')
const ref=fs.readFileSync(base+'/report.json')
const before=JSON.parse(ref)
assert(!fs.existsSync(out));fs.mkdirSync(out,{recursive:true})
const volume=require('./bladevolume351.cjs')
const init=require('./rig.cjs')+';window.clipTriangle351=('+volume.toString()+')();'
const collect=()=>{
   const {T}=dev
   const clip=window.clipTriangle351,q=new T.Vector3(),m=new T.Matrix4()
   function screen(c,root,caseRoot,carrier,record=false){
      const proj=c.projectionMatrix.elements,near=proj[14]/(proj[10]-1)
      const W=c.viewport.z,H=c.viewport.w
      const result={W,H,near,nearest:null,close:0,nearestName:'',inside:0,mesh:0}
      const hits=[]
      if(carrier.visible)for(const [name,parent]of [['sword',root],['sheath',caseRoot]])parent.traverseVisible(o=>{
         if(!o.isMesh||o.material.transparent||!o.material.visible||!c.layers.test(o.layers))return
         if(o.isInstancedMesh||Array.isArray(o.material)||o.isBatchedMesh)throw Error('Check active geometry')
         const g=o.geometry,a=g.attributes.position
         if(!a)return
         const mesh=result.mesh++
         m.multiplyMatrices(c.matrixWorldInverse,o.matrixWorld)
         const v=new Float64Array(3*a.count)
         let low=Infinity
         for(let k=0;k<a.count;k++){
            o.getVertexPosition(k,q).applyMatrix4(m)
            const x=v[k*3]=proj[0]*q.x+proj[4]*q.y+proj[8]*q.z+proj[12]
            const y=v[k*3+1]=proj[1]*q.x+proj[5]*q.y+proj[9]*q.z+proj[13]
            const z=v[k*3+2]=-q.z
            if(z<low)low=z
            if(z>0&&Math.abs(x)<=z&&Math.abs(y)<=z){
               result.inside++
               if(z<.15)result.close++
               if(z<(result.nearest??Infinity)){result.nearest=z;result.nearestName=name}
            }
         }
         if(low>=near-1e-8)return
         const end=Math.min(g.drawRange.start+g.drawRange.count,g.index?g.index.count:a.count)
         const xyz=i=>{
            const k=3*(g.index?g.index.getX(i):i)
            return [v[k],v[k+1],v[k+2]]
         }
         for(let i=g.drawRange.start;i+2<end;i+=3){
            const A=xyz(i),B=xyz(i+1),C=xyz(i+2)
            if(Math.min(A[2],B[2],C[2])>=near-1e-8||Math.max(A[2],B[2],C[2])<=1e-8)continue
            const d=clip(A,B,C)
            if(d&&d[0]<near-1e-8)hits.push({name,mesh,offset:i,depth:d,tri:[A,B,C]})
         }
      })
      result.hits=hits
      return result
   }
   function raster(W,H,aa,faces,near){
      // w is positive camera depth. For z_clip=2*w-near, GL keeps
      // near/3 <= w <= near. The other mode uses z_clip=0. Verify that
      // no potentially affected triangle is closer than near/3.
      if(faces.some(t=>t.depth[0]<near/3))throw Error('Outside diagnostic band')
      const canvas=new OffscreenCanvas(W,H)
      const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:aa,depth:false,stencil:false})
      if(!gl)throw Error('No coverage context')
      function compile(type,src){
         const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
         if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
         return shader
      }
      const program=gl.createProgram()
      gl.attachShader(program,compile(gl.VERTEX_SHADER,'#version 300 es\nprecision highp float;layout(location=0) in vec3 p;uniform float zcut;void main(){gl_Position=vec4(p.xy,zcut>0.0?2.0*p.z-zcut:0.0,p.z);}'))
      gl.attachShader(program,compile(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 s;void main(){s=vec4(1.0);}'))
      gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
      gl.useProgram(program);gl.disable(gl.DITHER);gl.disable(gl.CULL_FACE)
      const loc=gl.getUniformLocation(program,'zcut')
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
      const buf=new Uint8Array(4*W*H)
      function check(tris,cut){
         gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)
         gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tris),gl.STREAM_DRAW)
         gl.uniform1f(loc,cut);gl.drawArrays(gl.TRIANGLES,0,tris.length/3)
         gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,buf)
         const result={lit:0,total:0,bounds:null}
         let x0=W,x1=-1,y0=H,y1=-1
         for(let i=0;i<buf.length;i+=4)if(buf[i]){
            result.lit++;result.total+=buf[i]
            const x=(i/4)%W,y=H-1-Math.floor(i/4/W)
            x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
         }
         if(x1>=0)result.bounds=[x0,y0,x1,y1]
         return result
      }
      const xyz=faces.flatMap(f=>f.tri.flat())
      const result={aa,samples:gl.getParameter(gl.SAMPLES),normal:check(xyz,0),cut:check(xyz,near),open:check(xyz,near+.006),
        reference:check([-.01,-.009,.047,.01,-.009,.047,0,.009,.047],near),error:gl.getError()}
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      return result
   }
   window.probeBlade351={screen,raster}
}

async function run(){
 const track=fs.readFileSync(folder('trace')+'/trace.json')
 assert.equal(hash(track),before.trace)
 const {anchor,best}=before
 const rows=JSON.parse(track).frames
 await browser(async p=>{
   await p.waitForFunction(()=>document.body.dataset.xr==='ready')
   await p.evaluate(collect)
   await p.evaluate(require('./cuevolume352.cjs'))
   await p.evaluate(()=>{
      device.position.set(0,1.62,0)
      device.primaryInputMode='hand'
      device.hands.left.position.set(-.226,1.313,-.357)
      device.hands.right.position.set(.226,1.353,-.458)
   })
   await p.locator('#vrBtn').click()
   await p.waitForFunction(()=>document.body.classList.contains('vr'))
   const result=await p.evaluate(({anchor,angles,best,study,movie})=>new Promise((resolve,reject)=>{
      const {w,j,draw,T,blocked,platform}=dev
      const {screen}=globalThis.probeBlade351
      const {o,carrier,sheath}=w.blade
      const gl=w.renderer.getContext(),rot=new T.Quaternion(),v=new T.Vector3()
      const rows=[],photos={}
      if(movie)window.railFrames352=[]
      const timer=setTimeout(()=>reject(Error('Timeout on wall takeoff')),120000)
      let i=-8,ready=false,minimum=Infinity,at=-1
      const aim=idx=>{
         const [yaw,pitch]=angles[idx]
         rot.setFromEuler(new T.Euler(pitch,-yaw,0,'YXZ'))
         device.quaternion.set(rot.x,rot.y,rot.z,rot.w)
      }
      const shot=()=>w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
      w.renderer.setAnimationLoop((ms,frame)=>{
         try{
            if(!frame||i>=angles.length)return
            if(!w.vr.collect(frame,1/30)||!j.vr)return
            if(!ready){
               if(!w.cursors.left.hand.root.visible)return
               j.warp(2)
               j.pos.fromArray(anchor)
               j.floor=platform(w,anchor[0],anchor[2],anchor[1]+.13)
               j.yaw=j.goalYaw=0
               w.vr.realign(0)
               ready=true;draw();aim(0)
               return
            }
            if(i<0){
               j.advance(1/30,{})
               draw();i++
               return
            }
            if(i===0)j.takeoff()
            j.advance(1/30,{f:i>79?1:0,up:0,boost:true})
            const s=draw()
            const eyes=w.renderer.xr.getCamera().cameras.map(c=>({
               cue:window.coverage352(c,carrier,o,sheath),pose:v.setFromMatrixPosition(c.matrixWorld).toArray(),
               surface:screen(c,o,sheath,carrier)
            }))
            if(eyes.length!==2)throw Error('No stereo frame')
            const [yaw,pitch]=angles[i]
            const diff=Math.atan2(Math.sin(j.yaw-yaw),Math.cos(j.yaw-yaw))
            const row={i,pos:j.pos.toArray(),yaw:j.yaw,pitch:j.pitch,error:Math.max(Math.abs(diff),Math.abs(j.pitch-pitch)),
              blocked:!!blocked(w,...j.pos.toArray(),true),flight:j.flight,visible:carrier.visible,limit:carrier.scale.x,offset:carrier.position.clone().sub(j.pos).toArray(),pivot:new T.Vector3(0,0,.86).applyMatrix4(o.matrixWorld).toArray(),tip:new T.Vector3(0,0,-5.67).applyMatrix4(o.matrixWorld).toArray(),
              faces:s.triangles,mask:w.vr.state.dim,eyes,gl:gl.getError(),
              ipd:v.fromArray(eyes[0].pose).distanceTo(new T.Vector3(...eyes[1].pose))}
            rows.push(row)
            if(movie)window.railFrames352.push(shot())
            if(row.visible&&row.limit<minimum){minimum=row.limit;at=i;photos.tight=shot()}
            if([14,24,29,30,31,41,52,67,85,118].includes(i)||study&&[0,2,3,4,5,6,8,20,33,36,38,55,59,62,70,77,81,93].includes(i))photos['at'+i]=shot()
            i++
            if(i===angles.length){
               clearTimeout(timer)
               resolve({rows,photos,minimum,at,logs:window.xrLog,view:[gl.drawingBufferWidth,gl.drawingBufferHeight]})
            }else aim(i)
         }catch(e){clearTimeout(timer);i=angles.length;reject(e)}
      })
   }),{anchor,best,study,movie,angles:rows.map(t=>[t.heading,t.pitch])})
   await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
   for(const [key,raw]of Object.entries(result.photos)){
      const bytes=Buffer.from(raw,'base64');assert(bytes.length>10000)
      fs.writeFileSync(out+'/'+key+'.jpg',bytes,{flag:'wx'});result.photos[key]=hash(bytes)
   }
   if(movie)result.movie=await require('./railfilm352.cjs')(p,result.view,out)
   let diff=0
   const affected=[],depths=[]
   for(const [i,frame]of result.rows.entries()){
      const match=before.xr.rows[i]
      for(const k of ['yaw','pitch','flight','mask'])diff=Math.max(diff,Math.abs(match[k]-frame[k]))
      for(let k=0;k<3;k++)diff=Math.max(diff,Math.abs(match.pos[k]-frame.pos[k]))
      for(const [eye,q]of frame.eyes.entries()){
         const a=q.surface
         if(a.nearest!==null)depths.push(a.nearest)
         if(a.hits.length>0)affected.push({i,eye,faces:a.hits.length,closest:Math.min(...a.hits.map(t=>t.depth[0]))})
      }
   }
   const measurements=[]
   for(const t of affected.slice(0,4)){
      const a=result.rows[t.i].eyes[t.eye].surface
      const sizes=await p.evaluate(a=>[false,true].map(aa=>window.probeBlade351.raster(a.W,a.H,aa,a.hits,a.near)),a)
      measurements.push({i:t.i,eye:t.eye,sizes})
   }
   const labels=result.rows.flatMap(q=>q.eyes.map(e=>e.cue)).filter(Boolean)
   result.projection=hash(fs.readFileSync('tests/cuevolume352.cjs'))
   result.summary={cues:labels.length,covers:labels.filter(q=>q.intersections).length,diff,affected,measurements,blocked:result.rows.filter(t=>t.blocked).length,samples:depths.length,minimum:result.minimum,minVertex:Math.min(...depths),closerThan15cm:depths.filter(v=>v<.15).length}
   result.page=hash(fs.readFileSync(file));result.wall=hash(ref);result.driver=hash(fs.readFileSync(__filename))
   result.rig=hash(fs.readFileSync('tests/rig.cjs'));result.volume=hash(fs.readFileSync('tests/bladevolume351.cjs'))
   fs.writeFileSync(out+'/report.json',JSON.stringify(result),{flag:'wx'})
   console.log('Measured coverage',JSON.stringify(result.summary))
   assert.equal(result.rows.length,140)
   assert(result.rows.every(f=>!f.gl&&f.faces&&f.eyes.length===2)&&!result.logs.length)
   assert(diff<1e-5)
   assert(!result.summary.blocked&&result.rows.every(t=>t.limit>0))
   if(result.page!==before.lab)assert(!affected.length,'The blade must clear the near plane in both eyes.');
   if(result.page===before.lab){
      assert(affected.length>0&&affected.length===measurements.length)
      for(const t of affected){
         const matched=before.xr.rows[t.i].eyes[t.eye].surface
         assert.equal(t.faces,matched.lost+matched.cross)
      }
      for(const t of measurements)for(const g of t.sizes)assert(!g.error&&g.reference.lit>0&&g.open.lit>=g.cut.lit)
   }
 },{file,width:2016,height:1104,secure:true,init})
}
run().catch(e=>{console.error(e);process.exitCode=1})
