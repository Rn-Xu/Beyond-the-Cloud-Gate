// Produce reversible uncompressed webgl readbacks for peer comparison in work/.
const fs=require('fs'),z=require('zlib'),assert=require('node:assert'),browser=require('./browser.cjs')
const tag=process.env.TAG||'fidelity',mobile=!!Number(process.env.COMPACT),capture=process.argv.includes('--capture')
const ref=process.env.MATCH,W=mobile?412:1280,H=mobile?876:720
const path=(k)=>'work/review/delta-'+k+(mobile?'-touch':'')
fs.mkdirSync(path(tag),{recursive:true})
const outputs=[]
const route=[["towerday",-84,27.756,112.451,0,0.12491,12,0],["guardian",-86.068,27.867,109.941,-0.2716,-0.21558,12,0],["inn",-82.823,27.82,104.414,-0.31837,0.05569,12,0],["westshop",-84.661,27.796,98.174,-1.42867,0.01019,12,0],["pastry",-88.122,27.934,97.112,-1.71435,-0.18515,12,0],["rice",-90.635,27.874,99.687,0.01567,-0.16097,12,0],["bench",-79.992,27.889,99.559,1.24351,-0.01881,12,0],["panda",-79.074,28.027,98.577,1.56514,-0.10096,12,0],["paint",-79.225,27.872,96.709,1.44461,-0.2373,12,0],["wall",-76.483,27.799,95.982,1.60011,0.10436,12,0],["square",-81.929,27.889,85.255,-3.06897,0.01095,12,0],["ao3",-72.686,26.117,61.354,-2.25658,-0.19313,12,0],["aoeye",-90.083,25.528,64.66,2.54969,-0.19345,12,0],["marketwide",-55.572,41.851,122.471,-0.91378,-0.34307,12,0],["fishgate",-83.654,28.22,111.946,-0.02001,0.18004,22.462,1],["fishtown",-88.303,28.342,87.155,2.76482,0.21896,23.418,1],["runfish",-86.294,32.034,91.157,1.32248,0.1279,16.322,1]]
route.push(['entry',-.85,1.65,-2.022,-.111,.177],['home',0,2.08,28,Math.PI,.115],['perch',1,20,51,.126,.067],
  ['porch',2.4,2.12,35,-2.863,-.159],['table',-3.08,6.13,39.7,Math.PI,.08],['bridge',-85.49,7.659,-46.979,0,.054],
  ['lantern',89,55.65,103.23,Math.PI,.86],['summit',89,25.76,-24,.41,.17],['distant',-6,33.48,81,-.57,.08],
  ['midway',-73,38.4,30,2.96,-.181],['fairroof',-85,33.94,113,.211,-.341],['overview',-48,42,102,.14,-.128],
  ['sea',-50,28.145,58,-2.31,-.177],['hall',33.27,36.26,-90,.05,.11])
if(process.argv.includes('--all-sites'))route.push(
 ['port',46.231,7.31,54.34,-.961,-.23],['prow',23.68,2.091,34.69,0,-.041],
 ['onboard',16.102,1.934,39.323,1.565,-.04],['aft',23.812,2.01,34.762,Math.PI,.15],
 ['cabin',23.81,1.901,40.112,Math.PI,-.063],['sail',22.509,1.937,47.035,Math.PI,.121],
 ['crab',89.455,15.16,-31.777,-.363,-.067,6.816],['depth',92.461,18.885,-26.55,-.256,-.509],
 ['cat',.136,2.069,34.519,2.223,-.473],['theatre',5.289,.884,39.42,0,-.088],
 ['loop',-5.47,6.132,40.433,0,-.246],['moth',-2.472,6.13,39.726,0,-.477],
 ['island',32.82,19.128,72.34,Math.PI,-.331,12,2],['cases',32.818,13.211,81.821,Math.PI,.064,12,2],
 ['stones',32.221,12.789,90.361,Math.PI,.218,13,2],
 ['cotdoor',42.567,13.417,85.917,Math.PI,.147,17,2],['cot',42.02,13.667,90.832,1.572,-.68,19,2],
 ['open',42.748,13.634,91.811,.044,-.239,11,2],['field',21.338,13.734,88.181,.567,.116,8,2],
 ['onbridge',38.251,13.298,88.306,-1.568,.011,11,2],['desk',-2.428,6.113,39.076,0,-.582,13,2],
 ['roof',-.03,17.542,38.65,3.41,-.184,13,2],['bow',23.722,1.914,34.63,0,-.026,12,2])
