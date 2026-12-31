// Check the actual loading artwork at small widths without rebuilding a world each time.
const fs=require('fs'),es=require('esbuild'),mobile=process.argv.includes('--mobile')
const a=es.buildSync({entryPoints:['src/threshold.js'],format:'iife',globalName:'threshold',bundle:true,write:false}).outputFiles[0].text
const html=fs.readFileSync('src/page.html','utf8').replace('/*APP*/',()=>a+';const put=threshold.mountainPass(true);put(4);window.dev={};').replace('/*STYLE*/',()=>fs.readFileSync('src/style.css','utf8'))
const file='work/probe/pass.html'
fs.mkdirSync('work/review/threshold',{recursive:true})
fs.mkdirSync('work/probe',{recursive:true})
fs.writeFileSync(file,html)
require('./browser.cjs')(async p=>{
 for(let [width,height] of [[1366,768],[375,812],[320,589],[644,333]]){
   await p.setViewportSize({width,height})
   await p.screenshot({path:'work/review/threshold/'+width+(mobile?'en':'')+'.jpg',quality:95})
 }
},{file,mobile,locale:mobile?'en':'zh-CN'})
