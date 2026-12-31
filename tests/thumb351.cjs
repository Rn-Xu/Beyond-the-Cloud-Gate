'use strict'
// Reproduce a tap near the top-right of Sheathe after real holds on
// both altitude keys. Advance physics with controls.sample(), without
// editing held keys, avatar state, floor height or flight transitions.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const has=k=>process.argv.includes('--'+k),tag=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
const file=process.env.LAB_FILE||'work/lab.html',baseline=has('baseline'),en=has('en')
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const dir='work/review/'+tag,out='work/reports/'+tag+'.json'
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('work/reports',{recursive:true});assert(!fs.existsSync(out))
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const sizes=[[568,320],[667,375],[640,360],[680,390],[681,390],[720,360],[812,375],[844,390],[852,393],[512,320],[480,320],[320,568],[360,740],[393,852],[430,932],[768,1024]]
require('./browser.cjs')(async p=>{
 const report={page:hash(file),script:hash(__filename),baseline,en,rows:[],passed:false}
 const save=()=>fs.writeFileSync(out,JSON.stringify(report))
 await p.tap('#festival')
 const c=await p.context().newCDPSession(p)
 await p.evaluate(()=>{
    window.touches=[]
    document.addEventListener('pointerdown',e=>touches.push(e.target.closest('button')?.id||e.target.id),true)
    dev.advance(.423);dev.advance(7.918)
 })
 const shot=async(row,tag)=>{
    const f=tag+'-'+row.width+'-'+row.height+'.jpg'
    await p.screenshot({path:dir+'/'+f,quality:96})
    row[tags[tag]]=hash(dir+'/'+f)
 }
 const tags={up:'rising',down:'falling',rest:'returned'}
 const run=t=>p.evaluate(t=>{
    const {w,j}=dev,control=w.controls.sample()
    dev.advance(t,control)
    return {up:control.up,fly:j.fly,landing:j.landing,stow:j.stowOnCatch,motion:j.motion,arm:j.arm,
       pos:j.pos.toArray(),eye:[...w.eye.position.toArray(),...w.eye.quaternion.toArray(),w.eye.fov,j.t,w.dark.value],
       action:document.querySelector('#ride').innerText,pointer:touches.at(-1)}
 },t)
 const where=(id,x=.5,y=.5)=>p.evaluate(({id,x,y})=>{
    const q=document.querySelector('#'+id),b=q.getBoundingClientRect()
    if(b.width<10||b.height<10)throw Error('unavailable '+id)
    const u=b.left+x*b.width,v=b.top+y*b.height
    return {x:u,y:v,id:document.elementFromPoint(u,v)?.closest('button')?.id,box:[b.left,b.top,b.right,b.bottom]}
 },{id,x,y})
 const hold=async(id,t)=>{
    const {x,y}=await where(id)
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    const pressed=await run(t)
    await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    const released=await run(.357)
    return {pressed,released}
 }
 for(let [width,height]of sizes){
    await p.setViewportSize({width,height})
    await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&Math.abs(dev.w.eye.aspect-w/h)<1e-5,[width,height])
    await p.waitForTimeout(233)
    const row={width,height}
    report.rows.push(row)
    row.ground=await run(.04);assert(!row.ground.fly&&!row.ground.arm)
    await p.tap('#ride')
    row.aloft=await run(2.77);assert(row.aloft.fly)
    row.up=await hold('up',.478)
    if([568,667,393].includes(width))await shot(row,'up')
    row.down=await hold('down',.251)
    if([568,667,393].includes(width))await shot(row,'down')
    const a=await where('ride',.76,.21)
    row.tap=a
    row.keys=await p.evaluate(()=>{
       const ids=['ride','ink','up','down','act','pad','stoop','goal','atlas','audio','lang']
       const boxes={},under=[],misses=[]
       for(const id of ids){
          const el=document.getElementById(id)
          if(!el||el.hidden||el.getBoundingClientRect().width<1||getComputedStyle(el).visibility==='hidden')continue
          const b=el.getBoundingClientRect()
          for(const [k,r] of Object.entries(boxes)){
             const h=Math.min(b.bottom,r[3])-Math.max(b.top,r[1]),w=Math.min(b.right,r[2])-Math.max(b.left,r[0])
             if(h>1&&w>1)under.push([id,k,+w.toFixed(1),+h.toFixed(1)])
          }
          boxes[id]=[b.left,b.top,b.right,b.bottom]
          if(['up','down','ride','ink'].includes(id))for(let [x,y] of [[.5,.5],[.5,.19],[.5,.81],[.23,.5],[.77,.5],[.76,.21],[.24,.79]]){
             const e=document.elementFromPoint(b.left+x*b.width,b.top+y*b.height)
             if(!el.contains(e))misses.push([id,x,y,e?.closest('button')?.id])
          }
       }
       return {boxes,under,misses}
    })
    await p.touchscreen.tap(a.x,a.y)
    row.clicked=await run(.083)
    row.correct=row.clicked.pointer==='ride'&&(row.clicked.stow||row.clicked.landing||!row.clicked.fly)
    if(!row.correct){const q=await where('ride');await p.touchscreen.tap(q.x,q.y);row.recovery=await run(.083)}
    row.final=await run(6.763)
    if([568,667,393].includes(width))await shot(row,'rest')
    save()
    const mm=[row.aloft,row.up.released,row.down.released,row.final].map(t=>+t.pos[1].toFixed(2))
    console.log(width,height,'tap',a.id,row.correct,'crossings',JSON.stringify(row.keys.under),'misses',row.keys.misses.length,'heights',mm)
    for(const [id,dy] of [['up',1],['down',-1]]){
       assert.equal(row[id].pressed.pointer,id)
       assert.equal(row[id].pressed.up,dy)
       assert.equal(row[id].released.up,0)
    }
    assert(!row.final.arm&&!row.final.fly&&!row.final.motion&&!row.final.stow)
    assert(row.up.released.pos[1]>row.aloft.pos[1]+.05&&row.down.released.pos[1]<row.up.released.pos[1]-.05)
 }
 assert.equal(report.rows.length,sizes.length)
 if(!baseline)assert(report.rows.every(r=>r.correct&&!r.keys.under.length&&!r.keys.misses.length))
 report.passed=true;save()
},{file,width:568,height:320,mobile:true,locale:en?'en-US':'zh-CN'})