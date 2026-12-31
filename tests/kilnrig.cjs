const es=require('esbuild')
let bundle
module.exports=(compact=false,game=false)=>{
 if(!bundle){
    const src=`import {T,vec,group} from './src/base'
    import {vessel} from './src/studio'
    import {Batch,lit} from './src/base'
    import {riceBatch} from './src/mooncakes'
    import {pastryHare} from './src/pastryhare'
    import {poundBowl,steamer,H,M,Z,S,B,tibia,axis,seat} from './src/kilnware'
    export function kitchenRig(compact){
       const p=new T.Scene(),w={compact,masonry:[],scene:p,time:{value:0},maps:{},actors:[],dark:{value:0}}
       const mill=poundBowl(p,w),cage=steamer(p,w),hare=pastryHare(w,p)
       const food=riceBatch(w,p),jarBatch=new Batch()
       jarBatch.frame(.362,H,1.133,0,()=>vessel(jarBatch,1,0x81b58c),.514)
       const jug=jarBatch.draw(p,lit())
       const eye=vec(-1,1.851,2.944)
       function tick(t,phase=t,done=t,take=0){
          const bearing=hare.animate(t,eye,phase,done)
          cage.open(done);food.bake(phase,done,take,bearing)
          p.updateMatrixWorld(true)
          for(let a of hare.arms)a.tube.skeleton.update()
       }
       tick(0,10,0)
       return {T,w,p,food,jug,mill,cage,hare,tick,H,M,Z,S,B,tibia,axis,seat}
    }`
    bundle=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
 }
 const m={}
 Function('module',bundle)(m)
 return m.exports.kitchenRig(compact)
}
