const fs=require('node:fs'),assert=require('node:assert/strict')
const direct=process.argv.includes('--inspect')
require('./browser.cjs')(async page=>{
 const report=await page.evaluate(direct=>{
   const {w,T,j}=dev
   const issues=[],canopyConflicts={},pins=[],normal=new T.Vector3(),box=new T.Box3(),pt=new T.Vector3()
   let clearance=99,checks=0
   for(const {o,buds,site} of w.peachSites){
      for(const {at,base,k} of buds){
         const reach=1.224*k
         for(const q of site.structures){
            const d=Math.max(Math.abs(at.x-q.x)-q.w,Math.abs(at.z-q.z)-q.d,q.y-at.y,at.y-q.y-q.h)-reach
            if(d<.047)issues.push([site.site,q.kind,q.x,d])
            clearance=Math.min(clearance,d);checks++
         }
         for(const l of site.lamps||[]){
            const d=Math.max(Math.hypot(l.x-at.x,l.z-at.z)-l.r,l.low-at.y,at.y-l.high)-reach
            if(d<.027)issues.push([site.site,'lamp',l.x,l.z,d,at.toArray()])
            clearance=Math.min(clearance,d);checks++
         }
         if(site.site===2){
           const world=at.clone().applyMatrix4(o.parent.matrixWorld)
           const facing=normal.set(0,0,1).transformDirection(base).transformDirection(o.parent.matrixWorld)
           pins.push({k,at:world.toArray(),normal:facing.toArray()})
         }
      }
   }
   // Conservative all-time boxes. Original combined wind amplitudes are
   // 0.046 + 0.066. Peach weight is 0.419, and vertical sway is x 0.18.
   let roofs=0,lamps=0,branches=0,canopy=Infinity,lampClear=Infinity
   const marginX=(.046+.066)*.419,marginY=marginX*.18
   const tri=new T.Triangle(new T.Vector3(),new T.Vector3(),new T.Vector3())
   for(const {o,site} of w.groveMeshes){
      const g=o.geometry,pos=g.attributes.position,index=g.index.array
      for(const tree of site.trees||[]){
         if(!tree.peach)continue
         branches++
         for(let i=tree.petalStart;i<tree.petalEnd;i+=3){
            tri.a.fromBufferAttribute(pos,index[i])
            tri.b.fromBufferAttribute(pos,index[i+1])
            tri.c.fromBufferAttribute(pos,index[i+2])
            box.setFromPoints([tri.a,tri.b,tri.c])
            const l=box.min,r=box.max
            for(const q of site.structures){
              const gap=Math.max(q.x-q.w-r.x-marginX,l.x-q.x-q.w-marginX,q.z-q.d-r.z,l.z-q.z-q.d,q.y-r.y-marginY,l.y-q.y-q.h-marginY)
              canopy=Math.min(canopy,gap);roofs++
              if(gap<.087&&issues.length<24)issues.push([site.site,tree.seed,'roof',q.kind,gap])
            }
            for(const q of site.lamps||[]){
              const dx=Math.max(0,q.x-r.x-marginX,l.x-q.x-marginX),dz=Math.max(0,q.z-r.z,l.z-q.z)
              const gap=Math.max(Math.sqrt(dx*dx+dz*dz)-q.r,q.low-r.y-marginY,l.y-q.high-marginY)
              lamps++;lampClear=Math.min(lampClear,gap)
              if(gap<.038){
                  const key=[site.site,tree.seed,+q.x.toFixed(3),+q.z.toFixed(3)].join(',')
                  const item=canopyConflicts[key]??={margin:Infinity,tests:0,minX:1e5,maxX:-1e5,minZ:1e5,maxZ:-1e5}
                  item.margin=Math.min(item.margin,gap);item.tests++
                  item.minX=Math.min(item.minX,l.x);item.maxX=Math.max(item.maxX,r.x)
                  item.minZ=Math.min(item.minZ,l.z);item.maxZ=Math.max(item.maxZ,r.z)
              }
            }
         }
      }
   }
   for(const [key,x] of Object.entries(canopyConflicts))issues.push([key,x])
   const hits=[]
   if(direct){
     const row=w.layout.find(o=>o.site===2),surface=w.masonry[row.mesh],g=surface.geometry,attr=g.attributes.position,starts=g.partStarts
     const p=new T.Raycaster()
     w.eye.fov=59;w.eye.updateProjectionMatrix();w.arm=w.flight=0
     j.start('play');dev.look(-87.313,8.177,-60.64,-88.51,11.041,-64.58,12.41)
     const vec=(i)=>new T.Vector3().fromBufferAttribute(attr,i)
     for(const [u,v] of [[856,757],[912,720],[789,737],[1014,760],[988,832]]){
        p.setFromCamera({x:u/960-1,y:1-v/540},w.eye)
        const q=p.intersectObject(surface,false)[0]
        if(!q)continue
        const id=g.index.array[q.faceIndex*3],k=starts.findIndex(i=>i>id)-1,first=starts[k],last=starts[k+1]
        const owner=row.trees.find(t=>q.faceIndex*3>=t.start&&q.faceIndex*3<t.end)
        box.makeEmpty()
        for(let i=first;i<last;i++)box.expandByPoint(vec(i))
        const short=p=>p.toArray().map(x=>+x.toFixed(3))
        hits.push({u,v,tree:owner?.seed,k,offset:id-first,count:last-first,first:short(vec(first)),last:short(vec(last-1)),hit:short(q.point),box:[short(box.min),short(box.max)]})
     }
   }
   return {flowers:w.peachSites.reduce((n,o)=>n+o.buds.length,0),checks,clearance,roofs,lamps,branches,canopy,lampClear,issues,hits,pins}
 },direct)
 fs.writeFileSync('work/remaster/peachfit'+(process.argv.includes('--compact')?'-compact':'')+'.json',JSON.stringify(report))
 console.log('Blossoms',report.flowers,'checks',report.checks,'minimum clearance',report.clearance,'conflicts',report.issues.length)
 console.log('Trees',report.branches,'roof tests',report.roofs,'margin',report.canopy,'lamp tests',report.lamps,'margin',report.lampClear)
 console.log(JSON.stringify(report.issues.slice(0,6)))
 if(direct)console.log(JSON.stringify(report.hits))
 if(process.argv.includes('--check')){assert(report.flowers>1000&&report.branches>17&&report.roofs>0&&report.lamps>0);assert.deepEqual(report.issues,[])}
},{width:1280,height:720,file:process.env.REVIEW_BUILD||process.env.LAB_FILE||'work/lab.html',mobile:process.argv.includes('--compact')})
