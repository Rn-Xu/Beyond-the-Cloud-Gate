// The exact minified release under real-time user input. No dev object.
const run=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),en=process.argv.includes('--en')
const file=process.env.PROD_FILE||'production/index.html',dir='work/review/annex'+(mobile?'-m':'')+(en?'-en':'')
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
  async function walkTo(studio,word){
     await key('#goal','KeyJ')
     if(process.argv.includes('--trace'))await snap(studio+'-book')
     await tap('[data-chapter="6"]')
     await tap('[data-studio="'+studio+'"]')
     await sleep(683)
     await snap(studio+'-foyer')
     await forward(en?'Ride lotus':'乘莲台')
     await sleep(346)
     await key('#act','KeyF')
     await archived('loft-'+studio+'-1')
     await sleep(373)
     await snap(studio+'-up')
     await forward(word)
     await sleep(371)
     await key('#act','KeyF')
     await sleep(346)
     await snap(studio+'-here')
  }
  await walkTo('sideE',en?'Learn the ship call':'习唤舟诀')
  assert(await p.locator('#callguide').isVisible())
  const W=[[-.246,-.131],[-.125,.164],[0,-.106],[.129,.164],[.255,-.155]]
  const {width,height}=p.viewportSize(),m=Math.min(width,height)
  for(let i=0;i<=52;i++){
    const k=Math.min(3,Math.floor(i/13)),t=i/13-k
    const pt={x:width*.5+(W[k][0]*(1-t)+W[k+1][0]*t)*m,y:height*.5+(W[k][1]*(1-t)+W[k+1][1]*t)*m}
    if(mobile)await touch(i?'touchMove':'touchStart',pt)
    else{await p.mouse.move(pt.x,pt.y);if(!i)await p.mouse.down()}
  }
  if(mobile)await touch('touchEnd')
  else await p.mouse.up()
  await archived('windcall')
  console.log('Learned W',await store().then(v=>v.marks))
  await walkTo('highW',en?'Awaken the tree':'点化灵树')
  await archived('graft')
  await sleep(3469);await snap('grown')
  await walkTo('highE',en?'Awaken the kite':'纸鸢点睛')
  await archived('tying-0')
  await key('#act','KeyF')
  await archived('tying-1')
  await sleep(600)
  await key('#act','KeyF')
  await archived('kite')
  await sleep(359)
  await key('#goal','KeyJ');await tap('[data-chapter="6"]')
  await snap('journal')
  const done=await p.locator('[data-section="6"] .done').count()
  assert(done>=3)
  console.log('Verified',done,(await store()).marks)
},{width:mobile?393:1440,height:mobile?852:810,mobile,file,locale:en?'en-US':'zh-CN',q:''})
