'use strict'
const es=require('esbuild')
module.exports=(method,low=process.argv.includes('--mobile'))=>{
 const src=`import {T} from './src/base'
 import {ascension} from './src/dragon'
 const w={scene:new T.Scene(),compact:${low},maps:{glow:null},time:{value:0},journey:{dragon:0},actors:[],dark:{value:0},pal:{light:new T.MeshBasicMaterial({vertexColors:true})}}
 ascension(w)
 const {body,head,root,orb,pose,hide}=w.dragonProps
 const {legs,bones,skeleton,skinList}=body
 hide(true)
 const world=t=>{pose(t);root.updateMatrixWorld(true);head.updateMatrixWorld(true);orb.updateMatrixWorld(true);skeleton.update()}
 `+method
 Function(es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}}).outputFiles[0].text)()
}
