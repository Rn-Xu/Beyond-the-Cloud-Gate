'use strict'
// Rotate the real camera on the market spawn spot without advancing
// inventory. Check every compass direction at the CSS size actually used.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const tag=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
const has=k=>process.argv.includes('--'+k)
const mobile=has('mobile'),baseline=has('baseline')
assert(/^[a-z0-9_-]+$/i.test(tag))
const page=process.env.LAB_FILE||'work/lab.html'
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const sizes=mobile?[[393,852],[320,568],[360,740],[430,932],[852,393],[568,320],[667,375],[768,1024]]:[[1920,1080],[1280,720],[1024,768],[900,615],[660,810]]
const root='work/review/'+tag,file='work/reports/'+tag+'.json'
assert(!fs.existsSync(file))
fs.mkdirSync(root,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
require('./browser.cjs')(async p=>{
 const report={page:hash(page),driver:hash(__filename),mobile,baseline,screens:[],ok:false}
 const save=()=>fs.writeFileSync(file,JSON.stringify(report))
 if(mobile)await p.tap('#festival')
 else await p.click('#festival')
 await p.evaluate(()=>{dev.advance(.379);dev.advance(7.91)})
 for(const [width,height]of sizes){
    await p.setViewportSize({width,height})
    await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&Math.abs(dev.w.eye.aspect-w/h)<1e-5,[width,height])
    await p.waitForTimeout(255)
    const q=await p.evaluate(()=>{
       const {j,w}=dev
       const points=[],sign=document.getElementById('sign')
       const selector='#atlas,#goal,#tools button,#actions button,#keys,#stoop,#pad,#touch button'
       function visible(x){
          const b=x.getBoundingClientRect(),s=getComputedStyle(x)
          return !x.hidden&&b.width&&b.height&&s.visibility==='visible'&&s.display!=='none'&&s.opacity!=='0'
       }
       const bounds=q=>[q.left,q.top,q.right,q.bottom].map(c=>+c.toFixed(1))
       const controls=Array.from(document.querySelectorAll(selector)).filter(visible).map(el=>[el.id||el.className,bounds(el.getBoundingClientRect())])
       const blocked=b=>controls.filter(([id,c])=>Math.min(b[2],c[2])-Math.max(b[0],c[0])>1&&Math.min(b[3],c[3])-Math.max(b[1],c[1])>1).map(c=>c[0])
       for(let y=-8;y<=8;y++)for(let p=-3;p<=3;p++){
          j.yaw=j.goalYaw=y*Math.PI/8
          j.pitch=j.goalPitch=p*.454
          dev.draw()
          const r=bounds(sign.getBoundingClientRect()),b=bounds(sign.firstElementChild.getBoundingClientRect()),t=bounds(sign.lastElementChild.getBoundingClientRect())
          const inset=Math.min(r[0],innerWidth-r[2],r[1],innerHeight-r[3])
          points.push({y,p,show:!!visible(sign),r,b,t,inset,arrow:blocked(b),text:blocked(t)})
       }
       return {size:[innerWidth,innerHeight],goal:document.querySelector('#next').textContent,controls,points}
    })
    const bad=q.points.filter(x=>!x.show||x.inset<0),clutter=q.points.filter(x=>x.text.length||x.arrow.length)
    const inset=Math.min(...q.points.map(x=>x.inset)),a=clutter.find(x=>x.arrow.length)||clutter[0]||q.points.find(x=>x.inset===inset)
    q.summary={poses:q.points.length,outside:bad.length,crowded:clutter.length,arrow:q.points.filter(x=>x.arrow.length).length,inset:+inset.toFixed(2)}
    if(has('capture')){
       await p.evaluate(({y,p})=>{const {j}=dev;j.yaw=j.goalYaw=y*Math.PI/8;j.pitch=j.goalPitch=p*.454;dev.draw()},a)
       q.shot=width+'-'+height+'.jpg';q.focus=[a.y,a.p]
       await p.screenshot({path:root+'/'+q.shot,quality:96})
       q.file=hash(root+'/'+q.shot)
    }
    report.screens.push(q);save();console.log(width,height,JSON.stringify(q.summary),[...new Set(clutter.flatMap(t=>t.text.concat(t.arrow)))])
 }
 assert(report.screens.every(t=>t.summary.poses===119&&t.size[0]&&t.size[1]))
 if(!baseline){
    assert(report.screens.every(t=>t.summary.outside===0))
    assert(report.screens.every(t=>t.summary.crowded===0))
 }
 report.ok=true;save()
},{file:page,mobile,width:mobile?393:1920,height:mobile?852:1080})
