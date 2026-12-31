'use strict'
// Walk from the market entrance, draw once. Inspect the actual DOM bounds,
// opacity and the projected medal at several viewport sizes. No saved game.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const has=k=>process.argv.includes('--'+k)
const baseline=has('baseline'),mobile=has('mobile'),en=has('en')
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'labelarc'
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
 await p.evaluate(()=>{
    const {w,T,j}=dev
    j.goalPitch=.052;j.goalYaw=.008
    window.arcFrame=target=>{
       const r=w.realm,rem=target-r.elapsed('awaken')
       for(let i=0,n=Math.round(rem*60);i<n;i++){
          j.advance(1/60,{})
          if(i%3===0)dev.draw()
       }
       dev.draw()
       const hint=document.getElementById('hint'),goal=document.getElementById('goal')
       const shape=h=>{const a=h.getBoundingClientRect();return [a.left,a.top,a.right,a.bottom]}
       const opacity=+getComputedStyle(hint).opacity,stamp=w.verse.seal
       let box=null,shell=stamp.near.visible?stamp.near:stamp.far
       if(stamp.root.visible&&shell.visible&&w.blade.carrier.visible){
          const q=new T.Box3().setFromObject(shell)
          if(!q.isEmpty()){
            const v=new T.Vector3(),x=q.min,y=q.max,bounds=[1e6,1e6,-1e6,-1e6]
            for(let i=0;i<8;i++){
               v.set(i&1?y.x:x.x,i&2?y.y:x.y,i&4?y.z:x.z).project(w.eye)
               const X=(v.x+1)*innerWidth/2,Y=(1-v.y)*innerHeight/2
               bounds[0]=Math.min(bounds[0],X);bounds[1]=Math.min(bounds[1],Y)
               bounds[2]=Math.max(bounds[2],X);bounds[3]=Math.max(bounds[3],Y)
            }
            box=bounds
          }
       }
       const a=shape(hint),b=shape(goal)
       const title=hint.querySelector('strong').textContent
       return {target,age:r.elapsed('awaken'),phase:w.verse.phase,title,width:innerWidth,height:innerHeight,
          opacity,hint:a,goal:b,margin:a[1]-b[3],box,overlap:!!(opacity>.01&&box&&Math.min(box[2],a[2])>Math.max(a[0],box[0])&&Math.min(box[3],a[3])>Math.max(a[1],box[1])),
          active:hint.classList.contains('show'),gl:w.renderer.getContext().getError()}
    }
 })
 const sizes=mobile?[[393,852],[320,568],[768,1024],[660,360],[390,844],[384,640],[412,915]]:[[1920,1080],[1280,720],[1024,600],[880,768]]
 const one=target=>p.evaluate(t=>arcFrame(t),target)
 const rows=[]
 const t=await one(3.16)
 await p.waitForTimeout(460)
 for(let target of [3.62,4.53,4.76,4.91,5.08,5.81,6.34,7.34]){
   for(const [width,height] of sizes){
      await p.setViewportSize({width,height})
      await p.evaluate(()=>dev.w.resize())
      rows.push(await one(target))
      if([3.62,5.81].includes(target))await snap((target===3.62?'hint-':'rise-')+width,true)
   }
 }
 const yes=rows.filter(q=>q.target===3.62),seal=rows.filter(q=>q.box&&q.target>5.3)
 const fail=rows.filter(q=>q.overlap||q.gl)
 const report={tag:label,hash:crypto.createHash('sha256').update(fs.readFileSync(process.env.LAB_FILE||'work/lab.html')).digest('hex'),
  baseline,mobile,en,rows,checked:seal.length,fail:fail.length}
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(report,null,1))
 console.log('Arc',label,t.title,seal.length,fail.length,yes.map(q=>[q.width,q.opacity,Math.floor(q.margin)]))
 if(!baseline){
    assert(yes.every(q=>q.opacity>.94&&q.margin>=1&&q.hint[0]>=-1&&q.hint[2]<=q.width+1))
    assert(seal.length>=2*sizes.length)
    assert(!fail.length)
 }
},{width:mobile?393:1920,height:mobile?852:1080,locale:en?'en-US':'zh-CN'})
