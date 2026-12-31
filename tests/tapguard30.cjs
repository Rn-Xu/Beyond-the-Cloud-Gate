// Some mobile browsers issue a delayed compatibility click after they
// have already delivered pointerup. Reproduce it after the HUD has changed.
const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 await p.locator('#enter').tap()
 await p.evaluate(()=>{dev.w.memory.visit();dev.advance(.5)})
 let runs=0
 for(const en of [false,true]){
    if(en)await p.locator('#lang').tap()
    for(const [width,height] of [[320,688],[360,750],[390,844],[669,375],[844,390],[900,1280],[1280,800]]){
       await p.setViewportSize({width,height})
       await p.evaluate(()=>dev.advance(.091))
       const ok=await p.evaluate(()=>{
          const {w,j,draw}=dev,commands=['ride','ink','act'].map(k=>document.getElementById(k))
          let n=0,drift=0,overlap=false
          const rects=()=>commands.map(o=>o.getBoundingClientRect())
          const check=()=>{
             const [a,b,c]=rects()
             if(!a.width||!b.width||!c.width)throw Error('controls unavailable')
             for(const x of [a,b,c]){
                 const y=document.querySelector('#pad').getBoundingClientRect()
                 if(x.x<0||x.y<0||x.right>innerWidth+1||x.bottom>innerHeight+1||x.x<y.right&&x.top<y.bottom&&x.bottom>y.top)overlap=true
             }
          }
          check()
          for(let type of ['touch','pen']){
             dev.advance(.236) // allow the intentional .157s use cooldown
             const [ride,ink,act]=commands,box=rects()
             const tap=(obj,id)=>{
                 const r=obj.getBoundingClientRect()
                 const arg={bubbles:true,detail:1,pointerType:type,pointerId:id,clientX:r.x+.5*r.width,clientY:r.y+.5*r.height}
                 for(const name of ['pointerdown','pointerup'])obj.dispatchEvent(new PointerEvent(name,arg))
                 draw()
                 // A delayed click that would land on the sibling in a
                 // reflowing column must not execute a second action.
                 ride.dispatchEvent(new PointerEvent('click',arg))
                 n++
                 if(j.fly||j.arm)throw Error('retargeted flight')
             }
             tap(act,24)
             if(!w.ink.armed)throw Error('not drawing '+[type,w.realm.focus()?.key,j.t,innerWidth])
             const now=rects()
             for(let i=0;i<2;i++){
                const a=box[i],b=now[i]
                drift=Math.max(drift,Math.abs(a.bottom-b.bottom),i===0?Math.abs(a.right-b.right):0)
             }
             tap(ink,25)
             if(w.ink.armed)throw Error('cancel')
             check()
          }
          return {drift,overlap,n}
       })
       console.log(width,height,en,ok)
       runs+=ok.n
       assert(!ok.overlap&&ok.drift<1)
    }
 }
 assert.equal(runs,56)
 console.log('Single action per touch',runs)
},{mobile:true,width:390,height:844})
