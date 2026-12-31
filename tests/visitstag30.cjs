const run=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('fs')
const args=process.argv.slice(2),long=args.includes('--long'),mobile=args.includes('--mobile')
const out=args.find(a=>!a.startsWith('--'))
run(async p=>{
 const r=await p.evaluate(({long,capture})=>{
  const {j,w,T,draw,blocked,platform}=dev
  const {s,model,life,counter,driver,path}=w.stag,{guard:g}=driver,r=w.realm
  const X=s.p.position
  const v=(x,y,z)=>new T.Vector3(x,y,z).add(X)
  const vec=a=>a.toArray().map((x,i)=>+(x-X.getComponent(i)).toFixed(3))
  let n=0,hits=0,maxWait=0,pic={},trace=[],issues=[],pace=60
  const step=(span,f=0)=>{
     const N=Math.max(1,Math.round(span*pace))
     for(let i=0;i<N;i++){
        j.advance(span/N,{f})
        if(blocked(w,j.pos.x,j.pos.y,j.pos.z,!j.fly)){hits++}
        n++
     }
  }
  function look(at){
     const u=at.clone().sub(j.pos)
     j.yaw=j.goalYaw=Math.atan2(u.x,-u.z)
     j.pitch=j.goalPitch=Math.atan2(u.y,Math.hypot(u.x,u.z))
  }
  function snap(k,aim){
     if(aim)look(aim)
     if(capture&&!pic[k]){
        draw()
        pic[k]=w.renderer.domElement.toDataURL('image/jpeg',.967).split(',')[1]
     }
     trace.push([k,life.phase,r.focus()?.key||'-',driver.decision.mood,+j.t.toFixed(2),vec(j.pos),vec(g.bite),+(driver.profile.turn).toFixed(2),+driver.profile.eat.toFixed(2)])
  }
  function walk(x,z){
     let stalled=0,count=0,best=1e5
     for(;count<pace*12;count++){
        const a=x+X.x-j.pos.x,b=z+X.z-j.pos.z,d=Math.hypot(a,b)
        if(d<.067)return true
        if(d<best-.00017){stalled=0;best=d}else if(++stalled>pace*.5)break
        j.yaw=j.goalYaw=Math.atan2(a,-b)
        j.pitch=j.goalPitch=0
        step(1/pace,Math.min(d*3.7,1))
     }
     return false
  }
  function event(k){
     const focus=r.focus()
     if(focus?.key!==k){issues.push(['expected',k,'got',focus?.key,vec(j.pos),j.t]);return false}
     r.touch()
     return true
  }
  j.start('play')
  w.keeper.visit();step(.23)
  snap('landing')
  if(!walk(-4.213,-.547)||!walk(-4.193,-4.984)||!walk(-3.836,-5.764))issues.push(['approach',vec(j.pos)])
  step(.27)
  snap('pantry',counter.home)
  if(event('stag-pick')){
     const keys=['lift','catch','fruit']
     for(let dt of [.214,.37,.365]){step(dt);snap(keys.shift())}
  }
  snap('exit',v(-4.2,1.93,-2.253))
  if(!walk(-4.21,-3.25)||!walk(-4.213,-.29))issues.push(['door',vec(j.pos)])
  step(.22)
  snap('outside',v(-3.91,2.01,2.16))
  for(let i=0;i<114;i++){
     const d=g.cheek.distanceTo(j.pos)
     if(d<2.372&&driver.profile.v<.77&&!driver.profile.spin&&driver.profile.eat<.424)break
     look(g.cheek);step(.125);maxWait+=.125
  }
  snap('watch',g.cheek)
  if(event('stag-offer')){
     const keys=['reach','release','loft','bite','chew','chew2','rest']
     for(let dt of [.157,.243,.231,.277,.171,.637,1.712]){step(dt);snap(keys.shift(),g.cheek)}
  }
  const hug=g.crown.clone().sub(j.pos);hug.y=0
  const next=g.crown.clone().sub(X).addScaledVector(hug.normalize(),-.617)
  walk(next.x,next.z);step(.247)
  snap('face',g.crown)
  if(event('stag-offer')){
     for(let [k,h] of [['touch',.524],['ear',.518],['bloom',.413],['soft',.52],['awake',2.036]]){step(h);snap(k,g.crown)}
  }
  if(capture&&life.flower){
     const up=model.rig.skull.getWorldPosition(new T.Vector3())
     snap('buds',up.add(new T.Vector3(.115,.474,0)))
     snap('blossom',g.center.clone().add(new T.Vector3(0,.106,0)))
     walk(-4.217,-1.312);step(.917)
     snap('rapport',g.center.clone().add(new T.Vector3(0,1.201,0)))
     snap('trail',g.center.clone().add(new T.Vector3(0,.097,0)))
  }
  const earned=['stag-fed','stag-touch'].filter(r.has)
  const bond=life.bond
  j.start('play');step(.2)
  return {n,hits,maxWait,issues,earn:earned,bond,recall:life.bond&&life.flower&&!life.held,trace,pic}
 },{long,capture:!!out})
 const {pic,trace,...report}=r
 if(out){
   const dir='work/review/'+out
   fs.mkdirSync(dir,{recursive:true})
   for(let [k,v] of Object.entries(pic))fs.writeFileSync(dir+'/'+k+'.jpg',Buffer.from(v,'base64'))
   fs.writeFileSync(dir+'/run.json',JSON.stringify({trace,...report},null,2))
 }
 console.log(JSON.stringify(report))
 for(let row of trace)console.log(row.map(q=>Array.isArray(q)?q.join(','):q).join(' '))
 assert(!r.issues.length&&r.earn.length===2&&r.bond&&r.recall&&!r.hits)
},{width:out?1440:962,height:out?810:542,mobile})
