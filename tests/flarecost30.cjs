// Interleave identical frames in a single WebGL context. The off state
// suppresses the five meshes but retains bloom, motion, drawing and trails.
// This is a cost probe, never a change to the live game or evidence images.
const fs=require('node:fs'),assert=require('node:assert/strict')
const tag=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'flareProbe'
fs.mkdirSync('work/reports',{recursive:true})
require('./browser.cjs')(async p=>{
 await p.locator('#festival').click()
 await p.evaluate(()=>{
    const {w,j,draw}=dev,gl=w.renderer.getContext(),pixel=new Uint8Array(4),r=w.realm
    const bulbs=w.marketRite.lights
    if(bulbs.length!==5)throw Error('Five lights required')
    j.t=31.126;j.pos.set(-84.018,28.053,90.983);j.pitch=j.goalPitch=.052;j.yaw=j.goalYaw=0
    r.obtain('buns');r.obtain('offering')
    j.t+=2.754
    const points=Array.from({length:49},(_,i)=>{
       const k=i/48*5,turn=Math.floor(k),angle=t=>t*4*Math.PI/5
       return [Math.sin,Math.cos].map((f,h)=>Math.round(127.5+(h?-115:115)*(f(angle(turn))*(1+turn-k)+f(angle(turn+1))*(k-turn))))
    })
    if(!w.marketRite.ignite(points))throw Error('Draw activation failed')
    const when=j.t
    window.takeFrames=async(t,round)=>{
       j.t=when+t
       const rows=[]
       const run=(on,save)=>{
          for(let a of bulbs)a.jewel.visible=on
          const start=performance.now()
          draw()
          gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const ms=performance.now()-start
          if(save)rows.push({t,round,on,ms:+ms.toFixed(3),actual:bulbs.filter(a=>a.spark.visible&&a.jewel.visible).length,err:gl.getError()})
       }
       const first=round%2===0
       for(let on of [first,!first,!first,first]){
          await new Promise(requestAnimationFrame)
          run(on,false)
          for(let j=0;j<5;j++)run(on,true)
       }
       for(let a of bulbs)a.jewel.visible=true
       return rows
    }
 })
 const age=[1.816,2.223,2.716,2.942,3.751],data=[]
 const q=(a,f=.5)=>+a.sort((x,y)=>x-y)[Math.floor((a.length-1)*f)].toFixed(2)
 for(let i=0;i<3;i++)for(let t of (i===1?age.slice().reverse():age)){
    const rows=await p.evaluate(([a,r])=>takeFrames(a,r),[t,i])
    assert(rows.every(v=>!v.err&&(v.on?v.actual===5:!v.actual)))
    data.push(...rows)
 }
 function stats(rows){
    const describe=items=>[.5,.95].map(f=>q(items.map(r=>r.ms),f))
    return [describe(rows.filter(v=>!v.on)),describe(rows.filter(v=>v.on))]
 }
 const all=stats(data)
 for(let t of age)console.log(t,stats(data.filter(v=>v.t===t)))
 console.log('desktop pair',all,data.length)
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify({all,data},null,1))
},{width:1920,height:1080})
