const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),es=require('esbuild')
process.chdir(path.resolve(__dirname,'..'))
const read=file=>fs.readFileSync(file,'utf8')
const {heritage,all:files,chapters}=require('./catalog30.cjs')
const dir=process.env.MODEL_DIR||'production/Models',output=process.env.MODEL_PAGE||'production/Cabinet.html'
const ui=read('src/cabinet.js')
const ordered=Array.from(ui.matchAll(/^ \['(\w+)',/mg),m=>m[1])
if(ordered.join()!==files.join())throw Error('Unexpected catalogue order '+ordered.join())
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(path.dirname(output),{recursive:true})
for(const file of heritage)fs.copyFileSync('assets/heritage/'+file+'.glb',path.join(dir,file+'.glb'))
const chunks=files.map(k=>{
  const data=fs.readFileSync(path.join(dir,k+'.glb'))
  const pack=z.gzipSync(data,{level:6}).toString('base64')
  return '<script type="application/octet-stream" id="data-'+k+'">'+pack+'</script>'
})
const script=es.buildSync({entryPoints:['src/cabinet.js'],bundle:true,target:'es2021',write:false,format:'iife',minify:true,charset:'utf8',legalComments:'none'}).outputFiles[0].text
const html=read('src/cabinet.html').replace('/*STYLE*/',()=>read('src/cabinet.css'))
 .replace('<!--DATA-->',()=>chunks.join('\n')).replace('/*APP*/',()=>script.replace(/<\/script/gi,'<\\/script'))
 .replace('<!--LICENSE-->',()=>'<!--\nThree.js\n'+read('node_modules/three/LICENSE')+'\n-->')
fs.writeFileSync(output,html)
console.log('Cabinet.html',files.length,'models',(Buffer.byteLength(html)/1048576).toFixed(2),'MiB')
