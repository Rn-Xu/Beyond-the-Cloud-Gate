const fs=require('node:fs'),path=require('node:path')
const out=process.env.REVIEW||'work/remaster/new'
require('./browser.cjs')(async p=>{
 if(!process.argv.includes('--check')){
  fs.mkdirSync(out,{recursive:true})
  for(const [label,type,index,t,from,to,fov] of [
   ['hanbi','pilgrims',0,1.52,[8,3.42,-7.372],[0,.91,-.22],12.5],
   ['liuxia','pilgrims',1,1.16,[-8,2.33,-8.11],[0,.96,-.25],12.8],
   ['face','pilgrims',0,1.55,[-2.601,2.239,-10.32],[0,1.516,-.17],4.55],
   ['second','pilgrims',1,1.016,[2.661,2.411,-10.64],[0,1.556,-.167],3.87],
   ['back','pilgrims',1,11.03,[7.938,3.91,6.716],[0,1.22,.263],10.151],
   ['crane','cranes',0,2.11,[4.872,1.04,-4.592],[0,0,-.244],17.165],
   ['cranes','cranes',1,1.802,[1.432,4.355,-9.892],[0,.14,.11],35.814],
   ['streamer','banners',0,3.52,[.117,-.083,-4.169],[.874,-.308,0],33.5]
  ]){
    const base64=await p.evaluate(({type,index,t,from,to,fov})=>{
      const {w,j,T}=dev
      j.start('play');w.portrait=true;w.arm=w.flight=0
      w.eye.fov=fov;w.eye.updateProjectionMatrix()
      const data=w[type]
      let actor
      if(type==='banners'){
       data.animate(t);actor=data.positions[index].f
      }else{
       data.pose(t,null);actor=(data.set||data.packs)[index].p
      }
      actor.updateWorldMatrix(true,true)
      const world=q=>actor.localToWorld(new T.Vector3(...q)).toArray()
      dev.look(...world(from),...world(to),t)
      return document.querySelector('#scene').toDataURL('image/jpeg',.977).split(',')[1]
    },{type,index,t,from,to,fov})
    fs.writeFileSync(path.join(out,label+'.jpg'),Buffer.from(base64,'base64'))
  }
  if(process.argv.includes('--photo'))return
 }
 const results=await p.evaluate(()=>{
  const {w,T}=dev,P=new T.Vector3()
  const contacts={},pt={crane:0,disciple:0,cloth:0},min={pair:1000,courier:1000,between:1000},first={}
  function record(id,point,t,hit){
     if(!first[id])first[id]={t,point:point.toArray(),hit:{...hit}}
     contacts[id]=(contacts[id]||0)+1
  }
  function check(g,m,t,label,category,step=11,from=0){
    const a=g.attributes.position
    for(let i=from;i<a.count;i+=step){
      P.fromBufferAttribute(a,i).applyMatrix4(m);pt[category]++
      const hit=w.collision.body(P.x,P.y,P.z,false,true)
      if(hit)record(label,P,t,hit)
    }
  }
  const {cranes,pilgrims,banners}=w
  const floors=[]
  const structures=w.masonry.filter(o=>o!==banners.poles),ray=new T.Raycaster()
  for(const {base,id,h} of banners.feet){
    const a=[]
    for(let m=0;m<9;m++){
      P.copy(base);P.y+=.22
      if(m>0){P.x+=.217*Math.sin(Math.PI*.25*m);P.z+=.217*Math.cos(Math.PI*.25*m)}
      ray.set(P,new T.Vector3(0,-1,0));ray.far=3
      const gap=ray.intersectObjects(structures,false)[0]?.distance-.22
      a.push(+gap.toFixed(4))
    }
    floors.push([id,+base.x.toFixed(2),...a])
    ray.set(P.copy(base).add(new T.Vector3(0,.388,0)),new T.Vector3(0,1,0));ray.far=h
    const roof=ray.intersectObjects(structures,false)[0]
    if(roof)record("pole "+id+"#"+base.x,base,0,roof.point)
  }
  for(let i=0;i<142;i++){
    const t=i*.256
    banners.animate(t)
    for(const [n,{g,a,f,site}] of banners.positions.entries()){
      f.updateWorldMatrix(true,false)
      for(let j=0;j<a.count;j++){
        if(a.getX(j)<.26)continue
        P.fromBufferAttribute(a,j).applyMatrix4(f.matrixWorld);pt.cloth++
        const hit=w.collision.body(P.x,P.y,P.z,false,true)
        if(hit)record('streamer '+site+'#'+n,P,t,hit)
      }
    }
  }
  for(let i=0;i<=780;i++){
    const t=i*.079
    cranes.pose(t,null);pilgrims.pose(t,null)
    const all=[...cranes.packs,...pilgrims.set]
    for(let j=0;j<all.length;j++){
      const {p}=all[j],k=j<cranes.packs.length?'crane':'disciple'
      p.updateWorldMatrix(true,true)
      p.traverseVisible(o=>{
        if(o.isMesh)check(o.geometry,o.matrixWorld,t,k+'#'+j,k,17,i%17)
      })
      for(let m=0;m<j;m++){
       const key=j<cranes.packs.length?'pair':m<cranes.packs.length?'between':'courier'
       const d=p.position.distanceTo(all[m].p.position)
       if(d<min[key])min[key]=d
      }
    }
  }
  return {pt,min,contacts,first,floors}
 })
 console.log(results.pt,results.min,JSON.stringify(results.contacts),JSON.stringify(results.first),JSON.stringify(results.floors))
 if(process.argv.includes('--check')){
   if(Object.keys(results.contacts).length||results.floors.length!==10)throw Error('actor contacts')
   if(results.floors.some(f=>f.slice(2).some(h=>h===null||Math.abs(h)>.017)))throw Error('unseated banner')
   if(results.min.pair<3.15||results.min.courier<5.1||results.min.between<4.4)throw Error('unsafe aerial spacing')
 }
},{width:Number(process.env.W||1280),height:Number(process.env.H||720)})
