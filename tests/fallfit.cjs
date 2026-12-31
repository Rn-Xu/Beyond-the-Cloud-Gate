// Reconstruct the tessellated sheet (including the nonlinear UV spacing)
// from its actual shader parameters. Cast every sampled streamline against
// the same world-space triangle grid used by player collision.
const fs=require('node:fs'),assert=require('node:assert/strict')
const compact=process.argv.includes('--compact'),strict=process.argv.includes('--check')
const out=process.env.FALL_LOG||'work/remaster/fallfit'+(compact?'-compact':'')+'.json'
require('./browser.cjs')(async page=>{
 const rows=await page.evaluate(({search,steps})=>{
   const {w,T}=dev,rows=[]
   const {sin,cos,min,max,abs,PI}=Math
   const smooth=(a,b,t)=>{t=min(1,max(0,(t-a)/(b-a)));return t*t*(3-2*t)}
   w.scene.updateMatrixWorld(true)
   const P=new T.Vector3(),Q=P.clone(),D=P.clone(),Y=new T.Vector3(0,-.7,0)
   w.scene.traverse(o=>{
      const u=o.material?.uniforms
      if(!u?.front||!u?.seed||o.isPoints)return
      if(search&&(o.parent.name!=='藏剑峰'||o.position.x>0))return
      const {width,H,seed,run,front:initial,duration}=Object.fromEntries(Object.entries(u).map(([k,x])=>[k,x.value]))
      for(const front of search?[.82,1.08,1.22,1.4,1.56,1.72,2.04,2.36,2.6,2.9,3.4,3.8]:[initial]){
      const speed=front*1.68/duration
      const {widthSegments:n,heightSegments:m}=o.geometry.parameters
      const {uv}=o.geometry.attributes
      const row={front,id:rows.length,site:o.parent.name,width,H,support:0,tests:0,entry:0,edge:0,body:0,exit:0,tip:0,primary:0,worst:0,first:[]}
      for(let i=0;i<9;i++){
         const x=(i-4)*.095*width
         P.set(x,.122,-.252).applyMatrix4(o.matrixWorld)
         if(w.collision.cast(P.x,P.y,P.z,Y,1,0)<1)row.support++
      }
      for(let k=0;k<steps;k++){
        const clock=.1771+k*.56774
        for(let i=1;i<n;i++){
          const x=uv.getX(i)
          for(let j=0;j<=m;j++){
             const uvY=uv.getY(j*(n+1)+i)
             const t=max(0,uvY),v=t*t,supply=min(0,uvY)*run
             const delay=t*duration+supply/speed,lane=x*width
             const wave=sin(lane*16.46+seed+delay*4.87-clock*4.87)
             const veil=sin(lane*6.14+.837*seed+sin(2.23*(delay-clock)))
             const curl=.3*wave+.7*veil,drop=smooth(0,.288,t),edge=x*2-1
             const wide=width*(.965-.081*smooth(0,.31,t)+v*.531)
             const fluting=.035*edge*edge+.074*wave+.081*veil
             const swell=smooth(-.48,.064,uvY),air=.315*sin(v*8-clock*.926+seed)
             P.set((x-.5)*wide+v*(v*width*.615+wave*.168),
                 -v*H+.026+.063*(-supply/run)+.015*curl+.019*swell*(1-drop)*veil,
                 supply+front*t*1.68+fluting*drop+air*v+.041*swell*curl).applyMatrix4(o.matrixWorld)
             if(j&&t<.884&&P.y>-24.94){
                row.tests++
                const cast=w.collision.cast(Q.x,Q.y,Q.z,D.subVectors(P,Q),1,0)
                if(cast<1){
                   const category=uvY<-.211?'entry':abs(edge)>.886?'edge':t>.628?'exit':t>.315?'tip':'body'
                   row[category]++;row.worst=max(row.worst,uvY)
                   if(category==='body'||category==='tip'){
                      row.primary++
                      if(row.first.length<4)row.first.push([k,x,uvY,H*t*t])
                   }
                }
             }
             Q.copy(P)
          }
        }
      }
      rows.push(row)
      }
   })
   return rows
 },{steps:Number(process.env.FALL_PHASES||19),search:process.argv.includes('--study')})
 fs.writeFileSync(out,JSON.stringify(rows,null,2))
 for(const {id,site,support,entry,edge,body,exit,tip,first,tests} of rows)console.log(id,site,support,tests,'contacts',entry,edge,body,tip,exit,first[0]?.map(q=>q.toFixed(3)).join(',')||'')
 if(strict){
    assert.equal(rows.length,13)
    for(const r of rows){
       assert.equal(r.primary+r.edge+r.exit,0,'primary '+r.id)
       assert.equal(r.support,9,'unsupported '+r.id)
    }
 }
},{width:954,height:553,mobile:compact})
