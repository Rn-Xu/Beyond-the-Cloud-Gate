const fs=require('node:fs'),assert=require('node:assert/strict')
const out='work/'+(process.env.PRE||'layout/')
fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async p=>{
 const audit=await p.evaluate(()=>dev.w.layout)
 fs.writeFileSync(out+'plans.json',JSON.stringify(audit))
 let problems=[]
 for(let {structures,features,site} of audit){
    for(let i=0;i<structures.length;i++){
       const a=structures[i]
       for(let j=0;j<i;j++){
          const b=structures[j]
          // A hall and its own upper tiers deliberately share a centre.
          if(Math.hypot(a.x-b.x,a.z-b.z)<.01)continue
          const clearance=Math.max(Math.abs(a.x-b.x)-a.w-b.w,Math.abs(a.z-b.z)-a.d-b.d,a.y-b.y-b.h,b.y-a.y-a.h)
          if(clearance<.085)problems.push('['+site+'] '+a.kind+' / '+b.kind+' at '+a.x+', '+b.x+' gap '+clearance.toFixed(3))
       }
    }
    for(let f of features){
       const margin=f.type==='crown'||f.type==='grove'?.167:.048
       for(let {kind,x,y,z,w,d,h} of structures){
        const gapX=Math.max(x-w-f.maxX,f.minX-x-w),gapZ=Math.max(z-d-f.maxZ,f.minZ-z-d)
        const gapY=Math.max(y-f.maxY,f.minY-y-h)
        let gap=Math.max(gapX,gapZ,gapY)
        if(gap>=margin)continue
        const name='['+site+'] '+[kind,x.toFixed(1),z.toFixed(1)].join(' ')+' / '+f.type+' '+f.seed+' at '+[f.x,f.y,f.z].map(n=>n.toFixed(1)).join(',')+' gap '+gap.toFixed(3)
        problems.push(name)
       }
    }
    console.log('Site',site,structures.length,'zones,',features.length,'features')
 }
 console.log(problems.length,'overlapping bounds')
 fs.writeFileSync(out+'issues.txt',problems.join('\n'))
 if(process.argv.includes('--check'))assert.deepEqual(problems,[])
 if(process.argv.includes('--views')){
  const viewpoints={
   garden:[-86,33,-51,-86,6,-54],
   peach:[-67,13,-54,-86,7,-55],
   pavilion:[-72,8.67,-48,-74,8,-55.29],
   bridge:[-85.67,8.42,-46,-86,7.38,-55.32],
   lotus:[-82.071,8.25,-54.84,-86,7.434,-55.32],
   back:[-93,11,-65.42,-78,8.21,-53.53],
   sky:[89,51,-27,89,23,-30],
   sanctuary:[27,34,-174,27,9,-176],
   blade:[30,11,-169,27,11.6,-176],
   study:[0,22,7,0,1,5],
   gate:[31.8,30,-44,32,22,-90],
   court:[32,66,-87,32,35,-91]
  }
  for(let [name,view] of Object.entries(viewpoints)){
    const jpg=await p.evaluate(view=>{
      const {w,j}=dev
      j.start('play');j.arm=j.flight=w.arm=w.flight=0
      w.portrait=true
      dev.look(...view,43.22)
      return document.querySelector('#scene').toDataURL('image/jpeg',.962).split(',')[1]
    },view)
    fs.writeFileSync(out+name+'.jpg',Buffer.from(jpg,'base64'))
  }
 }
},{width:1072,height:603})
