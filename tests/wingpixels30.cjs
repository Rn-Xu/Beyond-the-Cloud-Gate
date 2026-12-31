// Optional validation used in its own untimed run. Render the same world,
// simulation time, camera and LOD twice. The reference keeps all fin meshes,
// even outside the view. Compare uncompressed RGBA before another frame.
'use strict'
module.exports=async page=>page.evaluate(()=>{
 const {w}=dev,original=w.trimScenery,gl=w.renderer.getContext()
 const parts=w.fins.flatMap(f=>f.walk)
 let reference=false,hidden=0,full=0,base,other
 const log={w:0,h:0,frames:0,compared:0,hidden:0,avoided:0,pixels:0,errors:[]}
 w.trimScenery=()=>{
    original()
    hidden=0;full=0
    for(const o of parts)if(!o.visible){
       hidden++
       full+=o.geometry.index.count/3
       if(reference)o.visible=true
    }
 }
 window.finPixels=log
 window.verifyFins=key=>{
    log.frames++
    if(!hidden)return
    const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
    if(!base||W*H!==base.length){
       base=new Uint32Array(W*H);other=new Uint32Array(W*H)
    }
    log.w=W;log.h=H;log.hidden+=hidden;log.avoided+=full
    const read=a=>gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(a.buffer))
    read(base)
    const visible=parts.map(o=>o.visible)
    reference=true
    try{w.lens.picture();read(other)}
    finally{
       reference=false
       parts.forEach((o,i)=>{o.visible=visible[i]})
    }
    let first=-1,n=0,nonzero=false
    for(let i=0;i<base.length;i++){
       if(base[i]&16777215)nonzero=true
       if(base[i]!==other[i]){if(first===-1)first=i;n++}
    }
    const error=gl.getError()
    if(!nonzero||n||error)log.errors.push({key,n,first,nonzero,error})
    log.compared++;log.pixels+=base.length
 }
})
