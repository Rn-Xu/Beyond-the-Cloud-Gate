// Public build, unmodified. No debug globals, state writes, movement hooks,
// camera setters or synthetic saves. The browser dispatches all inputs.
// The test supplies RAF timestamps after load so key travel is independent
// of the trace recorder's overhead. This is not a timing benchmark.
'use strict'
const fs=require('fs'),assert=require('node:assert/strict'),run=require('./browser.cjs')
const has=k=>process.argv.includes('--'+k)
const mobile=has('mobile'),en=has('en')
const tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'walkPear'
const file=process.env.PROD_FILE||'production/index.html'
const width=mobile?393:1920,height=mobile?852:1080
const dir='work/review/'+tag
assert(/^[a-zA-Z0-9_-]+$/.test(tag)&&!fs.existsSync(dir),'Select a new --label')
fs.mkdirSync(dir,{recursive:true})
const hash=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
run(async (p,errors)=>{
  const c=mobile?await p.context().newCDPSession(p):null
  let count=0,duration=0
  const rows=[],controls=[]
  const record={driver:hash(__filename),page:hash(file),reader:hash('tests/browser.cjs'),width,height,mobile,en,
    method:'Unmodified local public page, empty local profile. Input by button, key or touch. Controlled RAF timestamps after launch. The marks come from read-only journal observations. No camera, location, inventory or quest setters.',rows,controls,errors,ok:false}
  const save=()=>fs.writeFileSync(dir+'/report.json',JSON.stringify(record,null,1))
  const init=await p.evaluate(async()=>{
    const native=window.requestAnimationFrame.bind(window)
    const raw=window.cancelAnimationFrame.bind(window)
    const buffer=new Map()
    let id=-17,stamp=0
    window.requestAnimationFrame=f=>{buffer.set(--id,f);return id}
    window.cancelAnimationFrame=i=>buffer.delete(i)||raw(i)
    await new Promise(res=>native(t=>{stamp=t;res()}))
    window.stepFrames=(seconds,n)=>{
       for(let k=0;k<n;k++){
          stamp+=seconds*1000/n
          const list=Array.from(buffer)
          for(const [index,fn] of list)if(buffer.delete(index))fn(stamp)
       }
       return [stamp,buffer.size]
    }
    return [typeof window.dev,localStorage.getItem('cloudgate.v3.journal'),buffer.size]
  })
  record.initial=init
  console.log('App',init)
  assert.equal(init[0],'undefined');assert.equal(init[1],null);assert(init[2]>0)
  const tick=async s=>{
     const done=await p.evaluate(s=>window.stepFrames(s,Math.max(1,Math.ceil(s*22))),s)
     assert(done[1]>0);count+=Math.max(1,Math.ceil(s*22));duration+=s
  }
  const wait=async t=>{while(t>=1){await tick(1);t-=1}if(t>.00001)await tick(t)}
  const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const centre=async(sel,scroll=false)=>{
    const a=await p.evaluate(([sel,scroll])=>{
       const el=document.querySelector(sel)
       if(!el)return {}
       if(scroll)el.scrollIntoView({block:'center',behavior:'instant'})
       const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2
       const focus=document.elementFromPoint(x,y)
       return {x,y,w:b.width,ok:!el.hidden&&el.contains(focus),blocked:focus?.id}
    },[sel,scroll])
    assert(a.ok,sel+' not operable '+JSON.stringify(a))
    return a
  }
  const press=async(sel,key)=>{
     controls.push([count,sel,key||''])
     if(!mobile&&key)await p.keyboard.press(key)
     else{
       const {x,y}=await centre(sel,sel[0]==='[')
       if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
     }
     await tick(.112)
  }
  const action=()=>press('#act','KeyF')
  const timeKey=async(key,s)=>{
     await p.keyboard.down(key);await wait(s);await p.keyboard.up(key)
  }
  const walk=async(x,z)=>{
      assert(!x||!z);controls.push([count,'walk',x,z])
      const t=Math.hypot(x,z)/3.341
      if(mobile){
        const pad=await centre('#pad')
        await touch('touchStart',pad.x+Math.sign(x)*pad.w*.44,pad.y+Math.sign(z)*pad.w*.44)
        await wait(t);await touch('touchEnd')
      }else await timeKey(x?x>0?'d':'a':z>0?'s':'w',t)
      await tick(.551)
  }
  const point=async(dx,dy)=>{
      controls.push([count,'look',dx,dy])
      if(mobile){
         const k=2.757/512
         const n=Math.max(1,Math.ceil(Math.abs(dx/k)/272),Math.ceil(Math.abs(dy/k/.821)/309))
         for(let i=0;i<n;i++){
            const x=-dx/k/n,y=dy/k/.821/n,cx=width*.5,cy=height*.513
            await touch('touchStart',cx-x*.5,cy-y*.5)
            for(let q=1;q<=6;q++)await touch('touchMove',cx+x*(q/6-.5),cy+y*(q/6-.5))
            await touch('touchEnd')
         }
      }else{
         if(dx)await timeKey(dx>0?'ArrowRight':'ArrowLeft',Math.abs(dx)/1.783)
         if(dy)await timeKey(dy>0?'ArrowUp':'ArrowDown',Math.abs(dy)/1.282)
      }
      await tick(.383)
  }
  const tr=(c,e)=>en?e:c
  const label={
     basket:tr('取一枚山梨','Take a pear'),feed:tr('递梨给九秋','Offer the pear'),
     brow:tr('轻抚鹿额','Stroke his brow'),region:tr('鹿鸣涧','Stagwood')
  }
  const state=()=>p.evaluate(()=>{
     const text=k=>document.getElementById(k).textContent.trim()
     const get=name=>document.getElementById(name)
     const marks=JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}').marks||[]
     return {region:text('region'),act:get('act').hidden?'':get('act').innerText,
        goal:text('next'),marks:marks.filter(v=>v.startsWith('stag-')),
        fly:document.body.classList.contains('flying'),dev:typeof window.dev}
  })
  const still=async key=>{
     const r=await state()
     console.log(key,count,r.region,r.act,r.marks)
     assert(!r.fly&&r.dev==='undefined')
     const f=key+'.jpg',target=dir+'/'+f
     await p.screenshot({path:target,quality:95,timeout:15000})
     rows.push({...r,key,count,time:+duration.toFixed(4),file:f,sha:hash(target)})
     save();return r
  }
  const marked=async name=>{
     for(let i=0;i<24;i++){
        if((await state()).marks.includes(name))return
        await tick(.108)
     }
     assert.fail(name+' absent from journal')
  }
  const readAction=async s=>(await state()).act.includes(s)
  const readNotice=async()=>{
    // Let the regular quest banner finish. Keep the player's action prompt.
    let n=0
    while(await p.locator('#hint.show').count()&&n++<32)await tick(.213)
    await p.waitForTimeout(645)
    assert.equal(await p.locator('#hint.show').count(),0)
  }
  const visit=async()=>{
    await press('#goal','KeyJ');await p.waitForTimeout(438)
    assert.equal(await p.locator('[data-chapter]').count(),10)
    await press('[data-stagwood]');await wait(.98)
    assert((await state()).region.includes(label.region))
  }
  let stage='title'
  try{
    await tick(.28);await p.waitForTimeout(585);await press('#enter');await wait(.77)
    stage='outside';await visit()
    const first=await still('entry')
    assert(!first.marks.length)
    stage='door'
    await walk(0,-4.649);await still('threshold')
    await walk(0,-2.932)
    stage='canopy'
    await point(.0461,.471);await wait(1.416);await p.waitForTimeout(614)
    await still('lamp')
    stage='turn'
    await point(.992,-.831)
    for(let n=0;n<4&&!await readAction(label.basket);n++)await walk(0,-.211)
    const basket=await still('basket')
    assert(basket.act.includes(label.basket))
    stage='pick'
    await action();await marked('stag-pear')
    await wait(1.076);await still('fruit')
    stage='exit'
    await point(Math.PI-.011-.992,.209)
    await walk(0,-4.613)
    await still('outside')
    stage='offer'
    // The action is already in reach at the porch, even while the visitor
    // is looking away. Turn toward the muzzle before showing the offer.
    await point(.808,mobile?.194:.324)
    await wait(.512)
    for(let j=0;j<50&&!await readAction(label.feed);j++){
       await tick(.281)
       if([17,31,43].includes(j)&&!await readAction(label.feed))await walk(0,-.323)
    }
    await readNotice()
    const offer=await still('offer')
    assert(offer.act.includes(label.feed)&&offer.marks.includes('stag-pear'))
    await action();await wait(.425);await still('feed')
    await marked('stag-fed');await wait(.425)
    const chew=await still('chew')
    assert(!chew.marks.includes('stag-pear'))
    await wait(2.147)
    stage='brow'
    for(let n=0;n<10&&!await readAction(label.brow);n++)await walk(0,-(n<2 ? .315 : .207))
    await readNotice()
    assert((await still('brow')).act.includes(label.brow))
    stage='stroke'
    await action();await wait(.844);await still('stroke')
    await marked('stag-touch');await wait(1.083)
    await point(mobile?.067:-.022,mobile?.108:.263)
    await still('flowers')
    // Step back after the greeting and follow the petals to ground level.
    await wait(.561)
    await walk(0,1.261)
    await point(mobile?.079:.196,mobile?-.652:-.817)
    await wait(.343)
    await readNotice()
    await still('trail')
    stage='leave'
    await press('#atlas','KeyM');await p.waitForTimeout(432)
    await press('[data-visit="2"]');await wait(1.061)
    const away=await still('away')
    assert(away.region&&!away.region.includes(label.region))
    stage='revisit';await visit()
    await press('#goal','KeyJ');await p.waitForTimeout(438)
    await press('[data-chapter="9"]');await wait(.56);await p.waitForTimeout(343)
    const last=await still('journal')
    assert(last.marks.includes('stag-fed')&&last.marks.includes('stag-touch')&&!last.marks.includes('stag-pear'))
    assert.equal(errors.length,0)
    assert.equal(rows.length,15)
    assert(rows.every((v,i)=>!i||rows[i-1].count<v.count&&rows[i-1].time<v.time))
    assert.equal(new Set(rows.map(v=>v.sha)).size,rows.length)
    assert.equal(hash(file),record.page)
    record.frames=count;record.elapsed=+duration.toFixed(4)
    record.ok=true;save()
    console.log('PASS public Stagwood',tag,count,last.marks)
  }catch(e){
     record.stage=stage
     try{await still('miss-'+stage)}catch{}
     save();throw e
  }
},{file,width,height,mobile,q:'',locale:en?'en-US':'zh-CN'}).catch(e=>{console.error(e);process.exitCode=1})
