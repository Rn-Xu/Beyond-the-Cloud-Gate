const assert=require('node:assert/strict'),fs=require('fs')
require('./browser.cjs')(async p=>{
 const r=await p.evaluate(()=>{
   const {w,j,pose,T}=dev,gl=w.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   const a=new Uint8Array(W*H*4),b=new Uint8Array(a.length)
   const record=[]
   function test(id){
      const sample=(off,x)=>{
         w.disablePanels=off
         const {triangles}=w.lens.picture()
         gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,x)
         return triangles
      }
      const before=sample(true,a),after=sample(false,b)
      let max=0,delta=0,pixels=0
      for(let i=0;i<a.length;i+=4){
         const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
         if(d>6)pixels++
         max=Math.max(max,d);delta+=d
      }
      record.push({id,before,after,saved:before-after,max,pixels,avg:delta/W/H})
   }
   j.start('play')
   for(let xyz of [[0,2.232,36.17],[4.81,2.232,36.911],[5.21,4.381,39.622],[4.852,6.132,43.212],[-2.382,6.132,38.729],
       [0,6.132,34.662],[-3.304,2.232,41.981],[1.073,1.65,49.21],[.54,2.204,32.87],[-86,7.65,-55],[89,23.811,-20],[99,27.75,-29.96],[32,34.65,-82]]){
      for(let i=0;i<6;i++){
         pose(...xyz,Math.PI*i/3,[-.054,.359,-.354,.669,-.627,.036][i],7.31,0,0)
         test([xyz,i])
      }
   }
   for(let k of w.lifts){
      for(let i=0;i<k.levels.length;i++){
         const pt=k.p.localToWorld(new T.Vector3(k.X,k.levels[i]+1.65,k.Z))
         pose(...pt.toArray(),-k.p.rotation.y,-.231,7.31,0,0)
         test([k.key,i])
      }
   }
   return {panels:w.panels?.length,record}
 })
 fs.mkdirSync('work/probe',{recursive:true})
 fs.writeFileSync('work/probe/occlusion.json',JSON.stringify(r))
 const {panels,record}=r,bad=record.filter(f=>f.pixels>3),ons=record.filter(f=>f.saved>0)
 console.log({panels,frames:record.length,on:ons.length,avgSaving:Math.round(ons.reduce((n,x)=>n+x.saved,0)/ons.length),
   max:Math.max(...record.map(f=>f.max)),changed:record.reduce((n,f)=>n+f.pixels,0),bad:bad.length,examples:bad.slice(0,2)})
 assert.ok(ons.length>0)
 assert.equal(bad.length,0)
},{width:912,height:513})
