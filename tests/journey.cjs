const fs=require('fs')
const assert=require('node:assert/strict')
const sel=process.argv.slice(2).filter(a=>a!=='--check').map(Number)
require('./browser.cjs')(async p=>{
 const checks=await p.evaluate(()=>{
   const {w,tour,blocked,platform,j}=dev
   const res=[]
   let b0=null,s0=0
   for(let i=0;i<1119;i++){
    let t=i/10,{x,y,z}=tour(t)
    const b=blocked(w,x,y,z)
    if(b!==b0){if(b0)res.push([s0,t,b0.kind,Math.round(b0.x),Math.round(b0.z)]);b0=b;s0=t}
   }
   for(let i=0;i<5;i++){j.warp(i);let {x,y,z}=j.pos;res.push([i,blocked(w,x,y,z)?.kind,platform(w,x,z,y)?.y])}
   j.title();return res
 })
 console.log('Route and spawns',checks)
 if(process.argv.includes('--check')){
   assert.equal(checks.length,5,'Unexpected collision on the guided route')
   for(let [i,kind,h] of checks){assert.ok(!kind,'Spawn '+i+' is obstructed');assert.ok(Number.isFinite(h),'No landing under '+i)}
 }
 for(let t of sel){
  let a=await p.evaluate(t=>{let b=window.dev;const stat=b.go(t);return [stat,document.querySelector('#scene').toDataURL('image/jpeg',.943).split(',')[1]]},t)
  fs.writeFileSync('work/'+(process.env.PRE||'t')+t+'.jpg',Buffer.from(a[1],'base64'))
 }
},{width:parseInt(process.env.W||'1280'),height:parseInt(process.env.H||'720')})

