const assert=require('node:assert/strict')
require('./browser.cjs')(async page=>{
 const result=await page.evaluate(()=>{
  const {w,T,platform,blocked}=dev,issues=[]
  const ray=new T.Ray(),A=new T.Vector3(),B=A.clone(),C=A.clone(),P=A.clone(),Q=A.clone()
  const triangle=new T.Triangle(A,B,C)
  let count=0,pairs=0,treads=0,worst=0,rockRays=0
  for(const row of w.layout){
    if(!row.trees)continue
    const g=w.masonry[row.mesh].geometry,i=g.index.array,v=g.attributes.position.array
    function point(k){return i[k]*3}
    const read=k=>{A.fromArray(v,point(k));B.fromArray(v,point(k+1));C.fromArray(v,point(k+2))}
    for(const {x,y,z,H,start,end,seed} of row.trees){
      count++
      let best=-Infinity
      ray.set(P.set(x,y+.32*H,z),Q.set(0,-1,0))
      for(let k=0;k<i.length;k+=3){
         if(k>=start&&k<end)continue
         const a=point(k),b=point(k+1),c=point(k+2)
         if(x<Math.min(v[a],v[b],v[c])||x>Math.max(v[a],v[b],v[c]))continue
         if(z<Math.min(v[a+2],v[b+2],v[c+2])||z>Math.max(v[a+2],v[b+2],v[c+2]))continue
         read(k)
         if(ray.intersectTriangle(A,B,C,false,P))best=Math.max(best,P.y)
      }
      const delta=y-best
      if(delta>.051*H||delta<-.255*H)issues.push([row.site,seed,'root clearance',+delta.toFixed(3),x,z])
      // A trunk hidden inside a tall column cannot be diagnosed by a
      // downward probe from its lower third. Look down from above the whole
      // crag, checking the centre and four points on the edge of the root.
      for(const f of row.features){
         if(f.type!=='rock'||f.maxY<y+.12*H||x<f.minX-.044*H||x>f.maxX+.044*H||
            z<f.minZ-.044*H||z>f.maxZ+.044*H)continue
         let highest=-Infinity
         for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
            ray.set(P.set(x+dx*H*.043,f.maxY+.612,z+dz*H*.043),Q.set(0,-1,0));rockRays++
            for(let k=f.start;k<f.end;k+=3){
               read(k)
               if(ray.intersectTriangle(A,B,C,false,P))highest=Math.max(highest,P.y)
            }
         }
         if(highest>y+.183*H)issues.push([row.site,seed,'buried trunk',f.seed,+(highest-y).toFixed(3),+x.toFixed(1),+z.toFixed(1)])
      }
      for(const lamp of row.lamps||[]){
        if(Math.hypot(lamp.x-x,lamp.z-z)>H+.49)continue
        pairs++
        let gap=99
        for(let k=start;k<end;k+=3){
          read(k)
          const min=Math.min(A.y,B.y,C.y),max=Math.max(A.y,B.y,C.y)
          if(max<lamp.low-.03||min>lamp.high+.03)continue
          for(let h=lamp.low;h<lamp.high+.04;h+=.092){
            P.set(lamp.x,h,lamp.z)
            const c=triangle.closestPointToPoint(P,Q)
            gap=Math.min(gap,Q.distanceTo(P)-lamp.r)
          }
        }
        if(gap<.042)issues.push([row.site,seed,'lantern',+gap.toFixed(3),lamp.x,lamp.z])
      }
    }
  }
  for(let arm of [0,-1,1]){
    const L=arm?6.619:10.43
    for(let m=0;m<=400;m++){
     const u=m/400
     const x=-86+arm*(2.863+L*u),z=-54+(arm?-1.316:1.542+L*u)
     const h=6+.289*(1-u)+(arm?.134:.051)*u+(arm?.458:.667)*Math.sin(Math.PI*u)
     const f=platform(w,x,z,h+.14)
     const diff=Math.abs(h-(f?.y??0))
     worst=Math.max(worst,diff);treads++
     if(diff>.0045||blocked(w,x,h+1.65,z,true)){
       issues.push([arm,m,'bridge',diff,blocked(w,x,h+1.65,z,true)]);break
     }
    }
  }
  return {trees:count,pairs,treads,worst,rockRays,issues}
 })
 console.log(result)
 if(process.argv.includes('--check')){
   assert(result.trees>55&&result.pairs>20)
   assert.deepEqual(result.issues,[])
 }
},{width:640,height:360})
