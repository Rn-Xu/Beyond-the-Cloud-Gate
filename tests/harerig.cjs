'use strict'
const es=require('esbuild')
let bundle=''
module.exports=(compact=false)=>{
 if(!bundle){
    const src=`import {T,vec,group} from './src/base'
    import {pastryHare} from './src/pastryhare'
    import {heel,poll} from './src/haremill'
    import {post} from './src/harearm'
    export function prepare(compact){
       const scene=new T.Scene()
       const w={compact,masonry:[],time:{value:0},maps:{},actors:[],dark:{value:0},scene}
       const hare=pastryHare(w,scene)
       const {root,head,tool,arms,animate}=hare
       root.position.set(0,0,0);root.rotation.y=0;root.updateMatrixWorld(true)
       const part=k=>root.getObjectByName('团雪 · '+k)
       const at=vec(),centroid=vec()
       function set(t,phase=10,done=0,chat=0,x=.018,y=1.644,z=2.152,steps=9){
          at.set(x,y,z)
          if(steps)for(let i=12;i>0;i--)animate(t-steps*.024-i*.158,at,10,0,chat)
          for(let k=steps;k>=0;k--){
             let p=phase<3?Math.max(0,phase-k*.024):phase
             animate(t-k*.024,at,p,done?p:0,chat)
          }
          root.updateMatrixWorld(true)
          for(let arm of arms)arm.tube.skeleton.update()
          return centroid.set(0,-heel,poll).applyMatrix4(tool.matrixWorld)
       }
       set(0)
       return {w,T,scene,part,set,heel,poll,post,...hare}
    }`
    bundle=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
 }
 const m={}
 Function('module',bundle)(m)
 return m.exports.prepare(compact)
}
