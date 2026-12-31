// Observe Yuebai's cornea through two moving lids. Render only fragments
// surviving depth. A closed blink should not reveal an iris or catchlight.
const es=require('esbuild'),fs=require('fs'),path=require('path')
const compact=process.argv.includes('--mobile')
const source=`import {T,vec,group} from './src/base'
import {spiritFox} from './src/bai'
import {lunarBlink} from './src/baigaze'
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
R.setSize(513,384)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-.122,.122,.091,-.091,.001,2)
const fox=spiritFox(scene,${compact}),{root,rig,pose}=fox
const void0=new T.MeshBasicMaterial({color:0,side:T.DoubleSide}),bright=new T.MeshBasicMaterial({color:0xff0000,side:T.FrontSide})
const target=root.getObjectByName('月白 · 碧瞳'),pixels=new Uint8Array(513*384*4)
bright.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 inspectUV;\\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\ninspectUV=uv;')
  s.fragmentShader='varying vec2 inspectUV;\\n'+s.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor=vec4(1.,inspectUV*.4+.5,1.);')
}
const g=R.getContext(),P=vec(),Q=vec()
root.traverse(o=>{
  if(o.isMesh)o.material=o===target?bright:void0
})
function samples(t,d,z,alt){
 for(let i=0;i<3;i++)pose(t-(2-i)*.042,{tilt:.12,look:.55})
 root.updateMatrixWorld(true)
 Q.set(.115*d,.018,.149)
 P.setFromSphericalCoords(.689,Math.PI/2-alt,d*z).add(Q)
 camera.up.set(0,1,0).transformDirection(rig.skull.matrixWorld)
 Q.applyMatrix4(rig.skull.matrixWorld)
 camera.position.copy(P.applyMatrix4(rig.skull.matrixWorld));camera.lookAt(Q)
 R.render(scene,camera);g.readPixels(0,0,513,384,g.RGBA,g.UNSIGNED_BYTE,pixels)
 let holes=0,area=0,where=[]
 for(let i=0;i<513;i++){
    let past=false,missing=0
    for(let j=0;j<384;j++){
       if(pixels[4*(j*513+i)]){
           if(lunarBlink(t)>.9999&&area<10)where.push([i,j,...pixels.slice(4*(j*513+i)+1,4*(j*513+i)+3)])
           area++
           if(missing>1)holes+=missing
           past=true;missing=0
       }else if(past)missing++
    }
 }
 return {t,d,z,alt,area,holes,where,b:lunarBlink(t)}
}
window.dev={samples,snap:()=>R.domElement.toDataURL('image/jpeg',1).split(',')[1]}`
const bundle=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/baigaze.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
require('./browser.cjs')(async p=>{
 if(process.argv.includes('--inspect')){
  fs.mkdirSync('work/review/gazeinspect',{recursive:true})
  for(let z of [.14,.54,1.14])for(let [k,t] of [4.166,4.271].entries()){
     const raw=await p.evaluate(([t,z])=>{dev.samples(t,1,z,.096);return dev.snap()},[t,z])
     fs.writeFileSync('work/review/gazeinspect/'+Math.round(z*100)+'_'+k+'.jpg',Buffer.from(raw,'base64'))
  }
 }
 const results=await p.evaluate(()=>{
   const rows=[]
   for(let d of [-1,1])for(let z of [.14,.54,1.14])for(let alt of [-.441,.096,.432]){
       for(let i=0;i<=12;i++)rows.push(dev.samples(4.166+i*.021,d,z,alt))
   }
   return rows
 })
 const closed=results.filter(r=>r.b>.9999),open=results.filter(r=>!r.b)
 const leaks=closed.filter(r=>r.area>0),peak=Math.max(...results.map(r=>r.holes))
 console.log({compact,count:results.length,closed:closed.length,open:open.length,openMin:Math.min(...open.map(q=>q.area)),peak,leaks:leaks.length,first:leaks.slice(0,2)})
 fs.writeFileSync('work/probe/baigaze'+(compact?'-m':'')+'.json',JSON.stringify(results))
 if(process.argv.includes('--check')&&(leaks.length||open.some(q=>q.area<1900)))process.exitCode=1
},{file,width:513,height:384})
