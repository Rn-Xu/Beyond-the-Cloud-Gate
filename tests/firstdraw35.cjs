'use strict'
// Cold-draw attribution for the lab. Synchronous error checks are inserted
// for attribution only. Never use these timings as a frame rate.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const has=x=>process.argv.includes('--'+x),mobile=has('mobile')
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'firstdraw'
assert(/^[a-z0-9_-]+$/i.test(label))
require('./game30.cjs')(label,async({p,root,tick,walk,look,interact,stroke,snap,state})=>{
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 const intro=await p.evaluate(({serial})=>{
    const {w,j,T}=dev,R=w.renderer,gl=R.getContext()
    const t=()=>performance.now(),started=t()
    const P=R.properties,stm=[],rasters=[],issues=[]
    let stage='title',index=0,start=started,total=0,fresh=0
    const sig=new Set(),names=new WeakMap()
    const tag=(o,n)=>o&&names.set(o,n)
    tag(w.marketRite.stars,'loom')
    tag(w.brush.tip,'tip');w.brush.bank.forEach((o,i)=>tag(o,'stroke'+i))
    w.kitchen.p.traverse(o=>{if(o.isMesh)tag(o,'kitchen')})
    const check=()=>{let n=gl.getError();if(n)issues.push([stage,index,n])}
    const tick=R.renderBufferDirect
    R.renderBufferDirect=function(camera,scene,g,m,o,...args){
       const a=t()
       tick.call(this,camera,scene,g,m,o,...args)
       const b=t(),program=P.get(m).currentProgram
       const key=program?.id??-1
       const first=!sig.has(key)
       if(first){fresh++;sig.add(key)}
       if((first&&serial)||b-a>5)check()
       const c=t()
       if(first||c-a>1.32){
         const flags=[o.isInstancedMesh?'instance':'',o.isSkinnedMesh?'rig':'',g.morphAttributes?.position?'morph':'',m.vertexColors?'vtx':'',m.map?'map':'',m.transparent?'blend':'',m.side].filter(v=>v!=='')
         rasters.push({stage,index,key,name:names.get(o)||o.name||o.parent?.name||o.type,mat:m.name||m.type,id:m.id,flags,first,
              self:+(b-a).toFixed(2),sync:+(c-b).toFixed(2),faces:(g.index?.count||g.attributes.position.count)/3})
       }
       index++;total+=c-a
    }
    let bytes=new Uint8Array(4)
    window.heat={
        list(v){
           let now=t()
           gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
           check()
           const row={stage,n:index,events:fresh,time:now-start,cpu:total,sync:t()-now,programs:R.info.programs.length}
           stm.push(row)
           total=index=fresh=0;stage=v;start=t()
           return row
        },
        take:()=>({stm,rasters,issues})
    }
    dev.draw()
    return [R.info.programs.length,gl.getParameter(gl.RENDERER)]
 },{serial:!has('async')})
 const note=async key=>{
   const r=await p.evaluate(k=>heat.list(k),key)
   console.log('At',r.stage,r.n,r.events,...[r.time,r.cpu,r.sync].map(n=>n.toFixed(1)),r.programs)
 }
 await note('gate')
 if(mobile)await p.locator('#festival').tap();else await p.locator('#festival').click()
 await tick(.21)
 await note('market')
 await tick(.094);await tick(.23)
 await walk([0,5.497],[0,.914],[-4.521,.813]);await look(-6.126,1.446,.816)
 await note('pound')
 for(let i=0;i<3;i++){
   await interact()
   await tick(.341)
   await note(i===2?'open':'pound'+(i+2))
   await tick(.611)
 }
 await tick(1.644);await walk([-4.736,-.811]);await look(-5.98,1.613,-.802)
 await note('basket');await interact();await tick(.17)
 await note('dish');await walk([-3.951,-.817],[-1.501,-4.648],[-.074,-6.232]);await look(0,1.524,-8.218)
 await interact();await tick(.392);await tick(1.432)
 assert.equal((await state()).key,'pentagram')
 await note('stencil');await interact();await tick(.124)
 await note('down')
 const star=[[.01,-.44],[.26,.36],[-.42,-.13],[.42,-.13],[-.26,.36],[.01,-.44]]
 await stroke(null,s=>{
    const v=s*5,i=Math.min(4,Math.floor(v))
    return star[i].map((n,k)=>(n+(star[i+1][k]-n)*(v-i))*.46+.02*k)
 },70,async i=>{
    if(i<4||i%10===0)await tick(.019)
    if(!i)await note('first')
    if(i===1)await note('rest')
    if(i===70)await note('light')
 })
 await tick(.384);await note('rise');await tick(1.41);await tick(1.43);await tick(1.31);await note('end')
 assert((await state()).marks.includes('awaken'))
 const out=await p.evaluate(()=>heat.take())
 out.hash=crypto.createHash('sha256').update(fs.readFileSync(process.env.LAB_FILE||'work/lab.html')).digest('hex')
 out.intro=intro
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(out,null,1))
 console.log('total',out.rasters.length,'keys',new Set(out.rasters.map(q=>q.key)).size,'errors',out.issues.length)
 assert(!out.issues.length)
},{width:mobile?393:1920,height:mobile?852:1080})
