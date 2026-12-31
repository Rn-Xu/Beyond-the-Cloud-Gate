// Seventy seconds, cut directly between the two existing fades.
// The hand-drawn title paths are shared with the playable application.
const path=require('node:path'),cp=require('node:child_process'),fs=require('node:fs')
const {chromium}=require('playwright'),ff=require('@ffmpeg-installer/ffmpeg').path
process.chdir(path.resolve(__dirname,'..'))
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
const dest='production/Showcase.mp4'
async function logo(){
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:{channel:'chrome'}),headless:true})
 try{
   const p=await browser.newPage({viewport:{width:872,height:430},deviceScaleFactor:1})
   const mark=fs.readFileSync('src/page.html','utf8').match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0]
   await p.setContent(`<!doctype html><meta charset="utf-8"><style>
   body{margin:0}
   main{height:430px;background:radial-gradient(ellipse 805px 420px at 5% 98%,#061622eb,#091c2c91 44%,transparent 96%);padding:0 0 0 94px;display:flex;flex-direction:column;justify-content:end}
   h1{margin:0 0 6px -5px;display:flex;align-items:start;gap:16px}
   svg{width:396px;color:#fffaea;filter:drop-shadow(1px 3px 6px #0c16249c)}
   h1::after{content:'XR';display:block;background:#a53a28;color:#ffe0aa;border:1px solid #ebbc78;border-radius:2px;font:19px/34px Georgia,serif;width:34px;margin-top:13px;text-align:center}
   div{font:20px/1.45 Georgia,serif;letter-spacing:.322em;color:#ffe6b0;padding-bottom:78px;text-shadow:0 1px 4px #041727}
   </style><main>${mark}<div>BEYOND THE CLOUD GATE</div></main>`)
   await p.screenshot({path:'work/showcase-title.png',omitBackground:true})
 }finally{await browser.close()}
}
;(async()=>{
 fs.mkdirSync('work',{recursive:true})
 await logo()
 const graph=[
  '[0:v]fps=30,trim=end_frame=900,setpts=PTS-STARTPTS,setsar=1[reel]',
  '[2:v]format=rgba,fade=in:st=0.04:d=0.31:alpha=1,fade=out:st=2.18:d=0.52:alpha=1[title]',
  '[reel][title]overlay=0:H-h:eof_action=pass:shortest=0:enable=lt(t\\,2.8),format=yuv420p[first]',
  '[1:v]fps=30,trim=end_frame=1200,setpts=PTS-STARTPTS,scale=iw:ih:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p[second]',
  '[first][second]concat=n=2:v=1:a=0[video]',
  '[3:a]aresample=48000,atrim=end_sample=1440000,asetpts=PTS-STARTPTS,afade=out:st=29.8:d=0.2[aa]',
  '[4:a]aresample=48000,atrim=end_sample=1920000,asetpts=PTS-STARTPTS,afade=in:st=0:d=0.12,afade=out:st=39.72:d=0.28[ab]',
  '[aa][ab]concat=n=2:v=0:a=1[audio]'
 ].join(';')
 const args=['-v','error','-y','-i','production/Reel.mp4','-i','production/WebXR.mp4',
 '-loop','1','-framerate','30','-t','2.84','-i','work/showcase-title.png','-i','work/reel-mix.wav','-i','work/xr-mix.wav',
 '-filter_complex_threads','3','-filter_complex',graph,'-map','[video]','-map','[audio]',
 '-c:v','libx264','-crf','17','-preset','fast','-threads','6','-profile:v','high','-level:v','4.1','-pix_fmt','yuv420p',
 '-maxrate','17M','-bufsize','34M','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-r','30',
 '-c:a','aac','-b:a','224k','-ar','48000','-metadata','title=叩天门 · Beyond the Cloud Gate | XR',
 '-metadata','comment=Real-time scene rendered frame by frame. IWER stereo controller and hand-tracking simulation begins at 00:30.',
 '-movflags','+faststart','-t','70',dest]
 cp.execFileSync(ff,args,{stdio:'inherit'})
 console.log('Showcase.mp4',fs.statSync(dest).size,'bytes')
})()
