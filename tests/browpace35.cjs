'use strict'
// Timed step perturbations, including both sides of the altar. This lab
// runs the existing walking solver. It never writes a stored route.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const has=k=>process.argv.includes('--'+k)
const baseline=has('baseline'),mobile=has('mobile'),en=has('en')
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'browpace'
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
 const results=await p.evaluate(()=>{
    const {w,j,platform,blocked}=dev
    const starts=[[-.091,89.606],[.164,89.587],[-.071,89.626],[-.005,90.791],[.05,90.5]]
    let clips=0,cases=0,steps=0,drops=0,errors=0
    const rows=[]
    for(const [x,z] of starts)for(const sign of [-1,1])for(const hz of [30,60,120])for(const extra of [0,.055,.135,.212]){
       const y=platform(w,-84+x,z,27.5)
       j.pos.set(-84+x,y.y+j.eyeH,z);j.floor=y
       j.yaw=j.goalYaw=0;j.pitch=j.goalPitch=.064;j.vel.set(0,0,0)
       let stuck=0,step=0,clip,r=0
       const stops=[]
       function leg(a,b){
          const t=Math.hypot(a,b)/3.341+extra
          const n=Math.ceil(hz*t),pause=Math.ceil(hz*.551)
          const input={right:Math.sign(a),f:-Math.sign(b)}
          for(let k=0;k<n+pause;k++){
             const m=j.pos.x,v=j.pos.z
             j.advance(k<n?t/n:.551/pause,k<n?input:{})
             if(j.fly)throw Error('Unexpected flight '+JSON.stringify({x,z,sign,hz,extra,k,at:j.pos.toArray()}))
             if(k>hz*.16&&k<n&&Math.hypot(j.pos.x-m,j.pos.z-v)<.3/hz)stuck++
             const b0=blocked(w,...j.pos.toArray(),true)
             if(b0){clips++;if(!clip)clip=[step,j.pos.toArray()]}
             steps++;step++
          }
          stops.push(j.pos.toArray())
       }
       leg(1.484*sign,0);leg(0,-5.042);leg(-1.461*sign,0);leg(0,-16.061)
       let visible=w.realm.focus()?.key==='road-draw'
       const goal=w.festival.goal()?.zh
       if(!visible)drops++
       if(visible!==(goal==='朝云海画一条路'))errors++
       cases++
       rows.push({x,z,sign,hz,extra,visible,goal,stuck,clip,steps:step,stops})
    }
    return {cases,steps,clips,drops,errors,rows}
 })
 results.lab=crypto.createHash('sha256').update(fs.readFileSync(process.env.LAB_FILE||'work/lab.html')).digest('hex')
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(results,null,1),{flag:'wx'})
 console.log('Walking',results.cases,results.steps,'clips',results.clips,'misses',results.drops,'mismatch',results.errors)
 for(let t of results.rows.filter(q=>!q.visible).slice(0,6))console.log('Stopped',t.x,t.z,t.sign,t.hz,t.extra,t.stuck,t.stops.at(-1))
 assert.equal(results.clips,0)
 if(!baseline)assert.equal(results.errors,0)
},{width:mobile?393:1920,height:mobile?852:1080,locale:'zh-CN'})
