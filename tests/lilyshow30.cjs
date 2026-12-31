// In-engine close lens. The world, flower, LOD and light response are live.
// These near views compare geometry. Use wade30 for playable positions.
const fs=require('fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'flower'
const out='work/review/'+name+(mobile?'-m':'')
fs.mkdirSync(out,{recursive:true})
const settled=process.argv.includes('--full'),all=process.argv.includes('--every')
const width=mobile?393:1920,height=mobile?852:1080
require('./browser.cjs')(async p=>{
  await p.evaluate(()=>{dev.j.start('play');dev.j.warp(2)})
  const records=[]
  const shot=async (key,which,a,d,h,value,start=false,save=true)=>{
     const q=await p.evaluate(({which,a,d,h,value,start,save})=>{
        const {j,w,pose,blocked}=dev
        const slot=w.botanical.all.filter(q=>q.k===1||q.k===3)[which]
        const X=-86+slot.x,Y=6+slot.y+.395*slot.r,Z=-54+slot.z
        const x=X+Math.sin(a)*d,y=Y+h,z=Z+Math.cos(a)*d
        if(start){
           j.t=8.04;w.sky.set(false,0);w.sky.set(true,3.61)
        }
        if(value===0||value===1)w.sky.set(!!value,0)
        const t=8.04+value*3.61
        const info=pose(x,y,z,Math.atan2(X-x,z-Z),Math.atan2(-h,d),t,0,0)
        const {eye}=w
        const img=save?w.renderer.domElement.toDataURL('image/jpeg',.977).split(',')[1]:null
        const gl=w.renderer.getContext()
        return {img,point:eye.position.toArray(),frame:eye.quaternion.toArray(),fov:eye.fov,time:j.t,night:w.dark.value,bud:slot.fold,rank:slot.level,
           plant:slot.i,flow:[slot.dx,slot.dz,slot.yaw,slot.rx,slot.rz],triangles:info.triangles,near:blocked(w,x,y,z,true),aspect:eye.aspect,error:gl.getError()}
     },{which,a,d,h,value,start,save})
     const {img,...data}=q
     if(img)fs.writeFileSync(out+'/'+key+'.jpg',Buffer.from(img,'base64'))
     assert(!q.error&&q.rank===0&&Number.isFinite(q.bud))
     records.push({key,...data})
  }
  for(const [key,i]of [['coral',0],['cloud',1],['rose',3],['dawn',4],['folded',2]]){
     await shot(key,i,2.305,.206,.348,0)
     await shot(key+'Top',i,.415,.021,.266,0)
     await shot(key+'Moon',i,.415,.021,.266,1)
  }
  for(const [i,a]of [0,1.09,2.13,3.142,4.185,5.24].entries())await shot('orbit'+i,0,a,.248,.314,0)
  for(const [k,a,d,h]of [['outer',1.574,.597,.372],['light',.93,.134,.385],['seed',1.736,.029,.209]]){
     const n=settled?72:12
     for(let f=0;f<=n;f++){
        const v=f/n
        await shot(k+Math.round(v*72),0,a,d,h,f?v:1e-10,!f,all||f%(n/12)===0)
     }
     const seq=records.slice(-n-1)
     assert(seq[0].bud<.031&&seq.at(-1).bud>.68)
     assert(Math.max(...seq.slice(1).map((x,i)=>Math.abs(x.bud-seq[i].bud)))<(settled?.042:.195))
  }
  fs.writeFileSync(out+'/eye.json',JSON.stringify(records,null,1))
  if(all){
     const sha=require('node:crypto')
     const sum=f=>sha.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
     const frames=records.map(({key})=>{
       const file=out+'/'+key+'.jpg'
       return {key,bytes:fs.statSync(file).size,sha256:sum(file)}
     })
     const hash=sum(process.env.LAB_FILE||'work/lab.html')
     fs.writeFileSync(out+'/poses.json',JSON.stringify({hash,width,height,frames},null,1))
  }
  console.log(name,records.length,'frames',records.filter(x=>x.near).length,'inside collision volumes')
},{width,height,mobile})
