// Keep the real user, camera and actor transforms current between captures.
// Low-rate checks exercise the same integration under tablet-like frame gaps.
const assert=require('node:assert/strict'),fs=require('node:fs')
const check=process.argv.includes('--check'),mobile=process.argv.includes('--mobile'),photos=process.argv.includes('--shots')
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'passage'
const dir='work/review/'+label+(mobile?'-mobile':'')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.evaluate(()=>dev.j.start('explore'))
 const paths=[
  [[-3.09,40.46],[.63,39.897],[.1,35.33],[.1,34.46],[.1,32.24]],
  [[-3.09,40.46],[.65,39.435],[2.72,40.61],[3.383,44.034],[5.304,43.856],[5.304,35.93],[0,36],[0,31.57],[0,27.42]],
  [[-3.09,40.46],[-3.16,42.985],[-3.19,43.088],[-3.104,40.388],[-.23,39.543],[.08,36.03]]]
 let fail=[]
 for(let fps of process.argv.includes('--long')?[90,37,24,13]:[60,18])for(let [k,route] of paths.entries()){
   const {s,shots}=await p.evaluate(({fps,k,route,photos})=>{
    const {w,j,T,pose,draw,blocked}=dev,r=w.realm,P=j.pos
    r.marks.set('shelf',-5);r.marks.delete('crane');r.sleeping=false
    j.vel.set(0,0,0);j.motion=null;j.stow=1;j.dock=-1;j.fly=false;j.zoom=j.bow=j.arm=j.flight=0
    const x=-3.084,z=42.663
    P.set(x,6.132,z)
    w.movingParts.forEach(m=>m.update(P,0,true))
    pose(...P.toArray(),Math.PI,-.47,j.t+19,0,0)
    const focus=r.focus()?.key
    if(focus!=='crane'||!r.touch())return {s:{focus,fail:true},shots:[]}
    const start=j.t,s={fps,k,steps:0,clips:0,peak:0,near:99,radius:1,thin:0,far:0,margin:5,fade:0,stress:0,sec:0,inside:0,tunnel:0}
    const shots=[],dt=1/fps
    const c=w.paperCrane,at=c.root.position,V=new T.Vector3(),a=new T.Vector3()
    const last=new T.Vector3()
    function round(p){return p.toArray().map(n=>+n.toFixed(3))}
    function step(f=0,up=0){
       j.advance(dt,{f,up})
       const state={pos:P,t:j.t,flight:j.flight,yaw:j.yaw,pitch:j.pitch,velocity:j.speed,vr:false}
       w.craneCase.advance(state);c.advance(state)
       let t=j.t-start,dist=at.distanceTo(P)
       if(blocked(w,P.x,P.y,P.z,!j.fly))s.clips++
       if(!c.root.visible)s.fade++
       if(t>2.65){
         const rad=c.root.scale.x
         const clear=w.collision.body(at.x,at.y,at.z,false,true,.489)
         if(s.steps&&w.sight(last.x,last.y,last.z,V.subVectors(at,last),1,0)<.999)s.tunnel++
         if(dist<s.near){s.near=dist;s.when=[+t.toFixed(3),round(P),round(at)]}
         if(dist>s.far){s.far=dist;s.gap=[+t.toFixed(3),round(P),round(at)]}
         s.radius=Math.min(s.radius,rad);s.thin+=rad<.095
         s.margin=Math.min(s.margin,clear-rad*1.119)
         if(dist>6.48)s.stress++
         if(dist<.472)s.inside++
       }
       if(s.steps++){
          if(!j.fly)s.peak=Math.max(s.peak,at.distanceTo(last)/dt)
          else s.fpeak=Math.max(s.fpeak||0,at.distanceTo(last)/dt)
       }
       last.copy(at)
    }
    function snap(tag){
       if(!photos||fps!==90||k>1)return
       draw()
       shots.push([k+'-'+tag,w.renderer.domElement.toDataURL('image/jpeg',.962).split(',')[1]])
    }
    for(let i=0;i<Math.ceil((k===1?4.71:2.411)*fps);i++){
       step()
       if(i===Math.round(2.382*fps))snap('rise')
    }
    for(let [i,[x,z]] of route.entries()){
       let m=0
       for(;m<6*fps;m++){
           const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)
           if(d<.09)break
           const v=Math.atan2(dx,-dz)
           const angle=Math.atan2(Math.sin(v-j.yaw),Math.cos(v-j.yaw))
           j.yaw=j.goalYaw=j.yaw+Math.sign(angle)*Math.min(Math.abs(angle),dt*4.293)
           j.pitch=j.goalPitch=j.pitch*(1-dt*3.517)
           step(Math.abs(angle)>.331?0:Math.min(1,d*2.094))
       }
       if(m>=6*fps){
          if(k===0&&i===4&&P.z>33.477+.194&&P.z<33.477+.194+.046+.146&&Math.abs(P.x)<.17&&
             blocked(w,P.x,P.y,33.477,true)){
             // The balcony has a physical railing at z=33.477. This target is
             // deliberately beyond it: require a stop, then cross it by air.
             s.rail=round(P);j.pitch=j.goalPitch=-1.12;snap('rail')
             j.pitch=j.goalPitch=.119;j.rideAction()
             for(let a=0;a<Math.round(2.929*fps);a++){
                step(a/fps>1.35?1:0,a/fps>.963&&a/fps<1.348?.42:0)
                if(a===Math.round(1.88*fps))snap('fly')
             }
             if(!j.fly||P.z>=31.7)s.stuck=['flight',round(P)]
             s.aloft=round(P)
             if(s.stuck){
                s.up=[]
                for(let i=0;i<=10;i++){
                   const p=P.clone().add(new T.Vector3(0,.039*i,0))
                   const hit=blocked(w,...p.toArray())
                   const back=.067
                   s.up.push([+p.y.toFixed(3),hit?[hit.x,hit.y,hit.z,hit.kind]:false,!!blocked(w,p.x,p.y,p.z+back)])
                }
             }
          }else s.stuck=[i,round(P),[x,z]]
          break
       }
       for(let g=0;g<Math.ceil(.284*fps);g++)step()
       snap('stop'+i)
    }
    for(let n=0;n<Math.ceil(2.7*fps);n++)step()
    draw();snap('end')
    s.sec=+(j.t-start).toFixed(2);s.goal=round(P);s.bird=round(at);s.end=at.distanceTo(P)
    s.fail=!!(s.stuck||s.clips||s.peak>9||s.fpeak>23.5||(!k&&!s.rail)||s.inside||s.fade||s.margin<-.001||s.thin||s.tunnel||s.end>(k===0?4.61:3.86))
    return {s,shots}
   },{fps,k,route,photos})
   console.log(JSON.stringify(s))
   for(let [name,img] of shots)fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(img,'base64'))
   if(s.fail)fail.push([fps,k])
 }
 console.log('outliers',fail)
 if(check)assert.deepEqual(fail,[])
},{mobile,width:mobile?948:1366,height:mobile?442:768})
