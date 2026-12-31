// Local GPU diagnosis. Renders identical lab positions and disables one
// family of draws at a time. The omitted passes are NEVER used for art,
// comparisons, frame-rate reports or benchmarks of the delivered game.
const fs=require('node:fs')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'budget'
const compact=process.argv.includes('--mobile'),fast=process.argv.includes('--quick')
const list=process.argv.filter(s=>!s.startsWith('--')).slice(2)
const views={
  market:[-84,28.053,90.993,-84,28,71,1],
  dawn:[-82,29,96,32,38,-91,0],
  cottage:[8,30,85,32,37,-91,0],
  night:[-36,61,147,26,15,-176,1],
  silhouette:[-36,61,147,26,15,-176,0],
  pool:[-83.6,7.72,-49.8,-88,6.3,-52,0],
  vista:[4,35,-131,-3,7,12,0],
  slope:[36,35,-79,-84,29,96,1]
}
const file='work/reports/'+tag+(compact?'-m':'')+'-passes.json'
require('./browser.cjs')(async p=>{
 await p.locator('#festival').click()
 const setup=await p.evaluate(()=>{
   const {w,j}=dev,r=w.renderer,gl=r.getContext(),db=gl.getExtension('WEBGL_debug_renderer_info')
   const pixel=new Uint8Array(4)
   const record={render:r.render.bind(r),submit:r.renderBufferDirect.bind(r)}
   let probe='',main=false,table={},passes=[],active=false
   const targetList=[],quads=[],sky=w.skyDome.material
   const flush=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   r.renderBufferDirect=(camera,scene,geometry,m,o,group)=>{
     if(active&&main){
        if(probe==='sky'&&m===sky||probe==='clear'&&m.transparent||probe==='near'&&m!==sky&&!m.transparent||
           probe==='fog'&&m.transparent&&o.isInstancedMesh&&o.renderOrder<0)return
     }
     return record.submit(camera,scene,geometry,m,o,group)
   }
   r.render=(s,c)=>{
      if(!active)return record.render(s,c)
      let slot
      main=s===w.scene&&c===w.eye
      if(main)slot='world'
      else if(s===w.scene)slot='mirror'
      else if(!r.getRenderTarget())slot='grade'
      else{
         const mat=s.children[0].material
         slot=mat.uniforms?.pick?'bloom':mat.uniforms?.skyCam?'mist':'other'
      }
      passes.push(slot)
      if(slot===probe||probe==='post'&&slot!=='world'||probe==='dry')return
      const t=performance.now()
      record.render(s,c)
      const a=r.info.render
      table[slot]={calls:a.calls,faces:a.triangles,ms:performance.now()-t}
   }
   window.captureCost=async(key,camera,fast)=>{
      const [x,y,z,a,b,d,night]=camera
      w.sky.set(!!night,0)
      j.t=51.42;j.pos.set(x,y,z);j.arm=0;j.flight=0
      j.pitch=j.goalPitch=Math.atan2(b-y,Math.hypot(x-a,d-z))
      j.yaw=j.goalYaw=Math.atan2(a-x,z-d)
      const cases=['full','dry','world','sky','clear','fog','near',...(w.lens.enabled?['post','mist','bloom','grade','raw']:[])]
      const result={},data={},frames=fast?9:18
      for(const mode of cases)data[mode]=[]
      for(let k=0;k<7;k++){dev.draw();flush()}
      const enabled=w.lens.enabled
      function run(mode){
         probe=mode;passes=[];table={};active=true;w.lens.enabled=mode==='raw'?false:enabled
         const t=performance.now()
         dev.draw()
         const submitted=performance.now()-t
         flush()
         const dt=performance.now()-t
         active=false;w.lens.enabled=enabled
         result[mode]={passes,table}
         return [dt,submitted]
      }
      for(let i=0;i<2;i++)for(const mode of cases)run(mode)
      // Change order on alternate sweeps to balance warm buffers,
      // shader implementations, clock drift and temperature.
      for(let f=0;f<frames;f++){
         for(const mode of cases){
           const val=run(mode)
           data[mode].push(val)
         }
         cases.reverse()
         await new Promise(resolve=>setTimeout(resolve,0))
      }
      return {data,result,error:gl.getError()}
   }
   return {info:db&&gl.getParameter(db.UNMASKED_RENDERER_WEBGL),aa:gl.getContextAttributes().antialias,samples:[...gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)],clock:!!gl.getExtension('EXT_disjoint_timer_query_webgl2')}
 })
 const output={setup,views:{}}
 console.log(setup)
 for(const name of list.length?list:Object.keys(views)){
    if(!views[name])throw Error('No view '+name)
    const item=await p.evaluate(param=>window.captureCost(...param),[name,views[name],fast])
    const med=r=>r.sort((a,b)=>a-b)[Math.floor(r.length/2)]
    const avg=Object.fromEntries(Object.entries(item.data).map(([key,s])=>[key,+med(s.map(x=>x[0])).toFixed(2)]))
    console.log(name,item.error,JSON.stringify(avg))
    output.views[name]={...item,avg}
    fs.writeFileSync(file,JSON.stringify(output))
 }
},{mobile:compact,width:compact?393:1920,height:compact?852:1080})
