const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async p=>{
 const values=await p.evaluate(()=>{
  const {j,w,blocked}=dev
  const {castings,postX,pinHeight,beamHeight,clapper,moving,animate,bearing}=w.bellProps
  let out={rail:Infinity,post:Infinity,base:Infinity,player:Infinity,clearance:Infinity,eye:0,bell:0,clapper:0}
  let t0=j.t,axis=moving.position.clone()
  let coll=w.blocks.filter(a=>a.bell),caseBlock=coll[0]
  // Extremal clearance, including relief geometry. Angles are sampled on both sides of the suspension.
  let P=j.pos.clone(),frames=[]
  for(let i=0;i<=540;i++){
    let dt=i/60;animate(dt,0)
    out.eye=Math.max(out.eye,moving.position.distanceTo(axis))
    out.bell=Math.max(out.bell,Math.abs(moving.rotation.z))
    out.clapper=Math.max(out.clapper,Math.abs(clapper.rotation.z))
    if(i%4===0||i<71)frames.push(moving.rotation.z)
  }
  for(let angle of frames){
   const c=Math.cos(angle),s=Math.sin(angle)
   for(let o of Object.values(castings)){
    let arr=o.geometry.attributes.position.array
    for(let i=0;i<arr.length;i+=3){
     let x=arr[i]*c-arr[i+1]*s,y=pinHeight+arr[i]*s+arr[i+1]*c,z=arr[i+2]
     out.rail=Math.min(out.rail,beamHeight-.2155-y)
     out.post=Math.min(out.post,postX-.269-Math.abs(x))
     out.base=Math.min(out.base,y-1.85)
     let z0=caseBlock.rz+.205,x0=caseBlock.rx+.205
     out.player=Math.min(out.player,1-(x/x0)**2-(z/z0)**2)
     out.clearance=Math.min(out.clearance,1.708+z)
    }
   }
  }
  const candidates={}
  for(let walk of [true,false]){
   j.warp(1)
   if(!walk){j.fly=true;j.pos.y=37.41}
   for(let i=0;i<350;i++)j.advance(1/54,{f:1,boost:true})
   const key=walk?'foot':'flying'
   candidates[key]=[j.nearest()?.id,j.pos.toArray(),j.pos.distanceTo(w.nodes[1].pos),blocked(w,...j.pos.toArray(),walk)?.kind]
  }
  return {out,candidates,blocks:coll.length}
 })
 console.log(values)
 for(let k of ['rail','post','base','player','clearance'])assert.ok(values.out[k]>.076,k)
 assert.ok(values.out.eye<1e-6);assert.ok(values.out.bell>.1&&values.out.bell<.1641)
 assert.equal(values.blocks,8)
 for(let [,a] of Object.entries(values.candidates)){
  assert.equal(a[0],1);assert.ok(a[2]>1.386);assert.equal(a[3],undefined)
 }
 if(process.argv.includes('--shots')){
   for(let [name,v] of Object.entries({chest:[0,3.746,1.18],side:[3.44,3.564,-.617],under:[.41,2.768,-.241],back:[-.34,4.604,-5.59],other:[-3.3,4.22,-2.74],close:[0,4.5,.361]})){
    const jpg=await p.evaluate(v=>{
      const {w,j}=dev,{p}=w.bellProps
      w.arm=w.flight=0;j.start('play');w.sky.set(true,0)
      let t=3.45
      w.nodes[1].when=t-.421;j.dragon=-1000
      dev.look(...p.localToWorld(j.pos.clone().set(...v)).toArray(),...w.nodes[1].pos.toArray(),t)
      return document.querySelector('#scene').toDataURL('image/jpeg',.94).split(',')[1]
    },v)
    fs.writeFileSync('work/celestial-'+name+'.jpg',Buffer.from(jpg,'base64'))
   }
 }
},{width:1104,height:621})
