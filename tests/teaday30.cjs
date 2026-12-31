// Every physical copy, both sides of the counter. Direct poses identify which
// views are clear. The separate bow30 test walks to the first one from spawn.
const fs=require('node:fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check')
const tag=process.argv.find(f=>f.startsWith('--label='))?.slice(8)||'teaDay'
const dir='work/review/'+tag+(mobile?'-mobile':'')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async(p,errors)=>{
 const keys=await p.evaluate(()=>{dev.j.start('play');return dev.w.teas.map(v=>v.key)})
 assert.equal(keys.length,5)
 const failures=[]
 for(let key of keys){
   const q=await p.evaluate(key=>{
      const {w,j,draw,platform,blocked,T,pose}=dev
      const a=w.teas.find(v=>v.key===key),{l,root}=a,P=j.pos
      root.updateWorldMatrix(true,false)
      j.warp(l.site<0?0:l.site)
      j.fly=false;j.motion=null;j.zoom=j.bow=1
      const focus=root.localToWorld(new T.Vector3(.081,.201,.063)),points=[]
      let picked=null
      for(let z of [1.146,.981,1.39,-1.146,-.981,-1.39]){
         const target=root.localToWorld(new T.Vector3(.021,-.634+1.65,z))
         const {x,y,z:d}=target
         const ground=platform(w,x,d,y+.31)?.y
         if(!Number.isFinite(ground)||Math.abs(ground+1.65-y)>.24||blocked(w,x,y,d,true)){
           points.push([z,'wall',ground,y-1.65]);continue
         }
         const yaw=Math.atan2(focus.x-x,d-focus.z)
         const pitch=Math.atan2(focus.y-y+.654,Math.hypot(x-focus.x,d-focus.z))
         P.copy(target);j.yaw=yaw;j.pitch=pitch
         const hit=w.realm.focus()?.key
         points.push([z,hit])
         if(!picked&&hit===key)picked=[x,y,d,yaw,pitch]
      }
      if(!picked)return {key,points}
      pose(...picked,j.t+19,0,0)
      return {key,points,picked,site:l.site,spot:root.getWorldPosition(new T.Vector3()).toArray()}
   },key)
   console.log('position',JSON.stringify(q))
   if(!q.picked){failures.push(key);continue}
   const snap=async(name,age)=>{
      const info=await p.evaluate(({age,key})=>{
         const {w,j,draw}=dev,a=w.teas.find(t=>t.key===key)
         if(age>=0)j.t=w.realm.marks.get(key)+age
         draw()
         return {img:w.renderer.domElement.toDataURL('image/jpeg',.961).split(',')[1],
            mark:w.realm.marks.get(key),t:j.t,age:a.age,amount:a.dream?.p.visible||false,jet:a.flow.jet.o.visible,fill:a.fill,focus:w.realm.focus()?.key}
      },{age,key})
      fs.writeFileSync(dir+'/'+key+'-'+name+'.jpg',Buffer.from(info.img,'base64'))
      delete info.img
      return info
   }
   const start=await snap('before',-1)
   await p.keyboard.press('f')
   const first=await p.evaluate(k=>dev.w.realm.marks.has(k),key)
   if(!first){failures.push(key+'-start');continue}
   const thread=await snap('pour',1.833)
   await p.keyboard.press('f')
   const held=await p.evaluate(k=>dev.w.realm.marks.get(k),key)
   const during=await snap('ridge',6.763)
   await p.keyboard.press('f')
   const returning=await snap('recall',.277),clearing=await snap('return',.8),again=await snap('new',4.943)
   const ok=start.focus===key&&thread.jet&&held===thread.mark&&during.amount&&returning.amount&&returning.mark===during.t&&
     Math.abs(returning.fill-during.fill)<.000001&&clearing.fill<returning.fill&&!clearing.amount&&again.amount
   if(!ok)failures.push(key+'-cycle')
   console.log(key,ok,JSON.stringify({thread,held,during,returning,clearing,again}))
 }
 console.log('failures',failures)
 if(check){assert.deepEqual(failures,[]);assert.equal(errors.length,0)}
},{width:mobile?974:1600,height:mobile?450:900,mobile})
