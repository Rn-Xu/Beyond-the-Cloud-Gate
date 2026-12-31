'use strict'
// Diagnostic controls only. Never use the alternate material settings for
// original screenshots or release tests. Compare only repeats of one mode.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const name=process.argv.find(k=>k.startsWith('--label='))?.slice(8)
const file=process.env.LAB_FILE||'work/lab.html',hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
assert(/^[a-z0-9_-]+$/i.test(name))
const out='work/reports/'+name+'.json'
fs.mkdirSync('work/reports',{recursive:true});assert(!fs.existsSync(out))
require('./browser.cjs')(async p=>{
 const results=await p.evaluate(()=>{
   const {w,j,pose,T}=dev,r=w.renderer,s=w.stag.s.bore,gl=r.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   const shots=[[3,1,176,500],[6,22,262,529],[11,0,75,278],[4,21,244,615],[11,21,360,401]]
   const sites={3:[-1.117,-.181,1.803],4:[2.41,.344,1.795],6:[1.374,1.956,3.516],11:[-.073,-1.458,1.751]}
   const buffers=Array.from({length:2},()=>new Uint8Array(W*H*4)),direct=r.renderBufferDirect
   const target=n=>{
     const t=new T.WebGLRenderTarget(W,H,{samples:n});t.texture.colorSpace=r.outputColorSpace
     return t
   }
   const rt=[target(0),target(4)]
   const modes=['base','opaque','particlesOff','cloudOff','noDepth','ms4','ms0','finish','baseEnd']
   let list=[]
   j.start('play')
   try{
   for(const [i,k,a,b] of shots){
      const [x,z,y]=sites[i],yaw=2*Math.PI*k/24+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
      for(const mode of modes){
         w.disableTreePortal=false
         pose(s.x+x,s.y+y,s.z+z,yaw,pitch,9.047,0,0)
         const skip=mode==='opaque',behind=mode==='noDepth'
         if(skip||behind||mode==='particlesOff'||mode==='cloudOff')r.renderBufferDirect=function(camera,scene,geo,m,o,group){
            if(camera!==w.eye||!m.transparent)return direct.apply(this,arguments)
            if(skip)return
            if(mode==='particlesOff'&&(o.isPoints||o.isSprite))return
            if(mode==='cloudOff'&&m.uniforms&&(m.uniforms.cloudViewer||m.uniforms.front))return
            const test=m.depthTest
            if(behind)m.depthTest=false
            try{return direct.apply(this,arguments)}finally{m.depthTest=test}
         }
         const t=mode==='ms4'?rt[1]:mode==='ms0'?rt[0]:null
         const colors=new Map(),changes=[],addresses=new Set()
         r.setRenderTarget(t)
         const n=32
         for(let pass=0;pass<n;pass++){
            w.disableTreePortal=pass>15
            const [v,prior]=buffers
            w.lens.picture()
            if(mode==='finish')gl.finish()
            if(t)r.readRenderTargetPixels(t,0,0,W,H,v)
            else gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,v)
            const id=((H-b-1)*W+a)*4,key=v.slice(id,id+3).join('-')
            colors.set(key,(colors.get(key)||0)+1)
            let count=0,peak=0
            if(pass)for(let h=0;h<v.length;h+=4){
               const diff=Math.max(Math.abs(v[h]-prior[h]),Math.abs(v[h+1]-prior[h+1]),Math.abs(v[h+2]-prior[h+2]))
               if(diff>2){addresses.add(h);count++;peak=Math.max(peak,diff)}
            }
            if(count)changes.push([pass,count,peak])
            buffers.reverse()
         }
         const error=gl.getError()
         if(error)throw Error('WebGL '+error+' '+mode)
         r.renderBufferDirect=direct
         r.setRenderTarget(null)
         list.push({i,k,a,b,mode,n,colors:[...colors],extra:addresses.size,changes})
      }
   }
   }finally{r.setRenderTarget(null);r.renderBufferDirect=direct;for(const t of rt)t.dispose()}
   return {shots,modes,list,W,H}
 })
 results.page=hash(file);results.script=hash(__filename)
 fs.writeFileSync(out,JSON.stringify(results),{flag:'wx'})
 for(let k of results.modes){
    const a=results.list.filter(q=>q.mode===k)
    console.log(k,'changing pixels',a.map(t=>t.extra),'changes',a.map(t=>t.changes.length))
 }
 assert(results.list.length===results.modes.length*5)
},{file,mobile:true,width:393,height:852})
