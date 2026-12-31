const assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(()=>{
    let {w}=dev,q={sites:0,platforms:0,rotated:0,planks:0,rows:0,ends:0,holes:0,over:0,stairs:0,area:0,misplaced:0,material:0,gap:[1,0],faces:0}
    const sample=g=>{q.gap[0]=Math.min(g,q.gap[0]);q.gap[1]=Math.max(g,q.gap[1]);if(g>.003)q.holes++;if(g<.0026)q.over++}
    for(let layout of w.layout)if(layout.boards?.length){
       q.sites++
       const shell=w.masonry[layout.mesh],g=shell.geometry.attributes,pos=g.position
       for(let base of layout.boards){
         const {x,y,z,axis,W,D,B,L,n,count,step,audit}=base
         q.platforms++
         if(axis)q.rotated++
         q.area+=W*D
         let edge=-B*.5-.0014
         for(let r=0;r<n;r++){
            q.rows++
            let trailing=-L*.5-.0014,far=-Infinity,near=Infinity
            for(let k=0;k<count;k++){
              const {a,end,center,start,n}=audit[r][k]
              let l=Infinity,h=-Infinity,u=Infinity,d=-Infinity,bottom=Infinity,top=-Infinity
              for(let i=start;i<start+n;i++){
                 const wx=pos.getX(i),wz=pos.getZ(i),wy=pos.getY(i)-y
                 const x0=axis?z-wz:wx-x,z0=axis?wx-x:wz-z
                 if(g.atlas.getX(i)!==71)q.material++
                 if(y===4.482&&wx>4.128&&wx<6.48&&wz> -3.619&&wz<3.171)q.stairs++
                 l=Math.min(l,x0);h=Math.max(h,x0);u=Math.min(u,z0);d=Math.max(d,z0)
                 bottom=Math.min(bottom,wy);top=Math.max(top,wy)
              }
              const err=Math.max(Math.abs(l-a-.0014),Math.abs(end-h-.0014),Math.abs(u-center+step*.5-.0014),Math.abs(center+step*.5-d-.0014),Math.abs(bottom+.051),Math.abs(top+.001))
              if(!(err<.00001))q.misplaced++
              q.planks++
              sample(l-trailing)
              trailing=h
              if(k)q.ends++
              near=Math.min(u,near);far=Math.max(d,far)
              q.faces+=2*(Math.sqrt(n)-1)**2
            }
            sample(near-edge)
            edge=far
         }
       }
    }
    return q
 })
 console.log(report)
 if(check){
   for(let k of ['holes','over','stairs','misplaced','material'])assert.equal(report[k],0,k)
   assert.ok(report.sites>=2&&report.platforms>=9&&report.rotated&&report.ends>100)
 }
},{mobile})
