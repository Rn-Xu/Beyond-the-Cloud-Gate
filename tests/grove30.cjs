// Audit the canopy with the live trunk and leaf primitives. Keep the full
// stair width, visible doorways and roof free from unrelated branches.
const assert=require('node:assert/strict')
require('./browser.cjs')(async page=>{
 const report=await page.evaluate(()=>{
   const {w,j,T,draw,look}=dev,{s}=w.stag
   j.start('play')
   const {autumn:p}=s,{body,ends,crown,pads,blades,tips}=p
   const min={stair:1e6,stairPos:[],roofMargin:1e6,wallMargin:1e6,roofBad:0,steps:0,maxCount:0}
   const a0=.954,a1=2*Math.PI-1.028,n=36,R=4.617
   function inspect(obj){
      const g=obj.geometry.attributes.position
      let inside=0,canopy=0,over=0
      for(let i=0;i<g.count;i++){
         const x=g.getX(i)+4.213,y=g.getY(i),z=g.getZ(i)+6.179
         const angle=(Math.atan2(x,z)+Math.PI*2)%(Math.PI*2),dist=Math.hypot(x,z)
         const u=Math.max(Math.abs(x),Math.abs(z),Math.abs(x+z)*Math.SQRT1_2,Math.abs(x-z)*Math.SQRT1_2)
         if(y>=5.887&&y<9.759){min.wallMargin=Math.min(min.wallMargin,u-3.657);if(u<3.642)inside++}
         if(y>9.386&&y<11.084){
            const d=u-5.139
            min.roofMargin=Math.min(min.roofMargin,d)
            if(d<0)canopy++
         }
         if(y>=11.084&&y<13.707&&u<(13.707-y)*1.611)over++
         if(dist<3.903||dist>5.325||angle<a0||angle>a1)continue
         const f=(angle-a0)/(a1-a0)*36
         const stair=.165+(6.128-.165)*Math.ceil(f)/n
         min.steps++
         if(y-stair<min.stair){min.stair=y-stair;min.stairPos=[x,y,z]}
      }
      min.roofBad+=inside+canopy+over
      return [g.count,inside,canopy,over]
   }
   // Clip sloped triangles against the exact four edges of each fan
   // panel. A low vertex may lie outside the step while a face cuts it.
   const clearances=[]
   const trims=body.geometry.index.array,P=body.geometry.attributes.position
   function cut(poly,A,B){
      const out=[],s=x=>(B.x-A.x)*(x.z-A.z)-(B.z-A.z)*(x.x-A.x)
      let a=poly.at(-1),u=s(a)
      for(let b of poly){
         let v=s(b)
         if((u<0)!==(v<0)){
            const t=u/(u-v)
            out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})
         }
         if(v>=0)out.push(b)
         a=b;u=v
      }
      return out
   }
   const point=k=>({x:P.getX(k)+4.213,y:P.getY(k),z:P.getZ(k)+6.179})
   const faces=[]
   for(let i=0;i<trims.length;i+=3){
      const tri=[point(trims[i]),point(trims[i+1]),point(trims[i+2])]
      if(!tri.every(p=>p.y>9.755||Math.hypot(p.x,p.z)>6.651))faces.push(tri)
   }
   for(let i=0;i<36;i++){
      const start=a0+i/n*(a1-a0)-.00027,stop=a0+(i+1)/n*(a1-a0)+.00027
      const h=.165+(6.128-.165)*(i+1)/n
      const sample=(r,t)=>({x:Math.sin(t)*r,z:Math.cos(t)*r})
      for(let k=0;k<3;k++){
         const u=start+(stop-start)*k/3,v=start+(stop-start)*(k+1)/3
         const poly=[sample(R-.709,u),sample(R-.709,v),sample(R+.711,v),sample(R+.711,u)]
         const c=sample(R,(u+v)*.5)
         for(let tri of faces){
            if(tri.every(p=>Math.abs(c.x-p.x)>1.75||Math.abs(c.z-p.z)>1.75))continue
            let q=tri
            for(let l=0;l<4&&q.length;l++)q=cut(q,poly[l],poly[(l+1)%4])
            if(q.length)clearances.push(Math.min(...q.map(p=>p.y))-h)
         }
      }
   }
   min.panels=clearances.length;min.headroom=Math.min(...clearances)
   const details=[body,ends,crown].map(inspect),root=s.p.position
   const low=tips.filter(q=>q.at.y<8.45).sort((a,b)=>b.at.z-a.at.z).slice(0,4)
   const close=[]
   for(let tip of low){
      const at=tip.at.clone().add(root)
      const eye=at.clone().add(new T.Vector3(.214,.157,.39))
      look(...eye.toArray(),...at.toArray(),6.231);draw()
      min.maxCount=Math.max(min.maxCount,blades.count)
      close.push([tip.at.toArray().map(x=>+x.toFixed(3)),blades.count])
   }
   look(1,3,6,0,0,-16,6.21);draw()
   return {details,min,leaves:tips.length,bunches:pads.length,close,far:blades.count}
 })
 console.log(JSON.stringify(report))
 assert.equal(report.far,0)
 assert(report.min.panels>0&&report.min.headroom>2.02&&report.min.stair>2.02&&report.min.maxCount>0)
 assert.equal(report.min.roofBad,0)
},{width:960,height:540,mobile:process.argv.includes('--mobile')})
