// Cold flight shader census. Names refer to source objects, not GPU driver labels.
const fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),tag=process.argv[2]||'before'
const file=process.env.LAB_FILE||'work/lab.html'
const init=()=>{
  const start=performance.now(),stages=[],events=[]
  const f=Element.prototype.setAttribute
  Element.prototype.setAttribute=function(k,v){
    if(k==='aria-valuenow'&&this.tagName==='OL')stages.push([+v,+(performance.now()-start).toFixed(1),events.length])
    return f.call(this,k,v)
  }
  const proto=WebGL2RenderingContext.prototype,link=proto.linkProgram
  proto.linkProgram=function(p){
    const t=performance.now()-start,val=link.call(this,p)
    events.push({t:+t.toFixed(2),stage:stages.at(-1)?.[0]})
    return val
  }
  globalThis.__links={stages,events}
}
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(({parts})=>{
    const {w,j,draw,go,pose}=dev
    const r=w.renderer,gl=r.getContext(),px=new Uint8Array(4)
    const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
    const names=o=>{
       const a=[]
       for(let e=o;e&&e!==w.scene;e=e.parent)if(e.name)a.unshift(e.name)
       return a.join('/').slice(-122)
    }
    const sample=[],cold=[],used=new Set(),now=()=>performance.now(),round=v=>+v.toFixed(2),start=r.info.programs.length
    const old=r.renderBufferDirect
    const pal=new Map(Object.entries(w.pal).map(([k,o])=>[o,k]))
    let time=0
    r.renderBufferDirect=function(camera,scene,geometry,material,object,group){
       const count=r.info.programs.length,t=now()
       const out=old.apply(this,arguments)
       const d=now()-t
       let program=r.properties.get(material)?.currentProgram
       if(!program)return out
       if(d>39||r.info.programs.length>count||!used.has(program.id)){
          let key=material.customProgramCacheKey()
          if(key.length>100)key=key.slice(0,67)
          cold.push({t:time,ms:round(d),id:program.id,added:r.info.programs.length-count,type:material.type,pal:pal.get(material),path:names(object),key,flags:program.cacheKey.slice(0,125)})
          used.add(program.id)
       }
       return out
    }
    const ext=!!gl.getExtension('KHR_parallel_shader_compile')
    for(let s of parts){
       if(typeof s!=='number'){if(j.mode!=='play')j.start('play');if(s[1]===0)j.home();else if(s[1]>0)j.warp(s[1]);else{j.warp(0);j.pos.set(...s[2]);j.yaw=j.goalYaw=s[3]||0;j.pitch=j.goalPitch=0}j.t=10}
       time=typeof s==='number'?s:s[0]
       const t=now(),d=typeof s==='number'?go(s):draw(),at=now()
       sync()
       sample.push({t:time,ms:round(now()-t),submit:round(at-t),programs:r.info.programs.length,calls:d.calls})
    }
    const chimes=[]
    w.scene.traverse(o=>{
       if(o.name!=='檐铃')return
       const a=o.getWorldPosition(new dev.T.Vector3()),delta=new dev.T.Vector3(0,3,0)
       const h=[]
       for(let dx of [0,-.026,.026])for(let dz of [0,-.026,.026]){
          let u=w.collision.cast(a.x+dx,a.y-.346,a.z+dz,delta,1,0)
          h.push(+(u*3-.346).toFixed(3))
       }
       chimes.push([o.parent.name,...a.toArray().map(x=>+x.toFixed(3)),o.scale.x,h[0],Math.min(...h),Math.max(...h)])
    })
    return {chimes,start,ext,cold,sample,stages:__links.stages,links:__links.events}
 },{parts:[.03,2.2,6.421,11.8,17.86,23.52,24.49,29.11,35.74,39.472,42.967,46.101,48.995,57.155,63.1,69.38,71.181,76.831,83.92,88.81,91.32,93.56,94.1,94.523,94.819,95.223,95.4,95.641,96.151,97.182,99.56,103.282,106.45,110.012,['home',0],['moon',-3,[89,55.81,107]],['market',-4,[-84,27.83,109]],['cave',4],['woods',-8,[87.836,13.573,35.1],3.113]]})
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/shader-'+tag+(mobile?'-m':'')+'.json',JSON.stringify(data))
 console.log(data.stages,data.start,data.ext)
 console.table(data.sample)
 console.table(data.cold.filter(u=>u.added||u.ms>39).map(({t,ms,id,added,pal,path,key})=>({t,ms,id,added,pal,path,key:key.slice(0,26)})))
},{mobile,width:mobile?411:1280,height:mobile?814:720,init,file})
