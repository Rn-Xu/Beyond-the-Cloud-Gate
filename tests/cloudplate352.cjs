'use strict'
// Compare two actual builds sequentially. No colour changes, overlays or
// registration. Only the old PNGs are held in memory until the matching
// new view is available. JPEGs are for inspection, not for measurement.
const assert=require('node:assert/strict'),fs=require('node:fs'),run=require('./browser.cjs')
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex')
const arg=name=>process.argv.find(q=>q.startsWith('--'+name+'='))?.slice(name.length+3)
const tag=arg('label'),before=arg('old'),after=process.env.LAB_FILE||'work/lab.html'
assert(/^[a-zA-Z0-9_-]+$/.test(tag||'')&&before)
const path='work/review/'+tag
assert(!fs.existsSync(path));fs.mkdirSync(path,{recursive:true})
const mobile=!process.argv.includes('--desktop')
const width=mobile?393:1600,height=mobile?852:900
const tree=[[3,2],[3,1],[6,22],[4,21],[11,0],[11,21],[0,3],[1,7],[3,23],[7,9],[9,20],[10,8]].map(([i,k])=>({name:'arch-'+i+'-'+k,i,k}))
const roads=[
 ['cliffs',0,3,1,0,-.05],['dawn',-1,16,6,-.25,-.13],['pool',-86,8.074,-43.78,.106,-.17],
 ['peach',-92,9.5,-54.3,2.71,-.131],['fall',85.3,18.6,-13,.123,.159],
 ['ledge',88.3,25.127,-16,.033,-.22],['gate',29.574,34.65,-82.04,.265,.072],
 ['clouds',25.576,13,-67.31,.265,0],['market',-88.51,27.88,97.81,1.571,-.125],
 ['road',-84.01,28.05,90.2,0,-.196],['letter',-84,56,-12.09,1.844,-.244],
 ['swords',27,9.748,-165.7,0,.07],['valley',0,27,-44,-1.42,-.37],
 ['west',-42,34,-83,.86,-.3],['deep',14,-5,-82,.23,.11]
].map(([name,...loc],k)=>({name,loc,t:5+k*.461}))
const scenes=tree.concat(roads)
const sample=async({scene:q,png})=>{
 const {w,j,pose}=dev,s=w.stag.s.bore
 const gl=w.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
 let point=q.loc
 if(!point){
   const locations=[[.021,.031,1.88],[.916,-1.981,1.89],[-.677,2.17,1.734],[-1.117,-.181,1.803],[2.41,.344,1.795],[-2.51,-.254,1.812],[1.374,1.956,3.516],[-.432,-2.127,4.434],[1.613,-1.734,.876],[1.726,1.72,2.433],[1.679,-1.424,5.193],[-.073,-1.458,1.751]]
   const {i,k}=q,[x,z,y]=locations[i]
   point=[s.x+x,s.y+y,s.z+z,2*Math.PI*k/24+.018*i,[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]]
 }
 if(png){
    const img=new Image();img.src=png;await img.decode()
    if(img.naturalWidth!==W||img.naturalHeight!==H)throw Error('Image size')
    const canvas=document.createElement('canvas')
    canvas.width=W;canvas.height=H
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0)
    png=ctx.getImageData(0,0,W,H).data
 }
 const time=q.t||9.047
 pose(...point,time,0,0)
 const stats=w.lens.picture()
 const view=w.renderer.domElement
 const out={W,H,name:q.name,time,point:[...point],world:w.eye.matrixWorld.toArray(),projection:w.eye.projectionMatrix.toArray(),triangles:stats.triangles,calls:stats.calls,gl:gl.getError(),photos:{jpeg:view.toDataURL('image/jpeg',.957).split(',')[1]}}
 if(!png)out.photos.png=view.toDataURL('image/png')
 else{
   const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
   const ctx=canvas.getContext('2d');ctx.drawImage(view,0,0)
   const second=ctx.getImageData(0,0,W,H).data
   const delta=out.delta={n:W*H,sum:0,over2:0,over8:0,over16:0,peak:0,where:null}
   for(let h=0;h<second.length;h+=4){
     let d=0
     for(let c=0;c<3;c++)d=Math.max(d,Math.abs(second[h+c]-png[h+c]))
     delta.sum+=d
     if(d>2)delta.over2++
     if(d>8)delta.over8++
     if(d>16)delta.over16++
     if(d>delta.peak){
        delta.peak=d;delta.where=[(h/4)%W,Math.floor(h/(4*W)),...png.slice(h,h+3),...second.slice(h,h+3)]
     }
   }
 }
 return out
}
async function check(){
 const inputs={before,after}
 const rows=[],memory=new Map(),page={},driver=hash(fs.readFileSync(__filename))
 for(const [version,file] of Object.entries(inputs)){
   page[version]=hash(fs.readFileSync(file))
   await run(async p=>{
     await p.evaluate(()=>dev.j.start('play'))
     for(let [i,q] of scenes.entries()){
        const r=await p.evaluate(sample,{scene:q,png:version==='before'?null:memory.get(q.name)})
        const {png,jpeg}=r.photos;delete r.photos
        assert(!r.gl&&r.calls>0&&r.triangles>0&&r.W===width&&r.H===height)
        const bytes=Buffer.from(jpeg,'base64');assert(bytes.length>10000)
        const filename=version+'-'+q.name+'.jpg'
        fs.writeFileSync(path+'/'+filename,bytes,{flag:'wx'})
        if(version==='before'){
           memory.set(q.name,png)
           rows.push({...r,before:hash(bytes)})
        }else{
           memory.delete(q.name)
           const delta=r.delta;delete r.delta
           const {before,calls:oldCalls,triangles:oldTriangles,...prior}=rows[i]
           const {calls,triangles,...current}=r
           assert.deepEqual(current,prior)
           Object.assign(rows[i],{delta,after:hash(bytes),geometry:{before:{calls:oldCalls,triangles:oldTriangles},after:{calls,triangles}}})
        }
     }
   },{file,width,height,mobile})
 }
 assert.notEqual(page.before,page.after)
 assert(!memory.size)
 const summary={}
 for(const name of ['n','sum','over2','over8','over16'])summary[name]=rows.reduce((s,d)=>s+d.delta[name],0)
 summary.peak=Math.max(...rows.map(t=>t.delta.peak))
 summary.worst=rows.reduce((a,b)=>a.delta.over2>b.delta.over2?a:b).name
 console.log({width,height,poses:rows.length,...summary})
 fs.writeFileSync(path+'/report.json',JSON.stringify({mobile,width,height,driver,page,rows,summary}),{flag:'wx'})
}
check().catch(e=>{console.error(e);process.exitCode=1})
