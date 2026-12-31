'use strict'
// Walk up to the shoulder of each lobe of the offering table, then
// sidestep in either direction without lifting the avatar or the table.
// Use short validation steps along each travelled segment in addition
// to checking the endpoints. Record contact with the actual collision mesh.
const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'steps'
const mobile=process.argv.includes('--mobile'),baseline=process.argv.includes('--baseline')
assert(/^[0-9A-Za-z_-]+$/.test(tag))
require('./browser.cjs')(async p=>{
   await p.locator('#festival').click()
   const result=await p.evaluate(()=>{
     const {j,w,platform,blocked}=dev
     dev.advance(.5)
     const {x,z}=w.marketRite.center||w.marketRite.cup.anchor.getWorldPosition(j.pos.clone())
     let clips=0,interior=0,checks=0,subs=0,drops=0,overspeed=0,smallest=1e4,tight=0,continued=0,headon=0
     const cases=[]
     for(const hz of [15,30,60,90])for(const sign of [-1,1])for(let n=0;n<24;n++){
        const phi=n*Math.PI/12
        const dx=Math.sin(phi),dz=Math.cos(phi)
        const origin=[x+dx*1.543,z+dz*1.543]
        const h=platform(w,origin[0],origin[1],26.95)
        j.pos.set(origin[0],h.y+j.eyeH,origin[1]);j.floor=h;j.vel.set(0,0,0)
        j.yaw=j.goalYaw=-phi;j.pitch=j.goalPitch=0
        const row={hz,sign,n,clips:0,interior:0,minimum:3,rise:0}
        let prior=j.pos.clone()
        const test=(input,time,side=false)=>{
           for(let i=0;i<Math.ceil(time*hz);i++){
              j.advance(1/hz,input)
              if(j.fly||j.floor?.site!==-4)drops++
              const {x:a,y:b,z:c}=j.pos
              const l=Math.hypot(a-prior.x,c-prior.z)
              if(l*hz>3.34101)overspeed++
              const d=Math.hypot(a-x,c-z)
              row.minimum=Math.min(row.minimum,d);row.rise=Math.max(row.rise,Math.abs(b-prior.y))
              smallest=Math.min(smallest,d)
              if(blocked(w,a,b,c,true)){clips++;row.clips++}
              if(side){
                const m=Math.ceil(l/.008)
                for(let q=1;q<m;q++){
                   const u=q/m
                   subs++
                   const loc=[prior.x+(a-prior.x)*u,prior.y+(b-prior.y)*u,prior.z+(c-prior.z)*u]
                   const candidate=blocked(w,...loc,true)
                   if(candidate){
                      if(!row.first)row.first={at:i,t:time,u,origin:prior.toArray(),end:j.pos.toArray(),loc,kind:candidate.kind,hit:[candidate.x,candidate.y,candidate.z],
                         margin:w.collision.body(...loc,true,false,.211)-.194}
                      row.interior++;interior++
                   }
                }
              }
              checks++;prior.copy(j.pos)
           }
        }
        test({f:1},.57);test({},.28)
        const before=j.pos.clone()
        row.stop=Math.hypot(before.x-x,before.z-z)
        if(row.stop<.733||row.stop>1.238)headon++
        const slip=.19
        // Slight inward pressure, as when following the polished edge.
        test({right:sign,f:slip},.472,true)
        test({},.364,true)
        row.step=((j.pos.x-before.x)*dz-(j.pos.z-before.z)*dx)*sign
        if(row.step<1.013)tight++
        if(row.step>0)continued++
        cases.push(row)
     }
     return {x,z,cases,checks,subs,clips,interior,overspeed,smallest,headon,drops,tight,continued}
   })
   result.page=crypto.createHash('sha256').update(fs.readFileSync(process.env.LAB_FILE||'work/lab.html')).digest('hex')
   fs.mkdirSync('work/reports',{recursive:true})
   fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(result,null,1),{flag:'wx'})
   console.log('Rim',JSON.stringify({...result,cases:result.cases.length}))
   if(!baseline){
      assert.equal(result.cases.length,192)
      assert.equal(result.clips,0)
      assert.equal(result.overspeed,0)
      assert.equal(result.drops,0)
      assert.equal(result.headon,0)
      assert.equal(result.tight,0)
      assert.equal(result.interior,0)
   }
},{width:mobile?393:1920,height:mobile?852:1080,mobile})
