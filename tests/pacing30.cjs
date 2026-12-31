// Continuous end of the observatory flight. Track submission and GPU readback
// separately. This diagnostic drains the GPU every frame. It is not headset FPS.
const fs=require('fs')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const tag=process.argv[2]?.replace(/[^a-zA-Z0-9_-]/g,'')||'live'
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(async({long})=>{
   const {j,w,go,draw}=dev
   const r=w.renderer,gl=r.getContext(),px=new Uint8Array(4)
   const gpu=gl.getExtension('WEBGL_debug_renderer_info')
   const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
   const report={renderer:gpu&&gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL),framebuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],runs:[]}
   const pct=(a,p)=>+a.slice().sort((a,b)=>a-b)[Math.floor(p*(a.length-1))].toFixed(2)
   const step=1/(long?60:30),now=()=>performance.now(),round=x=>+x.toFixed(3)
   for(let k=0;k<2;k++){
     if(k)await new Promise(f=>requestAnimationFrame(f))
     const samples=[],spikes=[]
     const first=now()
     go(91.32);sync()
     const load=now()-first
     let programs=r.info.programs.length,geometries=r.info.memory.geometries,textures=r.info.memory.textures
     for(let i=0;i<(long?915:458);i++){
       const start=now()
       j.advance(step)
       const drawAt=now(),c=draw(),readAt=now()
       sync()
       const end=now(),mem=r.info.memory,progs=r.info.programs.length
       const frame={t:round(j.pathTime),ms:round(end-start),logic:round(drawAt-start),submit:round(readAt-drawAt),sync:round(end-readAt),programs:progs,geo:mem.geometries,tex:mem.textures,calls:c.calls,tris:c.triangles}
       samples.push(frame)
       if(programs!==progs||mem.geometries!==geometries||textures!==mem.textures||frame.ms>94)spikes.push(frame)
       programs=progs;geometries=mem.geometries;textures=mem.textures
     }
     const costs=samples.map(f=>f.ms),summary={load:round(load),p50:pct(costs,.5),p95:pct(costs,.95),p99:pct(costs,.99),worst:pct(costs,1),over60:costs.filter(v=>v>60).length,over100:costs.filter(v=>v>100).length,frames:samples.length,step}
     report.runs.push({summary,spikes,samples,heap:performance.memory?.usedJSHeapSize,errors:gl.getError()})
   }
   return report
 },{long})
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/pacing-'+tag+(mobile?'-m':'')+'.json',JSON.stringify(data))
 console.log(data.renderer,data.framebuffer)
 for(let r of data.runs){
   console.log(r.summary,r.heap,r.errors)
   console.table(r.samples.slice().sort((a,b)=>b.ms-a.ms).slice(0,8))
   console.log('shader and geometry events',r.spikes.length)
 }
 if(data.runs.some(r=>r.errors))throw Error('WebGL error')
},{mobile,width:mobile?411:1280,height:mobile?814:720})
