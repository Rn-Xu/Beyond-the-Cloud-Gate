// The exact minified release under real-time user input. No dev object.
const run=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),en=process.argv.includes('--en')
const file=process.env.PROD_FILE||'production/index.html',dir='work/review/voyage'+(mobile?'-m':'')+(en?'-en':'')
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
  await tap('#enter')
  await key('#atlas','KeyM')
  await snap('map')
  await tap('[data-pier]')
  await p.waitForTimeout(961)
  await snap('pier')
  const hold=async d=>{
    if(mobile)return d?touch('touchStart',await button('#act')):touch('touchEnd')
    return p.keyboard[d?'down':'up']('KeyF')
  }
  if(mobile){
     const joy=await button('#pad')
     await touch('touchStart',joy)
     await touch('touchMove',{...joy,y:joy.y-66})
  }else await p.keyboard.down('w')
  try{
     await wait(en?'Cast line':'垂星云钓')
  }finally{
     if(mobile)await touch('touchEnd')
     else await p.keyboard.up('w')
  }
  await p.waitForTimeout(496)
  await snap('midship')
  assert((await text('#region')).includes(en?'Windship':'扶摇舟'))
  await key('#act','KeyF')
  await wait(en?'Hold to reel':'按住收线')
  await snap('draw')
  let used=0
  while(used<13){
     const act=await p.evaluate(()=>document.body.classList.contains('reeling'))
     if(!act)break
     await hold(true)
     await p.waitForFunction(()=>document.body.classList.contains('loose')||!document.body.classList.contains('reeling'),null,{timeout:5200})
     await hold(false)
     if(!used)await snap('red')
     await p.waitForFunction(()=>!document.body.classList.contains('loose'),null,{timeout:4200})
     used++
  }
  await p.waitForTimeout(1082)
  await snap('friend')
  const saved=await store()
  console.log('Windship',mobile,en,used,saved.marks)
  assert(saved.keeper===0&&saved.marks.includes('angling'))
  assert(!saved.familiar)
  await key('#goal','KeyJ')
  await tap('[data-chapter="5"]')
  await snap('shiplog')
  await tap('[data-familiar]')
  await p.waitForTimeout(1173)
  assert((await store()).familiar)
  await p.reload()
  await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:63000})
  await tap('#enter')
  await key('#goal','KeyJ')
  await tap('[data-chapter="5"]')
  const signed=await p.locator('[data-section="5"] .done').count()
  assert(signed>=2)
  console.log('Recovered',signed,(await store()).keeper)
},{width:mobile?393:1440,height:mobile?852:810,mobile,file,locale:en?'en-US':'zh-CN',q:''})
