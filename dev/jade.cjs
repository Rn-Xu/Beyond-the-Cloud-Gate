const fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
process.chdir(path.resolve(__dirname,'..'))
const lab=process.argv.includes('--lab'),target=lab?'work/jade-lab.html':'production/Jade.html'
fs.mkdirSync(path.dirname(target),{recursive:true})
const script=es.buildSync({entryPoints:['src/jade.js'],target:'es2020',format:'iife',bundle:true,write:false,minify:!lab,charset:'utf8',define:{__DEBUG__:String(lab)},loader:{'.png':'dataurl'},legalComments:'none'}).outputFiles[0].text
const template=fs.readFileSync('src/jade.html','utf8')
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
const html=template.replace('/*APP*/',()=>script.replace(/<\/script/gi,'<\\/script')).replace('<!--LICENSE-->',()=>'<!--\nThree.js\n'+license+'\n-->')
fs.writeFileSync(target,html)
console.log(target,(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')
