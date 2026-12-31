'use strict'
// Test both the launcher's actual responses and a complete IWER session
// on the delivered page, without a request interception or game hooks.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const folder=process.env.KIT_DIR&&path.resolve(process.env.KIT_DIR)
const entry=folder?path.join(folder,'叩天门.html'):'production/index.html'
const code=folder?path.join(folder,'WarmXR.cjs'):path.resolve('work/forest352/WarmXR.cjs')
const compiled='work/forest352/public.html'
const tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'warmXR'
const smoke=process.argv.includes('--server-only')
const output='work/reports/'+tag+'.json',dir='work/review/'+tag
assert(/^[A-Za-z0-9_-]+$/.test(tag))
fs.mkdirSync('work/reports',{recursive:true})
fs.mkdirSync(dir,{recursive:true})
assert(!fs.existsSync(output))
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
assert.equal(hash(code),hash('work/forest352/WarmXR.cjs'))
assert.equal(hash(entry),hash('production/index.html'))
assert.equal(hash(entry),'adbd5399dde3c54441a4d12a2a54f6401ea00ce2b36c8a950b9bb8227771cbe5')
assert.equal(hash(compiled),'8273ecee4a478fa920923f0ea9f4dbf24124019fab3478c407a631df5ee81207')
const report={sha:hash(compiled),base:hash(entry),launcher:hash(code),routes:[],emulated:!smoke,ok:false}
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,1))
function check(origin,suffix,method,status,headers={}){
 return new Promise((resolve,reject)=>{
    const host=new URL(origin)
    const client=http.request({hostname:host.hostname,port:host.port,path:suffix,headers,method},res=>{
       const digest=crypto.createHash('sha256')
       let n=0
       res.on('data',buf=>{n+=buf.length;digest.update(buf)})
       res.on('end',()=>{
          try{
             const row={method,path:suffix,status:res.statusCode,size:n}
             report.routes.push(row)
             assert.equal(status,row.status)
             if(status===200){
                assert.equal(+res.headers['content-length'],fs.statSync(compiled).size)
                assert(res.headers['content-type'].includes('text/html'))
                if(method==='GET')assert.equal(digest.digest('hex'),report.sha)
                else assert.equal(n,0)
             }else assert.equal(n,0)
             resolve()
          }catch(e){reject(e)}
       })
    })
    client.on('error',reject)
    client.end()
 })
}
async function probe(origin){
 const {chromium}=require('playwright')
 const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:fs.existsSync(chromium.executablePath())?{}:{channel:'chrome'}),headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=document-user-activation-required']})
 try{
    const p=await browser.newPage({viewport:{width:2016,height:1104},deviceScaleFactor:1,locale:'zh-CN'})
    const errors=[],external=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,128))})
    p.on('request',r=>{if(!r.url().startsWith(origin+'/')&&!/^(data|blob):/.test(r.url()))external.push(r.resourceType())})
    await p.addInitScript({content:require('./rig.cjs')+`
      ;(()=>{
        const get=navigator.xr.requestSession.bind(navigator.xr)
        window.actualSessions=[]
        navigator.xr.requestSession=async(...args)=>{
           const session=await get(...args)
           if(args[0]==='immersive-vr')window.actualSessions.push(session)
           return session
        }
      })()`})
    const t=Date.now()
    const response=await p.goto(origin+'/',{timeout:135000})
    assert.equal(response.status(),200)
    await p.waitForFunction(()=>document.body.dataset.xr==='ready'&&document.body.classList.contains('ready'),null,{timeout:135000})
    report.readyMs=Date.now()-t
    const state=await p.evaluate(()=>[isSecureContext,typeof window.dev,location.hostname,actualSessions.length,localStorage.getItem('cloudgate.v3.journal')])
    assert.deepEqual(state,[true,'undefined','127.0.0.1',0,null])
    report.initial=state
    console.log('Ready',report.readyMs)
    await p.evaluate(()=>{
       device.position.set(0,1.62,0);device.primaryInputMode='hand'
       device.hands.left.position.set(-.26,1.12,-.34)
       device.hands.right.position.set(.26,1.12,-.34)
    })
    await p.locator('#festival').click()
    await p.waitForFunction(()=>document.getElementById('region').innerText.includes('鳌背集')||document.getElementById('region').textContent.includes('鳌背集'))
    await p.locator('#vrBtn').click()
    await p.waitForFunction(()=>document.body.classList.contains('vr')&&actualSessions.length===1)
    const frames=await p.evaluate(async()=>{
       const session=actualSessions[0],space=await session.requestReferenceSpace('local-floor')
       const samples=[]
       return new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error('No stereo frames')),22000)
          const tick=(time,frame)=>{
             const viewer=frame.getViewerPose(space)
             if(viewer)samples.push([time,...viewer.views.map(v=>[v.eye,...v.transform.matrix.slice(12,15)])])
             if(samples.length>=90){clearTimeout(timer);resolve(samples);return}
             session.requestAnimationFrame(tick)
          }
          session.requestAnimationFrame(tick)
       })
    })
    const gap=frames.map(([t,left,right],i)=>{
       assert(left[0]==='left'&&right[0]==='right')
       if(i)assert(t>=frames[i-1][0])
       return Math.hypot(...left.slice(1).map((v,j)=>v-right[j+1]))
    })
    assert(Math.min(...gap)>.02&&Math.max(...gap)<.12)
    const snap=async k=>{
       const file=dir+'/'+k+'.jpg'
       await p.screenshot({path:file,quality:97})
       return hash(file)
    }
    report.dual=await snap('eyes')
    report.frames=frames
    report.gap=[Math.min(...gap),Math.max(...gap)]
    await p.evaluate(()=>actualSessions[0].end())
    await p.waitForFunction(()=>!document.body.classList.contains('vr'))
    report.return=await snap('back')
    report.after=await p.evaluate(()=>[document.getElementById('region').textContent,document.body.classList.contains('vr'),window.xrLog])
    assert.deepEqual(report.after,['鳌背集',false,[]])
    assert.deepEqual(errors,[])
    assert.deepEqual(external,[])
    console.log('Stereo',frames.length,report.gap,report.after)
 }finally{await browser.close()}
}
async function main(){
 const opener=require(code)
 assert.throws(()=>opener.open('README.md',0),/Wrong base game/)
 report.badBaseRejected=true
 const host=await opener.open(entry,process.argv.includes('--random-port')?0:42535)
 report.address=host.app.address()
 try{
   assert.equal(report.address.address,'127.0.0.1')
   assert.equal(host.hash,report.sha)
   for(const args of [['/','HEAD',200],['/','GET',200],['/index.html','GET',200],
      ['/favicon.ico','GET',204],['/Source.zip','GET',404],['/assets/trees.png','GET',404],
      ['/','POST',405],['/','GET',403,{host:'outside.invalid'}],['/','GET',403,{origin:'https://outside.invalid'}]]){
       await check(host.origin,...args)
   }
   console.log('Local only',report.routes.length,'checks',host.hash)
   if(!smoke)await probe(host.origin)
 }finally{
   await host.stop()
   report.closed=!host.app.listening
   save()
 }
 assert(report.closed);report.ok=true;save()
}
main().catch(e=>{console.error(e);process.exitCode=1})
