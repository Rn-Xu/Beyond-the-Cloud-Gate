// Only for the current Node process. Keep the actual shipped HTML, tests and browser profile untouched.
'use strict'
const {chromium}=require('playwright')
const launch=chromium.launch.bind(chromium)
chromium.launch=async(opts={})=>{
 const b=await launch({...opts,args:[...(opts.args||[]),'--force_high_performance_gpu']})
 const s=await b.newBrowserCDPSession(),{gpu}=await s.send('SystemInfo.getInfo')
 const name=gpu.auxAttributes.glRenderer
 console.log('Adapter',b.version(),name)
 await s.detach()
 if(!name.includes('3060')){await b.close();throw Error('RTX 3060 was not selected')}
 return b
}
