// Local render workload comparison. End each run with a readback to account for queued draws.
const fs=require('node:fs'),mobile=!!Number(process.env.COMPACT),save=process.env.BENCH
require('./browser.cjs')(async p=>{
 const r=await p.evaluate(async({steps,light,watch,repeats,warm})=>{
   const {w,j}=dev
   if(light)w.lens.enabled=false
   const raw=w.renderer.getContext(),pixel=new Uint8Array(4)
   const fetch=()=>raw.readPixels(0,0,1,1,raw.RGBA,raw.UNSIGNED_BYTE,pixel)
   const roots=['听风台','天阙宫','照花汀','藏剑峰','摘星楼']
   const mem=new Set(),bytes=[0,0],meshes={},frames=[]
   let counts={}
   w.scene.traverse(o=>{
     if(!o.isMesh||o.isInstancedMesh)return
     let p=o
     while(p.parent&&p.parent!==w.scene)p=p.parent
     const key=roots.includes(p.name)?p.name+(o.name==='近景细雕'?' 细雕':o.material===w.pal.leaf?' 植物':o.material===w.pal.arch?' 木石':' 其他'):p.name==='Canglong'||p.name?.includes('玉宸')?'龙':'其他'
     const g=o.geometry,index=g.index
     for(const a of Object.values(g.attributes).concat(index||[])){
       if(mem.has(a))continue
       mem.add(a);bytes[a===index?1:0]+=a.array.byteLength
     }
     const tris=(index?.count||g.attributes.position.count)/3
     meshes[key]=(meshes[key]||0)+tris
     if(!watch)return
     const before=o.onBeforeRender.bind(o)
     o.onBeforeRender=(...args)=>{
       before(...args)
       if(args[2]===w.eye)counts[key]=(counts[key]||0)+tris
     }
   })
   for(const t of [.9,6.51,12.07,21.57,42.595,45.86,70.361,80.24,91.37,99.561,105.168]){
     for(let f=warm;f>=0;f--)dev.go(t-f/60)
     fetch()
     const samples=[]
     let stat
     for(let k=0;k<repeats;k++){
       const start=performance.now()
       for(let f=1;f<=steps;f++){
         counts={};stat=dev.go(t+(k*steps+f)/60)
       }
       fetch()
       samples.push((performance.now()-start)/steps)
     }
     const ms=samples.reduce((a,b)=>a+b)/samples.length
     frames.push({t,ms,samples,draws:stat.calls,tris:stat.triangles,counts:watch?counts:undefined})
   }
   const ext=raw.getExtension('WEBGL_debug_renderer_info'),gpu=ext?raw.getParameter(ext.UNMASKED_RENDERER_WEBGL):raw.getParameter(raw.RENDERER)
   return {frames,meshes,bytes,gpu,steps,repeats,warm,width:raw.drawingBufferWidth,height:raw.drawingBufferHeight,heap:performance.memory?.usedJSHeapSize,compact:w.compact}
 },{steps:+process.env.STEPS||5,light:!!Number(process.env.LIGHT),watch:!!Number(process.env.COUNTS),repeats:+process.env.REPEATS||1,warm:+process.env.PREHEAT||0})
 if(save){fs.mkdirSync('work/remaster',{recursive:true});fs.writeFileSync('work/remaster/'+save+'.json',JSON.stringify(r,null,2))}
 for(const v of r.frames)console.log(v.t,v.ms+' ms',v.draws,v.tris)
 console.log('mean',r.frames.reduce((s,f)=>s+f.ms,0)/r.frames.length,'ms',r.bytes,r.heap,r.compact)
 console.log(r.meshes)
},{file:process.env.REVIEW_BUILD||'work/lab.html',width:mobile?411:1280,height:mobile?814:720,mobile})
