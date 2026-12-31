'use strict'
// Use the public route's two observed gifts, and the physical repeat rig.
// Project every vertex of the wire, the metallic settings and metal flash,
// not just the centre of each bend. The star stays at the place of casting.
const fs=require('fs'),assert=require('node:assert/strict'),path=require('node:path')
const create=require('./kunrig.cjs'),samples=require('./stargifts35.cjs')
const long=process.argv.includes('--long'),fast=process.argv.includes('--quick'),check=process.argv.includes('--check')
const tag=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
assert(/^[a-z0-9_-]+$/i.test(tag))
const source=Object.fromEntries(['kunreply','ferry','starmount'].map(k=>[k,require('node:crypto').createHash('sha256').update(fs.readFileSync('src/'+k+'.js')).digest('hex')]))
const measures=[]
let turned=0
const poses=long?157:fast?21:63
for(let [width,height,compact] of [[1920,1080,false],...fast?[]:[[1366,1024,false],[393,852,true],[360,876,true]]]){
 const {T,w,j,boat,root,part,quays,currentAt,trackEye,pose}=create(compact)
 const ratio=width/height,vert=ratio<.417?Math.min(84,Math.max(78,360/Math.PI*Math.atan2(.3375,ratio))):compact?78:61
 const F=Math.tan(vert*Math.PI/360),H=F*ratio
 w.eye={aspect:ratio,fov:vert};w.ferry=boat;w.dark.value=1
 const src=part('琥珀瞳').geometry,eyes=[0,src.attributes.position.count/2]
 const centerEyes=eyes.map(()=>new T.Vector3())
 const v=new T.Vector3(),p=v.clone(),r=v.clone(),q=v.clone(),proj=v.clone(),m=new T.Matrix4()
 const moon=new T.Vector3(-.278,.241,-.925).normalize()
 let dir=1,sp,cp
 function project(a){
    const z=(a.z-j.pos.z)*dir,x=(a.x-j.pos.x)*-dir,y=a.y-j.pos.y,d=z*cp+y*sp
    return a.set(x/d,(y*cp-z*sp)/d,d)
 }
 for(const pitch of compact?[0,-.158]:fast?[0,-.158,-.211]:[0,-.158,-.19,-.211]){
   for(let id of [0,1]){
    const result={width,height,pitch,id,checks:0,outside:0,outsideAtFace:0,hot:0,most:0,whileWriting:0,minX:1e5,minY:1e5,minIris:10,nearest:10,peakSpeed:0}
    sp=Math.sin(pitch);cp=Math.cos(pitch)
    for(const [num,{mark}] of samples.entries())for(const shift of (fast?[0]:[-1.552,0,1.552]))for(const back of fast?[.112,1.161]:[-.398,.112,1.161,2.717]){
       w.realm.kunMark=mark;w.realm.kunDye=num
       const pier=quays[id];dir=pier.dir
       boat.update(j.pos,0,true);j.t=0
       j.pitch=j.goalPitch=pitch;j.yaw=j.goalYaw=id?0:Math.PI
       j.pos.set(89+shift,pier.y+j.eyeH,pier.z-dir*back)
       assert(boat.answer())
       const offset=3.978+id*.311+num*1.761+shift*.162
       let prev=null,t=0
       for(let frame=0;frame<poses;frame++){
          let now=1.6841+(4.2899-1.6841)*frame/(poses-1),dt=now-t;t=now;j.t=t+offset
          boat.update(j.pos,dt,false);pose(j.t);root.visible=true;boat.visit.render(j.t)
          boat.reply.render(j.t,boat.trip());root.updateMatrixWorld(true)
          const body=boat.reply.hand,wire=body.geometry.attributes.position
          assert(body.visible)
          if(process.argv.includes('--turn')&&frame%29===1){
             const ref=wire.array.slice(),yaw=j.yaw
             j.yaw+=.58;j.pitch=pitch-.345
             boat.reply.render(j.t,boat.trip())
             assert.deepEqual(wire.array,ref,'The letter followed a new view direction')
             j.pitch=pitch;j.yaw=yaw;turned++
          }
          for(let i=0;i<2;i++){
             p.fromBufferAttribute(src.attributes.position,eyes[i]);trackEye(src,eyes[i],p)
             currentAt(p,j.t,0,r);r.applyMatrix4(root.matrixWorld)
             centerEyes[i].copy(project(r))
          }
          let x=10,y=10,d=100,moons=0,close=1e8,speed=0
          function vertex(pt){
             close=Math.min(close,pt.distanceTo(j.pos))
             project(pt)
             x=Math.min(x,H-Math.abs(pt.x))
             y=Math.min(y,F-Math.abs(pt.y))
             for(let e of centerEyes)d=Math.min(d,(pt.x-e.x)**2+(pt.y-e.y)**2)
          }
          for(let i=0;i<wire.count;i++){
             v.fromBufferAttribute(wire,i)
             if(prev)speed=Math.max(speed,proj.fromArray(prev,3*i).distanceToSquared(v))
             if(i<1160){
               if(i%8===0)q.set(0,0,0)
               if(i%8!==7)q.add(v)
               if(i%8===6&&q.multiplyScalar(1/7).sub(j.pos).normalize().distanceTo(moon)<.0654)moons++
             }
             vertex(v)
          }
          if(!fast)for(const a of Object.values(boat.reply.flares)){
             if(!a?.visible||!a.isInstancedMesh)continue
             const b=a.geometry.attributes.position
             for(let i=0;i<a.count;i++){
                a.getMatrixAt(i,m)
                for(let k=0;k<b.count;k++)vertex(v.fromBufferAttribute(b,k).applyMatrix4(m))
             }
          }
          prev=wire.array.slice()
          const px=x*width/(H*2),py=y*height/(F*2),view=[num,shift,back,+now.toFixed(3)]
          if(px<result.minX){result.minX=px;result.xAt=view}
          if(py<result.minY){result.minY=py;result.yAt=view}
          if(Math.sqrt(d)<result.minIris){result.minIris=Math.sqrt(d);result.irisAt=view}
          result.nearest=Math.min(result.nearest,close)
          result.peakSpeed=Math.max(result.peakSpeed,Math.sqrt(speed)/dt)
          if(px<0||py<0)result.outside++
          if((px<0||py<0)&&!shift)result.outsideAtFace++
          if(moons){result.hot++;result.most=Math.max(result.most,moons);if(now>=2.661&&now<=3.448)result.whileWriting++}
          result.checks++
       }
    }
    measures.push(result)
    console.log(width,pitch,id,result.checks,result.outside,result.outsideAtFace,'X',result.minX.toFixed(1),'Y',result.minY.toFixed(1),'eyes',result.minIris.toFixed(4),'moon',result.hot,result.whileWriting,result.most,'speed',result.peakSpeed.toFixed(2))
   }
 }
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify({poses,source,measures,turned},null,1))
if(check)assert(measures.every(q=>!q.outside&&q.minIris>.052&&q.nearest>1))
