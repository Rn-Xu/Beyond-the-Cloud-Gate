const fs=require('fs'),es=require('esbuild'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
for(const dir of ['work','production'])fs.mkdirSync(dir,{recursive:true})
const rig=process.argv.includes('--rig'),debug=rig||process.argv.includes('--lab')
if(process.argv.includes('--candidate'))fs.mkdirSync('work/remaster',{recursive:true})
// esbuild can remember the caller's working directory on require().
// Resolve entries against this package even when launched from a parent.
const opt={absWorkingDir:path.resolve(__dirname,'..'),entryPoints:[rig?'dev/rig-lab.js':'src/main.js'],bundle:true,format:'iife',target:'es2020',write:false,minify:!debug,charset:'utf8',define:{__DEBUG__:String(debug)},loader:{'.skin':'binary','.png':'dataurl','.mp3':'dataurl'},legalComments:'none'}
const js=es.buildSync(opt).outputFiles[0].text
const file=rig?'work/prop-lab.html':debug?(process.argv.includes('--candidate')?'work/remaster/candidate.html':'work/lab.html'):'production/index.html'
let tpl=fs.readFileSync('src/page.html','utf8').replace('/*STYLE*/',()=>fs.readFileSync('src/style.css','utf8'))
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
const html=tpl.replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script')).replace('<!--LICENSE-->',()=>'<!--\nThree.js\n'+license+'\n-->')
fs.writeFileSync(file,html)
console.log(file,(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')
