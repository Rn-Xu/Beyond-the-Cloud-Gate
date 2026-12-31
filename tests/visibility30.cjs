const assert=require('node:assert/strict')
const fs=require('node:fs')
const mobile=process.argv.includes('--mobile')
const width=mobile?920:1920,height=mobile?432:1080
require('./browser.cjs')(async p=>{
 const q=await p.evaluate(async()=>{
    const {j,w,pose,platform,T}=dev
    j.start('play')
    j.warp(0);j.fly=false;w.sky.set(false,0)
const viewT=6
w.movingParts?.forEach(m=>m.update(new T.Vector3(-.89,1.65,3.968),0,true))
pose(-.89,1.65,3.968,Math.atan2(1.91,59.968),Math.atan2(4.35,Math.hypot(1.91,59.968)),viewT,0,0)
const {scene,eye}=w
const groups=o=>o?[o.name||o.type,...groups(o.parent)]:[]

    const motes=scene.getObjectByName('借形诀 · 入微')
    const gl=w.renderer.getContext(),p=new Uint8Array(4),read=(x,y)=>{gl.readPixels(Math.floor(gl.drawingBufferWidth*x),Math.floor(gl.drawingBufferHeight*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p]}
    const at=read(.597,.119),photo=w.renderer.domElement.toDataURL('image/jpeg',.975).split(',')[1]
    const faults=new Set(),stack=new Set(),identity=new T.Matrix4,newMat=new T.Matrix4
    const travel=[[-.89,1.65,3.968],[0,1.65,40],[-84,27,97],[27,9.65,-176],[91.9,13.3,35.341],[32,34.65,-91],[-86,7.65,-54],[89,23.65,-30],[89,54,99],[0,22,11],[0,1.65,6]]
    for(let [x,y,z] of travel){
       pose(x,y,z,0,0,viewT,0,0)
       scene.traverse(o=>{
          if(typeof o.visible!=='boolean')faults.add([groups(o).join('/'),String(o.visible)].join(' '))
       })
       scene.traverseVisible(o=>{
          if(o.isInstancedMesh&&o.count>=4&&o.geometry?.type==='OctahedronGeometry'){
             let duplicate=0
             for(let i=0;i<o.count;i++){o.getMatrixAt(i,newMat);if(newMat.equals(identity))duplicate++}
             if(duplicate>2)stack.add(o.id+':'+duplicate)
          }
       })
    }
    return {photo,at,visible:motes?.visible,invalid:[...faults],stacked:[...stack],samples:travel.length}
 })
 fs.mkdirSync('work/review/visibility',{recursive:true})
 fs.writeFileSync('work/review/visibility/view'+(mobile?'m':'')+'.jpg',Buffer.from(q.photo,'base64'))
 delete q.photo
 console.log(q)
 if(process.argv.includes('--check')){
   assert.equal(q.visible,false)
   assert.deepEqual(q.invalid,[])
   assert.deepEqual(q.stacked,[])
   if(!mobile)assert.ok(Math.min(...q.at.slice(0,3))<200)
 }
},{width,height,mobile})
