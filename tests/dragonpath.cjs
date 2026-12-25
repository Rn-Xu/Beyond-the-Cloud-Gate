const fs=require('node:fs'),assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(()=>{
   const {w,j,tour,blocked}=dev,rig=w.dragonProps,{bones}=rig.body,eye=j.pos.clone()
   let min=1e9,where=[],hits=[],n=0,highest=0
   const pos=j.pos.clone(),q=j.pos.clone(),k=rig.head.quaternion.clone()
   for(let t=0;t<=109;t+=.081){
     rig.pose(t)
     let i=0,raw=90.15+t
     if(raw<111.8){const u=tour(raw);eye.set(u.x,u.y,u.z)}
     for(let b of bones){
       const f=b.position
       let hit=blocked(w,f.x,f.y,f.z)
       if(hit&&t>1.81){n++;if(hits.length<10)hits.push([t.toFixed(2),i,hit.kind,...f.toArray().map(x=>x.toFixed(2))])}
       let d=f.distanceTo(eye)
       if(raw<111.8&&d<min){min=d;where=[raw,i]}
       if(i){
          let prev=bones[i-1]
          highest=Math.max(highest,b.quaternion.angleTo(prev.quaternion))
       }
       i++
     }
   }
   return {min,where,hits,n,highest,bones:bones.length,rows:rig.body.rows}
 })
 console.log(report)
 if(process.argv.includes('--check')){
   assert.ok(report.min>6)
   assert.equal(report.n,0)
   assert.ok(report.highest<.63)
 }
 const snapshots=process.argv.slice(2).filter(n=>Number(n))
 for(let dt of snapshots){
   const jpg=await p.evaluate(dt=>{
    const {w,j}=dev;j.start('play');j.dragon=0;w.arm=w.flight=0
    const {head}=w.dragonProps;w.dragonProps.pose(+dt)
    const p=head.position
    dev.look(31.22,36.5,-87,p.x,p.y,p.z,+dt)
    return document.querySelector('#scene').toDataURL('image/jpeg',.962).split(',')[1]
   },dt)
   fs.writeFileSync('work/'+(process.env.PRE||'balcony')+dt+'.jpg',Buffer.from(jpg,'base64'))
 }
},{width:1104,height:621})
