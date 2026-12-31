// Actual ledge departures, summit landings and shoulder checks on every
// reachable primary granite massif. Use forced initial positions only.
const assert=require('node:assert/strict'),fs=require('fs')
const old=process.argv.includes('--before'),mobile=process.argv.includes('--mobile')
const label=process.argv.find(x=>x.startsWith('--label='))?.slice(8)
if(label)assert(/^[A-Za-z0-9_-]+$/.test(label))
fs.mkdirSync(label?'work/reports':'work/logs',{recursive:true})
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(old=>{
   const {w,j,T,platform,blocked}=dev
   j.start('play')
   const round=x=>+x.toFixed(3)
   const peaks=w.peaks||w.blocks.filter(b=>b.kind==='peak').map(q=>({...q,r:q.rx}))
   let landings=[],triggers=[],outside=0,samples=0
   for(const [id,s] of peaks.entries()){
     if(s.z>(old?123:152))continue
     // Scan shoulder probes on visible outward faces, not below ground.
     for(let k=0;k<48;k++){
       const a=k*Math.PI/24
       for(let d=.18;d<.67;d+=.039){
         let x=s.x+s.r*d*Math.sin(a),z=s.z+s.r*d*Math.cos(a),h=s.y-1.1
         if(w.collision.cast(x,h+17,z,new T.Vector3(0,-19,0),1,0)<.995)continue
         samples++
         if(blocked(w,x,h,z)&&!w.collision.body(x,h,z,false))outside++
       }
     }
     let item={id,found:0,walk:0,ok:false},winner=null
     for(let k=0;k<24;k++){
       let a=k*Math.PI/12
       for(let d=.06;d<=.284;d+=.034){
         let x=s.x+Math.sin(a)*s.r*d,z=s.z+Math.cos(a)*s.r*d
         if(x< -162||x>164||z>151||z< -226)continue
         let h=platform(w,x,z,s.y+6)
         if(!h?.rock||h.y<s.y-6)continue
         let clear=true
         for(let height=0;height<6.19;height+=.147)if(blocked(w,x,h.y+1.65+height,z)){clear=false;break}
         if(!clear)continue
         let score=0
         for(let e=1;e<=21;e++){
           let u=x+Math.sin(a)*.112*e,v=z+Math.cos(a)*.112*e
           let ground=platform(w,u,v,s.y+3.8)
           if(!ground?.rock||Math.abs(ground.y-h.y)>.253||blocked(w,u,ground.y+1.65,v,true))break
           score+=1;h=ground
         }
         item.found++
         if(!winner||winner.score<score)winner={x,z,a,score,y:platform(w,x,z,s.y+6).y}
       }
     }
     if(winner){
       const {x,z,y,a,score}=winner
       j.at();j.pos.set(x,y+7.3,z);j.fly=true;j.arm=j.flight=1
       j.yaw=j.goalYaw=Math.PI-a;j.pitch=j.goalPitch=0
       const request=j.land(true)
       let contacts=0
       for(let t=0;t<324;t++){
         j.advance(1/60)
         if(blocked(w,...j.pos.toArray(),!j.fly))contacts++
       }
       Object.assign(item,{pos:[round(x),round(y),round(z)],request,contacts,ok:!j.fly&&!j.arm&&Math.abs(j.pos.y-1.65-y)<.03&&!!j.floor?.rock})
       for(let t=0;t<Math.min(48,score*2.3);t++)j.advance(1/60,{f:.837})
       item.walk=round(Math.hypot(j.pos.x-x,j.pos.z-z))
       item.ok&&=!j.fly&&!!j.floor?.rock
     }
     landings.push(item)
   }
   const routes=[]
   for(let [start,end,z] of [[-10.511,-6.11,40.284],[-6.11,-10.511,40.284],[.011,.011,51.434]]){
      j.home()
      const ground=platform(w,start,z,1.003)
      j.pos.set(start,ground.y+j.eyeH,z)
      const edge=start===end
      j.yaw=j.goalYaw=edge?Math.PI:start<end?Math.PI/2:-Math.PI/2
      j.pitch=j.goalPitch=0
      let count=0,foot=0
      const oldNotify=j.notify
      j.notify=(k,...args)=>{if(k==='catch')triggers.push([k,j.t]);oldNotify(k,...args)}
      for(let i=0;i<214;i++){
        j.advance(1/60,{f:edge?i<67?1:0:Math.abs(j.pos.x-end)>.111?1:0})
        if(blocked(w,...j.pos.toArray(),!j.fly))count++
      }
      j.notify=oldNotify
      routes.push({start,end,edge,contacts:count,pos:j.pos.toArray().map(round),fly:j.fly,arm:j.arm,ok:edge?j.fly&&j.arm>.998:!j.fly&&Math.abs(j.pos.x-end)<.21})
   }
   return {landings,triggers,routes,outside,samples,stats:w.collision.stats}
 },old)
 fs.writeFileSync(label?'work/reports/'+label+'.json':'work/logs/ridge'+(old?'-before':'')+'.json',JSON.stringify(data,null,2))
 console.table(data.landings)
 console.table(data.routes)
 console.log('Blocked open shoulder probes',data.outside,'of',data.samples,data.stats)
 if(!old){
   assert.ok(data.landings.length>=14&&data.landings.every(x=>x.ok&&!x.contacts&&x.walk>.5))
   assert.equal(data.outside,0)
   assert.ok(data.routes.every(r=>r.ok&&!r.contacts))
   assert.equal(data.triggers.length,1)
 }
},{file:old?'work/probe/pre-ridge.html':process.env.LAB_FILE||'work/lab.html',mobile,width:mobile?393:1280,height:mobile?852:720})
