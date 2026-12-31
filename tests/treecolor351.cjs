'use strict'
// Identify the fragments that reach a handful of previously changing pixels.
// Measure repeated unmanaged frames first. The separate draw-call attribution
// pass synchronizes readbacks and is not part of any performance measurement.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const name=process.argv.find(k=>k.startsWith('--label='))?.slice(8)
assert(/^[a-z0-9_-]+$/i.test(name))
const page=process.env.LAB_FILE||'work/lab.html'
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')
fs.mkdirSync('work/reports',{recursive:true})
const path='work/reports/'+name+'.json'
assert(!fs.existsSync(path))
require('./browser.cjs')(async p=>{
 const results=await p.evaluate(()=>{
  const {w,j,pose}=dev,s=w.stag.s.bore,r=w.renderer
  const gl=r.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
  if(W!==393||H!==852)throw Error('wrong framebuffer')
  const buffer=new Uint8Array(4),bits=new Uint8Array(W*H*4),prev=new Uint8Array(bits.length)
  const read=(x,y)=>{gl.readPixels(x,H-1-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buffer);return Array.from(buffer).slice(0,3)}
  const ids=[[3,1,[176,500]],[6,22,[262,529]],[11,0,[75,278]],[4,21,[244,615]],[11,21]]
  const sites={3:[-1.117,-.181,1.803],4:[2.41,.344,1.795],6:[1.374,1.956,3.516],11:[-.073,-1.458,1.751]}
  j.start('play')
  const direct=r.renderBufferDirect
  const shots=[]
  for(const [i,k,key] of ids){
    const [x,z,y]=sites[i]
    const yaw=2*Math.PI*k/24+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
    const reset=()=>{w.disableTreePortal=false;pose(s.x+x,s.y+y,s.z+z,yaw,pitch,9.047,0,0)}
    const data={i,k,x,y,z,yaw,pitch,frames:[],traces:[],extra:[]}
    const spots=key?[key]:[]
    for(let g=0;g<4;g++){
       reset()
       for(let n=0;n<12;n++){
          const skip=(g===0?0:g===1?1:g===2?n%2:1-n%2)===1
          w.disableTreePortal=skip
          const {triangles,calls}=w.lens.picture()
          gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,bits)
          if(n||g)for(let t=0;t<bits.length;t+=4){
             const delta=Math.max(Math.abs(bits[t]-prev[t]),Math.abs(bits[t+1]-prev[t+1]),Math.abs(bits[t+2]-prev[t+2]))
             if(delta<=2)continue
             const X=t/4%W,Y=H-1-Math.floor(t/(4*W))
             if(data.extra.length<64)data.extra.push([g,n,X,Y,delta])
             if(spots.length<4&&!spots.some(a=>a[0]===X&&a[1]===Y))spots.push([X,Y])
          }
          data.frames.push({skip,calls,triangles,g,n,colors:spots.map(([a,b])=>[...bits.slice(((H-1-b)*W+a)*4,((H-1-b)*W+a)*4+3)])})
          prev.set(bits)
       }
    }
    data.spots=spots
    for(const where of spots.slice(0,2)){
       reset()
       let last=[-1,-1,-1],call=0
       const changes=[]
       r.renderBufferDirect=function(camera,scene,geo,m,o,group){
          const main=!r.getRenderTarget()&&camera===w.eye
          const out=direct.apply(this,arguments)
          if(!main)return out
          const rgb=read(...where);call++
          if(rgb.some((v,i)=>v!==last[i])){
             const uniforms=Object.keys(m.uniforms||{})
             const root=[];let node=o
             while(node&&root.length<5){root.push(node.name||node.id);node=node.parent}
             const sphere=geo.boundingSphere
             const row={call,rgb,root,material:m.name||m.type,transparent:m.transparent,opacity:m.opacity,drawOrder:o.renderOrder,
               depthWrite:m.depthWrite,alpha:m.alphaTest,attributes:Object.keys(geo.attributes),uniforms,
               fragment:m.fragmentShader?.slice(0,220),custom:String(m.onBeforeCompile).slice(0,166),map:m.map?.image?.width,
               count:o.count,vertices:geo.attributes.position?.count,centre:sphere?.center.toArray(),radius:sphere?.radius,
               origin:o.matrixWorld.elements.slice(12,15),id:o.id,mat:m.id}
             changes.push(row)
             last=rgb
          }
          return out
       }
       try{w.disableTreePortal=false;w.lens.picture()}finally{r.renderBufferDirect=direct}
       data.traces.push({where,call,changes,final:read(...where)})
    }
    shots.push(data)
  }
  return {shots,W,H,samples:gl.getParameter(gl.SAMPLES),context:gl.getContextAttributes(),error:gl.getError()}
 })
 results.page=hash(page);results.script=hash(__filename)
 fs.writeFileSync(path,JSON.stringify(results),{flag:'wx'})
 console.log({msaa:results.samples,errors:results.error})
 for(const s of results.shots){
    console.log(s.i,s.k,'changes',s.extra.length,s.spots)
    for(const x of s.traces)console.log(x.where,x.changes.map(k=>[k.id,k.mat,k.drawOrder,k.rgb.join('-'),k.material]))
 }
 assert(!results.error)
 assert(results.shots.slice(0,4).every(a=>a.traces[0].changes.length>0))
},{file:page,mobile:true,width:393,height:852})