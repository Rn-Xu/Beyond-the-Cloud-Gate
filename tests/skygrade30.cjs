// Real colour buffers at fixed game views. Keep the pipeline and geometry
// intact. Optional hardware timestamps are advisory and never substitute
// for synchronized end-to-end measurements.
const fs=require('node:fs'),assert=require('node:assert/strict')
const bank=require('./viewpoints.json')
const args=process.argv.slice(2),quick=args.includes('--quick'),timed=args.includes('--timer')
const label=args.find(a=>a.startsWith('--label='))?.slice(8)||'skygrade'
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
const path=Object.fromEntries((quick?'hero gate night bell pond':'hero front eye whisker turn crown far sun valley dawn gate night peach bell lotus pond').split(' ').map(k=>[k,bank[k]]))
path.high={position:[-82,29,96],t:51.42,yaw:Math.atan2(114,187),pitch:Math.atan2(9,Math.hypot(114,187)),events:[],night:0}
path.shafts={...path.high,yaw:-.4621,pitch:.064}
path.archday={position:[-84,27.811,103.331],t:24.31,yaw:0,pitch:.088,events:[],night:0}
path.archnight={...path.archday,night:1}
const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor((a.length-1)*.5)]
require('./browser.cjs')(async p=>{
 await p.locator('#festival').click()
 const info=await p.evaluate(async({timed})=>{
   const {j,w,draw}=dev,R=w.renderer,gl=R.getContext(),pixel=new Uint8Array(4),db=gl.getExtension('WEBGL_debug_renderer_info')
   const timer=timed&&gl.getExtension('EXT_disjoint_timer_query_webgl2')
   let active=null,sun=0,groups=[]
   const base=R.render.bind(R)
   R.render=(s,c)=>{
      const u=s.children[0]?.material?.uniforms
      const scene=s===w.scene?c===w.eye?'world':'mirror':!R.getRenderTarget()?'grade':u?.pick?'bloom':u?.skyCam?'mist':'shafts'
      if(scene==='grade')sun=u.sun.value
      if(!active||!timer)return base(s,c)
      const q=gl.createQuery()
      active.push([q,scene])
      gl.beginQuery(timer.TIME_ELAPSED_EXT,q)
      try{return base(s,c)}finally{gl.endQuery(timer.TIME_ELAPSED_EXT)}
   }
   window.measureSun=async(v,n)=>{
      active=null
      j.resetEvents();j.start('play')
      w.sky.set(v.night>.5,0)
      Object.assign(j,{t:v.t,yaw:v.yaw,pitch:v.pitch,goalYaw:v.yaw,goalPitch:v.pitch,dragon:v.dragon??-100,motion:'',fly:false,flight:0,arm:0,dock:-1,stow:1})
      j.pos.fromArray(v.position)
      for(const node of w.nodes)if(node){
         node.when=v.events[node.id]??-100;node.active=node.when>=0
         node.accents=node.active&&v.t-node.when<6?[node.when]:[]
      }
      const run=[],calls=[],batches=[]
      let report
      for(let i=-6;i<n;i++){
          active=i>=0&&timer?[]:null
          const tick=performance.now()
          report=draw()
          const elapsed=performance.now()-tick
          gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          if(i>=0){
             run.push(+(performance.now()-tick).toFixed(3))
             calls.push(+elapsed.toFixed(3))
             if(active)batches.push(active)
          }
      }
      active=null
      const image=R.domElement.toDataURL('image/png').split(',')[1],gpu={}
      if(timer&&batches.length){
         let i=0
         while(!gl.getQueryParameter(batches.at(-1).at(-1)[0],gl.QUERY_RESULT_AVAILABLE)&&i++<64)await new Promise(r=>setTimeout(r,10))
         const disjoint=gl.getParameter(timer.GPU_DISJOINT_EXT)
         for(const frame of batches){
            let tmp={}
            for(const [q,k] of frame){
               if(!disjoint&&gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))tmp[k]=(tmp[k]||0)+gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6
               gl.deleteQuery(q)
            }
            for(const [k,v] of Object.entries(tmp))(gpu[k]??=[]).push(+v.toFixed(3))
         }
      }
      return {image,run,calls,report,gpu,sun,pos:w.eye.position.toArray(),look:w.eye.quaternion.toArray(),fov:w.eye.fov,night:w.dark.value,t:j.t,error:gl.getError()}
   }
   return {timer:!!timer,gpu:db&&gl.getParameter(db.UNMASKED_RENDERER_WEBGL)}
 },{timed})
 const output={info,rows:{}}
 console.log(info)
 for(const [k,v] of Object.entries(path)){
    const {image,...item}=await p.evaluate(data=>window.measureSun(...data),[v,quick?8:15])
    assert.equal(item.error,0)
    fs.writeFileSync(root+'/'+k+'.png',Buffer.from(image,'base64'))
    output.rows[k]=item
    console.log(k,'light',item.sun.toFixed(3),'ms',median(item.run),Object.entries(item.gpu).map(([k,v])=>k+'='+median(v).toFixed(2)).join(' '))
    fs.writeFileSync('work/reports/'+label+'-light.json',JSON.stringify(output))
 }
},{width:1920,height:1080})
