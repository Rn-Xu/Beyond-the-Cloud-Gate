// Rebuild a local reading copy from the supplied review record.
// No installed dependencies or game data needed. Never replace the signed page.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8').replace(/^\uFEFF/,'')
function book(proof){
   return read('journal30.html')
      .replace('/*CSS*/',()=>read('journal30.css'))
      .replace('/*APP*/',()=>read('journal30.js'))
      .replace('/*JOURNAL*/',()=>JSON.stringify(proof).replaceAll('<','\\u003c'))
}
module.exports=book
if(require.main===module){
   const dir=path.resolve(process.env.EDITION_PATH||path.join(__dirname,'../..'))
   const data=JSON.parse(fs.readFileSync(path.join(dir,'Records/summary.json'),'utf8'))
   const output=path.join(dir,'实测报告-重建.html')
   fs.writeFileSync(output,book(data),{flag:'wx'})
   console.log('Rebuilt the offline reader',output)
}
