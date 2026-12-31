// Exercise the actual rigid transforms without issuing 6,000 unnecessary
// GPU submissions. Render selected checkpoints; log separately from timing.
const fs=require('node:fs'),assert=require('node:assert/strict')
const check=process.argv.includes('--check'),mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'craneTurn'
const dir='work/review/'+label+(mobile?'-mobile':'')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.evaluate(()=>{dev.j.start('explore')})
 const bad=[]
 for(let [n,bow,side,turn,back] of [['still',0,0,0,0],['read',1,0,0,0],['near',0,.433,1,0],
    ['left',0,-.348,-1,0],['leave',0,0,0,1],['pace',0,.122,.68,.41],['look',0,0,.97,.13]]){
   const q=await p.evaluate(({n,bow,side,turn,back,long})=>{
     const {w,j,pose,blocked,T}=dev,r=w.realm
     const p=j.pos,x=-3.127+side,z=43.079+(bow?.233:0),y=6.132
     r.marks.set('shelf',-40);r.marks.delete('crane');r.sleeping=false
     j.vel.set(0,0,0);j.fly=false;j.zoom=j.bow=bow
     j.pitch=j.goalPitch=bow?-.21:-.643
     j.yaw=j.goalYaw=Math.PI+side*.84
     p.set(x,y,z)
     w.movingParts.forEach(m=>m.update(p,0,true))
     pose(x,y,z,j.yaw,j.pitch,j.t+12,0,0)
     const focus=w.realm.focus()?.key
     if(focus!=='crane')return {n,focus}
     if(!r.touch())return {n,fail:'action'}
     const c=w.paperCrane,case0=w.craneCase,root=c.root
     const prev=new T.Vector3(),prevRot=new T.Quaternion(),ini=j.t
     const fps=long?90:60,steps=fps*7,dt=1/fps
     let lastScale=0
     const q={n,focus,fps,steps,clips:0,peak:0,angular:0,dist:Infinity,thin:0,fade:0,closest:1,where:null,margin:1,low:1,ext:0}
     for(let i=0;i<=steps;i++){
       const t=i*dt
       const u=Math.min(1,Math.max(0,(t-1.709)/2.243))
       const v=u*u*(3-2*u)
       const yaw=Math.PI+side*.84+turn*v*(n==='look'?5.133:2.539)
       j.yaw=j.goalYaw=yaw
       j.advance(dt,{bend:!!bow,f:t>.53&&t<2.01?-back:0})
       if(blocked(w,p.x,p.y,p.z,true))q.clips++
       const a={pos:p,yaw:j.yaw,flight:j.flight,velocity:j.speed,vr:false,t:j.t}
       case0.advance(a);c.advance(a)
       if(!root.visible)q.fade++
       if(i){
          const speed=prev.distanceTo(root.position)/dt,rate=prevRot.angleTo(root.quaternion)/dt
          if(speed>q.peak){q.peak=speed;q.where=[+t.toFixed(3),...root.position.toArray().map(x=>+x.toFixed(3))]}
          q.angular=Math.max(q.angular,rate)
          q.ext=Math.max(q.ext,Math.abs(root.scale.x-lastScale))
       }
       q.low=Math.min(q.low,root.scale.x)
       prev.copy(root.position);prevRot.copy(root.quaternion);lastScale=root.scale.x
       q.dist=Math.min(q.dist,p.distanceTo(prev))
       if(t>2.649){
          const a=w.collision.body(prev.x,prev.y,prev.z,false,true,.523)
          q.closest=Math.min(q.closest,a)
          q.margin=Math.min(q.margin,a-root.scale.x*1.119)
          if(root.scale.x<.05)q.thin++
       }
     }
     dev.draw()
     q.end=p.toArray()
     q.bird=prev.toArray().map(n=>+n.toFixed(3));q.bend=j.zoom
     return q
   },{n,bow,side,turn,back,long})
   console.log(JSON.stringify(q))
   if(q.focus!=='crane'||q.fail||q.clips||q.peak>8.5||q.dist<.469||q.ext>.05||q.thin||q.fade||q.margin<-.001)bad.push(n)
   if(process.argv.includes('--shots')){
      const d=await p.evaluate(()=>{dev.draw();return dev.w.renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]})
      fs.writeFileSync(dir+'/'+n+'.jpg',Buffer.from(d,'base64'))
   }
 }
 console.log('outliers',bad)
 if(check)assert.deepEqual(bad,[])
},{mobile,width:mobile?966:1552,height:mobile?444:874})
