'use strict'
// The input driver uses only the visible objective and action as in follow30.
// Locations are reset for a sweep, with no edits to goals, inventory or story.
// Test the exact centres of both side signs as well as real altar approaches.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const has=k=>process.argv.includes('--'+k)
const baseline=has('baseline'),mobile=has('mobile'),en=has('en')
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'sidewalk'
assert(/^[a-z0-9_-]+$/i.test(label))
require('./game30.cjs')(label,async({p,snap,root,walk,look,tick,interact,state,stroke})=>{
 const touch=async key=>{assert.equal((await state()).key,key);await interact()}
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 assert.equal(await p.evaluate(()=>dev.w.ui.en),en)
 await p.evaluate(()=>{dev.draw()})
 if(mobile)await p.locator('#festival').tap();else await p.locator('#festival').click()
 await tick(.21);await tick(.094);await tick(.23)
 assert(!(await state()).marks.length)
 await walk([0,5.497],[0,.914],[-4.521,.813]);await look(-6.126,1.446,.816)
 for(let i=0;i<3;i++){await touch('mortar');await tick(.341);await tick(.611)}
 await tick(1.644);await walk([-4.736,-.811]);await look(-5.98,1.613,-.802)
 await touch('basket');await walk([-3.951,-.817],[-1.501,-4.648],[-.074,-6.232])
 await look(0,1.524,-8.218);await touch('altar');await tick(.392);await tick(1.432);await touch('pentagram')
 const star=[[.01,-.44],[.26,.36],[-.42,-.13],[.42,-.13],[-.26,.36],[.01,-.44]]
 await stroke(null,s=>{
    const v=s*5,i=Math.min(4,Math.floor(v))
    return star[i].map((n,k)=>(n+(star[i+1][k]-n)*(v-i))*.46+.02*k)
 },85)
 assert((await state()).marks.includes('five-blade'))
 await tick(5.8);await tick(4.2);await tick(.35)
 const data=await p.evaluate(()=>{
    const {w,j,blocked,platform}=dev,r=w.realm,P=j.pos
    const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),rounded=n=>+n.toFixed(5)
    const starts=[
       [.767,-4.783],[.074,-6.232],[.005,-6.911],[.051,-6.978],
       [.931,-7.162],[1.62,-7.187],[1.62,-8.218],[2.02,-5.157],[1.159,-7.57]
    ]
    const rows=[]
    const left=w.marketRite.center.x,z0=w.marketRite.center.z
    const resolve=(x,z,init)=>{
       const b=platform(w,-84+x,97+z,27.5)
       if(!b||b.site!==-4)throw Error('floor '+x+' '+z)
       j.pos.set(-84+x,b.y+j.eyeH,97+z);j.floor=b
       j.pitch=j.goalPitch=-.159
       j.yaw=j.goalYaw=init
       j.vel.set(0,0,0)
       if(j.fly||j.arm||blocked(w,...P.toArray(),true))throw Error('blocked start '+x+' '+z)
    }
    const fixed=[]
    for(let side of [-1,1]){
       resolve(side*.767,-4.783,.19)
       for(let n=0;n<3;n++){
          const g=w.festival.goal()
          if(!g)throw Error('lost itinerary')
          const [x,,z]=g.pos.toArray()
          resolve(x+84,z-97,0)
          const next=w.festival.goal()
          const self=next.pos.distanceTo(g.pos)<.00001
          fixed.push({side,n,from:g.en,to:next.en,x,z,self})
          if(self||next.target==='road-draw')break
       }
    }
    for(const [ix,[a,z]] of starts.entries())for(const side of [-1,1])
    for(const hz of [15,30,60,90])for(const bias of [-.154,-.073,0,.073,.154]){
       const x=a*side,dt=1/hz,origin=j.t
       const initial=ix<5||ix===7?Math.atan2(-x,z+8.218):0
       resolve(x,z,initial)
       const track=[]
       let steps=0,clips=0,samples=0,hits=0,done=false,drops=0,stall=0,peak=0,closest=9,quiet=0
       const at=j.t
       for(;steps<hz*12;steps++){
          const g=w.festival.goal()
          if(!g)throw Error('abandoned')
          if(track.at(-1)?.[1]!==g.en)track.push([rounded(j.t-at),g.en,rounded(P.x+84),rounded(P.z-97)])
          const d=g.pos.clone().sub(P),range=Math.hypot(d.x,d.z),bearing=Math.atan2(d.x,-d.z)
          const skew=bias*Math.min(1,range*.34)*(.587+.413*Math.cos((j.t-at)*1.75))
          const dy=wrap(bearing+skew-j.goalYaw),dp=Math.atan2(d.y,range)-j.goalPitch
          const key=r.focus()?.key,face=Math.abs(wrap(bearing-j.yaw))
          j.aim(Math.max(-3.15*dt,Math.min(3.15*dt,dy)),Math.max(-1.94*dt,Math.min(1.94*dt,dp)))
          if(key==='road-draw'&&face<.213&&Math.abs(dp)<.154){
             if(++hits*dt>=.213){done=true;break}
          }else hits=0
          const f=hits||face>.95?0:Math.min(1,Math.max(.18,range*1.67))
          const X=P.x,Y=P.y,Z=P.z
          j.advance(dt,{f})
          if(j.fly||j.floor?.site!==-4){drops++;break}
          const l=Math.hypot(X-P.x,Y-P.y,Z-P.z)
          const near=Math.hypot(P.x-left,P.z-z0)
          closest=Math.min(near,closest)
          if(f>.55&&l<dt*.15)stall++;else stall=0
          peak=Math.max(peak,stall)
          const pieces=near<1.58?Math.max(1,Math.ceil(l/.042)):1
          for(let h=1;h<=pieces;h++){
             const u=h/pieces
             if(blocked(w,X+(P.x-X)*u,Y+(P.y-Y)*u,Z+(P.z-Z)*u,true))clips++
             samples++
          }
          if(range<.145&&key!=='road-draw')quiet++;else quiet=0
          if(quiet>2.4*hz||stall>1.5*hz)break
       }
       rows.push({ix,x,z,hz,bias,steps,secs:rounded(j.t-origin),done,drops,clips,samples,peak:rounded(peak*dt),closest:rounded(closest),
          end:[rounded(P.x+84),rounded(P.z-97)],track})
    }
    return {starts,fixed,rows}
 })
 const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
 data.page=sha(process.env.LAB_FILE||'work/lab.html');data.script=sha(__filename);data.mobile=mobile
 const sum=k=>data.rows.reduce((s,t)=>s+(+t[k]),0)
 const misses=data.rows.filter(t=>!t.done)
 const head=data.summary={cases:data.rows.length,complete:sum('done'),steps:sum('steps'),samples:sum('samples'),
    drops:sum('drops'),clips:sum('clips'),self:data.fixed.filter(v=>v.self).length,maxStall:Math.max(...data.rows.map(v=>v.peak)),
    worstTime:Math.max(...data.rows.map(v=>v.secs)),mostSigns:Math.max(...data.rows.map(v=>v.track.length))}
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(data),{flag:'wx'})
 console.log(head)
 if(misses.length)console.log('Unreached',misses.slice(0,2))
 assert.equal(head.cases,360)
 assert.equal(head.drops,0);assert.equal(head.clips,0)
 if(!baseline){
    assert.equal(head.self,0)
    assert.equal(head.complete,head.cases)
    assert(head.maxStall<.5)
 }
},{width:mobile?393:1920,height:mobile?852:1080,locale:'zh-CN'})
