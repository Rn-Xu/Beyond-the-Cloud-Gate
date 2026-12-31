// Independent mesh rays at the actual bank and footsteps through both
// openings. Two earlier failures are fixed camera-space regression cases.
const check=process.argv.includes('--check'),long=process.argv.includes('--long'),mobile=process.argv.includes('--mobile')
const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async p=>{
 const results=await p.evaluate(long=>{
    const {j,w,T,platform,blocked,draw}=dev
    j.start('play');j.warp(2);draw()
    const stones=w.waterMargins,ray=new T.Raycaster()
    const p=new T.Vector3(),down=new T.Vector3(0,-1,0)
    const q={stones:stones.length,triangles:0,hits:0,error:0,stand:0,over:0,slope:0,entries:[],fail:[],stoneSamples:[],exit:[]}
    const n=long?19:9
    w.scene.updateMatrixWorld(true)
    for(const o of stones){
       const box=new T.Box3().setFromObject(o)
       const centre=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
       const count=o.geometry.index.count/3;q.triangles+=count
       const r={name:o.name,hits:0,stand:0,covered:0,worst:0}
       for(let x=-n;x<=n;x++)for(let z=-n;z<=n;z++){
          const X=centre.x+size.x*x/(n*2),Z=centre.z+size.z*z/(n*2)
          ray.set(p.set(X,9,Z),down)
          const hit=ray.intersectObject(o,false)[0]
          if(!hit)continue
          if(hit.face.normal.y<.56){q.slope++;continue}
          // A neighbour, step or a taller root can cover the same point.
          const h=platform(w,X,Z,hit.point.y+.01)
          if(h?.y>hit.point.y+.0003){r.covered++;q.over++;continue}
          if(hit.point.y<5.824)continue
          const err=h?Math.abs(hit.point.y-h.y):1
          if(err>r.worst)r.worst=err
          if(err>q.error){q.error=err;q.where=[o.name,X,Z,hit.point.y,h?.y]}
          r.hits++;q.hits++
          if(!blocked(w,X,hit.point.y+1.65,Z,true)){q.stand++;r.stand++}
       }
       q.stoneSamples.push(r)
       if(r.hits<1)q.fail.push(r)
    }
    if(q.error>.00036)q.fail.push('support')
    for(let d of [-1,1]){
       const r={side:d,hits:0,samples:0,maxRise:0,first:null,ends:[]}
       for(let row of [-.162,0,.152]){
          let prev=null
          for(let x=2.162;x<4.742;x+=.0123){
             const X=-86+x*d,Z=-54+4.178+row
             const h=platform(w,X,Z,6.681)
             const y=h?.y
             const hit=blocked(w,X,y+1.65,Z,true)
             r.samples++
             if(!h||hit){
                if(!r.first)r.first=[X,y,Z,hit?.kind]
                r.hits++
             }
             if(prev!==null)r.maxRise=Math.max(r.maxRise,Math.abs(y-prev))
             prev=y
          }
          r.ends.push(prev)
       }
       if(r.hits||r.maxRise>.293)q.fail.push(r)
       q.entries.push(r)
       for(let x of [3.73,4.105,4.227]){
          const X=-86+x*d,Z=-54+4.178,h=platform(w,X,Z,6.681),hit=blocked(w,X,h.y+1.65,Z,true)
          q.exit.push([x*d,h.y,hit?.kind||'clear'])
          if(hit)q.fail.push('exit '+x*d)
       }
    }
    return q
 },long)
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/waterline'+(mobile?'-m':'')+'.json',JSON.stringify(results,null,2))
 console.log({...results,stoneSamples:undefined,error:results.error*1000+'mm'})
 if(check)assert.deepEqual(results.fail,[])
},{mobile,width:mobile?412:1365,height:mobile?869:768})
