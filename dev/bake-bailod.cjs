const es=require('esbuild'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
const code=`import {T} from './src/base'
import {whiteFox} from './src/bairig'
const root=new T.Group(),rig=whiteFox(root),{skin}=rig
const p=new T.Vector3(),g=skin.geometry.clone()
globalThis.modes=[]
for(let i=0;i<16;i++){
  const t=2*Math.PI*i/16
  rig.pose(t,i%2?.829:-.803,i%2?.34:-.16,{flight:1,bound:Math.sin(t),run:t})
  root.updateMatrixWorld(true)
  const pos=g.attributes.position
  for(let j=0;j<pos.count;j++)skin.getVertexPosition(j,p).toArray(pos.array,3*j)
  g.computeVertexNormals()
  globalThis.modes.push({p:pos.array.slice(),n:g.attributes.normal.array.slice()})
}`
Function(es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,platform:'node',write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
require('./thin.cjs').bake('yuebai',[.363,.119],globalThis.modes)