browser(async page=>{
 await page.evaluate(()=>{
   const {j,w,pose}=dev
   const gl=w.renderer.getContext(),a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
   const flat=new Uint8Array(a.length/4*3)
   j.start('play')
   window.read=v=>{
     let [n,x,y,z,Y,P,t=12,d=0]=v
     let result
     if(typeof n==='number')result=dev.go(n)
     else{
       j.warp(x< -55?2:x>70?3:0)
       for(let k of ['fishlamp','offering','buns','awaken','parade']){if(d)w.realm.marks.set(k,6);else w.realm.marks.delete(k)}
       if(d===2&&!w.edition.plan.length){
          const r=w.realm
          for(let key of ['silkwake','landscape','intopaper','layout','teawisp','homebird'])r.marks.set(key,-135)
          r.painting=Array.from({length:49},(_,i)=>[Math.round(i/48*251+2),Math.round(110+49*Math.cos(i/48*19))])
          r.layout=[[0,-973,176,0],[1,1008,171,0],[2,0,417,0],[3,-1467,167,6],[3,1459,173,18],[6,-1336,807,0],[7,1344,772,0],[5,836,799,0],[4,-832,845,0],[4,-545,124,0],[4,552,132,0],[4,1021,619,0]]
          w.dream.rebuild(r)
       }
       w.sky.set(d===1,0); w.realm.dye=0
       w.movingParts?.forEach(m=>m.update(new dev.T.Vector3(x,y,z),0,true))
       result=pose(x,y,z,Y,P,t,0,0)
     }
     gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a)
     for(let i=0,k=0;i<a.length;i+=4){flat[k++]=a[i];flat[k++]=a[i+1];flat[k++]=a[i+2]}
     let text=''
     for(let i=0;i<flat.length;i+=16384)text+=String.fromCharCode(...flat.subarray(i,i+16384))
     return {res:btoa(text),tri:result.triangles}
   }
 })
 for(const v of [...route,...[.9,6.51,12.07,21.57,42.59,45.86,70.36,80.24,91.37,99.56,105.16].map(n=>[n])]){
    const name=v[0],{res,tri}=await page.evaluate(v=>window.read(v),v)
    const file=k=>path(k)+'/'+name
    const next=Buffer.from(res,'base64')
    assert.equal(next.length,3*W*H)
    const debug=capture?await page.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]):null
    if(debug)fs.writeFileSync(file(tag)+'.jpg',Buffer.from(debug,'base64'))
    if(!ref||process.argv.includes('--keep'))fs.writeFileSync(file(tag)+'.rgb',z.deflateRawSync(next,{level:1}))
    if(!ref){outputs.push({name,tri});continue}
    const before=z.inflateRawSync(fs.readFileSync(file(ref)+'.rgb'))
    let max=0,total=0,changed=0,major=0,diff=0
    for(let i=0;i<next.length;i+=3){
       const d=Math.max(Math.abs(next[i]-before[i]),Math.abs(next[i+1]-before[i+1]),Math.abs(next[i+2]-before[i+2]))
       if(d)diff++
       if(d>8)changed++
       if(d>63)major++
       max=Math.max(max,d)
       total+=d
    }
    outputs.push({name,tri,max,mae:+(total/W/H).toFixed(4),changed,major,diff})
 }
 fs.writeFileSync(path(tag)+'/report.json',JSON.stringify(outputs))
 if(ref)console.table(outputs.sort((a,b)=>b.mae-a.mae).slice(0,15))
 console.log('Reviewed',outputs.length)
},{width:W,height:H,mobile,file:process.env.REVIEW_BUILD||'work/lab.html'})
