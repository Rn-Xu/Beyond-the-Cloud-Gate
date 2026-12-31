// Inspect the Kun eyes with the real tide/eyelid vertex programs and a false-colour cornea.
const es=require('esbuild'),fs=require('fs'),path=require('path')
const compact=process.argv.includes('--mobile'),track=process.argv.includes('--track')
const source=`import {T,vec,group} from './src/base'
import {cloudKun} from './src/kun'
import {kunBlink} from './src/kungaze'
import {silkNoise} from './src/atmosphere'
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
R.setSize(513,384)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-.612,.612,.458,-.458,.001,8)
const w={time:{value:0},maps:{lace:silkNoise()},dark:{value:.342},actors:[],compact:${compact}}
const root=cloudKun(w,scene)
root.visible=true
const pixels=new Uint8Array(513*384*4)
const g=R.getContext(),P=vec(),Q=vec()
const found=new Set()
root.traverse(o=>{
  if(!o.isMesh)return
  if(!['游衡 · 云睑','游衡 · 琥珀瞳','游衡 · 云脊','游衡 · 眉漪'].includes(o.name)){o.visible=false;return}
  const m=o.material
  if(found.has(m))return
  found.add(m)
  const before=m.onBeforeCompile.bind(m),eye=o.name==='游衡 · 琥珀瞳'
  m.onBeforeCompile=s=>{
     before(s)
     const result=eye?'vec4(1.,tideUv*.4+.5,1.)':'vec4(0.,0.,0.,1.)'
     s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor='+result+';')
  }
})
function samples(t,d,z,alt,k=0){
 w.time.value=t
 root.userData.pose(t)
 if(k){const x=k%2===0?1:-1,y=k>2?1:-1;w.kunEye.value.set(x,y,x,y)}
 Q.set(1.462*d,.263,3.114)
 P.setFromSphericalCoords(3.5,Math.PI/2-alt,d*z).add(Q)
 camera.position.copy(P);camera.lookAt(Q)
 R.render(scene,camera);g.readPixels(0,0,513,384,g.RGBA,g.UNSIGNED_BYTE,pixels)
 let holes=0,area=0,where=[]
 for(let i=0;i<513;i++){
    let past=false,missing=0
    for(let j=0;j<384;j++){
       if(pixels[4*(j*513+i)]){
           if(kunBlink(t)>.9999&&area<10)where.push([i,j,...pixels.slice(4*(j*513+i)+1,4*(j*513+i)+3)])
           area++
           if(missing>1)holes+=missing
           past=true;missing=0
       }else if(past)missing++
    }
 }
 return {t,d,z,alt,k,area,holes,where,b:kunBlink(t)}
}
window.dev={samples,snap:()=>R.domElement.toDataURL('image/jpeg',1).split(',')[1]}`
const bundle=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/kungaze.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
require('./browser.cjs')(async p=>{
 if(process.argv.includes('--inspect')){
  fs.mkdirSync('work/review/kuninspect',{recursive:true})
  for(let z of [.536,1.21,1.836])for(let [k,t] of [4.018,4.235].entries()){
     const raw=await p.evaluate(([t,z])=>{dev.samples(t,1,z,.096);return dev.snap()},[t,z])
     fs.writeFileSync('work/review/kuninspect/'+Math.round(z*100)+'_'+k+'.jpg',Buffer.from(raw,'base64'))
  }
 }
 const results=await p.evaluate(track=>{
   const rows=[]
   for(let d of [-1,1])for(let z of [.337,.536,.864,1.21,1.544,1.836,2.243])for(let alt of [-.796,-.441,.096,.432,.764]){
       if(track){
          for(let k of [1,2,3,4])for(let i of [0,3,6,8,9,10,12,14,16])rows.push(dev.samples(4.018+i*.026,d,z,alt,k))
       }else for(let i=0;i<=17;i++)rows.push(dev.samples(4.018+i*.026,d,z,alt))
   }
   return rows
 },track)
 const closed=results.filter(r=>r.b>.9999),open=results.filter(r=>!r.b)
 const leaks=closed.filter(r=>r.area>0),peak=Math.max(...results.map(r=>r.holes))
 console.log({compact,count:results.length,closed:closed.length,open:open.length,openMin:Math.min(...open.map(q=>q.area)),peak,leaks:leaks.length,first:leaks.slice(0,2)})
 fs.writeFileSync('work/probe/kungaze'+(track?'-track':'')+(compact?'-m':'')+'.json',JSON.stringify(results))
 if(process.argv.includes('--check')&&(leaks.length||open.some(q=>q.area<118)))process.exitCode=1
},{file,width:513,height:384})
