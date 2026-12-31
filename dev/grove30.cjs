// Build a single portable, offline inspection page. The downloads in the
// page contain the same GLB bytes, so moving it does not break the viewer.
'use strict'
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
const assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const read=p=>fs.readFileSync(p,'utf8')
function origin(name){
   const folders=[process.env.GROVE_DIR,'production/Grove','../Grove'].filter(Boolean)
   const root=folders.find(p=>fs.existsSync(path.join(p,name+'.glb'))&&fs.existsSync(path.join(p,name+'.json')))
   assert(root,'Missing '+name+' model and JSON sidecar')
   return root
}
const bundle=es.buildSync({entryPoints:['dev/grove30.js'],bundle:true,write:false,format:'iife',minify:true,charset:'utf8',target:'es2020',legalComments:'none'})
const payload=['H31','H32'].map(label=>{
   const home=origin('Pine-'+label)
   const meta=JSON.parse(read(home+'/Pine-'+label+'.json')),bytes=fs.readFileSync(home+'/Pine-'+label+'.glb')
   assert.equal(meta.sha256,crypto.createHash('sha256').update(bytes).digest('hex'))
   assert(!meta.numWarnings&&!meta.numErrors)
   return '<script type="application/octet-stream" id="pine-'+label+'" data-total="'+meta.total+'">'+bytes.toString('base64')+'</script>'
}).join('\n')
const home=origin('Return')
const archive=fs.readFileSync(home+'/Return.glb'),timing=read(home+'/Return.json')
const arc=JSON.parse(timing)
assert.equal(crypto.createHash('sha256').update(archive).digest('hex'),arc.swordHash)
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(origin('Pine-H32'),'Pine-H32.glb'))).digest('hex'),arc.treeHash)
assert(!arc.validation.numErrors&&!arc.validation.numWarnings&&!timing.includes('<'))
const playback='<script type="application/octet-stream" id="return-model">'+archive.toString('base64')+'</script>\n'+
 '<script type="application/json" id="return-data">'+timing+'</script>'
const photo=fs.readFileSync([process.env.RETURN_STILL,'work/review/pathMountain32/circle.jpg','../Gallery/Trial/pathMountain32/circle.jpg'].find(p=>p&&fs.existsSync(p)))
assert.equal(crypto.createHash('sha256').update(photo).digest('hex'),'231946e3dc620b187fd1fbe79df3710a1020fe09badc234301d4bba6f8ea992e')
const text=read('dev/grove30.html')
  .replace('STILL_FRAME',()=>photo.toString('base64'))
  .replace('/*CSS*/',()=>read('dev/grove30.css'))
  .replace('<!--DATA-->',()=>payload+'\n'+playback)
  .replace('/*APP*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  .replace('</html>',()=>'<!--\n'+read('node_modules/three/LICENSE')+'\n-->\n</html>')
fs.mkdirSync('production',{recursive:true})
fs.writeFileSync('production/Grove.html',text)
console.log('Grove',Buffer.byteLength(text),'bytes')
