// Independent follow-up to actorlod30. Keep the original poses and grouped test intact.
// Rasterise both triangle sets with the same rig, camera and projection.
// Binary contour differences are measured in the native framebuffer.
const assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const width=mobile?904:1600,height=mobile?432:900
const crypto=require('node:crypto')
const hash=x=>crypto.createHash('sha256').update(x).digest('hex')
const label=process.argv.find(a=>a.startsWith('--label='))?.slice(8)||'outline352'
assert(/^[a-zA-Z0-9_-]+$/.test(label))
const dir='work/review/'+label
const original='work/probe/actorlod'+(mobile?'-m':'')+'.json'
const lab=process.env.LAB_FILE||'work/lab.html'
const sum=hash(fs.readFileSync(lab))
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(({long,mobile})=>{
    const {j,w,T}=dev,{body,root,head,pose,hide}=w.dragonProps
    j.start('play');hide(true)
    const renderer=w.renderer,eye=new T.PerspectiveCamera(mobile?72:61,1,.033,320)
    const gl=renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
    eye.aspect=W/H
    eye.updateProjectionMatrix()
    const stage=new T.Scene(),target=new T.WebGLRenderTarget(W,H,{depthBuffer:true})
    const matte=stage.overrideMaterial=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,fog:false,vertexColors:true})
    matte.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor=vec4(1.);')}
    const containers=[],invisible=[]
    const attach=o=>{
      const parent=o.parent
      parent.updateWorldMatrix(true,false)
      const frame=new T.Group()
      frame.matrixAutoUpdate=false
      frame.matrix.copy(parent.matrixWorld)
      stage.add(frame);frame.add(o)
      containers.push([parent,o,frame])
      o.traverse(s=>{
         if(s.isSprite&&s.visible){s.visible=false;invisible.push(s)}
      })
    }
    const clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    renderer.setClearColor(0x000000,1)
    const auto=renderer.shadowMap.enabled
    renderer.shadowMap.enabled=false
    const a=new Uint8Array(4*W*H),b=new Uint8Array(a.length)
    const read=buffer=>{
       renderer.setRenderTarget(target)
       renderer.render(stage,eye)
       renderer.readRenderTargetPixels(target,0,0,W,H,buffer)
       return renderer.info.render.triangles
    }
    function compare(){
       let delta=0,area=0,over=0,count=0
       for(let p=0;p<a.length;p+=4){
          if(a[p])area++
          if(!a[p]&&!b[p])continue
          if(a[p]===b[p])continue
          delta++
          const image=a[p]?b:a
          let outside=true
          for(let y=-1;y<=1&&outside;y++)for(let x=-1;x<=1;x++){
             if(image[p+4*(x+y*W)]){outside=false;break}
          }
          if(!outside)continue
          count++
          for(let y=-2;y<=2&&outside;y++)for(let x=-2;x<=2;x++){
             if(image[p+4*(x+y*W)]){outside=false;break}
          }
          if(outside)over++
       }
       return {area,delta,count,over}
    }
    const results=[],details=[]
    // Chebyshev pixel distance to the opposite filled silhouette. Distances
    // are measured at the native resolution without any resizing or AA.
    function examine(row,index){
       const mask=(buffer)=>{
          const ranges=[]
          for(let j=0;j<H;j++){
             let u=0
             while(u<W){
                if(!buffer[4*(u+j*W)]){u++;continue}
                const x=u
                while(u<W&&buffer[4*(u+j*W)])u++
                ranges.push([x,H-1-j,u-x])
             }
          }
          return ranges
       }
       function distance(x,y,buf){
          for(let r=1;r<=Math.max(W,H);r++){
             for(let j=Math.max(0,y-r);j<=Math.min(H-1,y+r);j++){
                if(Math.abs(j-y)===r){
                   for(let i=Math.max(x-r,0);i<=Math.min(W-1,x+r);i++)
                      if(buf[4*(j*W+i)])return r
                }else if((x>=r&&buf[4*(j*W+x-r)])||(x+r<W&&buf[4*(j*W+x+r)]))return r
             }
          }
          throw Error('Empty comparison model')
       }
       const canvas=document.createElement('canvas')
       canvas.width=W;canvas.height=H
       const ctx=canvas.getContext('2d'),img=ctx.createImageData(W,H)
       const histogram={},outer=[],bounds=[W,H,0,0]
       let removed=0,added=0
       for(let i=0;i<W*H;i++){
          const x=i%W,y=i/W|0,Y=H-1-y
          const full=!!a[4*i],far=!!b[4*i]
          let color=full?[193,202,201,255]:[16,25,36,255]
          if(full||far){
             bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],Y)
             bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],Y)
          }
          if(full!==far){
             const r=distance(x,y,full?b:a)
             histogram[r]=(histogram[r]||0)+1
             if(r>2)outer.push([x,Y,r,Number(far)])
             if(full){removed++;color=[255,110,70,255]}
             else{added++;color=[42,226,253,255]}
          }
          img.data.set(color,4*(x+W*Y))
       }
       ctx.putImageData(img,0,0)
       details.push({index,row,bounds,removed,added,full:mask(a),low:mask(b),histogram,
          outer,maximum:Math.max(...Object.keys(histogram).map(Number)),png:canvas.toDataURL().split(',')[1]})
    }
    const visit=(name,center,range,level,spin,k)=>{
       const angle=k*2*Math.PI/spin+.051
       const pitch=[.147,-.191,.331,-.431,.001,.612,-.396,.058][k%8]
       eye.position.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(range).add(center)
       eye.lookAt(center);eye.updateMatrixWorld(true)
       const saved=[]
       const before=read(a)
       for(const e of w.ranges){
          if((name==='head'?e.guardian?.face&&e.guardian.level===level:
             name==='paw'?e.guardian&&!e.guardian.face&&e.guardian.level===level:
             e.creature?.root===name&&e.creature.level<=level)){
             if(!saved.includes(e))saved.push(e)
             e.o.geometry=e.far
          }
       }
       const after=read(b)
       for(let e of saved)e.o.geometry=e.full
       const row={name,k,range,level,before,after,...compare()}
       if(row.area&&row.over/row.area>=.00125)examine(row,results.length)
       results.push(row)
    }
    const n=long?20:6,point=new T.Vector3()
    const reset=()=>{
       for(const [parent,o,f] of containers){parent.add(o);stage.remove(f)}
       for(const s of invisible)s.visible=true
       containers.length=invisible.length=0
    }
    const low=mobile?.835:1
    for(let key of ['head','paw']){
       if(key==='head')attach(head)
       else attach(body.legs[1].paw)
       for(let k=0;k<n;k++){
          pose(7.618+k*2.746/n)
          root.updateMatrixWorld(true);head.updateMatrixWorld(true)
          if(key==='paw'){
             const {anchor,paw}=body.legs[1]
             containers[0][2].matrix.copy(anchor.matrixWorld)
             containers[0][2].matrixWorldNeedsUpdate=true
             paw.updateWorldMatrix(true,true);point.set(3,-2.76,-.637).applyMatrix4(paw.matrixWorld)
          }else point.copy(head.position)
          const levels=key==='head'?(mobile?[29.95]:[30.28,57.582]):(mobile?[15.4]:[17.779,42.27])
          levels.forEach((r,level)=>visit(key,point,r,level,n,k))
       }
       reset()
    }
    const model=w.stag.model
    model.root.visible=true
    attach(model.root)
    for(let k=0;k<n;k++){
       model.pose(k*.973,{gait:Math.sin(.461*k),dip:.36+.35*Math.sin(.6*k)})
       model.root.updateWorldMatrix(true,true)
       point.set(0,1147,0).applyMatrix4(model.root.matrixWorld)
       ;[7.47,16.429,29.31].forEach((r,level)=>visit(model.root.name,point,r*low+2.42,level,n,k))
    }
    reset()
    if(w.cub?.brush){
       const fox=w.cub
       fox.root.visible=true
       attach(fox.root)
       const skip=fox.root.children.filter(o=>!o.isBone&&!o.isSkinnedMesh&&o.visible)
       for(let o of skip)o.visible=false
       for(let k=0;k<n;k++){
          fox.pose(k*.763,{look:.777*Math.sin(.733*k),tilt:.291*Math.cos(.571*k),extra:1,flight:.536,bound:Math.sin(.293*k),run:k*.761})
          fox.root.updateWorldMatrix(true,true)
          point.set(0,.657,-.267).applyMatrix4(fox.root.matrixWorld)
          ;[4.886,13.21].forEach((r,level)=>visit(fox.root.name,point,r*low+1.324,level,n,k))
       }
       for(let o of skip)o.visible=true
       reset()
    }
    if(w.kun?.userData.pose){
       const kun=w.kun,mats=new Set()
       kun.position.set(0,0,0);kun.scale.setScalar(1);kun.rotation.set(0,0,0);kun.visible=true
       attach(kun)
       stage.overrideMaterial=null
       kun.traverse(o=>{if(o.isMesh)mats.add(o.material)})
       // Keep all of the original wing and tail deformation code. This
       // matters when the two moving edges cross in front of the body.
       for(let m of mats){
          const apply=m.onBeforeCompile,key=m.customProgramCacheKey()
          m.customProgramCacheKey=()=>key+' depth mask'
          m.onBeforeCompile=s=>{
             apply(s)
             s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor=vec4(1.);')
          }
          m.needsUpdate=true
       }
       for(let k=0;k<n;k++){
          w.time.value=k*.639
          kun.userData.pose(w.time.value);kun.updateWorldMatrix(true,true)
          point.set(0,0,0)
          ;[15.88,27.84].forEach((r,level)=>visit(kun.name,point,r*low,level,n,k))
       }
       reset()
    }
    if(w.kitchen?.guard?.arms){
       const hare=w.kitchen.guard
       attach(hare.root)
       hare.root.visible=true
       stage.overrideMaterial=matte
       for(let k=0;k<n;k++){
          const t=.18+k*.331
          const at=hare.root.localToWorld(new T.Vector3(.327*Math.sin(3.7*t),1.67,1.667))
          hare.animate(t,at,(k+.021)/n,0)
          hare.root.updateWorldMatrix(true,true)
          point.set(0,1.23,.213).applyMatrix4(hare.root.matrixWorld)
          ;[11.34,21.8].forEach((r,level)=>visit(hare.root.name,point,r*low-.86,level,n,k))
       }
       reset()
    }
    if(w.ao){
       const ao=w.ao,mats=new Set()
       ao.parent.visible=true
       ao.parent.traverse(o=>{if(o.isMesh){o.visible=true;mats.add(o.material)}})
       attach(ao.parent)
       stage.overrideMaterial=null
       for(let m of mats){
          const before=m.onBeforeCompile,tag=m.customProgramCacheKey()
          m.customProgramCacheKey=()=>tag+' shell mask'
          m.onBeforeCompile=s=>{
             before(s)
             s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor=vec4(1.);')
          }
          m.needsUpdate=true
       }
       for(let k=0;k<n;k++){
          const t=.381+k*.657
          w.time.value=t;ao.pose(t)
          for(let f of w.fins){
             const a=t*(f.front?.68:.737)+f.side*.286+(f.front?0:2.893)
             f.pose(.178*Math.sin(a)+.054*Math.cos(2.016*a)-.052,a)
          }
          ao.parent.updateWorldMatrix(true,true)
          ao.parent.getWorldPosition(point)
          point.y-=4.163
          ;[34,76].forEach((r,level)=>visit(ao.parent.name,point,33.134+r*low,level,n,k))
       }
       reset()
    }
    renderer.setRenderTarget(null);target.dispose();matte.dispose()
    renderer.shadowMap.enabled=auto;renderer.setClearColor(clear,alpha)
    return {W,H,results,details}
 },{long,mobile})
 const {W,H,results,details}=report
 assert.equal(hash(fs.readFileSync(lab)),sum)
 const data=Buffer.from(JSON.stringify({W,H,results}))
 if(process.argv.includes('--compare')){
    assert.equal(hash(data),hash(fs.readFileSync(original)),'Mismatch with original actorlod30 record')
 }
 Object.assign(report,{lab:sum,driver:hash(fs.readFileSync(__filename)),baseline:hash(fs.readFileSync(require.resolve('./actorlod30.cjs'))),rows:hash(data)})
 fs.mkdirSync(dir,{recursive:true})
 for(let d of details){
    assert.equal(d.removed+d.added,d.row.delta)
    assert.equal(d.outer.length,d.row.over)
    assert.equal(d.histogram[1]+d.row.count,d.row.delta)
    const bytes=Buffer.from(d.png,'base64')
    delete d.png
    d.file='mask-'+d.index+'.png';d.sha=hash(bytes)
    fs.writeFileSync(dir+'/'+d.file,bytes,{flag:'wx'})
    console.log(d.row.name,d.row.k,d.histogram,d.bounds,d.maximum)
 }
 fs.writeFileSync(dir+'/report.json',JSON.stringify(report),{flag:'wx'})
 const q={}
 for(let {name,level,before,after,area,delta,count,over} of report.results){
    const row=q[name+'/'+level]??={before,after,area:0,delta:0,count:0,over:0}
    row.area+=area;row.delta+=delta;row.count+=count;row.over+=over
 }
 console.log(report.W,report.H,'samples',report.results.length,JSON.stringify(q))
 if(process.argv.includes('--check'))for(let row of Object.values(q)){
    assert.ok(row.area>64&&row.after<row.before)
    assert.ok(row.over/row.area<.00125)
 }
},{mobile,width,height,file:lab}).catch(e=>{console.error(e);process.exitCode=1})
