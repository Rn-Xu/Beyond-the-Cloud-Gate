'use strict'
const es=require('esbuild')
let bundle=''
module.exports=(compact=false)=>{
 if(!bundle){
    const src=`import {T,vec} from './src/base'
    import {buildClearance} from './src/clearspace'
    import {modelDetail} from './src/outlines'
    import {aoParts,cap,aoPort} from './src/ao'
    import {aoDrift} from './src/aolacquer'
    import {aoBlink,eyeCo} from './src/aogaze'
    export function prepare(compact){
       const w={compact,masonry:[],time:{value:0},maps:{},actors:[],dark:{value:0}}
       const scene=w.scene=new T.Scene()
       w.realm={has:()=>true}
       aoParts({w,p:scene})
       const {parent:root,ranges,base,rims,lid,veins,pose}=w.ao
       root.visible=true;root.updateMatrixWorld(true)
       const part=k=>root.getObjectByName('玄鳌 · '+k)
       const hair=part('潮鬓'),thin=part('春丝'),horn=part('角冠')
       const cache=new Map(),p=vec(),q=vec()
       function positions(o,t){
          const g=o.geometry
          let geometry=cache.get(o)
          if(!geometry){
             geometry=new T.BufferGeometry()
             geometry.setIndex(g.index)
             geometry.setAttribute('position',g.attributes.position.clone())
             cache.set(o,geometry)
          }
          const target=geometry.attributes.position
          for(let j=0;j<target.count;j++){
             p.fromBufferAttribute(g.attributes.position,j)
             if(o.morphTargetInfluences)o.getVertexPosition(j,p)
             if(o.userData.flow)aoDrift(p,t,g.attributes.uv.getY(j),p)
             target.setXYZ(j,p.x,p.y,p.z)
          }
          return geometry
       }
       const geo={skull:base.geometry,shell:base.geometry,horn:horn.geometry}
       for(let d of [-1,1]){
          geo['pendant'+d]=rims.geometry
          geo['ear'+d]=base.geometry
          geo['tear'+d]=veins.geometry
       }
       function set(t){
          pose(t)
          const h=positions(hair,t),s=positions(thin,t)
          geo.lid=positions(lid,t)
          for(let d of [-1,1])for(let name of ['beard','gold','brows','fan','tgold','tbrows','tfan'])geo[name+d]=name[0]==='t'?s:h
       }
       set(0)
       return {w,T,root,part,ranges,geo,set,positions,eyeCo,aoBlink,buildClearance,modelDetail,cap,aoPort}
    }`
    bundle=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
 }
 const m={}
 Function('module',bundle)(m)
 return m.exports.prepare(compact)
}
