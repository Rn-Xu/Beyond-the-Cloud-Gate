// Exercise three walking routes through the shipping UI. No debug object,
// scripted poses, save edits or world setters. RAF is advanced by a test clock
// to make travel distances reproducible. This is not a timing benchmark.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),run=require('./browser.cjs')
const file=process.env.PROD_FILE||'production/index.html'
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'ramble'
const route=process.argv.find(k=>k.startsWith('--only='))?.slice(7)
const active=key=>!route||route===key
const harvest=process.argv.includes('--seed')
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
run(async p=>{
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
  console.log('App',init)
  assert.equal(init[0],'undefined');assert.equal(init[1],null);assert(init[2]>0)
  const tick=async s=>{
     const done=await p.evaluate(s=>window.stepFrames(s,Math.max(1,Math.ceil(s*34))),s)
     assert(done[1]>0)
  }
  const wait=async t=>{while(t>=1){await tick(1);t-=1}if(t>.00001)await tick(t)}
  const frames=[]
  const state=()=>p.evaluate(()=>{
     const t=id=>{const el=document.getElementById(id);return el&&!el.hidden?el.textContent.trim():''}
     const saved=JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}')
     return {region:t('region'),ride:t('ride'),act:t('act'),goal:t('next'),marks:saved.marks||[],flying:document.body.classList.contains('flying')}
  })
  const snap=async key=>{
     const row={key,...await state()}
     frames.push(row)
     fs.writeFileSync(root+'/steps.json',JSON.stringify(frames,null,1))
     console.log(key,row.region,row.ride,row.act,row.marks.slice(-2))
     await p.screenshot({path:root+'/'+key+'.jpg',quality:95,timeout:8000})
     return row
  }
  const key=async(k,t=.128)=>{await p.keyboard.press(k);await wait(t)}
  const hold=async(k,seconds,rest=.483)=>{
     await p.keyboard.down(k)
     try{await wait(seconds)}finally{await p.keyboard.up(k)}
     await wait(rest)
  }
  const walk=(k,meters)=>hold(k,Math.abs(meters)/3.341)
  const look=async(x,y)=>{
     if(x)await hold(x>0?'ArrowRight':'ArrowLeft',Math.abs(x)/1.783,.284)
     if(y)await hold(y>0?'ArrowUp':'ArrowDown',Math.abs(y)/1.282,.297)
  }
  const visit=async i=>{
     await key('m')
     const el=p.locator('[data-visit="'+i+'"]')
     const b=await el.boundingBox()
     assert(b&&b.width&&b.height)
     await el.click({timeout:3800})
     await wait(.941)
  }
  try{
     await tick(.317)
     await key('Space',.9)
     const start=await state()
     assert(!start.flying&&start.ride.includes('召剑'),'Space must arrive at the porch on foot')
     if(active('house')){
        assert.equal((await snap('porch')).region,'浮生院')
        await walk('w',4.23);await snap('door')
        await walk('w',5.586);await snap('room')
        await walk('d',2.399)
        await look(.752,-.508)
        const at=await snap('table')
        assert(at.act.includes('煮')||at.act.includes('茶'),'tea action not in focus')
        await key('f',1.48)
        const tea=await snap('tea')
        assert(tea.marks.includes('tea-home'))
        await wait(2.498);await snap('tea-set')
        await look(-.752,.508)
        await walk('a',2.39);await walk('s',8.633)
        assert(!(await snap('outside')).flying)
     }
     if(active('pond')){
        await visit(2)
        assert.equal((await snap('pond')).region,'照花汀')
        await walk('w',6.035)
        await walk('d',2.77)
        await walk('d',1.58)
        await look(0,-.49)
        await snap('shore')
        await p.keyboard.down('c')
        try{
           await tick(.83)
           assert(!(await snap('lean')).flying)
           await hold('w',.545)
           await snap('carp')
           await hold('s',.55)
        }finally{await p.keyboard.up('c')}
        await tick(.85)
        await snap('stand')
        await walk('a',4.411);await snap('bridge')
     }
     if(active('blade')){
        // Re-enter the marked bridge in normal walking mode. C allows
        // a rest underfoot. E slides it home and reverses during the slide.
        await visit(2)
        assert((await snap('bridge-on-foot')).ride.includes('召剑'))
        await key('e',.591);assert((await snap('unsheathe')).flying)
        await wait(2.04);assert((await snap('aloft')).flying)
        await p.keyboard.down('c')
        try{for(let i=0;i<32&&(await state()).flying;i++)await tick(.124)}
        finally{await p.keyboard.up('c')}
        const land=await snap('touch')
        assert(!land.flying&&land.ride.includes('收剑'))
        await wait(.684);await snap('outward')
        await wait(.524);await snap('turn')
        await wait(1.18);await look(0,-.371)
        const rest=await snap('feet')
        assert(!rest.flying&&rest.ride.includes('收剑'))
        await look(0,.371)
        await key('e',.911)
        const half=await snap('sheathe')
        assert(!half.flying&&half.ride.includes('召剑'))
        await key('e',.26)
        assert((await snap('reverse')).flying)
        await wait(2.25)
        await key('e',.174)
        for(let i=0;i<28&&(await state()).flying;i++)await tick(.149)
        await wait(1.17);await snap('circle')
        await wait(1.997);await snap('sheathe-two')
        await wait(1.372);const empty=await snap('clear')
        assert(!empty.flying&&empty.ride.includes('召剑'))
        await walk('w',1.347)
        await look(0,-.938)
        const bare=await snap('walk')
        assert(!bare.flying&&bare.ride.includes('召剑'))
     }
     if(active('reef')){
        await visit(3)
        assert.equal((await snap('tower')).region,'摘星楼')
        await walk('w',1.76);await walk('d',3.469)
        await look(0,-.691)
        await snap('arch')
        await p.keyboard.down('w')
        try{
           for(let i=0;i<21;i++){
              await tick(.18)
              if((await state()).ride.includes('潜游'))break
           }
        }finally{await p.keyboard.up('w')}
        await wait(.49)
        const deep=await snap('deep')
        assert(deep.ride.includes('潜游'))
        await hold('w',.656)
        const enter=await snap('stairs')
        assert(enter.ride.includes('潜游'))
        await key('e',.55)
        assert((await snap('swim')).ride.includes('落底'))
        await hold('w',1.12)
        const low=await snap('under')
        assert(low.marks.includes('bubbles')&&low.region==='蜃汐海'&&low.ride.includes('落底'))
        if(harvest){
           // Keep swimming past the second gold arch. Once clear of the
           // steps, look toward the keeper, settle and receive the sea seeds.
           await look(0,.237);await hold('w',1.299)
           await look(-.86,.145);await snap('friend')
           await key('e',3.018);await look(0,.295)
           const floor=await snap('floor')
           assert(!floor.flying&&floor.ride.includes('潜游'))
           await hold('w',.407)
           const hand=await snap('near')
           assert(hand.act.includes('接下海种'),'Hold the keeper in view')
           await key('f',1.022)
           const pearl=await snap('seed')
           assert(pearl.marks.includes('seed'))
           await hold('s',.405)
           await look(.86,-.677)
           await hold('s',6.248)
        }else{
           await look(-.733,.346)
           await snap('friend')
           await key('e',3.029)
           const floor=await snap('floor')
           assert(!floor.flying&&floor.ride.includes('潜游'))
           await look(.733,-.346)
           await hold('s',5.062)
        }
        const up=await snap('steps')
        assert(!up.flying&&up.region==='摘星楼')
        await look(0,.38);await snap('sky')
     }
     console.log('PASS public ramble',route||'all',frames.length)
  }catch(e){await snap('failure');throw e}
},{file,width:1600,height:900,locale:'zh-CN',q:''})
