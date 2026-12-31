'use strict'
// Use the production interaction, mesh and per-frame animation to check
// the three food props against one another and both physical dish shells.
const es=require('esbuild'),assert=require('node:assert/strict')
const {pairs,precompute}=require('./movingclearance30.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
const source=`import {T,Batch,vec} from './src/base'
import {ritual} from './src/constellation'
export default function prepare(compact){
 const scene=new T.Group(),times={},pos=vec(0,2.048,-6.2)
 const w={scene,journey:{pos,zoom:0,mode:'play',pitch:-.193,yaw:0,t:0},actors:[],ao:{stations:Array.from({length:5},(_,i)=>vec(i,1,-11))},masonry:[],compact,time:{value:0},maps:{glow:null},dark:{value:1},sound:{event(){}}}
 w.realm={message(){},has:k=>k==='buns'||times[k]!=null,elapsed:k=>times[k]==null?1e4:w.time.value-times[k],obtain:k=>{times[k]=w.time.value}}
 const s={w,p:scene,b:new Batch(),pad(){},solid(){},data:{id:-4}}
 s.b.detail=new Batch();s.b.contact=()=>{}
 ritual(s)
 const offer=w.interests.find(a=>a.key==='altar')
 const awaken=()=>{times.awaken=1.461}
 function start(phi){
    pos.set(2*Math.sin(phi),2.053,-8.218+2*Math.cos(phi))
    w.journey.yaw=-phi;w.time.value=0;times.awaken=null
    offer.use(w.realm,w.journey)
 }
 function tick(t){
    w.time.value=w.journey.t=t
    for(let f of w.actors)f({t,pos})
    w.marketRite.carry.draw({t,pos})
    scene.updateMatrixWorld(true)
 }
 return {T,w,pos,scene,start,tick,awaken}
}`
const src=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',loader:{'.png':'dataurl','.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const pack={};Function('module',src)(pack)
for(const compact of [false,true]){
 const {T,w,pos,scene,start,tick,awaken}=pack.exports.default(compact)
 const {cup,cakes}=w.marketRite
 const shape=cakes.map(o=>precompute(o.geometry))
 const body=cup.vessel.map(precompute),plate=cup.well.map(precompute)
 const a=new T.Box3(),p=new T.Vector3(),q=new T.Vector3()
 const data={compact,states:0,broad:0,tests:0,hits:{},contact:0,first:{},bottom:[],sunk:0}
 function contact(x,m,y,n,label,meta){
    data.broad++
    const floor=label.includes('liner')
    const hit=pairs(x,m,y,n,floor?(tri,other)=>{
       // Flat contact patches are intended, any hit above their 0.01 mm
       // seating tolerance counts as a crossing.
       return Math.max(tri.a.y,tri.b.y,tri.c.y,other.a.y,other.b.y,other.c.y)<=.79001
    }:null,1)
    data.tests+=hit.tested;data.contact+=hit.excluded
    if(hit.hits){
       data.hits[label]=(data.hits[label]||0)+hit.hits
       data.first[label]??=[meta,hit.where[0]]
    }
 }
 const angles=long?32:8,fps=long?70:25
 for(let h=0;h<angles;h++){
    start(h*2*Math.PI/angles)
    for(let n=1;n<=Math.ceil((h===0?2.89:1.104)*fps);n++){
       const t=n/fps
       if(t>=1.461)awaken()
       tick(t);data.states++
       for(let i=0;i<3;i++){
          const cake=cakes[i],g=cake.geometry
          if(!cake.visible||cake.scale.x<1e-5)continue
          const P=g.attributes.position
          const bounds=g.boundingBox||((g.computeBoundingBox()),g.boundingBox)
          const low=a.copy(bounds).applyMatrix4(cake.matrixWorld).min.y
          if(low<1.19299||h===0&&Math.abs(t-1.28)<.5/fps){
             let min=1e4
             for(let k=0;k<P.count;k++)min=Math.min(min,p.fromBufferAttribute(P,k).applyMatrix4(cake.matrixWorld).y)
             if(t>=1.201&&t<=1.362&&h===0)data.bottom[i]=min-1.193
             if(min<1.19299)data.sunk++
          }
          const meta=[h,t,i]
          for(const k of [0,1,2]){
             contact(body[k],cup.anchor.matrixWorld,shape[i],cake.matrixWorld,'bronze'+k,meta)
             // The centre is flush, so only test when approaching or
             // departing. The 0.449 m seat is flat to every edge.
             if(k===2)continue
             if(low>=1.19299&&Math.hypot(cake.position.x,cake.position.z)<.266&&Math.abs(cake.rotation.z)<.00001)continue
             contact(plate[k],cup.anchor.matrixWorld,shape[i],cake.matrixWorld,'liner'+k,meta)
          }
          for(let k=0;k<i;k++)if(cakes[k].visible)contact(shape[k],cakes[k].matrixWorld,shape[i],cake.matrixWorld,'buns-'+k+'-'+i,meta)
       }
    }
 }
 console.log(JSON.stringify(data))
 if(check)assert(!Object.keys(data.hits).length&&!data.sunk&&data.bottom.length===3&&data.bottom.every(h=>h<.00001))
}
