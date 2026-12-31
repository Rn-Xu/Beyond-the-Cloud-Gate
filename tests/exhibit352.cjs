'use strict'
// Exercise the actual offline viewers. No web server, new image generation,
// browser profile, remote asset or instrumented game is needed here.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL,fileURLToPath}=require('node:url'),{chromium}=require('playwright')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const arg=k=>process.argv.find(v=>v.startsWith('--'+k+'='))?.slice(k.length+3)
process.chdir(path.join(__dirname,'..'))
const label=arg('label'),mode=arg('section')||'both',short=process.argv.includes('--short')
assert(/^[a-zA-Z0-9_-]+$/.test(label||'')&&['motion','gallery','both'].includes(mode))
const root=fs.realpathSync(process.env.KIT_DIR||'dist/叩天门-XR-3.0-五曜入剑-H35.2')
const local=k=>pathToFileURL(path.join(root,k)).href
const entry=k=>hash(fs.readFileSync(path.join(root,k)))
const out='work/reports/'+label+'.json',folder='work/review/'+label
assert(!fs.existsSync(out)&&!fs.existsSync(folder))
fs.mkdirSync(folder,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
const table=short?[[1366,768],[393,852]]:[[1920,1080],[393,852],[1280,720],[820,390],[1024,768],[320,568],[768,1024]]
const result={page:entry('叩天门.html'),driver:hash(fs.readFileSync(__filename)),mode,short,records:[],viewers:{},ok:false}
const save=()=>fs.writeFileSync(out,JSON.stringify(result,null,1))
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
async function run(){
 const browser=await chromium.launch({...fs.existsSync(exe)?{executablePath:exe}:{},headless:true})
 try{
 for(const [w,h] of table){
   const portrait=w<h,touch=w<900
   const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width:w,height:h},deviceScaleFactor:1})
   const r={w,h,touch,layout:[],errors:[],stills:{},frames:0,compared:0,motion:[],views:[],models:[],pieces:[],samples:[]}
   result.records.push(r)
   p.setDefaultTimeout(24000)
   p.on('console',m=>{if(m.type()==='error')r.errors.push(m.text().slice(0,164))})
   p.on('pageerror',e=>r.errors.push(e.message.slice(0,162)))
   p.on('request',q=>{if(/^https?:/.test(q.url()))r.errors.push('Network request')})
   const idle=()=>p.evaluate(()=>new Promise(d=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>d())))))
   const hit=async selector=>{
     const el=p.locator(selector).first()
     if(touch)await el.tap()
     else await el.click()
   }
   const slider=async(selector,value)=>p.locator(selector).evaluate((q,v)=>{
     q.value=v
     q.dispatchEvent(new Event('input',{bubbles:true}))
   },value)
   const top=async()=>{await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await idle()}
   const capture=async name=>{
      await top()
      const f=w+'x'+h+'-'+name+'.jpg'
      const b=await p.screenshot({path:folder+'/'+f,quality:91,timeout:10000})
      assert(b.length>2000)
      r.stills[f]=hash(b)
   }
   const check=async key=>{
      await idle()
      const doc=await p.evaluate(()=>{
         const visible=e=>e.getClientRects().length&&e.clientWidth>0
         const seen=[...document.querySelectorAll('button,a,summary,h1,p,nav,figcaption,output')].filter(visible)
         const cuts=seen.filter(v=>v.scrollWidth-v.clientWidth>4||v.scrollHeight-v.clientHeight>5)
         const bad=[...document.querySelectorAll('a[href]')].filter(visible).map(a=>a.href)
         return {width:innerWidth,height:innerHeight,room:document.documentElement.scrollWidth-innerWidth,
            cuts:cuts.map(v=>[v.id||v.tagName,v.textContent.trim().slice(0,29)]),bad}
      })
      for(const link of doc.bad){
         const f=fileURLToPath(link)
         assert(!path.relative(root,f).startsWith('..')&&fs.statSync(f).isFile())
      }
      r.layout.push({key,cuts:doc.cuts,links:doc.bad.length,overflow:doc.room})
      assert(doc.room<2&&doc.width===w&&doc.height===h&&doc.cuts.length===0,JSON.stringify(r.layout.at(-1)))
   }
   try{
     if(mode!=='gallery'){
       const file='循星实测.html'
       result.viewers.motion=entry(file)
       await p.goto(local(file))
       const ledger=JSON.parse(fs.readFileSync(path.join(root,'Records/Trail/Blade.json'),'utf8'))
       assert.equal(ledger.page,result.page)
       for(const action of ['Return','Draw']){
          const returning=action==='Return'
          if(!returning)await hit('#Draw')
          const rec=ledger[action]
          await p.waitForFunction(k=>[...document.querySelectorAll('video')].every(v=>v.readyState>=2&&v.dataset.take===k),action)
          await check(action+'-cn')
          const old=await p.locator('video').evaluateAll(a=>a.map(v=>[v.videoWidth,v.videoHeight,v.duration,v.muted]))
          for(let [x,y,t,m] of old)assert(x===2016&&y===1104&&Math.abs(t*rec.fps-rec.frames)<.2&&m)
          const stops=await p.locator('#cues button').evaluateAll(list=>list.map(b=>+b.dataset.frame))
          assert(stops.length===10)
          const at=async n=>{
             await p.waitForFunction(([n,hz])=>{
               const c=document.querySelector('#comp')
               return c.dataset.state==='paused'&&+c.dataset.frame===n&&[...c.querySelectorAll('video')].every(v=>v.paused&&!v.seeking&&Math.floor(v.currentTime*hz)===n)
             },[n,rec.fps])
             const ps=await p.evaluate(async()=>{
               const c=document.querySelector('#comp')
               return Promise.all([...c.querySelectorAll('img')].map(async el=>{
                  if(el.hidden)return null
                  await el.decode()
                  return [el.getAttribute('src'),el.naturalWidth,el.naturalHeight]
               }))
             })
             for(const [j,sub] of ['Before','After'].entries()){
               const key='at'+n
               if(!rec.stills[sub].includes(key)){assert.equal(ps[j],null);continue}
               assert.deepEqual(ps[j],['Records/Axis/Blade/'+action+'/'+sub+'/'+key+'.jpg',2016,1104])
             }
             r.frames++
             if(ps[0]&&ps[1])r.compared++
          }
          const index=returning?97:30
          await at(index)
          await capture(action+'-cn')
          await hit('#step1');await at(index+1)
          await hit('#step0');await at(index)
          await hit('#left')
          assert.equal(await p.locator('#comp').getAttribute('data-eye'),'0')
          await hit('#both');await idle()
          assert.equal(await p.locator('#comp').getAttribute('data-eye'),'2')
          const ratios=await p.locator('.clip').evaluateAll(els=>els.map(el=>el.clientWidth/el.clientHeight))
          assert(ratios.every(a=>Math.abs(a-2016/1104)<.025))
          await hit('#right')
          assert.equal(await p.locator('#comp').getAttribute('data-eye'),'1')
          for(const n of stops){
             await hit('#cues [data-frame="'+n+'"]')
             await at(n)
          }
          await slider('#scrub',returning?69:50);await at(returning?69:50)
          await hit('#lang');await check(action+'-en')
          assert.equal(await p.locator('html').getAttribute('lang'),'en')
          await slider('#scrub',index);await at(index)
          await hit('#quarter')
          await capture(action+'-en')
          await hit('#play')
          await p.waitForFunction(n=>+document.querySelector('#comp').dataset.frame>=n+3,index)
          assert(await p.locator('video').evaluateAll(v=>v.every(x=>!x.paused&&x.playbackRate===.25)))
          await hit('#play')
          const stopped=+await p.locator('#comp').getAttribute('data-frame')
          await at(stopped)
          await hit('#normal')
          assert(!await p.locator('#warning').isVisible())
          await hit('#lang')
          r.motion.push({action,stops,index,stopped})
       }
     }
     if(mode!=='motion'){
       const file='五曜留影.html'
       result.viewers.gallery=entry(file)
       await p.goto(local(file))
       const sheet=require('../dev/gallery352.cjs')
       const glass=async stereo=>{
          // Exercise a real mouse or one emulated finger. An individual
          // eye must cover the whole aperture even at the limits of travel.
          const read=async(right=false)=>{
             const m=await p.evaluate(right=>{
                const el=id=>document.getElementById(id),box=el('frame').getBoundingClientRect()
                const pts=['old','new'].map(id=>{
                   const pane=el(id),b=pane.getBoundingClientRect()
                   const W=b.width/(pane.naturalWidth===2016?2:1)
                   const x=b.x+(right?W:0)
                   return [(box.x-x)/box.width,(box.y-b.y)/box.height,W/box.width,b.height/box.height]
                })
                return {pts,cut:+el('split').value,ready:el('mag').getAttribute('aria-pressed')==='true',
                        shot:el('frame').dataset.shot,device:el('frame').dataset.device}
             },right)
             assert.deepEqual(m.pts[0],m.pts[1])
             const [x,y,scale,height]=m.pts[0]
             assert(m.shot&&m.device&&Math.abs(scale-(m.ready?2:1))<.001&&Math.abs(height-scale)<.001)
             assert(Math.min(x,y)>-.001&&Math.max(x,y)<scale-1+.001,JSON.stringify(m))
             return [x,y,scale,m.cut]
          }
          const drag=async (u,v,X,Y)=>{
             await p.locator('#frame').evaluate(q=>q.scrollIntoView({block:'center',behavior:'instant'}))
             await idle()
             const b=await p.locator('#frame').boundingBox()
             assert(b&&b.width>100&&b.height>96)
             const at=(x,y)=>({x:Math.round(b.x+b.width*x),y:Math.round(b.y+b.height*y)})
             const a=at(u,v),d=at(X,Y)
             if(touch){
                const cdp=await p.context().newCDPSession(p)
                const emit=(type,row)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:row?[row]:[]})
                try{
                   await emit('touchStart',a)
                   await emit('touchMove',at((u+X)/2,(v+Y)/2))
                   await emit('touchMove',d);await idle()
                   await emit('touchEnd')
                }finally{await cdp.detach()}
             }else{
                await p.mouse.move(a.x,a.y);await p.mouse.down()
                await p.mouse.move(d.x,d.y,{steps:5});await p.mouse.up()
             }
             await idle()
          }
          const first=await read()
          assert.deepEqual(first.slice(0,3),[0,0,1])
          await hit('#mag');await check(stereo?'zoom-stereo':'zoom')
          const mid=await read()
          assert(mid[2]===2&&mid.slice(0,2).every(v=>Math.abs(v-.5)<.002))
          await drag(.85,.7,.62,.39)
          const moved=await read()
          assert(Math.abs(moved[0]-.73)<.025&&Math.abs(moved[1]-.81)<.025&&first[3]===moved[3],JSON.stringify(moved))
          await drag(first[3]/100,.5,.66,.5)
          const split=await read()
          assert.deepEqual(split.slice(0,3),moved.slice(0,3))
          assert(Math.abs(split[3]-66)<=2,JSON.stringify(split))
          await hit('#picture [data-key="after"]')
          assert.deepEqual(await read(),split)
          await hit('#picture [data-key="split"]')
          if(stereo){
             for(const k of [1,0]){
                await hit('#eyes [data-key="'+k+'"]')
                await p.waitForFunction(()=>document.getElementById('frame').style.visibility==='visible')
                assert.deepEqual(await read(!!k),split)
             }
          }
          await p.locator('#frame').focus()
          for(let k=0;k<8;k++)await p.keyboard.press('ArrowRight')
          for(let k=0;k<8;k++)await p.keyboard.press('ArrowUp')
          const edge=await read()
          assert(Math.abs(edge[0]-1)<.001&&Math.abs(edge[1])<.001)
          await p.keyboard.press('Escape')
          const end=await read()
          assert.deepEqual(end.slice(0,3),first.slice(0,3))
          await slider('#split',first[3])
          ;(r.crops??=[]).push({stereo,touch,first,mid,moved,split,edge,end})
       }
       const closeups=async()=>{
          const choose=async key=>{
             await p.selectOption('#scenes',key)
             await p.waitForFunction(k=>{
                const f=document.getElementById('frame')
                return f.dataset.shot===k&&f.style.visibility==='visible'
             },key)
             assert.equal(await p.getAttribute('#mag','aria-pressed'),'false')
          }
          r.detailFocus=[]
          for(const key of ['weft','slope','steam']){
             await choose(key)
             await hit('#mag');await idle()
             const q=await p.evaluate(()=>{
                const f=document.getElementById('frame'),b=f.getBoundingClientRect()
                const read=id=>{
                   const v=document.getElementById(id).getBoundingClientRect()
                   return [(b.x-v.x)/b.width,(b.y-v.y)/b.height,v.width/b.width]
                }
                return {shot:f.dataset.shot,device:f.dataset.device,a:read('old'),b:read('new')}
             })
             assert.equal(q.shot,key);assert.deepEqual(q.a,q.b)
             assert(Math.abs(q.a[2]-2)<.001)
             const flat=q.device==='Desktop'
             assert(flat||q.device==='Touch')
             if(key==='weft')assert(q.a[1]>(flat?.94:.65))
             if(key==='slope')assert(q.a[0]>.95)
             if(key==='steam')assert(q.a[0]<.256)
             r.detailFocus.push(q)
          }
          await choose('front')
       }
       const awaitView=async(k,which)=>{
          await p.waitForFunction(([k,which])=>{
             let f=document.getElementById('frame')
             return f.dataset.shot===k&&f.dataset.device===which&&f.style.visibility==='visible'&&
               [...f.querySelectorAll('img')].every(x=>x.complete&&x.naturalWidth)
          },[k,which])
          const dims=await p.locator('#frame').evaluate(q=>{
             const a=q.querySelector('img'),r=q.getBoundingClientRect()
             return [a.naturalWidth,a.naturalHeight,r.width/r.height]
          })
          const expected=which==='Touch'?[393,852]:which==='Desktop'?(Object.hasOwn(sheet.Pear,k)?[1920,1080]:[1600,900]):[2016,1104]
          assert.deepEqual(dims.slice(0,2),expected)
          assert(Math.abs(dims[2]-dims[0]/dims[1]/(which==='Stereo'?2:1))<.03)
          r.views.push([k,which])
       }
       await awaitView('front',w<=620?'Touch':'Desktop')
       await p.evaluate(()=>Promise.all([...document.querySelectorAll('#tiles img')].map(i=>i.decode())))
       await check('room-cn');await capture('room-cn')
       await slider('#split',68)
       assert.equal(await p.locator('#frame').evaluate(e=>e.style.getPropertyValue('--cut')),'68%')
       await hit('#picture [data-key="before"]')
       assert(!await p.locator('#split').isVisible())
       await hit('#picture [data-key="after"]')
       await hit('#picture [data-key="split"]')
       await slider('#split',43)
       await glass(false);await closeups()
       await hit('#lang');await check('room-en')
       for(let dev of ['Desktop','Touch','Stereo']){
          await hit('#devices [data-key="'+dev+'"]')
          for(const k of w===table[0][0]?Object.keys(sheet.Pear):['under','thread','silk']){
             await p.selectOption('#scenes',k)
             await awaitView(k,dev)
          }
          if(dev==='Stereo'){
             await hit('#eyes [data-key="1"]')
             await awaitView(await p.inputValue('#scenes'),'Stereo')
             assert.equal(await p.locator('#new').evaluate(i=>i.style.left),'-100%')
             await hit('#eyes [data-key="0"]')
             await awaitView(await p.inputValue('#scenes'),'Stereo')
             assert.equal(await p.locator('#new').evaluate(i=>i.style.left),'0px')
             await capture('left-en')
             await glass(true)
          }
       }
       await slider('#around',16);await awaitView('round0','Stereo')
       assert.equal(await p.locator('#degrees').textContent(),'360°')
       await slider('#around',3);await awaitView('round3','Stereo')
       await check('stereo-en')
       await hit('#book [data-key="Light"]')
       for(let dev of ['Desktop','Touch']){
          await hit('#devices [data-key="'+dev+'"]')
          for(const k of w===table[0][0]?Object.keys(sheet.Light):['peach','dawn']){
             await p.selectOption('#scenes',k)
             await awaitView(k,dev)
          }
          await check('world-'+dev)
       }
       await hit('#lang')
       await hit('#book [data-key="Art"]')
       const ready=async key=>{
          await p.waitForFunction(k=>{
             const el=document.getElementById('model')
             return el.style.visibility==='visible'&&el.dataset.asset===k&&document.getElementById('busy').hidden
          },key)
          await idle()
          const href=await p.locator('#glb').getAttribute('href')
          assert.equal(href,'Axis/'+key+'.glb')
          const val=await p.locator('#model').evaluate(canvas=>{
             const gl=canvas.getContext('webgl2')
             const q=document.createElement('canvas')
             q.width=96;q.height=96
             const ctx=q.getContext('2d')
             ctx.drawImage(canvas,0,0,96,96)
             const data=ctx.getImageData(0,0,96,96).data
             let n=0,light=0,h=0
             for(let i=0;i<data.length;i+=4){
                if(data[i+3]>210&&data[i]+data[i+1]+data[i+2]>18)n++
                light+=data[i+1]
                h=(Math.imul(h,131)+data[i]+3*data[i+1]+5*data[i+2])>>>0
             }
             return {n,light,h,error:gl.getError(),surface:canvas.dataset.surface}
          })
          assert(!val.error&&val.n>15&&val.light>140,[key,JSON.stringify(val)].join(' '))
          r.samples.push({key,...val})
          return val
       }
       await ready('Pear')
       await check('3D-cn');await capture('3D-cn')
       await slider('#disperse',90)
       const spread=await ready('Pear')
       assert.notEqual(r.samples[0].h,spread.h)
       await capture('parts')
       for(let k of [0,1,2,3,4,-1]){
          await hit('#parts [data-key="'+k+'"]')
          assert.equal(await p.locator('#model').getAttribute('data-part'),String(k))
          const s=await ready('Pear')
          r.pieces.push([k,s.h])
       }
       assert.equal(new Set(r.pieces.map(e=>e[1])).size,6)
       for(let [id,v] of [['clay','clay'],['grille','wire'],['grille','original']]){
          await hit('#'+id);const data=await ready('Pear');assert.equal(data.surface,v)
       }
       await hit('#angles [data-key="back"]');await ready('Pear')
       await hit('#angles [data-key="front"]');await idle()
       await hit('#spin');await p.waitForTimeout(315)
       const spin1=await ready('Pear')
       await p.waitForTimeout(280);const spin2=await ready('Pear')
       assert.notEqual(spin1.h,spin2.h)
       await hit('#spin')
       await hit('#lang');await ready('Pear');await check('3D-en')
       for(const key of w===table[0][0]?Object.keys(sheet.objects):['Pear','Willow','Hare','Seal']){
          for(const lite of [false,true]){
             await p.selectOption('#objects',key)
             const last=await p.locator('#quality [aria-pressed="true"]').getAttribute('data-key')
             if(String(lite)!==last)await hit('#quality [data-key="'+String(lite)+'"]')
             const name=key+(lite?'-compact':'')
             await ready(name);r.models.push(name)
             if(key==='Willow'){
                await check('basket-en')
                const pieces=[]
                for(let n of [0,1,2,3,4,-1]){
                  await hit('#parts [data-key="'+n+'"]')
                  assert.equal(await p.locator('#model').getAttribute('data-part'),String(n))
                  const st=await ready(name)
                  pieces.push([n,st.h])
                  if(n===4&&!lite)await capture('ripe')
                }
                assert.equal(new Set(pieces.map(a=>a[1])).size,6)
                await slider('#disperse',84);const sep=await ready(name)
                assert.notEqual(pieces[5][1],sep.h)
                if(!lite)await capture('basket')
                await slider('#disperse',0);await ready(name)
                ;(r.baskets??=[]).push({name,pieces,split:sep.h})
             }
             if(key==='Hare'){
                assert(await p.locator('#timeBar').isVisible())
                await slider('#seek',.45)
                assert.equal(await p.locator('#run').getAttribute('aria-pressed'),'false')
                await check('Hare-en')
             }
          }
       }
       await hit('#book [data-key="Pear"]')
       await awaitView('round3','Stereo')
     }
     assert(!r.errors.length,JSON.stringify(r.errors))
     console.log('Viewer',w,h,'paired video checks',r.frames,'still pairs',r.views.length,'3D models',r.models.length)
   }finally{save();await p.close()}
 }
 }finally{await browser.close()}
 result.ok=true;save()
}
run().catch(e=>{console.error(e);process.exitCode=1})
