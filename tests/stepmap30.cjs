const assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
require('./browser.cjs')(async p=>{
 const result=await p.evaluate(long=>{
    const {w,j,T,platform,blocked}=dev;j.start('play')
    const {realm:r}=w;
r.sigil=Array.from({length:49},(_,i)=>[Math.round(127+96*Math.sin(i*Math.PI/12)),Math.round(127+121*Math.sin(i*Math.PI/24))]);r.stamps[1]=r.sigil;r.alloy=1;r.obtain('bladeborn');
    const L=w.leap,D=new T.Vector3(),counts={},failures=[],areas=[],close=1.65
    const simulate=(n,dt=1/60)=>{for(let i=0;i<n;i++)j.advance(dt,{})}
    const move=(x,z,maxY,i)=>{
       j.warp(i||0)
       const h=platform(w,x,z,maxY)
       if(!h)return false
       j.pos.set(x,h.y+close,z)
       j.floor=h
       w.movingParts.forEach(t=>t.update(j.pos,0,true))
       simulate(3)
       return !blocked(w,...j.pos.toArray(),true)
    }
    const check=(x,y,z)=>{
       j.yaw=j.goalYaw=Math.atan2(x-j.pos.x,j.pos.z-z)
       j.pitch=j.goalPitch=Math.atan2(y-j.pos.y,Math.hypot(x-j.pos.x,z-j.pos.z))
       if(!L.toggle())throw Error('could not start')
       return L.toggle()
    }
    // Exercise real sliding doors for a closing hazard. Simulate another
    // agent closing both panels in mid-flight without relocating the player.
    if(!move(.009,33.12,.81,0))throw Error('threshold')
    const door=w.movingParts.filter(a=>a.o?.name.startsWith('移门')&&Math.abs(a.wall.x)<3.5&&Math.abs(a.wall.z-35)<2)
    const entered=check(.009,.578,39.6),point=L.spot.point.clone()
    const original=j.pos.clone(),reset=new Map()
    simulate(41)
    for(const part of door){
       const fn=part.update;reset.set(part,fn)
       part.update=(_,t,b)=>fn(new T.Vector3(46,21,51),t,b)
    }
    simulate(133)
    const closed={entered,point:point.toArray(),original:original.toArray(),final:j.pos.toArray(),drift:j.pos.distanceTo(original),moved:r.has('stepblade'),blocked:!!blocked(w,...j.pos.toArray(),true),leaves:door.map(x=>x.amount)}
    for(const part of door)part.update=reset.get(part)
    simulate(102)
    const opened=check(.009,.578,39.6)
    simulate(175)
    const through={opened,p:j.pos.toArray(),moved:r.has('stepblade'),blocked:!!blocked(w,...j.pos.toArray(),true)}
    move(26.792,-194.868,8.36,4)
    const confirm=check(22,8.08,-198.4)
    const fixed=L.spot.point.clone()
    simulate(24)
    const obstruction={kind:'cyl',x:fixed.x,z:fixed.z,rx:.4,rz:.4,low:fixed.y,y:fixed.y+1.884}
    w.blocks.push(obstruction)
    simulate(158)
    w.blocks.pop()
    const blockedMark={confirm,distance:fixed.distanceTo(j.pos),arm:j.arm,busy:L.active}
    move(26.792,-194.868,8.36,4)
    check(22,8.08,-198.4)
    simulate(46)
    j.home();simulate(131)
    const interrupt={p:j.pos.toArray(),arm:j.arm,active:L.active,stow:j.stow,veil:L.veil}
    const angleCount=long?50:16,alt=long?15:7
    let peaks=0,held=0,taken=0,across=0,removed=0,walked=0
    const src=[
      ['forecourt',0,26.48,3,0],['hall',0,38.714,1,0],['eaves',0,35.714,15,0],
      ['skylight',27,-194.7,20,4],['forge',26.792,-194.868,9,4],['quench',29.88,-197.398,9,4],
      ['stairs',27.26,-215.16,9.6,4],['lake',-84.44,-49.84,7.12,2],['below',-88.52,-49.872,6.32,2],
      ['terrace',-.892,-2.032,.4,0],['gong',29.574,-82.04,33.3,1],['tower',89,-20,22.4,3],
      ['market',-84,102,27.23,0],['ridge',-94,97.62,40,0]]
    const memo=[]
    for(const [name,x,z,h,id] of src){
       if(!move(x,z,h,id)){areas.push([name,'cannot stand']);continue}
       const here=j.pos.clone()
       let accepted=0,total=0
       for(let k=0;k<angleCount;k++){
         const a=(k+.0713)*2*Math.PI/angleCount
         for(let l=0;l<alt;l++){
            const pitch=-1.17+(l+.21)*1.849/alt
            const s=L.solve(here,D.set(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),-Math.cos(a)*Math.cos(pitch)))
            const key=s.reason||'yes'
            counts[key]=(counts[key]||0)+1;total++
            if(!s.ok)continue
            accepted++
            const pt=s.point,H=platform(w,pt.x,pt.z,pt.y+.32)
            const fail=(!H||H.y<pt.y-.01||H.y>pt.y+.43||!!blocked(w,pt.x,pt.y+1.65,pt.z,true))?'body':
                (w.sight(here.x,here.y,here.z,D.copy(pt).setY(pt.y+.162).sub(here),1,0)<.99?'sight':null)
            if(fail)failures.push([fail,name,a,pitch,...pt.toArray(),H?.y])
            peaks=Math.max(peaks,s.distance)
            if(accepted%(long?7:9)===1)memo.push([[x,z,h,id],name,a,pitch,pt.toArray()])
         }
       }
       areas.push([name,accepted,total])
    }
    // Regular platforms can change state while landing. Check at 30, 60,
    // and 90 Hz, including the first few normal walking frames afterwards.
    for(const [from,name,yaw,pitch,point] of memo){
       if(!move(...from)){removed++;continue}
       const t=j.pos.clone()
       j.yaw=j.goalYaw=yaw;j.pitch=j.goalPitch=pitch
       if(!L.toggle()||!L.toggle()){L.cancel();removed++;continue}
       const goal=L.spot.point.clone();goal.y+=close
       let gap=0,hit=0
       const fps=[30,60,90][held%3];held++
       for(let i=0;i<fps*3;i++){
         j.advance(1/fps,{})
         if(i/fps<1.32-1/fps)gap=Math.max(gap,t.distanceTo(j.pos))
         if(blocked(w,...j.pos.toArray(),true))hit++
       }
       const ds=j.pos.distanceTo(goal),rest=t.distanceTo(j.pos)
       if(ds<.39)taken++;else if(rest<.055)across++
       walked+=fps*3
       if(gap>.042||ds>=.39&&rest>=.055||hit>0||j.fly||j.arm||L.active)failures.push(['landing',name,yaw,pitch,goal.toArray(),j.pos.toArray(),gap,ds,rest,hit,j.fly,j.arm,L.active])
    }
    return {closed,through,blockedMark,interrupt,counts,areas,peaks,held,taken,across,removed,walked,errors:failures.length,first:failures.slice(0,12)}
 },long)
 console.log(JSON.stringify(result))
 const {closed,through,blockedMark,interrupt}=result
 assert(closed.entered&&closed.leaves.length===2&&!closed.moved&&closed.drift<.005&&!closed.blocked)
 assert(through.opened&&through.moved&&through.p[2]>37&&!through.blocked)
 assert(blockedMark.confirm&&!blockedMark.arm&&blockedMark.distance>4&&!blockedMark.busy)
 assert(!interrupt.arm&&!interrupt.active&&!interrupt.veil&&Math.abs(interrupt.p[2]-26.483)<.1)
 assert(result.taken>20&&result.errors===0)
},{mobile})
