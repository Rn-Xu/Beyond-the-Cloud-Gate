// Reconstruct each bilinear patch from the actual instanced buffers and
// compare its four edges with the roof prescription in local metres.
const mobile=process.argv.includes('--mobile'),assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const r=await p.evaluate(()=>{
   const {T,w}=dev,{lots}=w.kilnRoof
   const results=[],M=new T.Matrix4(),v=new T.Vector3(),h=new T.Vector3(),part=new T.Matrix4()
   let worst=0,seams=0,checks=0,bad=0,upper=0,ends=0,tris=0,cells=0,petals=0,hits=0,det=1000,frontGap=0
   const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
   for(const {bed,meshes,box,n,m,fitting,side,ends:ornaments} of lots){
      const {F,width,extent}=fitting,span=(extent[1]-extent[0])/n
      const K=meshes[0].attributes.warpK
      let count=0,dripGap=0
      for(let j=0;j<m;j++){
         const t0=j/m,t1=(j+1)/m,[a0,a1]=width(t0),[b0,b1]=width(t1)
         for(let i=0;i<n;i++){
            const q=extent[0]+span*i,z=extent[0]+span*(i+1)
            const x=clamp(q,a0,a1),y=clamp(z,a0,a1)
            if(y-x<.0011)continue
            const A=F(x,t0),B=F(y,t0),C=F(clamp(z,b0,b1),t1),D=F(clamp(q,b0,b1),t1)
            bed.getMatrixAt(count,M)
            det=Math.min(det,M.determinant())
            const X=K.getX(count),Y=K.getY(count),Z=K.getZ(count)
            for(let u of [0,.5,1])for(let t of [0,.5,1]){
               v.set(u+u*t*X,u*t*Y,-t+u*t*Z).applyMatrix4(M)
               for(let k=0;k<3;k++){
                 const target=(1-t)*((1-u)*A[k]+u*B[k])+t*((1-u)*D[k]+u*C[k])
                 worst=Math.max(worst,Math.abs(v.getComponent(k)-target))
               }
               v.applyMatrix4(bed.matrixWorld)
               if(!box.containsPoint(v))bad++
               checks++
            }
            if(j===0){
               const [discs,drips]=ornaments
               drips.getMatrixAt(i,part)
               v.set(-.146,0,0).applyMatrix4(part)
               h.set(.146,0,0).applyMatrix4(part)
               dripGap=Math.max(dripGap,v.distanceTo(new T.Vector3(...A)),h.distanceTo(new T.Vector3(...B)))
               ends++
            }
            count++
         }
      }
      if(count!==bed.count||n!==ornaments[1].count||n-1!==ornaments[0].count)bad++
      const levels=meshes.map(g=>g.index.count/3)
      if(!levels.every((v,k)=>!k||v<levels[k-1]))bad++
      for(const g of meshes){
         const {position,normal}=g.attributes
         for(let i=0;i<position.count;i++){
            h.fromBufferAttribute(normal,i)
            if(!Number.isFinite(h.lengthSq())||h.lengthSq()<.5)bad++
            upper=Math.max(upper,position.getY(i))
            if(g===meshes.at(-1))continue
            const u=position.getX(i),t=-position.getZ(i)
            if(u<1e-6||t<1e-6){
               let gap=1e4
               for(let k=0;k<position.count;k++){
                  const x=position.getX(k),y=position.getY(k),z=-position.getZ(k)
                  if(t<1e-6&&Math.abs(z-1)<1e-6&&Math.abs(u-x)<1e-6||
                     u<1e-6&&Math.abs(x-1)<1e-6&&Math.abs(t-z)<1e-6)gap=Math.min(gap,Math.abs(position.getY(i)-y))
               }
               if(gap>.0001)seams++
            }
         }
      }
      frontGap=Math.max(frontGap,dripGap)
      const name=bed.parent.name
      const set=results.find(r=>r[0]===name)||results[results.push([name,0,0])-1]
      set[1]+=count;set[2]+=ornaments[0].count
      cells+=count
   }
   return {lots:lots.length,checks,cells,ends,worst,upper,det,frontGap,bad,seams,results}
 })
 console.log(JSON.stringify(r))
 if(process.argv.includes('--check')){
   assert(r.lots>=12&&r.cells>2000&&r.checks===9*r.cells)
   assert.equal(r.bad,0);assert.equal(r.seams,0)
   assert(r.det>0&&r.upper<.082&&r.worst<.00001&&r.frontGap<.00001)
 }
},{mobile})
