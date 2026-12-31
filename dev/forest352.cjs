'use strict'
// Optional WebXR entry. Bundle the same modules and templates in memory.
// Preserve production/index.html, src/ and the ordinary lab and launcher.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),assert=require('node:assert/strict')
const sha=buf=>require('node:crypto').createHash('sha256').update(buf).digest('hex')
const home=path.resolve(__dirname,'..')
process.chdir(home)
const read=f=>fs.readFileSync(f,'utf8')
const only=(s,a,b)=>{assert(s.includes(a)&&s.indexOf(a)===s.lastIndexOf(a),a);return s.replace(a,()=>b)}
const insert={name:'prime-before-title',setup(build){
 build.onLoad({filter:/[\\/]src[\\/]film\.js$/},({path:f})=>{
    const street='street(new T.PerspectiveCamera(eye.fov,eye.aspect,eye.near,eye.far))'
    return {contents:only(read(f),street,street+'\n       if(w.display.immersive)w.vr.warmTree()')}
 })
 build.onLoad({filter:/[\\/]src[\\/]xr\.js$/},({path:f})=>{
    let data=only(read(f),"import {pearLetter,placeLetter}","import {warmTree,takeSlip} from '../dev/grove352.js'\nimport {placeLetter}")
    data=only(data,'letter?pearLetter(a,b)','letter?takeSlip(w,a,b)')
    return {contents:only(data,'return {enter,collect,pose,','return {warmTree:()=>warmTree(w,hint),enter,collect,pose,')}
 })
}}
async function render(debug=false){
 const js=(await es.build({absWorkingDir:home,entryPoints:['src/main.js'],bundle:true,format:'iife',target:'es2020',write:false,minify:!debug,charset:'utf8',define:{__DEBUG__:String(debug)},loader:{'.skin':'binary','.png':'dataurl','.mp3':'dataurl'},legalComments:'none',plugins:[insert]})).outputFiles[0].text
 const tpl=read('src/page.html').replace('/*STYLE*/',()=>read('src/style.css'))
 const license=read('node_modules/three/LICENSE')
 return Buffer.from(tpl.replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script')).replace('<!--LICENSE-->',()=>'<!--\nThree.js\n'+license+'\n-->'))
}
async function bundle(){
 const tag=process.argv.find(x=>x.startsWith('--dir='))?.slice(6)||'forest352'
 assert(/^forest352[A-Za-z0-9_]*$/.test(tag))
 const dir='work/'+tag
 fs.mkdirSync(dir,{recursive:true})
 function put(name,buf){
    const dest=dir+'/'+name
    if(!fs.existsSync(dest))fs.writeFileSync(dest,buf,{flag:'wx'})
    assert.equal(sha(fs.readFileSync(dest)),sha(buf),'Existing output differs. Choose a fresh --dir=forest352X.')
    console.log(dest,buf.length,sha(buf))
 }
 if(!process.argv.includes('--public'))put('lab.html',await render(true))
 if(!process.argv.includes('--lab')){
    put('public.html',await render(false))
 }
}
module.exports={render}
if(require.main===module)bundle().catch(e=>{console.error(e);process.exitCode=1})
