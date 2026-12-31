const es=require('esbuild'),assert=require('node:assert/strict')
const src=`import {T,group,vec} from './src/base'
import {warmLanterns} from './src/riceglow'
export function test(compact){
 const w={compact,maps:{glow:new T.Texture()},dark:{value:1},actors:[]}
 const scene=new T.Scene(),p=group(scene,-84,26,97)
 warmLanterns({p,w},{x:-7.406,y:.231,z:.318,upper:4.418,yaw:Math.PI/2})
 scene.updateMatrixWorld(true)
 const points=scene.getObjectByName('桂月坊 · 茜色薄绢')
 const frame=scene.getObjectByName('桂月坊 · 八棱骨')
 const boxes=[new T.Box3(),new T.Box3()],spheres=[]
 for(const mesh of [points,frame]){
    const attr=mesh.geometry.attributes.position
    let count=0
    for(let i=0;i<attr.count;i++){
       const point=vec().fromBufferAttribute(attr,i)
       const k=point.x>0?1:0
       const [x,y,z,r]=k?[1.811,2.782,.627,.895]:[-2.157,2.61,1.089,.83]
       const rho=Math.hypot(point.x-x,point.z-z)
       if(!Number.isFinite(rho+point.y)||rho>.304*r||point.y<2.002||point.y>4.207)throw Error('Detached lamp section '+point.toArray())
       if(mesh===points){
          if(!(rho>.087*r&&Math.abs(point.y-y)<.286*r))throw Error('Silk outside ribs')
          boxes[k].expandByPoint(point)
       }
       count++
    }
    spheres.push(count)
 }
 const centers=boxes.map(b=>b.getCenter(vec()).toArray())
 return {compact,vertices:spheres,centers}
}`
const m={}
Function('module',es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)(m)
for(const compact of [false,true]){
 const q=m.exports.test(compact)
 assert(q.vertices.every(n=>n>800))
 for(let i=0;i<2;i++){
    const c=q.centers[i]
    assert(Math.hypot(c[0]-[ -2.157,1.811][i],c[1]-[2.61,2.782][i],c[2]-[1.089,.627][i])<.003)
 }
 console.log(q)
}
