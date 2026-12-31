// Simulated WebXR joint poses, including transitions across the actual pinch
// thresholds. Test the GPU vertex buffers, rather than nominal bone lengths.
const fs=require('node:fs'),assert=require('node:assert/strict')
const out=process.env.GRIP_LOG||'work/remaster/hand-contact.json'
require('./browser.cjs')(async page=>{
 await page.waitForFunction(()=>!!window.dev&&document.body.dataset.xr==='ready')
 await page.evaluate(()=>{
   device.position.set(0,1.62,0)
   for(const [k,s]of [['right',1],['left',-1]])device.hands[k].position.set(s*.15,1.357,-.384)
 })
 await page.click('#vrBtn')
 await page.waitForFunction(()=>document.body.classList.contains('vr'))
 const rows=await page.evaluate(async samples=>{
  const {w,T}=dev
  const v=()=>new T.Vector3(),u=v(),q=v(),direction=v(),ray=new T.Ray()
  const states=[],hist={},cache={},topology={}
  function setup(hand,key){
    const {geo,palm,tips,sleeve,webStart,webEnd}=hand,idx=geo.index.array,p=geo.attributes.position
    const name=i=>i<tips[0].base?'palm':['thumb','index','middle','ring','little'][tips.findLastIndex(t=>i>=t.base)]
    const faces=[],edge=new Map(),points=Array.from({length:sleeve.base},()=>v())
    for(let k=0;k<idx.length&&idx[k]<sleeve.base;k+=3){
       const ids=Array.from(idx.subarray(k,k+3)),verts=ids.map(i=>points[i])
       const kind=k>=webStart&&k<webEnd?'web':name(ids[0])
       const first=kind==='palm'?Math.floor(ids[0]/palm.n):kind==='web'?k/3-webStart/3:Math.floor((ids[0]-tips.find(t=>ids[0]>=t.base&&ids[0]<t.base+t.n*(t.rows+1)).base)/20)
       const t={kind,first,verts,ids,k:k/3,box:new T.Box3(),triangle:new T.Triangle(...verts),last:-1}
       faces.push(t)
       for(let i=0;i<3;i++){
          const a=ids[i],b=ids[(i+1)%3],id=Math.min(a,b)*100000+Math.max(a,b)
          const row=edge.get(id)||{a,b,total:0,dir:0}
          row.total++;row.dir+=a>b?1:-1;edge.set(id,row)
       }
    }
    const broken=Array.from(edge.values()).filter(e=>e.total!==2||e.dir).filter(e=>e.a>=palm.n||e.b>=palm.n)
    topology[key]={triangles:faces.length,unpaired:broken.length,example:broken[0]}
    return cache[key]={points,faces}
  }
  function hit(a,b,t){
    direction.subVectors(b,a)
    const len=direction.lengthSq()
    if(len<1e-18)return false
    ray.set(a,direction.normalize())
    if(!ray.intersectTriangle(...t.verts,false,q))return false
    const dist=q.distanceToSquared(a)
    return dist<len-1e-14&&dist>1e-14
  }
  function sample(key,id){
     const {hand,pinch,down}=w.cursors[key],{geo,joints,sleeve}=hand
     if(!hand.root.visible)throw Error('Hand tracking unavailable')
     const {points,faces}=cache[key]||setup(hand,key)
     for(let i=0;i<points.length;i++)points[i].fromBufferAttribute(geo.attributes.position,i)
     let maxTip=0
     for(let k of [4,9,14,19,24]){
        let d=1
        for(const p of points)d=Math.min(d,joints[k].distanceToSquared(p))
        maxTip=Math.max(maxTip,Math.sqrt(d))
     }
     let pairs=0,flat=0,stray=0,tipConflicts=0,minArea=1,rest=0
     let cuts={},example={},bins=new Map()
     for(let i=0;i<faces.length;i++){
       const t=faces[i];t.last=-1
       const {verts,ids}=t,area=t.triangle.getArea()
       if(area<1e-12){flat++;continue}
       minArea=Math.min(minArea,area)
       const box=t.box.setFromPoints(verts),a=box.min,b=box.max
       for(let x=Math.floor(a.x*135);x<=b.x*135;x++)
        for(let y=Math.floor(a.y*135);y<=b.y*135;y++)
         for(let z=Math.floor(a.z*135);z<=b.z*135;z++){
            const hash=x*524288+y*1024+z
            let bucket=bins.get(hash)
            if(!bucket){bucket=[];bins.set(hash,bucket)}
            for(const m of bucket){
               if(m.last===i)continue
               m.last=i
               if(!box.intersectsBox(m.box)||m.ids.some(v=>ids.includes(v)))continue
               // The separately mounted thumb enters the glove at its base.
               // Contact there is a join. No such exemption applies at the tips.
               if(m.kind==='palm'&&t.kind==='thumb'&&t.first<=9){rest++;continue}
               pairs++
               for(let k=0;k<3;k++){
                 if(hit(verts[k],verts[(k+1)%3],m)||hit(m.verts[k],m.verts[(k+1)%3],t)){
                   const family=m.kind+'-'+t.kind
                   cuts[family]=(cuts[family]||0)+1
                   example[family]??=[m.first,t.first,m.k,t.k]
                   if(family==='thumb-index'&&t.first>=12&&m.first>=16)tipConflicts++
                   stray++;break
                 }
               }
            }
            bucket.push(t)
         }
     }
     return {id,key,pinch,down,tipGap:joints[4].distanceTo(joints[9]),maxTip,flat,minArea,pairs,stray,rest,tipConflicts,cuts,example}
  }
  let run=null
  const request=()=>new Promise((resolve,reject)=>{run={resolve,reject}})
  w.renderer.setAnimationLoop((ms,frame)=>{
     if(!frame||!run)return
     const task=run
     try{
       if(!w.vr.collect(frame,1/60))return
       run=null
       task.resolve()
     }catch(e){run=null;task.reject(e.stack)}
  })
  device.primaryInputMode='hand'
  await request();await request()
  for(let i=0;i<=samples;i++){
     const press=i/samples
     for(const [key,d] of [['right',1],['left',-1]]){
       const q=new T.Quaternion().setFromEuler(new T.Euler(.238*Math.sin(press*6.2),d*press*.689,d*(.411-press*2.8),'YXZ'))
       device.hands[key].quaternion.set(...q.toArray())
       device.hands[key].updatePinchValue(key==='left'?1-press:press)
     }
     await request()
     for(const key of ['left','right'])states.push(sample(key,i))
  }
  const errors=[]
  for(const r of states){
    if(!Number.isFinite(r.maxTip)||r.maxTip>.014||r.flat||r.stray||r.tipConflicts)errors.push([r.id,r.key])
    if(r.tipGap<.02199&&!r.pinch||r.tipGap>.03601&&r.pinch)errors.push(['threshold',r.id,r.key])
  }
  return {states,errors,topology}
 },Number(process.env.GRIP_STEPS||24))
 fs.writeFileSync(out,JSON.stringify(rows,null,2))
 const keys=Object.keys(rows.states[0]),stat=k=>rows.states.reduce((s,c)=>s+c[k],0),top=k=>Math.max(...rows.states.map(c=>c[k]))
 console.log('topology',rows.topology,'poses',rows.states.length,'pairs',stat('pairs'),'tip gap',top('maxTip'),'cuts',stat('stray'),'pinch',stat('tipConflicts'),'flat',stat('flat'))
 const cuts={},first={}
 for(const r of rows.states)for(const [k,n]of Object.entries(r.cuts)){cuts[k]=(cuts[k]||0)+n;first[k]??=r.example[k]}
 console.log(JSON.stringify({cuts,first}))
 await page.evaluate(()=>dev.w.renderer.xr.getSession().end())
 if(process.argv.includes('--check')){
   for(const value of Object.values(rows.topology))assert.equal(value.unpaired,0)
   assert.deepEqual(rows.errors,[])
 }
},{width:1024,height:620,init:require('./rig.cjs'),secure:true,mobile:process.argv.includes('--compact')})
