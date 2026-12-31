// Walk from just inside each entrance. After that only movement and Interact
// are used, including all ascents, descents and the four optional lamps.
const assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'), capture=process.argv.includes('--capture')
const out='work/review/loft'+(mobile?'phone':'')
if(capture)fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.evaluate(()=>dev.j.start('play'))
 async function image(name){
   if(!capture)return
   const b=await p.evaluate(()=>{dev.draw();return dev.w.renderer.domElement.toDataURL('image/jpeg',.981).split(',')[1]})
   fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(b,'base64'))
 }
 async function key(){
   if(mobile)await p.locator('#act').tap()
   else await p.keyboard.press('KeyF')
 }
 const names=await p.evaluate(()=>dev.w.lifts.map(l=>l.key)),boxes=[],hits=[]
 for(const keyname of names){
    const n=await p.evaluate(id=>{
      const {w,j,T,draw}=dev
      const k=w.lifts.find(l=>l.key===id)
      j.warp(id.startsWith('stars')?3:1)
      j.pos.copy(k.p.localToWorld(new T.Vector3(k.X,k.levels[0]+j.eyeH,k.Z+1.15)))
      j.goalYaw=j.yaw=-k.p.rotation.y;j.goalPitch=j.pitch=-.493
      window.meter=(frames,f=0,right=0)=>{
        let hit=0,errs=[],max=0
        for(let i=0;i<frames;i++){
          const y=j.pos.y
          j.advance(1/60,{f,right})
          max=Math.max(max,Math.abs(j.pos.y-y))
          if(dev.blocked(w,...j.pos.toArray(),true)){
            hit++
            if(errs.length<2)errs.push([i,k.p.worldToLocal(j.pos.clone()).toArray()])
          }
        }
        draw()
        return {id,hit,errs,max,pos:k.p.worldToLocal(j.pos.clone()).toArray(),standing:!j.fly,level:k.station,prompt:w.realm.focus()?.key}
      }
      return k.levels.length
    },keyname)
    let a=await p.evaluate(()=>meter(42,.493)),h=0
    await image(keyname+'0')
    console.log(keyname,'boarding',a.prompt,a.pos)
    for(let i=0;i<n;i++){
       if(a.hit)hits.push(a)
       if(a.prompt!=='lift-'+keyname+'-'+i){hits.push(a);break}
       await key()
       let b=await p.evaluate(()=>{
         const {j}=dev;j.goalPitch=-.211
         return meter(351,.0,.0)
       })
       const level=(i+1)%n
       const floor=await p.evaluate(id=>{let l=dev.w.lifts.find(t=>t.key===id);return dev.j.pos.y-dev.j.eyeH-l.floor.y},keyname)
       if(b.hit||Math.abs(floor)>.005||!b.standing||level!==b.level||b.max>.055)hits.push(b)
       if(level!==0){
          h++
          await image(keyname+level)
          if(keyname.startsWith('stars')){
             const lamp=(keyname==='starsW'?0:2)+level-1
             if(b.prompt!=='season-'+lamp){hits.push(b);break}
             await key()
             b=await p.evaluate(()=>meter(101))
             await image('light'+lamp)
          }
          // Walk beyond the pad toward a side window, then walk back.
          const side=keyname==='hallW'?-1:1
          const off=await p.evaluate(d=>meter(40,0,.594*d),side)
          const wait=await p.evaluate(()=>meter(26))
          if(off.hit||wait.hit||!wait.standing||wait.prompt?.startsWith('lift-'))hits.push(off,wait)
          b=await p.evaluate(d=>{const a=meter(40,0,-.594*d);return {...meter(27),hit:a.hit}},side)
       }
       a=b
    }
    boxes.push([keyname,h,a.level])
 }
 const info=await p.evaluate(()=>({year:dev.w.realm.has('year'),state:[...dev.w.realm.marks.keys()]}))
 console.log(boxes,info,JSON.stringify(hits.slice(0,9)))
 assert.equal(boxes.length,7);assert.equal(boxes.reduce((a,k)=>a+k[1],0),9)
 assert.ok(info.year)
 assert.deepEqual(hits,[])
},{mobile,width:mobile?412:1440,height:mobile?884:810})
