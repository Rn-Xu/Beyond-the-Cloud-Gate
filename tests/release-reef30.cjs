// The exact minified release under real-time user input. No dev object.
const run=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),en=process.argv.includes('--en')
const file=process.env.PROD_FILE||'production/index.html',dir='work/review/reefrelease'+(mobile?'-m':'')+(en?'-en':'')
fs.mkdirSync(dir,{recursive:true})
run(async p=>{
  const tap=sel=>p.locator(sel)[mobile?'tap':'click']({timeout:6900})
  const key=(sel,k)=>mobile?tap(sel):p.keyboard.press(k)
  const button=async sel=>{
     const r=await p.locator(sel).boundingBox()
     assert(r)
     return {x:r.x+r.width/2,y:r.y+r.height/2}
  }
  const snap=async(name)=>{await p.screenshot({path:dir+'/'+name+'.jpg',quality:97})}
  const text=sel=>p.locator(sel).innerText()
  const c=mobile?await p.context().newCDPSession(p):null
  const touch=(type,pt=null)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
  const wait=k=>p.waitForFunction(word=>{
     const x=document.querySelector('#act')
     return !!x&&!x.hidden&&x.innerText.includes(word)
  },k,{timeout:16000})
  const store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}'))
  assert.equal(await p.evaluate(()=>typeof window.dev),'undefined')
  if(process.argv.includes('--trace')){
     p.on('console',msg=>{if(msg.text().startsWith('pointer')||msg.text().startsWith('click'))console.log(msg.text())})
     await p.evaluate(()=>{for(let k of ['pointerdown','pointerup','click'])document.addEventListener(k,e=>{const x=e.target.closest('button');console.log(k+' '+(x?.id||x?.outerHTML?.slice(0,66)||e.target.tagName)+' '+e.pointerType+' '+Math.round(performance.now()))},true)})
  }
  await tap('#enter')
  const sleep=ms=>p.waitForTimeout(ms)
  const forward=async(word)=>{
     if(mobile){
       const joy=await button('#pad')
       await touch('touchStart',joy)
       await touch('touchMove',{...joy,y:joy.y-68})
     }else await p.keyboard.down('w')
     try{ await wait(word) }
     finally{
       if(mobile)await touch('touchEnd')
       else await p.keyboard.up('w')
     }
  }
  const archived=mark=>p.waitForFunction(k=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}').marks?.includes(k),mark,{timeout:9800})
  await key('#goal','KeyJ');await tap('[data-chapter="2"]');await snap('book')
  await tap('[data-reef]');await sleep(396);await snap('mouth')
  await forward(en?'Take the seeds':'接下海种')
  await sleep(217);await snap('arrival')
  await key('#act','KeyF')
  await archived('seed')
  console.log('On foot, reached and accepted the sea seeds.',(await store()).marks)
  await sleep(2935)
  if(!(await text('#act')).includes(en?'Paint gold':'画金枝')){
     await forward(en?'Paint gold':'画金枝')
  }
  await snap('selection')
  await key('#act','KeyF');await sleep(163)
  assert(await p.locator('#coralguide').isVisible())
  const {width,height}=p.viewportSize(),m=Math.min(width,height)
  for(let i=0;i<=47;i++){
     const a=2*Math.PI*i/47
     const pt={x:.5*width+.237*m*Math.sin(a),y:.5*height+.157*m*Math.sin(a*2)}
     if(mobile)await touch(i?'touchMove':'touchStart',pt)
     else{await p.mouse.move(pt.x,pt.y);if(!i)await p.mouse.down()}
  }
  if(mobile)await touch('touchEnd')
  else await p.mouse.up()
  await archived('coral-east')
  await sleep(2926)
  await snap('planted')
  const data=await store()
  assert.equal(data.corals[1].length,49)
  await key('#ride','KeyE');await sleep(571)
  assert((await text('#ride')).includes(en?'Settle':'落底'))
  await snap('hover')
  await key('#ride','KeyE');await sleep(1341)
  await key('#goal','KeyJ');await snap('done')
  assert.equal(await p.locator('[data-section="2"] .done').count(),1)
  console.log('Standalone: planted a fan coral, swam and landed',mobile,en)
},{width:mobile?393:1440,height:mobile?852:810,mobile,file,locale:en?'en-US':'zh-CN',q:''})
