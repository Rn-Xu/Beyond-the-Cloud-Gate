const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
module.exports=async(fn,{file='work/lab.html',q='manual',locale='zh-CN',width=1280,height=720,init='',mobile=false}={})=>{
 const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required','--disable-backgrounding-occluded-windows']})
 try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale})
 let errors=[]
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){if(m.type()==='error')errors.push(m.text().slice(0,480));console.log(m.text().slice(0,680))}})
 page.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,370));errors.push(e.message)})
 if(init)await page.addInitScript(init)
 const start=Date.now()
 await page.goto(require('url').pathToFileURL(path.resolve(file)).href+(q?'?'+q:''))
 await page.waitForFunction(()=>!!window.dev||document.body.classList.contains('ready'),null,{timeout:30000})
 console.log('Loaded',Date.now()-start)
 await fn(page,errors)
 if(errors.length){throw Error('page errors '+errors.length)}
 }finally{await browser.close()}
}

