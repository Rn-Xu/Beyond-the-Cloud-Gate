const src=`import {XRDevice,metaQuest3} from 'iwer'
let d=new XRDevice(metaQuest3,{stereoEnabled:true})
d.installRuntime({forceInstall:true})
d.stereoEnabled=true
window.device=d;window.xrLog=[]
window.addEventListener('unhandledrejection',e=>window.xrLog.push(String(e.reason)))
`
module.exports=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'}).outputFiles[0].text
