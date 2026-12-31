// Isolated in-engine modelling turntable. No offline camera effects.
const fs=require('fs'),es=require('esbuild'),path=require('path'),browser=require('./browser.cjs')
const [label='cat',model='face',sx='1280']=process.argv.slice(2)
const dir='work/review/'+label,file='work/probe/'+label+'-studio.html',width=+sx,height=Math.round(width*9/16)
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('work/probe',{recursive:true})
const subjects={
 face:"import {catFace,finishCat} from './tabby';const rig=catFace(scene,finishCat(w),true);for(let o of rig.eyes)o.closed.visible=false",
 cat:"import {houseCat} from './banxia';const rig=houseCat(w,scene,true)",
 slim:"import {houseCat} from './banxia';const rig=houseCat(w,scene,false)"
}
const js=es.buildSync({stdin:{resolveDir:path.resolve('src'),contents:`
import {T,vec} from './base'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,innerWidth/innerHeight,.012,61)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(innerWidth,innerHeight)
scene.background=new T.Color(0x243c46)
const w={dark:{value:0},time:{value:0}}
const glow=new T.HemisphereLight(0xffedce,0x8cacc3,1.856),sun=new T.DirectionalLight(0xffefd3,2.32),edge=new T.DirectionalLight(0xbbe8ff,2.647)
sun.position.set(-4,7,4);edge.position.set(2,3,-4);scene.add(glow,sun,edge)
document.body.append(renderer.domElement)
${subjects[model]}
window.dev={rig,scene,cam,T,renderer,draw(yaw,pitch,d,Y,Z=0,t=0,sit=0,walk=0,pet=0,paw=0){
   if(rig.animate)rig.animate({t,sit,walk,cycle:t,pet,paw})
   cam.position.set(Math.sin(yaw)*Math.cos(pitch)*d,Y+Math.sin(pitch)*d,Z+Math.cos(yaw)*Math.cos(pitch)*d)
   cam.lookAt(0,Y,Z)
   renderer.render(scene,cam)
   return {frame:renderer.domElement.toDataURL('image/jpeg',.975).split(',')[1],tri:renderer.info.render.triangles}
}}
`},bundle:true,write:false,target:'es2020',define:{__DEBUG__:'true'}}).outputFiles[0].text
fs.writeFileSync(file,'<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><body><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
const poses=model==='face'?
 {front:[0,.031,.876,.049],tilt:[.591,.051,.884,.046],profile:[-1.514,0,.95,.046],back:[-2.672,.107,.951,.083],over:[-.344,.693,.939,.073],under:[.311,-.488,.879,.028]}:
 {front:[0,.08,1.979,.537],tilt:[-.891,.143,1.973,.491],profile:[1.56,0,1.977,.528],back:[-2.73,.198,2.168,.495],sit:[-.685,.068,1.781,.466,0,.243,1],paw:[.183,.039,1.634,.513,0,.53,1,0,0,1],
  stepA:[.7,.13,2.196,.51,0,.11,0,1],stepB:[1.553,0,2.127,.54,0,.538,0,1],pet:[-.366,.53,1.723,.504,0,.4,1,0,1],down:[.04,.71,2.034,.447],face:[-.119,.069,1.117,.719,.327]}
browser(async p=>{
 for(const [name,v] of Object.entries(poses)){
   let {frame,tri}=await p.evaluate(v=>dev.draw(...v),v)
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(frame,'base64'))
   console.log(name,tri)
 }
},{file,width,height})
