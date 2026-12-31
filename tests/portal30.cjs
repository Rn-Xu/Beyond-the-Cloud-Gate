// Exact A/B on the same frame. Stop only the portal, not the frustum or
// the local shadow map. Test from both jambs as well as the centre.
const fs=require('fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const file='work/probe/portal'+(mobile?'-m':'')+'.json'
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(long=>{
   const {w,j,pose}=dev,here=w.stag.s.bore
   const gl=w.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   const a=new Uint8Array(4*W*H),b=new Uint8Array(a.length)
   j.start('play')
   const read=(off,buf)=>{
      w.disableTreePortal=off
      const {triangles,calls}=w.lens.picture()
      gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      return [triangles,calls]
   }
   let saves=0,total=0,delta=0,bad=0,peak=0,shots=[]
   for(let [i,site] of [[.021,.031,1.88],[.916,-1.981,1.89],[-.677,2.17,1.734],[-1.117,-.181,1.803],[2.41,.344,1.795],[-2.51,-.254,1.812],
     [1.374,1.956,3.516],[-.432,-2.127,4.434],[1.613,-1.734,.876],[1.726,1.72,2.433],[1.679,-1.424,5.193],[-.073,-1.458,1.751]].entries()){
      const [x,z,y]=site
      for(let k=0;k<(long?24:8);k++){
         const yaw=2*Math.PI*k/(long?24:8)+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
         pose(here.x+x,here.y+y,here.z+z,yaw,pitch,9.047,0,0)
         const before=read(true,a),after=read(false,b)
         let max=0,diff=0
         for(let index=0;index<a.length;index+=4){
            const d=Math.max(Math.abs(a[index]-b[index]),Math.abs(a[index+1]-b[index+1]),Math.abs(a[index+2]-b[index+2]))
            if(d>2)diff++
            if(d>max)max=d
         }
         saves+=before[0]-after[0]
         total+=before[0]
         if(diff)bad++
         delta+=diff
         peak=Math.max(peak,max)
         shots.push({i,k,yaw,pitch,before,after,max,diff})
      }
   }
   return {saves,total,bad,delta,peak,shots}
 },long)
 fs.mkdirSync('work/probe',{recursive:true})
 fs.writeFileSync(file,JSON.stringify(data))
 const {shots,...head}=data
 console.log({...head,frames:shots.length,examples:shots.filter(t=>t.diff>0).slice(0,3)})
 assert(head.saves>0)
 assert.equal(head.bad,0)
},{mobile,width:mobile?393:976,height:mobile?852:549})
