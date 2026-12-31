// From the title, use the atlas, draw the mountain, cross all 29
// steps, circle the moving instrument, and walk back to Star Pavilion.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const flag=k=>process.argv.includes('--'+k),tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'seven'
require('./game30.cjs')(tag,async({p,mobile,at,root,capture,snap,look,tick,tap,interact,state,walk,stroke})=>{
 at(89,22,-30)
 const step=async b=>mobile?p.locator(b).tap():p.locator(b).click()
 await step('#enter');await tick(.25)
 await tap('#atlas','KeyM');await step('[data-visit="3"]');await tick(.483)
 if(flag('night'))await tap('#dusk','KeyT')
 let q=await state();console.log('Arrival',q)
 assert(!q.fly&&!q.blocked&&!q.marks.length)
 await snap('arrival',true)
 await interact()
 await stroke('inking',v=>[-.206+.419*v,.17-.339*(1-Math.abs(2*v-1))],53)
 await tick(1.32)
 assert((await state()).marks.includes('steps'))
 await walk([0,4.18],[2.317,3.68],[3.93,2.481],[4.926,.708],[5.982,-.465],[10.762,-.465])
 await look(39.85,7.4,-.451);await snap('stairs')
 await walk([13.136,-.456],[22.926,-.449]);await snap('crossing')
 await walk([32.9,-.454],[34.131,-.454])
 await look(39.848,7.413,-.451);await snap('court')
 const marks=(await state()).marks
 assert(marks.includes('dipper')&&marks.filter(k=>/^sky\d$/.test(k)).length===7,JSON.stringify(marks))
 await walk([37.474,-.45]);await look(39.848,7.448,-.451)
 q=await state();console.log('At the armillary',q)
 assert.equal(q.key,'pole-star')
 await snap('ready',true);await snap('before')
 if(!flag('direct')){
    await walk([38.75,-.333]);await look(39.848,7.475,-.451);await snap('face')
    await walk([38.732,.757],[39.73,1.099])
    await look(39.848,7.445,-.451);await snap('cradle')
    await walk([40.206,1.017],[40.664,.118],[41.112,-.317],[41.869,-.356],[42.386,-.42])
    await look(39.848,7.423,-.451);await snap('reverse')
    await walk([41.814,-.421],[41.17,-.635],[40.691,-.756],[40.422,-1.751],[39.886,-2.096],[38.761,-1.611],[37.464,-.445])
    await look(39.848,7.427,-.451)
 }
 await interact()
 await tick(.193)
 assert((await state()).marks.includes('star'))
 const record={}
 for(let [t,name] of [[.396,'ignite'],[.986,'approach'],[1.588,'open'],[1.898,'arc'],[2.579,'dipper'],[3.117,'embedding'],[3.593,'sink'],[4.58,'stow'],[5.68,'solstice']]){
    const result=await p.evaluate(({t,full})=>{
       const {w,j,blocked,draw}=dev,r=w.realm
       let clips=0,draws=0,miss=0,max=0
       for(let i=0;i<300&&r.elapsed('star')<t-.008;i++){
          j.advance(1/60,{})
          if(blocked(w,...j.pos.toArray(),true))clips++
          if(full||i%4===0||r.elapsed('star')>=t-.008){
             draw();draws++
             if(w.verse?.cloud?.visible){
                const n=w.verse.threads.filter(s=>s.root.visible).length
                max=Math.max(max,n)
                if(!Number.isFinite(w.verse.seal.root.matrixWorld.determinant()))miss++
             }
          }
       }
       return {clips,draws,max,miss,scale:w.blade.carrier.scale.x,shown:w.blade.carrier.visible,age:r.elapsed('star'),saved:j.saved.has(3),arm:j.arm,eye:[...w.eye.position.toArray(),...w.eye.quaternion.toArray(),j.t,w.dark.value]}
    },{t,full:flag('all')})
    record[name]=result
    console.log(name,result.age,result.shown,result.scale,result.max)
    assert(!result.clips&&!result.miss&&result.saved)
    await snap(name)
 }
 if(!flag('baseline'))assert(Object.values(record).some(q=>q.max===7))
 assert(!record.solstice.shown&&!record.solstice.arm)
 if(capture)fs.writeFileSync(root+'/frames.json',JSON.stringify(record,null,1))
 await walk([34.661,-.454],[23.816,-.453],[13.078,-.453],[9.894,-.454],[5.674,-.449],[4.861,1.088],[3.819,2.44],[1.695,3.928],[0,5.374],[0,10])
 const finish=await state()
 assert(!finish.fly&&!finish.blocked&&finish.marks.includes('dipper'))
 await snap('home',true);console.log('Star bridge and safe walk around the supports OK')
},{width:flag('mobile')?393:1920,height:flag('mobile')?852:1080})
