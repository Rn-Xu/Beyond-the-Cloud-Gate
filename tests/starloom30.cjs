// The initial shot uses the real festival entrance. The approach, offering,
// gesture, failure and second attempt all use game controls. There is no
// prefilled offering, mark or forced win in this comparison.
const assert=require('node:assert/strict'),fs=require('node:fs')
const has=k=>process.argv.includes('--'+k),label=process.argv.find(a=>a.startsWith('--label='))?.slice(8)||'skyLoom'
const hd=has('hd')&&!has('mobile')
require('./game30.cjs')(label,async({p,walk,look,tick,interact,mobile,root,state,cast,stroke,snap})=>{
 const shots=[],records=[]
 const record=async(name,hud=false)=>{
   const shot=await p.evaluate(()=>{
      const {j,w,T,blocked}=dev,r=w.realm,rite=w.marketRite,mark=rite.sigil
      const on=mark.visible&&mark.parent.visible
      const q=rite.loom?.guide
      const points=rite.sites.map(({u,v})=>{
         const a=mark.localToWorld(new T.Vector3(u,-v,0)).project(w.eye)
         return [(a.x+1)*innerWidth*.5,(1-a.y)*innerHeight*.5]
      })
      return {sigil:mark.position.toArray(),quaternion:mark.quaternion.toArray(),pos:j.pos.toArray(),look:[j.yaw,j.pitch],t:j.t,gift:r.elapsed('offering'),dark:w.dark.value,width:innerWidth,height:innerHeight,blocked:!!blocked(w,...j.pos.toArray(),true),on,scale:mark.scale.x,points,bar:w.ink.cadence,step:q?.count,start:q?.first,direction:q?.sign,partial:q?.fraction,done:r.has('awaken'),visible:!!w.ink?.armed}
   })
   shots.push({name,...shot,hud})
   if(hud||!has('short'))await snap(name,hud)
   assert(!shot.blocked,name+' blocked')
   return shot
 }
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 const b=p.locator('#festival')
 if(mobile)await b.tap();else await b.click()
 await tick(.21);await tick(.094);await tick(.23)
 await walk([0,5.497],[0,.914],[-4.521,.813])
 await look(-6.126,1.446,.816)
 for(let i=0;i<3;i++){await interact();await tick(.341);await tick(.611)}
 await tick(1.644);await walk([-4.736,-.811]);await look(-5.98,1.613,-.802)
 await interact();assert((await state()).marks.includes('buns'))
 await walk([-3.951,-.817],[-1.501,-4.648],[-.074,-6.232])
 await look(0,1.524,-8.218);await record('loomearly')
 await interact();await tick(.821);await record('loomrise');await tick(.931)
 await record('loomgate');await record('loomfirst',true)
 await look(0,1.982,-8.218);await record('loomfrontal')
 // Walk around without bypassing the collision mesh.
 await walk([-1.13,-6.819],[-1.268,-8.163]);await look(0,1.942,-8.218);await record('loomside')
 await walk([-1.029,-8.295]);await look(0,1.985,-8.218);await record('loomdetail')
 await p.evaluate(()=>{dev.w.sky.set(false,0);dev.draw()});await record('loomdawn')
 await p.evaluate(()=>{dev.w.sky.set(true,0);dev.draw()})
 await walk([-1.21,-6.852],[-.074,-6.232]);await look(0,1.554,-8.218)
 await interact();await tick(.836);const first=await record('loomhelp',true);await record('loomclose')
 assert((await state()).stencil==='constellation')
 const {width,height}=p.viewportSize()
 const L=Math.min(width*.68,height*.51),m=Math.min(width,height)
 const stars=Array.from({length:5},(_,i)=>[.44*Math.sin(4*i*Math.PI/5)*L,-.44*Math.cos(4*i*Math.PI/5)*L])
 const error=stars.map(([a,b],i)=>Math.hypot(width*.5+a-first.points[i][0],height*.52+b-first.points[i][1]))
 console.log('alignment',error)
 if(has('check'))assert(Math.max(...error)<1.86&&first.on)
 if(has('wrong')){
   await stroke('loop',t=>[.2*Math.sin(2*Math.PI*t),-.2*Math.cos(2*Math.PI*t)],81)
   await tick(.517);await record('loomfail',true)
   assert(!(await state()).marks.includes('awaken'))
   await tick(1.132);await cast();await tick(.794)
 }
 const origin=has('reverse')?3:0,sign=has('reverse')?-1:1
 const sample=i=>stars[(origin+sign*i+5)%5]
 const d=mobile?14:18,N=d*5
 await stroke(null,s=>{
    const k=Math.min(4,Math.floor(s*5)),a=sample(k),b=sample(k+1)
    const f=s*5-k,bend=has('wiggle')?Math.sin(17*s)*Math.sin(f*Math.PI)*.027*L:0
    return a.map((n,j)=>(n+f*(b[j]-n)+(j?.02*height:bend))/m)
 },N,async i=>{
    if(i%d!==0&&i%d!==d/2)return
    await tick(.167)
    const q=await record('loomline'+i*2/d,true)
    records.push([q.bar,q.step,q.start,q.direction,q.partial])
    assert(!q.done)
    if(!i||i%d)return
    if(has('check'))assert.equal(q.step,i/d,'stroke '+JSON.stringify(records))
 },has('flow')?.001:.12)
 if(has('flow')){
    const series=await p.evaluate(()=>{
       const {w,j,T,blocked,advance}=dev
       const b=w.brush.bank[1],rite=w.marketRite,S=rite.sigil
       const original=[],inv=new T.Matrix4()
       const u=new T.Vector3(),v=u.clone(),pt=u.clone(),previous=[]
       const clips=[],out=[]
       const zero=S.getWorldPosition(pt.clone())
       for(let i=0;i<56;i++){
          if(i)advance(1/60)
          const age=w.realm.elapsed('awaken')
          if(blocked(w,...j.pos.toArray(),true))clips.push(i)
          if(!S.visible){out.push({i,age,show:false,ink:b.visible});continue}
          S.updateWorldMatrix(true,false);inv.copy(S.matrixWorld).invert()
          const P=b.geometry.attributes.position,M=P.count/2
          let drift=0,error=0,speed=0,low=Infinity
          if(b.visible)for(let k=0;k<M;k++){
             u.fromBufferAttribute(P,k);v.fromBufferAttribute(P,k+M)
             u.lerp(v,.5).applyMatrix4(inv)
             if(!i)original.push(u.clone())
             error=Math.max(error,Math.abs(u.z-.029))
             drift=Math.max(drift,original[k].distanceTo(u))
          }
          const f=rite.stars.geometry.attributes.position
          for(let k=0;k<f.count;k++){
             u.fromBufferAttribute(f,k).applyMatrix4(S.matrixWorld)
             low=Math.min(low,u.y)
             if(k%7)continue
             if(!i)previous.push(u.clone())
             else{
                speed=Math.max(speed,u.distanceTo(previous[k/7]))
                previous[k/7].copy(u)
             }
          }
          const food=new T.Box3()
          for(const cake of rite.cakes)food.expandByObject(cake,true)
          out.push({i,age,show:true,ink:b.visible,low:low-zero.y,rice:low-food.max.y,drift,error,speed})
       }
       return {clips,out}
    })
    const visible=series.out.filter(x=>x.show),applied=visible.filter(x=>x.ink)
    const err=Math.max(...applied.map(q=>q.error)),drift=Math.max(...applied.map(q=>q.drift))
    const gap=Math.min(...visible.map(x=>x.rice))
    const speed=Math.max(...visible.map(x=>x.speed))
    console.log('folding',visible.length,applied.length,err,drift,gap,speed)
    if(has('capture'))fs.writeFileSync(root+'/motion.json',JSON.stringify(series,null,1))
    assert(!series.clips.length&&applied.length>=42&&gap>0&&drift<.001&&err<.001&&speed<.167)
    assert(series.out.slice(-7).every(q=>!q.ink&&!q.show))
    await record('loomout')
 }else{
 await record('loomcast');await tick(.117);await record('loombend')
 await tick(.154);await record('loomfall');await tick(.154);await record('loomup')
 await tick(.136);await record('loomseat')
 assert((await state()).marks.includes('awaken'))
 await tick(1.108);await record('loomout')
 }
 if(has('aim')){
    async function checkCue(name,expected,clean=false){
       const v=await p.evaluate(()=>{
          const {w}=dev,node=document.querySelector('#sign'),r=node.getBoundingClientRect()
          const f=w.marketRite.letter?.root
          return {active:w.verse.active,age:w.realm.elapsed('awaken'),shown:f?.visible,
             sign:!node.hidden,caption:node.innerText,label:node.classList.contains('look'),inside:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}
       })
       console.log(name,JSON.stringify(v))
       assert.equal(v.sign,expected,name)
       if(v.sign)assert(v.label&&v.inside,name)
       await record(name,!clean)
    }
    const at=async value=>{
       const t=await p.evaluate(()=>dev.w.realm.elapsed('awaken'))
       if(t<value)await tick(value-t)
    }
    await look(0,1.09,-8.218)
    await checkCue('signalup',true)
    await look(4,2.23,-6.19)
    await checkCue('signalturn',true)
    await look(0,3.025,-20)
    await checkCue('signalfound',false)
    await at(1.96);await checkCue('signalbloom',false,true)
    await at(2.624);await checkCue('signalline',false,true)
    await at(2.887);await checkCue('signalseal',false,true)
    const seal=await p.evaluate(()=>{const {w}=dev,m=w.realm.fiveMark
       return [w.marketRite.letter.root.visible,m.length,w.marketRite.lights.map(a=>a.tip),m[0]]
    })
    console.log('script',seal)
    assert(seal[0]&&seal[1]===49&&seal[2].every(q=>q?.length===2))
    await at(3.79)
    await look(0,.966,-8.218)
    await checkCue('signaloff',false)
 }
 console.log('step',records)
 if(has('capture'))fs.writeFileSync(root+'/track.json',JSON.stringify({shots,records,error},null,1))
},hd?{width:1920,height:1080}:{})
