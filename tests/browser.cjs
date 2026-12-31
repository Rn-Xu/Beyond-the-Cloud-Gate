const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
module.exports=async(fn,{file=process.env.LAB_FILE||'work/lab.html',q='manual',locale='zh-CN',width=1280,height=720,init='',mobile=false,secure=false,before=null}={})=>{
 const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:fs.existsSync(chromium.executablePath())?{}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding',process.argv.includes('--listen')?'--autoplay-policy=document-user-activation-required':'--autoplay-policy=no-user-gesture-required','--disable-backgrounding-occluded-windows']})
 try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale})
 page.setDefaultNavigationTimeout(96000)
 let errors=[]
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){if(m.type()==='error')errors.push(m.text().slice(0,480));console.log(m.text().slice(0,680))}})
 page.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,370));errors.push(e.message)})
 if(init)await page.addInitScript(init)
 if(before)await before(page)
 const start=Date.now()
 const suffix=q?'?'+q:''
 if(secure){
   const url='https://cloud-gate.test/'+suffix
   const html=fs.readFileSync(file)
   await page.route('**/*',route=>route.request().url()===url?route.fulfill({status:200,contentType:'text/html;charset=utf-8',body:html}):route.abort())
   await page.goto(url)
 }else await page.goto(require('url').pathToFileURL(path.resolve(file)).href+suffix)
 await page.waitForFunction(()=>!!window.dev||document.body.classList.contains('ready'),null,{timeout:120000})
 console.log('Loaded',Date.now()-start)
 await fn(page,errors)
 if(errors.length){throw Error('page errors '+errors.length)}
 }finally{await browser.close()}
}

