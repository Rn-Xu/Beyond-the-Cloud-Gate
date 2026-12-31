const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=process.env.PAIRS_FILE||'production/Compare.html',target=path.resolve(file)
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
;(async()=>{
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:fs.existsSync(chromium.executablePath())?{}:{channel:'chrome'}),headless:true})
 fs.mkdirSync('work/review/comparison',{recursive:true})
 try{
 for(let [width,height] of [[1376,831],[393,847]]){
    const p=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(require('node:url').pathToFileURL(target).href)
    const count=await p.locator('#toc button').count()
    assert(count>=5)
    await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
    await p.screenshot({path:'work/review/comparison/'+width+'.jpg',quality:93})
    const c=width<500?await p.context().newCDPSession(p):null
    for(let i=0;i<count;i++){
       await p.locator('#toc button').nth(i).click()
       await p.evaluate(()=>Promise.all([document.getElementById('past').decode(),document.getElementById('now').decode()]))
       const q=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,past.naturalWidth,now.naturalWidth,location.hash])
       assert(q[0]>=q[1]&&q[2]===q[3]&&q[2]>=1440&&q[4].length>1,JSON.stringify(q))
       const control=p.locator('#control')
       await control.scrollIntoViewIfNeeded()
       const box=await control.boundingBox()
       const y=box.y+box.height*.5
       for(let [k,r] of [.458,.32,.56,.77].entries()){
          const x=box.x+box.width*r
          if(c)await c.send('Input.dispatchTouchEvent',{type:k?'touchMove':'touchStart',touchPoints:[{x,y}]})
          else{await p.mouse.move(x,y);if(!k)await p.mouse.down()}
       }
       if(c)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
       else await p.mouse.up()
       const a=+(await control.inputValue())
       assert(a>637&&a<864,JSON.stringify({i,width,box,a}))
       await p.locator('#zoom').click()
       assert(await p.locator('body.zoom').count())
       await p.keyboard.press('Escape')
       assert(!(await p.locator('body.zoom').count()))
    }
    const search=p.locator('#search')
    await search.fill('檐铃')
    const hits=await p.locator('#toc button:visible').count()
    assert(hits>=2&&hits<count)
    const hash=await p.evaluate(()=>location.hash)
    await p.locator('#next').click()
    assert.notEqual(hash,await p.evaluate(()=>location.hash))
    await search.fill('不存在的银河市集')
    assert(await p.locator('#empty').isVisible())
    assert(await p.locator('#next').isDisabled())
    await search.press('Escape')
    assert.equal(await p.locator('#toc button:visible').count(),count)
    await p.locator('#tools button').first().click()
    assert.equal(await p.locator('#control').inputValue(),'1000')
    await p.locator('#zoom').click()
    assert(await p.locator('body.zoom').count())
    await p.keyboard.press('Escape')
    assert(!(await p.locator('body.zoom').count()))
    assert.deepEqual(errors,[])
    if(c)await c.detach()
    console.log(width,count,'loaded, switched, dragged and enlarged')
    await p.close()
 }
 }finally{await browser.close()}
})()
