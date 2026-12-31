const assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),shots=process.argv.includes('--shots'),wide=process.argv.includes('--wide')
const name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'wading'
const reeds=process.argv.includes('--reeds'),hd=process.argv.includes('--hd'),records={}
const out='work/review/'+name+(mobile?(wide?'-wide':'-mobile'):'')
const align=process.argv.find(a=>a.startsWith('--align='))?.slice(8)
const reference=align?JSON.parse(fs.readFileSync('work/review/'+align+(mobile?'-mobile':'')+'/visits.json','utf8')):null
if(shots)fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async p=>{
  const cdp=mobile?await p.context().newCDPSession(p):null
  const fingers=[]
  function touches(type){return cdp.send('Input.dispatchTouchEvent',{type,touchPoints:fingers})}
  async function touchDown(id){
     const b=await p.locator('#'+id).boundingBox()
     assert.ok(b,'control '+id+' hidden')
     const x=b.x+b.width*.5,y=b.y+b.height*.5
     assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.id,[x,y]),id,'overlay '+id)
     fingers.push({x,y,id:fingers.length+1})
     await touches('touchStart')
  }
  // CDP touchEnd addresses the released point, not the remaining fingers.
  async function release(){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[fingers.pop()]})}
  async function shot(name,ui=false){
     if(!shots)return
     const path=out+'/'+name+'.jpg'
     if(ui)await p.screenshot({path,quality:96})
     else fs.writeFileSync(path,Buffer.from(await p.evaluate(()=>{dev.draw();return dev.w.renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]}),'base64'))
  }
  const inputStep=frames=>p.evaluate(n=>{
     const {j,w,draw}=dev
     const drops=[]
     for(let i=0;i<n;i++){
        j.advance(1/60,w.controls.sample())
        drops.push(j.zoom)
     }
     draw()
     return {drops,mode:j.mode,fly:j.fly,zoom:j.zoom,key:w.realm.focus()?.key,tea:w.realm.has('tea-home'),y:j.pos.y,eye:w.eye.position.y,depth:j.depth,t:j.t,fov:w.eye.fov}
  },frames)
  const travel=async(...way)=>{
     const a=await p.evaluate(([way,reeds])=>{
        const {j,w,draw,blocked,T}=dev,P=j.pos
        let steps=0,clips=0,len=0,peak=0
        for(let [x,z] of way){
           for(let i=0;i<750;i++){
              const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)
              if(d<.067)break
              j.yaw=j.goalYaw=Math.atan2(dx,-dz);j.pitch=j.goalPitch=0
              const old=P.clone()
              j.advance(1/60,{f:Math.min(1,d*2.38),bend:reeds&&j.bow>.5})
              if(blocked(w,P.x,P.y,P.z,true))clips++
              len+=old.distanceTo(P)
              peak=Math.max(peak,old.distanceTo(P))
              steps++
              if(i===749)throw Error('miss '+JSON.stringify({x,z,P:P.toArray(),hit:blocked(w,P.x+dx/d*.085,P.y,P.z+dz/d*.085,true)?.kind}))
           }
           for(let i=0;i<19;i++)j.advance(1/60,{bend:reeds&&j.bow>.5})
        }
        draw()
        return {steps,clips,len,peak,xyz:P.toArray()}
     },[way,reeds])
     console.log('walk',a);assert.equal(a.clips,0)
  }
  const face=(x,y,z)=>p.evaluate(([x,y,z])=>{
     const {w,j,draw}=dev,P=w.eye.position
     j.goalYaw=j.yaw=Math.atan2(x-P.x,P.z-z)
     j.goalPitch=j.pitch=Math.atan2(y-P.y,Math.hypot(x-P.x,z-P.z))
     draw()
  },[x,y,z])
  const start=await p.evaluate(()=>{dev.j.start('play');dev.j.warp(2);dev.advance(.791);return dev.j.pos.toArray()})
  console.log('start',start)
  let elapsed=0
  for(let d of [1,-1]){
     const W=(x,z)=>[-86+d*x,-54+z]
     const name=d===1?'east':'west'
     await travel(W(0,4.162),W(2.765,4.185),W(4.227,4.178))
     await face(-86+d*4.182,5.976,-51.934)
     await shot(name+'-arrive',true)
     const upright=await inputStep(8)
     if(mobile)await touchDown('stoop')
     else await p.keyboard.down('c')
     const low=await inputStep(49)
     console.log(name,'upright',upright.y,'depth',low.depth,'eye',low.eye,low.zoom,'time',low.t)
     assert.equal(low.zoom,1);assert.ok(low.eye<6.02&&low.eye>5.296&&!low.fly)
     await face(-86+d*4.184,5.897,-51.944)
     await shot(name+'-water')
     await shot(name+'-ui',true)
     const r=await p.evaluate(()=>{
        const {j,w,T,blocked,draw}=dev
        const Q=new T.Vector3()
        const o={clips:0,views:0,nearest:3,greet:0,seen:0,blocked:0,peek:5}
        const look=j.yaw
        for(let i=0;i<420;i++){
           j.advance(1/60,w.controls.sample())
           if(i%6===0){
              draw()
              if(blocked(w,j.pos.x,j.pos.y,j.pos.z,true))o.clips++
              if(w.sight(j.pos.x,j.pos.y,j.pos.z,Q.subVectors(w.eye.position,j.pos),1,.079)<.9999)o.blocked++
              const p=w.eye.position
              for(let f of w.fish.children){
                 if(!f.isMesh)continue
                 const q=f.getWorldPosition(Q)
                 if(q.distanceTo(p)<o.nearest)o.nearest=q.distanceTo(p)
                 if(f.userData.visit>.63)o.greet++
                 q.project(w.eye)
                 if(Math.abs(q.x)<.93&&Math.abs(q.y)<.91&&Math.abs(q.z)<1)o.seen++
              }
              o.views++
           }
        }
        return o
     })
     console.log('waterside',r)
     if(process.argv.includes('--check'))assert.ok(r.greet>0&&r.seen>0&&r.nearest<1.56)
     assert.equal(r.clips+r.blocked,0)
     await shot(name+'-visit')
     if(reeds){
       const A=(x,y,z)=>face(-86+d*x,6+y,-54+z)
       const measure=async(title,target,time,night=false)=>{
          await inputStep(time)
          await p.evaluate(n=>dev.w.sky.set(n,0),night)
          await A(...target)
          const stats=await p.evaluate(()=>{
             const {w,j,T,blocked}=dev,P=j.pos,c=w.eye.position
             return {body:P.toArray(),eye:c.toArray(),q:w.eye.quaternion.toArray(),t:j.t,light:w.dark.value,
                     blocked:!!blocked(w,P.x,P.y,P.z,true),arm:j.arm,
                     probe:w.sight(P.x,P.y,P.z,new T.Vector3().subVectors(c,P),1,.109),
                     head:!!w.collision.body(c.x,c.y,c.z,true,true),depth:j.depth,zoom:j.zoom,
                     fov:w.eye.fov,actors:w.fish.children.map(o=>o.position.toArray())}
          })
          const key=name+'-'+title
          console.log('inlet',key,stats.t.toFixed(3),stats.probe,stats.head,stats.blocked,stats.zoom,stats.eye.map(v=>v.toFixed(3)))
          assert(!stats.head&&!stats.blocked&&stats.probe>.999&&!stats.arm)
          if(reference){
             const fixed=await p.evaluate(ref=>{
                const {w,j,draw,T,blocked}=dev,P=j.pos,c=w.eye
                const keep=[j.yaw,j.pitch,j.zoom,j.dip,j.speed,j.t,...P.toArray()]
                const q=new T.Euler().setFromQuaternion(new T.Quaternion().fromArray(ref.q),'YXZ')
                P.fromArray(ref.body);j.t=ref.t;j.yaw=-q.y;j.pitch=q.x;j.zoom=ref.zoom;j.speed=0
                j.dip=ref.zoom?((ref.body[1]-ref.eye[1])/ref.zoom-.654)/.498:0
                draw()
                const details={body:P.toArray(),eye:c.position.toArray(),q:c.quaternion.toArray(),t:j.t,light:w.dark.value,
                   blocked:!!blocked(w,P.x,P.y,P.z,true),arm:j.arm,probe:w.sight(P.x,P.y,P.z,new T.Vector3().subVectors(c.position,P),1,.109),
                   head:!!w.collision.body(c.position.x,c.position.y,c.position.z,true,true),zoom:j.zoom,fov:c.fov,
                   actors:w.fish.children.map(o=>o.position.toArray())}
                const image=w.renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]
                ;[j.yaw,j.pitch,j.zoom,j.dip,j.speed,j.t,P.x,P.y,P.z]=keep
                draw()
                return {details,image}
             },reference[key])
             const pose=fixed.details,old=reference[key]
             for(let k of ['body','eye','q'])assert(pose[k].every((n,i)=>Math.abs(n-old[k][i])<1e-7),key+' '+k)
             assert(pose.t===old.t&&pose.light===old.light&&pose.fov===old.fov&&pose.probe>.999&&!pose.blocked&&!pose.head)
             records[key]={...pose,matched:align,walking:stats}
             if(shots)fs.writeFileSync(out+'/'+key+'.jpg',Buffer.from(fixed.image,'base64'))
          }else{
             records[key]=stats
             await shot(key)
          }
          if(shots)fs.writeFileSync(out+'/visits.json',JSON.stringify(records,null,1))
       }
       await measure('ripples',[d>0?4.293:5.076,-.458,d>0?2.17:2.874],15)
       await measure('foot',[3.546,-.408,4.047],4)
       await measure('shoal',[3.484,-.173,1.821],127)
       await travel(W(4.194,3.213),W(4.191,2.401))
       await measure('ridge',d>0?[3.646,-.55,1.586]:[5.452,-.586,1.037],22)
       await measure('current',d>0?[3.135,-.232,1.394]:[3.298,-.169,1.234],71)
       await measure('night',d>0?[3.135,-.232,1.394]:[3.298,-.169,1.234],17,true)
       await measure('shaded',[4.128,-.108,.461],49)
       if(d>0){
          await travel(W(3.467,2.397))
          await measure('clump',[3.681,-.505,1.645],27)
          await measure('bed',[3.677,-.697,1.444],67)
          await measure('toward',[2.717,-.232,.857],108)
          await measure('turn',[4.446,-.163,1.178],156)
          await travel(W(4.191,2.401))
       }else{
          await travel(W(4.865,2.293))
          await measure('clump',[5.059,-.41,1.031],27)
          await measure('bed',[5.368,-.624,1.174],55)
          await measure('toward',[5.924,-.398,1.467],114)
          await measure('turn',[3.121,-.257,1.232],152)
          await travel(W(4.191,2.401))
       }
       await travel(W(4.194,3.213),W(4.227,4.178))
       await measure('exit',[3.304,-.171,4.137],22)
    }
    if(mobile)await release()
     else await p.keyboard.up('c')
     const stand=await inputStep(35)
     assert.equal(stand.zoom,0)
     assert.ok(Math.abs(stand.eye-upright.eye)<.046)
     await travel(W(3.226,4.154),W(1.858,4.164),W(0,4.19))
  }
  console.log('Shallower stance and return OK')
},{mobile,width:mobile?412:hd?1920:1600,height:mobile?869:hd?1080:900})
