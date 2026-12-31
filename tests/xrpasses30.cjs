// Differential laboratory passes. Timing variants omit draws only in this
// test. They never produce the before or after images used for review.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'eyetest'
const repeat=process.argv.includes('--quick')?9:18
const views={altar:[-84.018,28.053,90.983,-84,-10],watch:[-82,29,96,32,-91],hall:[8,30,85,32,-91],out:[-13,43,124,-86,-54]}
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.dataset.xr==='ready')
 await p.evaluate(()=>{
    device.position.set(0,1.62,0)
    device.primaryInputMode='hand'
    device.hands.left.position.set(-.226,1.313,-.357)
    device.hands.right.position.set(.084,1.679,-.446)
 })
 await p.locator('#festival').click()
 await p.locator('#vrBtn').click()
 await p.waitForFunction(()=>document.body.classList.contains('vr'))
 const env=await p.evaluate(()=>{
    const {j,w}=dev,r=w.renderer,gl=r.getContext(),pixel=new Uint8Array(4)
    const base=r.render.bind(r),submit=r.renderBufferDirect.bind(r)
    let req=null,mode='',before,after
    const sky=w.skyDome.material,rock=new Set(w.ridgeDepth.map(q=>q.mask))
    const shop=new Set(['arch','sculpt','leaf','light'].map(k=>w.pal[k]))
    const modes=['full','nothing','empty','sky','blend','foliage','houses','mask','stone','solid','other','only']
    r.renderBufferDirect=(c,s,g,m,o,b)=>{
       if(mode==='empty'||mode==='sky'&&m===sky||mode==='blend'&&m.transparent||
          mode==='foliage'&&m===w.pal.leaf||mode==='houses'&&shop.has(m)||
          mode==='mask'&&rock.has(o)||mode==='stone'&&(rock.has(o)||m===w.pal.highland)||
          mode==='solid'&&(!m.transparent&&m!==sky)||mode==='other'&&!m.transparent&&m!==sky&&!shop.has(m)||
          mode==='only'&&m!==sky)return
       return submit(c,s,g,m,o,b)
    }
    r.render=(s,c)=>{
       before=performance.now()
       if(mode!=='nothing')base(s,c)
       after=performance.now()
    }
    window.measureXR=(pos,repeat)=>new Promise((resolve,reject)=>{
       req={i:0,pos,resolve,reject,repeat,data:{}}
    })
    r.setAnimationLoop((ms,frame)=>{
       if(!req||!frame||!w.vr.collect(frame,1/60))return
       try{
          const {i,resolve,pos,repeat,data}=req
          if(!i){
             const [x,y,z,a,b]=pos
             j.t=51.32;j.pos.set(x,y,z);j.pitch=j.goalPitch=0
             j.yaw=j.goalYaw=Math.atan2(a-x,z-b)
             w.vr.realign(j.yaw)
          }
          const row=Math.floor(i/modes.length),slot=i%modes.length
          mode=modes[row%2===0?slot:modes.length-1-slot]
          const t=performance.now()
          dev.draw()
          const done=performance.now()
          gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const now=performance.now()
          if(row>=2){
             const q=data[mode]??={times:[],triangles:r.info.render.triangles,calls:r.info.render.calls}
             q.times.push([now-t,before-t,after-before,done-t,now-done])
          }
          if(++req.i>=(repeat+2)*modes.length){
             req=null
             resolve({data,error:gl.getError(),eyes:r.xr.getCamera().cameras.map(c=>c.viewport.toArray()),actors:w.actors.length})
          }
       }catch(e){req.reject(e.stack);req=null}
    })
    const db=gl.getExtension('WEBGL_debug_renderer_info')
    return {gpu:db?gl.getParameter(db.UNMASKED_RENDERER_WEBGL):null,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight}
 })
 const stats={env}
 console.log(env)
 for(let [name,pos] of Object.entries(views)){
    const result=await p.evaluate(([pos,n])=>measureXR(pos,n),[pos,repeat])
    assert.equal(result.error,0);assert.equal(result.eyes.length,2)
    stats[name]=result
    console.log(name,result.eyes,result.actors)
    for(const [key,{times,calls,triangles}] of Object.entries(result.data)){
       let p50=times[0].map((_,j)=>times.map(a=>a[j]).sort((a,b)=>a-b)[Math.floor(times.length/2)].toFixed(1))
       console.log(key,p50.join('/'),calls,Math.round(triangles/1000))
    }
    fs.writeFileSync('work/reports/'+tag+'-xrp.json',JSON.stringify(stats))
 }
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
