// Use actual pastry vertices to measure vertical framing. A player looking
// away or physically reaching a VR hand above the eyes controls that pose.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),prepare=require('./parcelrig.cjs')
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'moonframe'
const wide=process.argv.includes('--bounds')
const full=process.argv.includes('--long'),check=process.argv.includes('--check')
const rows=[]
function sweep(small){
   const {j,T,w,altar,sightAngle}=prepare(small),{cakes,carry,tray}=w.marketRite
   const vp=new T.Matrix4(),m=new T.Matrix4()
   const rates=full?90:40
   const rigs=small?[[393,852],...(full?[[320,568],[740,360]]:[])]:[[1440,810],...(full?[[1920,1080],[1024,768]]:[])]
   if(wide)rigs.push(...(small?[[351,911],[345,737],[435,615],[812,814]]:[[964,964],[1160,955],[1152,864],[1440,960],[1540,933]]))
   for(let [width,height] of rigs){
      if(process.argv.includes('--outer')&&width/height>.417)continue
      const eye=w.eye
      eye.aspect=width/height;eye.fov=sightAngle(eye.aspect,j.zoom);eye.updateProjectionMatrix()
      for(const d of full?[.99,1.05,1.12,1.28,1.54,1.81,2,2.312,2.746,3.02,3.321,3.466]:[1.12,1.54,2,2.746,3.321]){
         for(const level of [1.19,1.32,1.524,1.73])for(let a of full?[-.081,0,.081]:[0]){
            const H=d<2.692?2.053:d>3?1.797:1.927
            altar(a*5,d,false,0,{eye:H,level,yaw:a})
            vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
            const row={small,width,height,d,level,a,highest:-10,low:10,at:0,side:0,n:0,cut:0,bar:0,edge:0}
            for(let t=0;t<=1.066;t+=1/rates){
               j.t=10+t
               carry.draw({t:j.t})
               tray.updateWorldMatrix(true,true)
               let hi=-Infinity,lo=Infinity,across=0
               for(const o of cakes){
                  m.multiplyMatrices(vp,o.matrixWorld)
                  const P=o.geometry.attributes.position.array,f=m.elements
                  let edge=across
                  for(let k=0;k<P.length;k+=3){
                     const x=P[k],y=P[k+1],z=P[k+2]
                     const w=1/(f[3]*x+f[7]*y+f[11]*z+f[15])
                     const U=Math.abs((f[0]*x+f[4]*y+f[8]*z+f[12])*w)
                     const V=(f[1]*x+f[5]*y+f[9]*z+f[13])*w
                     if(V>hi)hi=V
                     if(V<lo)lo=V
                     if(U>edge)edge=U
                  }
                  across=edge
               }
               row.side=Math.max(across,row.side)
               if(across>1)row.edge++
               row.n++
               if(hi>row.highest){row.highest=hi;row.at=t}
               row.low=Math.min(row.low,lo)
               if(hi>1)row.cut++
               if(hi>(width<901?.694:.803))row.bar++
            }
            rows.push(row)
         }
      }
      console.log(width,height,rows.length,'poses inspected')
   }
}
for(const small of [false,true])sweep(small)
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+label+'-framing.json',JSON.stringify(rows))
for(let wh of new Set(rows.map(r=>r.width+'×'+r.height))){
   const cases=rows.filter(r=>r.width+'×'+r.height===wh),worst=cases.slice().sort((a,b)=>b.highest-a.highest)[0]
   const sum=k=>cases.reduce((s,r)=>s+r[k],0)
   console.log(wh,'cases',cases.length,'frames',sum('n'),'off top',sum('cut'),'upper UI band',sum('bar'),'max Y',worst.highest.toFixed(3),'d',worst.d,'level',worst.level,'time',worst.at.toFixed(2),'bottom',Math.min(...cases.map(r=>r.low)).toFixed(2),'side',Math.max(...cases.map(r=>r.side)).toFixed(2))
   if(check)assert(!sum('cut')&&!sum('edge')&&cases.every(r=>r.low>=-1))
}
