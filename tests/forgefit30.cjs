// Numeric rig tests run without a camera, renderer, or timing assumption.
const es=require('esbuild'),assert=require('node:assert/strict')
const js=es.buildSync({stdin:{contents:`
import {strike,blows,impactPeriod} from './src/strike'
import {T,vec} from './src/base'
import {steelLevel,blankThickness} from './src/irontools'
const rig=strike(),{root,left,right,die}=rig
const pos=vec(),A=vec(),B=vec(),lo=vec(),hi=vec()
const card={poses:0,impact:0,reach:0,bend:0,turn:0,minimum:1e4,tongs:0,impactError:0,cuffGap:1e4,backGap:1e4}
const crown=steelLevel-blankThickness*.5,top=crown+blankThickness
function limits(o){
 const p=o.geometry.attributes.position
 let a=Infinity,b=-Infinity
 for(let i=0;i<p.count;i++){
    const y=p.getY(i)
    a=Math.min(a,y);b=Math.max(b,y)
 }
 return [a,b]
}
card.blade=limits(die.billet)
card.crown=limits(die.iron)[1]
const mallet=left.tool.p.children.find(o=>o.name==='流火锤')
const jaw=right.tool.p.children.find(o=>o.name==='趁热钳')
const mask=(o,fun)=>{
 const p=o.geometry.attributes.position,out=[]
 for(let i=0;i<p.count;i++)if(fun(A.fromBufferAttribute(p,i)))out.push(A.clone())
 return out
}
const base=mask(mallet,v=>v.y<=-123.99)
const handle=mask(mallet,v=>v.z<=-60&&v.x*v.x+v.y*v.y>361)
// Test the two steel contact faces. The rivet covers behind them sit
// farther from the workpiece and must stay outside this entire slab.
const jaws=mask(jaw,v=>v.z>368&&Math.abs(v.y+112)<blankThickness*.5+.12)
card.sole=base.length;card.grip=jaws.length
const inv=new T.Matrix4()
for(const work of [true,false]){
   const times=work?[.913,1.816,2.841]:[1.292,2.285,3.242]
   const period=work?3.89:impactPeriod,history=new Map()
   for(let i=0;i<Math.floor(period*150)+times.length;i++){
      const hit=i<times.length,t=hit?times[i]:(i-times.length)/150
      const b=blows(t,work)
      const task=work?1:1-b.pause
      rig.pose(t,Math.cos(t)*b.pause,Math.sin(3*t)*b.pause,b.pause,task,b.height,b.where)
      root.updateMatrixWorld(true)
      inv.copy(rig.body.matrixWorld).invert()
      card.poses++;card.impact+=Number(hit)
      for(let arm of [left,right]){
        const u=arm.wrist,v=arm.elbow,H=arm.tool.p
        for(let o of [arm.upper,arm.lower]){
           if(history.has(o)&&!hit)card.turn=Math.max(card.turn,history.get(o).angleTo(o.quaternion)*180/Math.PI)
           if(!hit)history.set(o,o.quaternion.clone())
           card.reach=Math.max(card.reach,Math.abs(o.scale.y-1))
        }
        card.bend=Math.max(card.bend,A.subVectors(u,v).angleTo(B.subVectors(H.position,u))*180/Math.PI)
        pos.copy(v).sub(H.position).applyQuaternion(H.quaternion.clone().invert())
        const socket=arm.tool.socket
        const back=A.copy(socket).lerp(pos,(-90-socket.z)/(pos.z-socket.z))
        card.cuffGap=Math.min(card.cuffGap,Math.hypot(back.x,back.y)-44-24.1)
      }
      for(let p of base){
         A.copy(p).applyMatrix4(mallet.matrixWorld)
         card.minimum=Math.min(card.minimum,A.y-top)
         if(hit)card.impactError=Math.max(card.impactError,Math.abs(A.y-top))
      }
      for(let p of handle){
         A.copy(p).applyMatrix4(mallet.matrixWorld).applyMatrix4(inv)
         if(Math.abs(A.x)<228&&A.y<165)card.backGap=Math.min(card.backGap,A.z-240*Math.sqrt(1-(A.x/228)**2))
      }
      for(let p of jaws){
         A.copy(p).applyMatrix4(jaw.matrixWorld)
         card.tongs=Math.max(card.tongs,Math.abs(Math.abs(A.y-steelLevel)-blankThickness*.5))
      }
   }
}
returnResult(card)
`,resolveDir:process.cwd()},platform:'node',bundle:true,write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text
Function('returnResult',js)(d=>{
 console.log(d)
 assert(d.sole>8&&d.grip>4&&d.poses>1400&&d.impact===6)
 assert(Math.abs(d.crown-894.1)<.001)
 assert(d.minimum>-.001&&d.impactError<.001&&d.tongs<.001)
 assert(d.reach<1e-6&&d.bend<42&&d.turn<18&&d.cuffGap>0&&d.backGap>0)
})
