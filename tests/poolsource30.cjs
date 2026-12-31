const es=require('esbuild')
const contents=`
  export {vec,col,smooth,clamp,damp,wrap,lerp,Batch} from './src/base'
  export {padData,padPose} from './src/pondgarden'
  export {lotusLeaf} from './src/padvein'
  export {seedPod,lotusBowl} from './src/lotusbowl'
  export {scaledCarp} from './src/silverscale'
  export {brocadeAt} from './src/brocadewake'
  export {sideOfPool,lane} from './src/koiwalk'
  export {bed,treadPlan,basinCourt,jetty,lakes} from './src/basin'
  export {pierMap,lotusPier} from './src/riversill'
`
const bundled=es.buildSync({stdin:{contents,resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'flora',external:['three'],bundle:true,write:false,define:{__DEBUG__:'true'},minify:true})
module.exports=Function('require','return '+bundled.outputFiles[0].text.replace(/^var flora=/,''))(require)
