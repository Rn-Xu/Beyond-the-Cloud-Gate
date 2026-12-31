// The near end of the festival orbit crosses the player's walking route.
// Use the real stand heights of a range of paths on Fuchun, cover the
// actual curved tail movement and check head and pendant clearance.
'use strict'
const es=require('esbuild'),fs=require('node:fs'),assert=require('node:assert/strict')
const m={}
const packed=es.buildSync({stdin:{contents:"export {lanternCourse,shoalStart} from './src/parade'",resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
Function('module',packed)(m)
const tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'lanternlane'
const {T,w,buildClearance}=require('./aorig.cjs')()
const {terrain,body}=buildClearance(w)
const long=process.argv.includes('--long'),cycles=long?5293:739
const {sin,cos,sqrt,abs,min,max}=Math
const lane=m.exports.lanternCourse(),speed=4.27,dt=lane.length/speed/cycles
const hold=new T.Object3D(),v=new T.Vector3(),P=new T.Vector3(),walk=[]
const q={cycles,lane:lane.length,eye:999,fit:0,n:0,terrain:999,body:0,critical:[],berth:999,record:0}
for(let k=-12;k<=12;k++){
   const x=k*.19
   for(let j=0;j<=79;j++){
      const z=-19.4-.108*j,h=terrain(x,z,2.511)
      if(h&&!body(x,h.y+1.65,z,true))walk.push([x,h.y+1.65,z])
   }
}
const pieces=[[0,0,.24,.506],[0,.029,-.188,.531],[0,.064,-.543,.553],[0,-.534,.114,.224]]
for(let k=0;k<cycles;k++){
   const t=k*dt+25.233+m.exports.shoalStart
   for(let i=0;i<=20;i++){
      const u=k*dt*speed-(i?1.001+3.341*i:0)
      const scale=i===0?1.423:.628+.414*(.5+.5*sin(i*172.2+1.211))
      lane.at(hold,u,t,i,scale)
      if(hold.position.z> -16.7||abs(hold.position.x)>7.4)continue
      const swing=i?.479*sin(t*4.643+i*1.11):.46556*sin(t*3.44)
      for(let j=0;j<(i?3:4);j++){
          const [x,y,z,h]=pieces[j]
          if(j===2)v.set(-.409*sin(swing),y,z-.409*cos(swing))
          else v.set(x,y,z)
          v.applyMatrix4(hold.matrix)
          const r=h*scale
          const g=body(v.x,v.y,v.z,false,true,r+.926)-r
          if(g<q.terrain){q.terrain=g;q.onSurface=[i,j,k,v.toArray()]}
          if(g<0)q.body++
          q.n++
          const d0=v.distanceTo(P.set(0,2.299,-27.507))-r
          if(d0<q.berth){q.berth=d0;q.near=[i,j,t,v.toArray()]}
          if(d0<.324)q.record++
          if(v.y>6)continue
          for(let a=0;a<walk.length;a++){
             const [X,Y,Z]=walk[a]
             if(abs(v.z-Z)>2.952)continue
             const d=sqrt((v.x-X)**2+(v.y-Y)**2+(v.z-Z)**2)-r
             if(d<q.eye){
                q.eye=d
                q.closest=[i,j,k,v.toArray(),walk[a]]
             }
             if(d<.168)q.fit++
          }
      }
   }
}
console.log(JSON.stringify(q))
fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(q))
if(process.argv.includes('--check'))assert(!q.body&&!q.fit&&q.eye>.28&&q.berth>1)
