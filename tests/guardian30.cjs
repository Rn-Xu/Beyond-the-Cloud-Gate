// Independent view of the same meshes used by the gate. These are studio
// checks without scenery. frames30 supplies comparable pictures in the game.
const fs=require('node:fs'),es=require('esbuild'),assert=require('node:assert/strict')
const compact=process.argv.includes('--compact'),long=process.argv.includes('--long'),width=long?1480:1012
const tag=(process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'stoneStudy')+(compact?'-small':'')
const dir='work/review/'+tag
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('work/probe',{recursive:true})
const file='work/probe/'+tag+'-model.html'
const src=`
import {T,vec,group,glowMap} from './src/base'
import {assemble,sun,jade} from './src/leogate'
const w={dark:{value:0},time:{value:4.913},compact:${compact},fairLights:{items:[]},maps:{glow:glowMap()}}
const scene=w.scene=new T.Scene(),eye=new T.PerspectiveCamera(39,1,.016,50)
const renderer=w.renderer=new T.WebGLRenderer({canvas:document.getElementById('solo'),antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.setSize(${width},${width})
const key=new T.DirectionalLight(),rim=new T.DirectionalLight(),hemi=new T.HemisphereLight()
scene.add(key,rim,hemi)
key.position.set(-1.56,1.39,-1.03)
rim.position.set(.421,.337,.793)
const pivot=group(scene),root=group(pivot),stages=[]
for(let d of [-1,1])for(let q of [-1,1])w.fairLights.items.push({light:vec(2.649*d,2.741,9.183+.929*q)})
for(let d of [-1,1]){
  let f=group(root,d*2.676,.632,10.976)
  f.rotation.y=-.263*d
  const model=assemble(w,f,d>0?sun:jade,d,!w.compact)
  stages.push({f,model,d})
}
window.pose=([k,night,yaw,pitch,rad,t=1.061,z=.164,x=0,a=0,b=0])=>{
   for(let [i,{f}]of stages.entries())f.visible=i===k
   const {model,f}=stages[k]
   scene.background=new T.Color(night?0x151e2e:0x506169)
   key.color.set(night?0x7dbeff:0xffdeb1);key.intensity=night?1.664:3.796
   rim.color.set(night?0x82a7f4:0xffebd3);rim.intensity=night?.356:1.028
   hemi.color.set(night?0x759bea:0xe4edff);hemi.intensity=night?.887:1.491
   hemi.groundColor.set(night?0x44558c:0xa1b8dd)
   w.dark.value=night
   const d=vec(x,t,z),h=rad*Math.cos(pitch)
   eye.position.copy(f.localToWorld(d.clone().add(vec(h*Math.sin(yaw),rad*Math.sin(pitch),h*Math.cos(yaw)))))
   eye.lookAt(f.localToWorld(d))
   model.head.rotation.set(a,b,0)
   model.study?.(eye.position,night)
   renderer.render(scene,eye)
   const gl=renderer.getContext()
   return {error:gl.getError(),image:renderer.domElement.toDataURL('image/jpeg',.968).split(',')[1],faces:renderer.info.render.triangles,calls:renderer.info.render.calls}
}
window.dev={w}
`
const js=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,define:{__DEBUG__:'true'},loader:{'.png':'dataurl','.skin':'binary'}}).outputFiles[0].text
fs.writeFileSync(file,'<!doctype html><meta charset="UTF-8"><canvas id="solo"></canvas><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
require('./browser.cjs')(async p=>{
 const sets={
   face:[0,0,0,0,1.936],dusk:[0,1,.18,.109,1.986],palm:[1,0,0,-.143,2.119],evening:[1,1,-.412,.15,2.173],
   tall:[0,0,-.254,.179,2.823,.786,.028],gaze:[0,0,.342,.069,.893,1.164,.485,.167],
   muzzle:[1,0,-.294,-.157,.984,.991,.536],snarl:[0,0,.126,-.755,.986,.989,.533],
   ear:[0,0,1.23,.19,1.446,1.141,.145,.167],rear:[1,0,2.931,.113,2.59,.799,0],
   turn:[1,0,1.674,-.023,2.583,.786,0,0,.11,-.452],paws:[1,0,-.356,.062,1.549,.375,.219],
   pearl:[0,1,.261,.165,1.035,.209,.427,.231],
   buckle:[0,0,.338,-.052,.888,.539,.36,-.013,.111,.296],
   crawl:[1,0,-1.144,-.537,1.8,.996,0,0,-.183,-.258]
 }
 if(long)for(let i=0;i<24;i++)sets['reel'+i]=[i>11?1:0,0,Math.PI*i/6,.317*Math.sin(i*.411),2.747,.811,0,0,.25*Math.sin(i),.54*Math.cos(i*.623)]
 for(let [name,q] of Object.entries(sets)){
   let r=await p.evaluate(q=>pose(q),q)
   assert.equal(r.error,0)
   assert.ok(r.image.length>24000)
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(r.image,'base64'))
   if(name==='face')console.log(tag,r.faces,r.calls)
 }
 console.log(Object.keys(sets).length,'independent viewpoints')
},{file,width,height:width})
