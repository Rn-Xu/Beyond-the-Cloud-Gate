'use strict'
// Fixed paired viewpoints. Run the same checks before and after summoning
// the blade, including the two flight altitude controls and the touch pad.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const opts=k=>process.argv.includes('--'+k),tag=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
const file=process.env.LAB_FILE||'work/lab.html',mobile=opts('mobile')
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const baseline=opts('baseline')
assert(/^[a-z0-9_-]+$/i.test(tag))
const root='work/review/'+tag,out='work/reports/'+tag+'.json'
assert(!fs.existsSync(out));fs.mkdirSync(root,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
const sizes=mobile?[[393,852,-3,3],[320,568,-1,-3],[360,740,3,3],[430,932,3,2],[852,393,-3,3],[568,320,-3,-3],[667,375,-3,2],[768,1024,3,2]]:[[1920,1080,2,1],[1280,720,-3,3],[1024,768,1,-2],[900,615,0,-3],[660,810,-2,3]]
require('./browser.cjs')(async p=>{
 const rep={page:hash(file),script:hash(__filename),mobile,baseline,pairs:[],ok:false}
 const save=()=>fs.writeFileSync(out,JSON.stringify(rep))
 await p.locator('#festival')[mobile?'tap':'click']()
 await p.evaluate(()=>{dev.advance(.379);dev.advance(7.91)})
 for(const mode of ['foot','air']){
    if(mode==='air'){
       await p.evaluate(()=>{const {j}=dev;j.yaw=j.goalYaw=j.pitch=j.goalPitch=0;dev.draw()})
       if(mobile)await p.tap('#ride')
       else await p.keyboard.press('e')
       await p.evaluate(()=>dev.advance(2.643))
    }
    for(const [width,height,yaw,pitch] of sizes){
       await p.setViewportSize({width,height})
       await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&Math.abs(dev.w.eye.aspect-w/h)<1e-5,[width,height])
       await p.waitForTimeout(244)
       const data=await p.evaluate(({mode,yaw,pitch})=>{
          const {w,j}=dev
          if(j.fly!==(mode==='air'))throw Error('did not enter '+mode)
          const controls=document.querySelectorAll('#atlas,#goal,#tools button,#actions button,#keys,#stoop,#pad,#height button'),marker=document.querySelector('#sign')
          const list=[],which=[]
          const turn=(y,a)=>{
             j.yaw=j.goalYaw=y*Math.PI/8
             j.pitch=j.goalPitch=a*.454
             dev.draw()
          }
          const box=x=>{const q=x.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom].map(v=>+v.toFixed(1))}
          const touch=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1
          let shown=0,blocked=0,cut=0,lines=0
          const hits=new Set()
          for(let y=-8;y<=8;y++)for(let t=-3;t<=3;t++){
             turn(y,t);lines++
             const active=[...controls].filter(k=>!k.hidden&&k.getBoundingClientRect().width>0&&getComputedStyle(k).visibility==='visible')
             for(let c of active){
               if(c.id==='keys')continue
               const [l,u,r,b]=box(c)
               let e=document.elementFromPoint((l+r)*.5,(u+b)*.5)
               if(!c.contains(e))hits.add(c.id+' under '+(e?.id||e?.tagName))
             }
             if(marker.hidden)continue
             shown++
             const a=box(marker.firstElementChild),b=box(marker.lastElementChild)
             const overlap=active.filter(e=>touch(a,box(e))||touch(b,box(e))).map(e=>e.id)
             if(overlap.length){
               blocked++
               if(which.length<6)which.push({y,t,overlap,a,b,keys:overlap.map(k=>box(document.getElementById(k)))})
             }
             if([a,b].some(o=>o[0]<-.1||o[1]<-.1||o[2]>innerWidth+.1||o[3]>innerHeight+.1))cut++
          }
          turn(yaw,pitch)
          const eye=[...w.eye.position.toArray(),...w.eye.quaternion.toArray(),w.eye.fov,j.t,w.dark.value]
          return {mode,width:innerWidth,height:innerHeight,yaw,pitch,eye,lines,shown,blocked,cut,which,hits:[...hits],spot:box(marker)}
       },{mode,yaw,pitch})
       const pic=mode+'-'+width+'-'+height+'.jpg'
       await p.screenshot({path:root+'/'+pic,quality:96})
       rep.pairs.push({...data,pic,digest:hash(root+'/'+pic)})
       console.log(mode,width,height,data.shown,data.blocked,data.cut,data.hits);save()
    }
 }
 assert(rep.pairs.every(t=>t.lines===119&&t.shown>90))
 if(!baseline)assert(rep.pairs.every(t=>!t.blocked&&!t.cut&&!t.hits.length))
 rep.ok=true;save()
},{file,mobile,width:mobile?393:1920,height:mobile?852:1080})