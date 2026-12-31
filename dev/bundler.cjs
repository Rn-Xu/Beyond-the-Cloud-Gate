// The game and the exporter must use one Three.js namespace. Using
// the exact runtime class constructors also preserves instanceof checks.
const esbuild=require('esbuild')
module.exports=async function bundle(file){
 const r=await esbuild.build({entryPoints:[file],bundle:true,write:false,format:'iife',target:'es2020',minify:true,loader:{'.skin':'binary','.png':'dataurl'},
   define:{__DEBUG__:'false'},
   plugins:[{name:'reuse-three',setup(build){
     build.onResolve({filter:/^three$/},()=>({path:'current',namespace:'runtime'}))
     build.onLoad({filter:/.*/,namespace:'runtime'},()=>({contents:'module.exports = window.dev.T'}))
   }}]})
 return r.outputFiles[0].text
}
