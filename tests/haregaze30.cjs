// Isolate the iris in a closed mesh, then sweep each blinking cycle from both sides.
const es=require('esbuild'),fs=require('fs'),path=require('path')
const compact=process.argv.includes('--mobile')
const source=`import {T,vec,group} from './src/base'
import {pastryHare} from './src/pastryhare'
import {sugarBlink,glassPoint} from './src/haregaze'
import {weightLids} from './src/lids'
import {silkNoise} from './src/atmosphere'
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
R.setSize(513,384)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-.149,.149,.1116,-.1116,.001,14)
const w={time:{value:0},maps:{lace:silkNoise()},dark:{value:.342},actors:[],masonry:[],realm:{has:()=>false},compact:${compact}}
const model=pastryHare(w,scene),root=model.head
scene.remove(model.root);scene.add(root);root.position.set(0,0,0);root.rotation.set(0,0,0)
root.visible=true
const pixels=new Uint8Array(513*384*4)
const g=R.getContext(),P=vec(),Q=vec()
const found=new Set()
root.traverse(o=>{
  if(!o.isMesh)return
  if(!['团雪 · 琥珀','团雪 · 眼睑','团雪 · 绒颊'].includes(o.name)){o.visible=false;return}
  const m=o.material
  if(found.has(m))return
  found.add(m)
  const before=m.onBeforeCompile.bind(m),eye=o.name.endsWith('琥珀')
  m.onBeforeCompile=s=>{
     before(s)
     const result=eye?'vec4(1.,hareEye*.4+.5,1.)':'vec4(0.,0.,0.,1.)'
     s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor='+result+';')
  }
})
function samples(t,d,z,alt){
 w.time.value=t
 weightLids(model.lid.morphTargetInfluences,sugarBlink(t))
 Q.set(...glassPoint(d,0,0))
 P.setFromSphericalCoords(1.652,Math.PI/2-alt,d*z).add(Q)
 camera.position.copy(P);camera.lookAt(Q)
 R.render(scene,camera);g.readPixels(0,0,513,384,g.RGBA,g.UNSIGNED_BYTE,pixels)
 let holes=0,area=0,where=[]
 for(let i=0;i<513;i++){
    let past=false,missing=0
    for(let j=0;j<384;j++){
       if(pixels[4*(j*513+i)]){
           if(sugarBlink(t)>.9999&&area<10)where.push([i,j,...pixels.slice(4*(j*513+i)+1,4*(j*513+i)+3)])
           area++
           if(missing>1)holes+=missing
           past=true;missing=0
       }else if(past)missing++
    }
 }
 return {t,d,z,alt,area,holes,where,b:sugarBlink(t)}
}
window.dev={samples,snap:()=>R.domElement.toDataURL('image/jpeg',1).split(',')[1]}`
const bundle=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/haregaze.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
require('./browser.cjs')(async p=>{
 if(process.argv.includes('--inspect')){
  fs.mkdirSync('work/review/hareinspect',{recursive:true})
  for(let z of [-.57,.48,1.19])for(let [k,t] of [.731,.89].entries()){
     const raw=await p.evaluate(([t,z])=>{dev.samples(t,1,z,.096);return dev.snap()},[t,z])
     fs.writeFileSync('work/review/hareinspect/'+Math.round(z*100)+'_'+k+'.jpg',Buffer.from(raw,'base64'))
  }
 }
 const results=await p.evaluate(()=>{
   const rows=[]
   for(let d of [-1,1])for(let z of [-.57,-.31,0,.371,.736,1.101,1.527])for(let alt of [-.628,-.357,.061,.334,.618]){
       for(let i=0;i<=17;i++)rows.push(dev.samples(.693+i*.022,d,z,alt))
   }
   return rows
 })
 const closed=results.filter(r=>r.b>.9999),open=results.filter(r=>!r.b)
 const leaks=closed.filter(r=>r.area>0),peak=Math.max(...results.map(r=>r.holes))
 console.log({compact,count:results.length,closed:closed.length,open:open.length,openMin:Math.min(...open.map(q=>q.area)),peak,leaks:leaks.length,first:leaks.slice(0,2)})
 fs.writeFileSync('work/probe/haregaze'+(compact?'-m':'')+'.json',JSON.stringify(results))
 if(process.argv.includes('--check')&&(leaks.length||open.some(q=>q.area<118)))process.exitCode=1
},{file,width:513,height:384})
