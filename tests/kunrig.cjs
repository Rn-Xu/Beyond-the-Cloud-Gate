'use strict'
const es=require('esbuild')
let bundle=''
module.exports=(compact=false)=>{
 if(!bundle){
    const src=`import {T,vec} from './src/base'
    import {cloudKun,deckHeight} from './src/kun'
    import {currentAt,flowBody,flowWing} from './src/kuncurrent'
    import {finAt} from './src/kunwing'
    import {ferry} from './src/ferry'
    import {quays} from './src/pier'
    import {surfacePoint,seam,rib,muzzleGrid} from './src/kunhull'
    export function prepare(compact){
       const w={compact,time:{value:0},maps:{glow:null},actors:[],dark:{value:0}}
       const scene=w.scene=new T.Scene()
       w.moon={}
       w.realm={message(){},has:()=>true,obtain(){}}
       w.sound={event(){}}
       const j=w.journey={mode:'play',t:0,fly:false,eyeH:1.65,vel:vec(),pos:vec()}
       const boat=ferry(w),root=w.kun
       root.visible=true;root.updateMatrixWorld(true)
       const part=name=>root.getObjectByName('游衡 · '+name)
       const cache=new Map(),p=vec(),q=vec()
       const shift=vec()
       function trackEye(g,i,p){
          const a=g.attributes,u=w.kunEye.value
          const x=p.x<0?u.x:u.z,y=p.x<0?u.y:u.w
          if(x)p.addScaledVector(shift.fromBufferAttribute(x>0?a.lookFore:a.lookAft,i),Math.abs(x))
          if(y)p.addScaledVector(shift.fromBufferAttribute(y>0?a.lookUp:a.lookDown,i),Math.abs(y))
          return p
       }
       function positions(o,t,limits){
          const g=o.geometry
          let geometry=cache.get(o)
          if(!geometry){
             geometry=new T.BufferGeometry()
             geometry.setIndex(g.index)
             geometry.setAttribute('position',g.attributes.position.clone())
             geometry.userData.ranges=g.userData.ranges||{}
             cache.set(o,geometry)
          }
          const target=geometry.attributes.position
          const mode=o.material.userData.stream
          for(let j=0;j<target.count;j++){
             p.fromBufferAttribute(g.attributes.position,j)
             if(limits&&!limits(p))continue
             if(o.morphTargetInfluences)o.getVertexPosition(j,p)
             if(g.attributes.lookFore)trackEye(g,j,p)
             currentAt(p,t,mode,q)
             target.setXYZ(j,q.x,q.y,q.z)
          }
          return geometry
       }
       return {w,T,root,part,trackEye,boat,j,deckHeight,pose:root.userData.pose,positions,currentAt,flowBody,flowWing,finAt,quays,surfacePoint,seam,rib,muzzleGrid}
    }`
    bundle=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
 }
 const m={}
 Function('module',bundle)(m)
 return m.exports.prepare(compact)
}
