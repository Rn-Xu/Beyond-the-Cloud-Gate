const assert=require('node:assert/strict')
require('./game30.cjs')('studiojump',async api=>{
 const {begin}=require('./rooms.cjs')(api)
 const {p,mobile,snap,tick,tap,state,interact}=api
 await begin()
 const use=async k=>{if(mobile)await p.locator(k).tap();else await p.locator(k).click();await tick(.22)}
 for(let key of ['highE','sideE','highW','sideW','highE']){
    await use('#goal')
    await use('[data-chapter="6"]')
    const vh=await p.evaluate(()=>{
       const e=document.querySelector('.studiojump'),h=e.getBoundingClientRect()
       return {x:h.x,y:h.y,w:h.width,over:e.scrollWidth-e.clientWidth}
    })
    assert(vh.x>=-.1&&vh.w>40&&vh.over<2)
    await snap('journal',true)
    await use('[data-studio="'+key+'"]')
    await tick(.433)
    const info=await p.evaluate(key=>{
       const {j,w}=dev,l=w.lifts.find(k=>k.key===key)
       return {spot:l.p.worldToLocal(j.pos.clone()).toArray(),goal:l.Z,lvl:l.station,yaw:j.yaw}
    },key)
    console.log('entrance',key,info)
    assert(Math.abs(info.spot[2]-info.goal-1.209)<.1)
    assert(!(await state()).blocked)
    await snap('door'+key,true)
    if(info.lvl>0){
       assert.equal((await state()).key,'call-'+key+'-0')
       await interact();await tick(5.1)
    }
    const x=await p.evaluate(()=>{
       const {w,j,advance,blocked}=dev
       let hits=0
       for(let i=0;i<22;i++){
          j.advance(1/60,{f:1})
          if(blocked(w,...j.pos.toArray(),true))hits++
       }
       advance(.218)
       return {fly:j.fly,hits,task:w.realm.focus()?.key}
    })
    assert(!x.hits&&!x.fly&&x.task==='lift-'+key+'-0',JSON.stringify(x))
    await interact();await tick(5.833)
    const v=await p.evaluate(k=>dev.w.lifts.find(l=>l.key===k).station,key)
    assert.equal(v,1)
    assert(!(await state()).blocked)
    await snap('arrived'+key)
 }
})
