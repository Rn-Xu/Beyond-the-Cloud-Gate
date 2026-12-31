const assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
require('./browser.cjs')(async p=>{
 const summary=await p.evaluate(long=>{
   const {w,j,T,platform,blocked}=dev
   j.start('play')
   const o=w.lunarAltar,{shrine}=w.moonCourse
   o.updateWorldMatrix(true,true)
   const vec=(...a)=>new T.Vector3(...a),Y=shrine.y
   const A=vec(),P=vec(),center=vec(-.543,0,.836).applyMatrix4(o.matrixWorld),bad=[]
   const frame=(angle,r,q=vec())=>q.set(center.x+r*Math.sin(angle),Y,center.z+r*Math.cos(angle))
   const N=long?160:32,out={floor:0,solid:0,steps:0,maxStep:0,rings:0,beyond:[],landings:0,refused:0,stowed:0}
   function floor(x,z){return platform(w,x,z,Y+.113)?.y}
   const expected=r=>r<3.465?Y:r<3.89?Y-.149:r<4.275?Y-.298:Y-.447
   const fail=(...a)=>bad.push(a.map(q=>typeof q==='number'?+q.toFixed(5):q))
   for(let i=0;i<N;i++){
      const angle=2*i*Math.PI/N,travel=angle+1.991
      const face=Math.cos(((travel+Math.PI/16+2*Math.PI)%(Math.PI/8))-Math.PI/16)
      let old
      for(let k=0;k<=100;k++){
         const r=2.338+2.236*k/100
         frame(angle,r/face,A)
         const y=floor(A.x,A.z)
         if(!Number.isFinite(y))fail('hole',i,k)
         else{
            if(y<expected(r)-.23||y>Y+.036)fail('deck',i,k,y)
            const dy=old==null?0:Math.abs(y-old)
            out.maxStep=Math.max(out.maxStep,dy)
            if(dy>.211)fail('step',i,k,old,y)
            old=y
            if(blocked(w,A.x,y+1.65,A.z,true)){
               out.solid++
               if(out.beyond.length<10)out.beyond.push([i,k,+A.x.toFixed(3),+A.z.toFixed(3),r])
               if(r<3.41)fail('walk',i,k,A.x,A.z)
            }
         }
         out.floor++
      }
   }
   function place(a,r,fly=false){
      j.warp(0)
      frame(a,r,j.pos)
      j.goalYaw=j.yaw=Math.atan2(Math.sin(a),-Math.cos(a))
      j.goalPitch=j.pitch=0
      j.pos.y=Y+1.65+(fly?1.122:0)
      j.fly=fly;j.arm=j.flight=+fly;j.dock=-1;j.motion=''
      j.vel.set(0,0,0);j.floor=fly?null:platform(w,j.pos.x,j.pos.z,Y+.24)
   }
   for(let fps of long?[24,60,90]:[30])for(let d of [-1,1]){
      place(.31,2.672)
      let total=0,prior=.31
      for(let k=0;k<fps*9.1;k++){
         const a=Math.atan2(j.pos.x-center.x,j.pos.z-center.z)
         const lead=a+.134*d
         frame(lead,2.672,A)
         j.goalYaw=j.yaw=Math.atan2(A.x-j.pos.x,j.pos.z-A.z)
         j.advance(1/fps,{f:.791})
         out.steps++
         total+=Math.atan2(Math.sin(a-prior),Math.cos(a-prior))*d;prior=a
         if(j.fly||blocked(w,...j.pos.toArray(),true)){fail('loop obstruction',fps,d,k);break}
         if(total>Math.PI*2)break
      }
      if(total<6.28)fail('loop incomplete',fps,d,total)
      else out.rings++
   }
   for(let fps of (long?[24,60,90]:[45])){
      const M=long?24:8
      for(let i=0;i<M;i++){
         const a=i*2*Math.PI/M
         place(a,2.494,true)
         if(!j.land()){out.refused++;fail('landing refused',fps,i);continue}
         let landed=false,caught=false,moved=false
         for(let k=0;k<fps*6.376;k++){
            j.advance(1/fps,k>fps*3.423?{f:.118}:{})
            out.steps++
            if(!j.fly)landed=true
            if(landed&&j.dock===1)caught=true
            if(caught&&!j.arm&&Math.hypot(j.pos.x-center.x,j.pos.z-center.z)>2.787)moved=true
            if(j.fly&&landed||blocked(w,...j.pos.toArray(),!j.fly)){fail('landing',fps,i,k,j.fly);break}
         }
         if(!moved)fail('dock',fps,i,j.dock,j.fly,j.arm)
         if(landed)out.landings++
         if(moved)out.stowed++
      }
   }
   return {...out,bad:bad.length,first:bad.slice(0,12),end:bad.slice(-7)}
 },long)
 console.log(JSON.stringify(summary))
 if(process.argv.includes('--check'))assert(summary.bad===0)
},{mobile,width:mobile?901:1320,height:mobile?453:742})
