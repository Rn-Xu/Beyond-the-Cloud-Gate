const fs=require('node:fs'),path=require('node:path'),bundle=require('./bundler.cjs'),validator=require('gltf-validator')
const run=require('../tests/browser.cjs')
process.chdir(path.resolve(__dirname,'..'))
const file=dir=>path.join(process.env.MODEL_DIR||'production/Models',dir)
fs.mkdirSync(file(''),{recursive:true})
fs.mkdirSync('work/reports',{recursive:true})
const {props:keys}=require('./catalog30.cjs')
const requested=process.argv.slice(2)
const prior=process.env.MODEL_REPORT||'work/reports/exhibit.json'
const all=fs.existsSync(prior)?JSON.parse(fs.readFileSync(prior)):{}
run(async p=>{
 await p.evaluate(()=>{
   const {w,j,advance}=dev
   j.start('explore');advance(.806)
   w.scene.updateMatrixWorld(true)
 })
 await p.addScriptTag({content:await bundle('dev/modelbank.js')})
 for(const k of requested.length?requested:keys){
    const {meta,data}=await p.evaluate(name=>window.sculpture(name),k)
    const glb=Buffer.from(data,'base64')
    const output=k+'.glb'
    const report=await validator.validateBytes(new Uint8Array(glb),{uri:output,maxIssues:20})
    const {numErrors,numWarnings,numInfos,messages}=report.issues
    const rounded=a=>a.map(n=>+n.toFixed(3))
    console.log(k,meta.triangles,rounded(meta.size).join(','),rounded(meta.center).join(','),meta.channels,glb.length,numErrors,numWarnings,numInfos)
    if(numErrors||numWarnings)console.log(messages.slice(0,4))
    if(numErrors||numWarnings)throw Error(k+' validation error')
    fs.writeFileSync(file(output),glb)
    all[k]={...meta,bytes:glb.length,numErrors,numWarnings,numInfos}
    fs.writeFileSync(prior,JSON.stringify(all,null,2))
 }
},{width:1024,height:576})
