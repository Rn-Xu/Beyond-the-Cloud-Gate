'use strict'
// Sample the normal Journey before, during and after the ride. The debug
// entry only supplies the prerequisite seasonal marks and fixed timesteps.
const fs=require('node:fs'),assert=require('node:assert/strict')
const tag=process.argv[2],mobile=process.argv.includes('--mobile'),back=process.argv.includes('--back')
const dir='work/review/'+tag
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const start=await p.evaluate(back=>{
    const {w,j,draw}=dev
    j.start('play');j.warp(3)
    for(let i=0;i<4;i++)w.realm.obtain('season-'+i)
    w.realm.obtain('year')
    if(back)w.realm.obtain('voyage')
    j.pos.set(89,back?55.832:23.832,back?83.275:-13.243)
    j.yaw=j.goalYaw=back?0:Math.PI
    j.pitch=j.goalPitch=-.158
    draw()
    const k=back?1:0
    let t=0
    const record={peak:0,peakX:0,turnRate:0,last:j.yaw,flight:0,lamps:[],frames:0,ride:false}
    window.stepTo=(target,board,pitch)=>{
       if(board)w.interests.find(q=>q.key==='board-'+k).use()
       j.pitch=j.goalPitch=pitch
       let n=Math.round((target-t)*60)
       for(let v=0;v<n;v++){
          const at=j.pos.clone()
          j.advance(1/60,{})
          record.peak=Math.max(record.peak,j.pos.distanceTo(at))
          record.peakX=Math.max(record.peakX,Math.abs(j.pos.x-89))
          record.turnRate=Math.max(record.turnRate,Math.abs(j.yaw-record.last)*60)
          record.last=j.yaw
          record.frames++
          if(j.fly)record.flight++
          if(j.riding)record.ride=true
       }
       t=target
       draw()
       const lamps=w.starRoute?.value??-1
       if(lamps>=0)record.lamps.push(+lamps.toFixed(3))
       return {t,lamps,yaw:j.yaw,pos:j.pos.toArray().map(x=>+x.toFixed(3)),phase:w.ferry.trip()?.type,eye:j.pitch,at:w.kun.position.toArray(),name:w.realm.focus()?.key,
        shot:w.renderer.domElement.toDataURL('image/jpeg',.973).split(',')[1]}
    }
    window.done=()=>({...record,there:w.realm.has(back?'return-kun':'voyage')})
    return w.ferry.summon(k)
 },back)
 assert.equal(start,true)
 let shots=[]
 const snap=async (name,t,board=false,pitch=-.158)=>{
    const {shot,...info}=await p.evaluate(v=>window.stepTo(...v),[t,board,pitch])
    fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(shot,'base64'))
    shots.push({name,...info})
 }
 for(let i=1;i<=13;i++)await snap('call'+i,i*.346)
 await snap('board',4.713,true)
 for(let i=1;i<=32;i++)await snap('ride'+i,4.713+i*.593,false,i===9||i===17||i===26?-.747:-.158)
 await snap('ashore',25.763)
 const report=await p.evaluate(()=>done())
 console.log(report)
 fs.writeFileSync(dir+'/route.json',JSON.stringify({report,shots},null,1))
 assert.equal(report.there,true);assert.ok(report.ride);assert.equal(report.flight,0);assert.ok(report.peak<.213)
 if(report.lamps.length){
    assert.ok(report.lamps[0]===0&&report.lamps.at(-1)>7)
    assert.ok(report.lamps.every((v,i)=>!i||v>=report.lamps[i-1]))
    assert.ok(report.turnRate<.52)
 }
},{mobile,width:mobile?414:1440,height:mobile?862:810})
