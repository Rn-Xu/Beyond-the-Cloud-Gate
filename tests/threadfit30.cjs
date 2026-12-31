// Sweep each real messenger bead, and then each thread returning to the
// guard. Test segments between adjacent samples against the game collision
// mesh. Apertures and bright transparent effects never act as collision.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const long=process.argv.includes('--long'),check=process.argv.includes('--check'),mobile=process.argv.includes('--mobile')
const lamp=process.argv.includes('--lamp')
const wide=process.argv.includes('--wide'),blank=process.argv.includes('--blank'),fast=process.argv.includes('--fast')
const tag=(process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'threadfit')+(mobile?'-m':'')
const folder='work/review/'+tag
fs.mkdirSync(folder,{recursive:true})
require('./browser.cjs')(async page=>{
 await page.locator('#festival').click()
 const result=await page.evaluate(({long,mobile,wide,blank,fast,lamp})=>{
   const {j,w,T,draw,platform}=dev,r=w.realm,{root}=w.marketRite
   const items=root.children,threads=w.verse.threads
   const launched=w.marketRite.lights?.map(q=>q.spark)??items.filter(o=>o.geometry?.attributes?.position?.count===78&&o.material?.transparent)
       .map(o=>items[items.indexOf(o)-1])
   if(launched.length!==5||launched.some(q=>!q.isGroup))throw Error('Check outgoing sparks '+launched.length)
   const q={last:[],distance:99,at:[],overlap:0,samples:0,fps:long?120:60,cases:[],hits:[],shots:[],tested:0,errors:0,wide,fast,blank}
   const mark=Array.from({length:49},(_,k)=>{
      const t=5*k/48,i=Math.floor(t),u=t-i
      const mix=f=>f(i*4*Math.PI/5)*(1-u)+f((i+1)*4*Math.PI/5)*u
      return [Math.round(127.5+121*mix(Math.sin)),Math.round(127.5-121*mix(Math.cos))]
   })
   if(fast&&!w.marketRite.illuminate)throw Error('Need a current lab bundle')
   r.obtain('buns');r.obtain('offering')
   const width=mobile?393:1536
   const render=w.lens.picture
   const prev=Array.from({length:10},()=>new T.Vector3())
   const point=new T.Vector3(),ray=new T.Vector3(),place=root.getWorldPosition(new T.Vector3())
   const clock=[1.35,1.99,2.65,3.57,3.94,4.32,4.79,5.053,5.25,5.55,5.837,6.25,6.46,7.16,8.16]
   if(lamp)clock.push(.64,1.071,1.446,1.652,1.734,1.786,1.845,1.918,2.103,2.213,2.297,2.38,2.545,2.726,2.87,3.118,3.329,3.724,4.184,2.948,3.025,3.076,3.173)
   q.cameras={}
   const frames=new Map(clock.map((at,i)=>[Math.round(at*q.fps),'t'+String(i).padStart(2,'0')]))
   const count=long?12:4,trials=wide?count*6:count
   const off=()=>{}
   const gaze=new T.Vector3()
   for(let s=0;s<trials;s++){
      const type=Math.floor(s/count),angle=(s%count)*2*Math.PI/count
      const D=[s%2?2.863:2.055,1.37,3.159,1.413,2.991,2.34][type]
      const pitch=[.052,-.36,-.18,.29,.017,.321][type]
      const rotation=[0,0,.284,-.217,-.497,.461][type]
      const x=place.x+D*Math.sin(angle),z=place.z+D*Math.cos(angle)
      let y=(platform(w,x,z,29)?.y??26.403)+1.65
      const sample={airborne:0,top:0,out:0,edge:0,high:-100,s,x,y,z,angle,pitch,D,hit:0,eye:300,eyeAt:[],visibleEye:300,visibleAt:[],peak:0,peakAt:[],min:1e6,tests:0,forward:0,back:0,missed:0,north:0,marks:0,peakNDC:0}
      q.cases.push(sample)
      j.t=33.88+s*17.3
      j.pos.set(x,y,z);j.yaw=j.goalYaw=-angle+rotation;j.pitch=j.goalPitch=pitch
      j.arm=j.flight=0
      if(!w.marketRite.ignite(blank?null:mark))throw Error('no ignition '+s)
      const seen=new Array(10).fill(false),base=j.t
      function span(slot,o,leg,age){
         if(!o.visible)return
         o.getWorldPosition(point)
         const d=point.distanceTo(j.pos)
         if(d<sample.eye){sample.eye=d;sample.eyeAt=[age,slot,+o.scale.x.toFixed(5)]}
         if(o.scale.x>.0001&&d<sample.visibleEye){sample.visibleEye=d;sample.visibleAt=[age,slot,+o.scale.x.toFixed(5)]}
         if(slot>=5&&o.scale.x>.001&&s%count===0){
            gaze.copy(point).project(w.eye)
            const wide=Math.max(Math.abs(gaze.x),Math.abs(gaze.y))
            if(gaze.z<1)sample.peakNDC=Math.max(sample.peakNDC,wide)
            if(gaze.z>=1||Math.abs(gaze.y)>.97||Math.abs(gaze.x)>.97)sample.missed++
            sample.north++
         }
          const u=(age-.41-.12*slot)/3.69
         if(lamp&&slot<5&&!s&&o.scale.x>.0001){
            const gap=w.collision.body(point.x,point.y,point.z,false,true,.339)-.22901*o.scale.x
            if(u>.866)q.last.push([slot,u,gap,o.scale.x])
            q.samples++
            if(gap<q.distance){q.at=[slot,age,...point.toArray()];q.distance=gap}
            if(gap<0)q.overlap++
         }
          if(slot<5&&u>=.354&&u<=.925&&o.scale.x>.012){
             gaze.copy(point).project(w.eye)
             sample.airborne++
             if(gaze.y>1)sample.top++
             if(gaze.z>1||Math.max(Math.abs(gaze.x),Math.abs(gaze.y))>1)sample.out++
             sample.edge=Math.max(sample.edge,Math.abs(gaze.x))
             sample.high=Math.max(sample.high,gaze.y)
          }
          const a=prev[slot]
         if(seen[slot]){
             ray.subVectors(point,a)
             const step=ray.length(),speed=step*q.fps
             sample.tests++;q.tested++
             if(leg==='out')sample.forward++
             else sample.back++
             if(speed>sample.peak){sample.peak=speed;sample.peakAt=[slot,age]}
             const ratio=w.collision.cast(a.x,a.y,a.z,ray,1,0)
             if(ratio<1){
                 sample.hit++
                 if(q.hits.length<400)q.hits.push([s,slot,+age.toFixed(5),...a.clone().addScaledVector(ray,ratio).sub(place).toArray().map(v=>+v.toFixed(4))])
             }
         }
         seen[slot]=true;a.copy(point)
      }
      for(let k=0;k<=8.37*q.fps;k++){
         const age=k/q.fps
         j.t=base+age
         const photo=!s&&frames.get(k)
         w.lens.picture=photo?render:off
         if(fast&&!photo&&k>0){
            const state={t:j.t,pos:j.pos,yaw:j.yaw,pitch:j.pitch,vr:false,flight:0,arm:0,eye:w.eye}
            w.time.value=j.t
            w.marketRite.illuminate(state)
            w.blade.sync(state)
            w.verse.adorn(state,w.blade.offering)
         }else draw()
         if(w.verse.seal.root.visible&&w.verse.seal.near.visible)sample.marks++
         if(photo)q.cameras[photo]=[...w.eye.position.toArray(),...w.eye.quaternion.toArray(),w.eye.fov,age,j.t,w.dark.value,w.renderer.info.render.triangles]
         if(photo)q.shots.push([photo,w.renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]])
         if(w.blade.carrier.visible&&age>5.3&&age<7)sample.min=Math.min(sample.min,j.pos.distanceTo(w.blade.o.getWorldPosition(point)))
         for(let i=0;i<5;i++){
            span(i,launched[i],'out',age)
            if(w.verse.cloud.visible&&threads[i].root.visible)span(i+5,threads[i].bead,'in',age)
         }
      }
      // Let quiet focus finish the same drawing before moving sites.
      w.lens.picture=off
      j.t=base+9.273;draw()
      if(w.verse.active)throw Error('unsettled before the next trial')
   }
   w.lens.picture=render
   q.errors=w.renderer.getContext().getError()
   return q
 },{long,mobile,wide,blank,fast,lamp})
 for(const [key,pic] of result.shots)fs.writeFileSync(folder+'/'+key+'.jpg',Buffer.from(pic,'base64'))
 delete result.shots
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(result,null,2))
 console.log(tag,result.tested,'total',result.hits.length,'first',result.hits.slice(0,5))
 for(const {s,hit,eye,peak,peakAt,tests,forward,back} of result.cases)console.log({s,hit,eye,peak,peakAt,tests,forward,back})
 if(lamp){
    const {airborne,out,top,edge,high}=result.cases[0]
    console.log('principal view',{airborne,out,top,edge,high});console.log('lamp radius',result.samples,result.overlap,result.distance,result.at)
    if(process.argv.includes('--fit'))assert.equal(out,0)
 }
 if(check){
    assert.equal(result.errors,0)
    for(const q of result.cases)assert(!q.hit&&q.visibleEye>.5&&q.forward>17*result.fps&&q.back>4*result.fps&&(blank||q.marks>1.5*result.fps),JSON.stringify(q))
 }
},{width:mobile?393:lamp?1920:1536,height:mobile?852:lamp?1080:864,mobile})
