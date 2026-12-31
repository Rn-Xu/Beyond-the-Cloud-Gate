const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
const mobile=process.argv.includes('--compact'),quick=process.argv.includes('--quick')
const folder='work/remaster/'+(mobile?'jadePhone':'jadeDesk')
fs.mkdirSync(folder,{recursive:true})
browser(async(p,errors)=>{
 await p.evaluate(()=>jadeRig.hold())
 const save=async(k,fn,a)=>{
   const img=await p.evaluate(([fn,args])=>{
     const j=jadeRig
     j[fn](...args,true)
     return document.getElementById('stage').toDataURL('image/jpeg',.96).split(',')[1]
   },[fn,a])
   fs.writeFileSync(path.join(folder,k+'.jpg'),Buffer.from(img,'base64'))
 }
 for(const x of [0,.1,.158,.245,.297,.343,.404,.5,.68,.828])await save('p'+Math.round(x*1000),'put',[1.13+x*42*.616,x])
 const report=await p.evaluate(quick=>{
    const j=jadeRig,{T,head,body,eye,ctl}=j
    const pick=[],v=new T.Vector3(),d=new T.Vector3(),origin=new T.Vector3()
    let candidates=0
    const visit=o=>{
      if(!o.isMesh)return
      const n=o.geometry.attributes.position.count,ids=[],step=quick?79:17
      // Stagger samples between adjacent parametric rows.
      if(!quick&&o.name.startsWith('Carved antlers')){
        // Include all upper tines, even the tiny last cross-sections.
        const p=o.geometry.attributes.position
        for(let b=0;b<n;b++)if(p.getY(b)>3.67||Math.abs(p.getX(b))>3.08)ids.push(b)
      }
      for(let a=0;a<n;a+=step)ids.push(Math.min(n-1,a+((a*7+11)%step)))
      pick.push({o,ids})
      candidates+=ids.length
    }
    head.traverse(visit);body.root.traverse(visit)
    const newTest=()=>({minimum:1e4,at:null,rate:0,maxStep:0,frames:0,checks:0})
    const cruise=newTest(),fixed=newTest(),change=newTest()
    const display={horns:0,face:0,mouth:0}
    const bounds={},vp=new T.Matrix4(),q0=new T.Vector3()
    let prev=null,q=null
    function check(r,label,fresh=false){
       r.frames++
       head.updateMatrixWorld(true);body.root.updateMatrixWorld(true)
       eye.updateMatrixWorld()
       if(!fresh&&prev){
         r.rate=Math.max(r.rate,q.angleTo(eye.quaternion))
         r.maxStep=Math.max(r.maxStep,eye.position.distanceTo(prev))
       }
       prev=eye.position.clone();q=eye.quaternion.clone()
       const measure=r===cruise||r===fixed&&label.startsWith('4-')
       vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
       let min2=r.minimum*r.minimum
       for(const {o,ids}of pick){
         if(!o.visible)continue
         r.checks+=ids.length
         const group=!measure?'':o.name.startsWith('Carved antlers')?'horns':o.name.startsWith('Facial plates')?'face':o.name==='Jade jaw'?'mouth':''
         for(const id of ids){
           o.getVertexPosition(id,v)
           const a=v.applyMatrix4(o.matrixWorld).distanceToSquared(eye.position)
           if(group){
             q0.copy(v).applyMatrix4(vp)
             const edge=Math.max(Math.abs(q0.x),Math.abs(q0.y))
             if(edge>display[group]){display[group]=edge;bounds[group]=[label,q0.x,q0.y]}
           }
           if(a<min2){
             min2=a;r.minimum=Math.sqrt(a)
             r.at={label,mesh:o.name||o.parent.name,camera:eye.position.toArray(),point:v.toArray()}
           }
         }
       }
       if(!Number.isFinite(eye.position.length()+r.rate+ctl.target.length()))throw Error('Invalid viewpoint')
    }
    const count=quick?105:420
    for(let i=0;i<=count;i++){
       const phase=i/count
       j.put(1.13+phase*42*.616,phase)
       check(cruise,'circuit '+phase,i===0)
    }
    const poses=[[0,3],[1,3],[2,3],[3,3],[4,0],[4,1],[4,2]]
    for(const [n,a]of poses){
       j.cue(n,a,true)
       const limit=quick?12:42
       for(let i=0;i<=limit;i++){
         j.tick(6*i/limit,0)
         check(fixed,n+'-'+a+' @ '+i,i===0)
       }
    }
    for(const [k,source]of poses.entries())for(const [l,dest]of poses.entries()){
       if(k===l)continue
       const start=1.731+k*.53+l*.716
       j.tick(start,0);j.cue(...source,true)
       const duration=j.cue(...dest)
       const steps=quick?8:24
       for(let i=0;i<=steps;i++){
          j.tick(start+duration*.000616*i/steps,duration*i/steps)
          check(change,source.join(':')+' to '+dest.join(':')+' @ '+i,i===0)
       }
    }
    return {candidates,cruise,fixed,change,display,bounds}
 },quick)
 fs.writeFileSync(folder+'/audit.json',JSON.stringify(report,null,2))
 for(const k of ['cruise','fixed','change']){
   const a=report[k]
   console.log(k,a.frames,a.checks,a.minimum.toFixed(3),a.at.label,a.at.mesh,'max turn',a.rate.toFixed(4))
   if(process.argv.includes('--check'))assert(a.minimum>.49,k+' lens clearance')
 }
 console.log('screen limits',JSON.stringify(report.display),JSON.stringify(report.bounds))
 if(process.argv.includes('--check'))assert(Math.max(...Object.values(report.display))<.967,'Subject outside field')
 assert.equal(errors.length,0)
},{file:'work/jade-lab.html',width:mobile?393:1600,height:mobile?852:900,mobile,q:''})
