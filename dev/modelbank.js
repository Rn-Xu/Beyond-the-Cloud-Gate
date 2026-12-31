// This build-only module reads the runtime geometry, preserving local axes,
// rigid joints and the real sculpted relief. It writes data, never screenshots.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {portrait,bakeCoat} from './menagerie'
import {skinFields,bindPalette,skinAccuracy} from './skinbake'
import {fabricKeys} from './artisans'
import {witness} from './witness'
import {motionField,currentKeys,flowDuration} from './streambake'
import {brocadeField,brocadeKeys,duration as fishCycle} from './brocadebake'
import {handThrown} from '../src/porcelain'
const {sin,cos,abs,PI,max,min}=Math,tau=2*PI
const vec=(...v)=>new T.Vector3(...v),smooth=(a,b,x)=>{const f=max(0,min(1,(x-a)/(b-a)));return f*f*(3-2*f)}
const wave=(name,u,x,y,z)=>{
 const f=u*tau
 const drop=max(0,-y),pulse=.106*sin(f-.9*y)
 return [x*pulse+drop*drop*.237*cos(f+y*7),.027*cos(f)*smooth(-.17,.281,y)+drop*.052*sin(f-y*3),z*pulse+drop*drop*.159*sin(f+y*6.29)]
}
function normals(g){
 const a=g.attributes.normal
 if(!a){g.computeVertexNormals();return normals(g)}
 const v=vec()
 for(let k=0;k<a.count;k++){
   v.fromBufferAttribute(a,k)
   if(v.lengthSq()>1e-10)v.normalize();else v.set(0,1,0)
   a.setXYZ(k,v.x,v.y,v.z)
 }
}
function stamp(g,name){
 const pos=g.attributes.position,n=pos.count
 g.morphAttributes={position:[],normal:[]};g.morphTargetsRelative=true
 const stone=name==='MemoryVase'
 // Different profiles have the same meridian topology. Change the existing
 // vector field, including the folded decoration and the inner wall.
 const count=stone?3:8
 for(let j=0;j<count;j++){
   const coords=new Float32Array(n*3),delta=new Float32Array(n*3)
   let ref
   if(stone){
      const curve=Array.from({length:25},(_,k)=>{
         const t=k/24
         return [.406-.241*sin(PI*t),.137+.233*sin(t*PI*1.625)**2,.192+.22*sin(t*PI)**2][j]
      })
      ref=handThrown(curve)
      if(ref.attributes.position.count!==n)throw Error('lathe topology changed')
      normals(ref)
      const A=ref.attributes.position.array
      for(let i=0;i<A.length;i++){coords[i]=A[i];delta[i]=A[i]-pos.array[i]}
   }else{
      for(let i=0;i<n;i++){
        const dx=wave(name,j/count,pos.getX(i),pos.getY(i),pos.getZ(i))
        for(let k=0;k<3;k++){delta[3*i+k]=dx[k];coords[3*i+k]=dx[k]+pos.array[3*i+k]}
      }
      ref=new T.BufferGeometry().setIndex(g.index)
      ref.setAttribute('position',new T.BufferAttribute(coords,3))
      normals(ref)
   }
   const nr=ref.attributes.normal.array,base=g.attributes.normal.array
   const diff=Float32Array.from(nr,(v,i)=>v-base[i])
   g.morphAttributes.normal.push(new T.BufferAttribute(diff,3))
   g.morphAttributes.position.push(new T.BufferAttribute(delta,3))
   ref.dispose()
 }
}
function compile(name,test=false){
 const {w,j}=dev
 const rig=portrait(w,name)
 if(rig)rig.pose(0)
 const map=new Map(),tracks=[],geo=new Map(),materials=new Map(),kinds=new Set()
 const scene=new T.Scene()
 scene.name='Cloud Gate III • '+name
 let serial=0
 const inst=[],bends=[],skins=[]
 let skinned=false
 function clone(raw,root,only=false){
   if(name==='Kun'&&raw===w.ferry?.visit?.letter.heart)return
   if(raw.isSprite||raw.isLine||raw.isPoints||raw.name==='鼓响'||raw.name==='接触阴影')return
   if(raw.isMesh&&raw.material?.map&&raw.material?.transparent&&name!=='WishingLamp')return
   if(raw.isInstancedMesh){
     if(name!=='Furnace'||raw.count!==9)return
     for(let i=0;i<raw.count;i++){
       const o=unit(raw)
       o.name=name+'_panel_'+i
       root.add(o);inst.push(o)
     }
     return
   }
   const o=raw.isMesh?unit(raw):raw.isBone||raw===src&&skinned?new T.Bone():new T.Group()
   o.name=name+'_'+String(++serial).padStart(3,'0')
   if(raw.name)o.userData={label:raw.name}
   if(!only){
      o.position.copy(raw.position);o.quaternion.copy(raw.quaternion).normalize();o.scale.copy(raw.scale)
   }
   map.set(raw,o)
   root.add(o)
   for(let child of raw.children)clone(child,o,false)
   return o
 }
 function unit(raw){
   const g=raw.geometry,m=raw.material,paper=!!m.map&&['WishingLamp','LittleTheatre','LuanShip','Writing','SilkLantern'].includes(name)
   if(!geo.has(g)){
     const shape=new T.BufferGeometry()
     for(let key of ['position','normal','color',...(paper?['uv']:[])]){
        const a=g.attributes[key];if(!a)continue
        const attr=new T.BufferAttribute(new Float32Array(a.count*a.itemSize),a.itemSize)
        if(!a.normalized&&!a.isFloat16BufferAttribute)attr.array.set(a.array)
        else for(let i=0;i<a.count;i++){
           if(a.itemSize===2)attr.setXY(i,a.getX(i),a.getY(i))
           else attr.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i))
        }
        if(key==='color')for(let i=0;i<attr.array.length;i++)attr.array[i]=max(0,min(1,attr.array[i]))
        if(!attr.array.every(Number.isFinite))throw Error('non-finite '+name)
        shape.setAttribute(key,attr)
     }
     if(g.index)shape.setIndex(new T.BufferAttribute(g.index.array.slice(),1))
     normals(shape)
     if(name==='Kun')motionField(raw,shape)
     else if(name==='GoldenCarp')brocadeField(raw,shape)
     else if(bent)stamp(shape,name)
     else skinFields(raw,shape)
     geo.set(g,shape)
   }
   if(!materials.has(m)){
      const glass=!!m.transparent,bright=m.isMeshBasicMaterial
      let color=m.color??new T.Color(0xffffff)
      if(name==='Furnace'&&raw.geometry.attributes.color&&m.color?.getHex()===0x000000)color=new T.Color(0xf58a3a)
      const peak=max(1,color.r,color.g,color.b)
      const albedo=new T.Color(max(0,color.r)/peak,max(0,color.g)/peak,max(0,color.b)/peak)
      const mat=new T.MeshStandardMaterial({color:albedo,vertexColors:!!g.attributes.color,
           side:T.DoubleSide,metalness:paper?.015:glass?.067:name==='Furnace'||name==='StarTablet'?.56:.208,
           roughness:paper?.76:name==='PaperCrane'?.649:bright?.344:.396,transparent:glass,opacity:m.opacity??1})
      if(rig&&!glass){
        mat.metalness=name==='MoonLion'||name==='DawnLion'?.198:.071
        mat.roughness=name==='Fuchun'?.71:raw.material?.shininess>41?.358:.59
      }
      if(paper){mat.map=m.map;mat.emissiveMap=m.map;mat.emissive.setRGB(.423,.356,.19)}
      else if(bright&&rig&&['ShadowDragon','LittleTheatre'].includes(name)){
         // Avoid applying one uniform white emission across the silhouette.
         mat.roughness=.836;mat.metalness=.047
      }else if(name==='SilkKoi')mat.roughness=.632
      else if(bright)mat.emissive.setRGB(.246,.25,.214)
      else if(m.emissive)mat.emissive.copy(m.emissive).multiplyScalar(min(1,m.emissiveIntensity||0))
      if(peak>1)mat.emissive.copy(albedo).multiplyScalar(min(1,.57*(peak-1)))
      if(name==='Kun'){
         const kind=m.name.split(' · ')[1]
         mat.metalness=kind==='metal'?.662:kind==='iris'?.12:.092
         mat.roughness=kind==='metal'?.336:kind==='iris'?.181:kind==='cloth'?.824:.52
         if(kind==='star')mat.emissive.setRGB(.131,.074,.022)
      }
      if(rig?.finishes?.has(m)){
         const [metal,rough]=rig.finishes.get(m)
         mat.metalness=metal;mat.roughness=rough
      }
      if(name==='GoldenCarp'){mat.metalness=.187;mat.roughness=.343}
      mat.name=name+'_finish_'+materials.size
      materials.set(m,mat)
   }
   const node=raw.isSkinnedMesh?new T.SkinnedMesh(geo.get(g),materials.get(m)):new T.Mesh(geo.get(g),materials.get(m))
   if(raw.isSkinnedMesh)skins.push([raw,node])
   if(!bent&&raw.morphTargetInfluences?.length&&node.morphTargetInfluences){
      node.morphTargetInfluences.splice(0,raw.morphTargetInfluences.length,...raw.morphTargetInfluences)
      node.morphTargetDictionary={...raw.morphTargetDictionary}
   }
   if(bent&&node.morphTargetInfluences?.length)bends.push(node)
   return node
 }
 const bent=['Kun','MoonJelly','GoldenCarp','MemoryVase'].includes(name)
 let src=rig?.root||({
   Kun:w.kun,Xiaoman:w.kiln.guard.root,MoonFox:w.cub.root,MoonJelly:w.tides.family[0],
   GoldenCarp:w.grotto.koi,Clamshell:w.tides.altar,PaperCrane:w.paperCrane.root,
   MemoryVase:w.kiln.bowl,Furnace:w.scene.getObjectByName('九瓣莲华炉'),
   WishingLamp:w.wish.root,LotusLift:w.lifts[0].root
 })[name]
 if(name==='StarTablet'){
    const obj=w.causeway.groups[1]
    src=new T.Mesh(obj.geometry,obj.material)
 }
 if(name==='MoonFox')w.cub.pose(2.157,{extra:1})
 if(!src)throw Error(name+' source missing')
 src.traverse(o=>{if(o.isSkinnedMesh)skinned=true})
 const body=clone(src,scene,true)
 if(rig?.scale)body.scale.setScalar(rig.scale)
 bindPalette(scene,body,map,skins)
 const skinReport=skinAccuracy(scene,body,src,skins)
 if(name==='Clamshell'){
   body.position.set(0,2.371,7.46)
   const pearl=clone(w.grotto.pearl,body,true)
   pearl.position.set(0,-1.49,-7.331)
 }
 function track(node,key,seq,seconds,domain){
    if(!node||seq.length<2)return
    const type=key==='quaternion'?T.QuaternionKeyframeTrack:key==='morphTargetInfluences'?T.NumberKeyframeTrack:T.VectorKeyframeTrack
    const values=seq.map(a=>a.slice())
    if(key==='quaternion'){
       for(let i=1;i<values.length;i++)if(values[i].reduce((s,a,k)=>s+a*values[i-1][k],0)<0)values[i]=values[i].map(a=>-a)
    }
    if(!values.some(v=>v.some((x,k)=>abs(x-values[0][k])>1e-6)))return
    tracks.push(new type(node.name+'.'+key,values.map((_,i)=>(domain?domain[i]:i/(values.length-1))*seconds),values.flat()))
 }
 // For transformed nodes record only properties that actually vary.
 const duration=rig?.seconds||({Kun:flowDuration,MoonJelly:3,GoldenCarp:fishCycle,MemoryVase:8})[name]||6
 if(bent)for(const o of bends){
   if(name==='Kun'){currentKeys(o,track,duration);continue}
   if(name==='GoldenCarp'){brocadeKeys(o,track);continue}
   const N=o.morphTargetInfluences.length
   const seq=[]
   if(name==='MemoryVase'){
     const states=[-1,-1,0,0,1,1,2,2,-1]
     for(let x of states)seq.push(Array.from({length:N},(_,k)=>Number(k===x)))
   }else{
     for(let i=0;i<=N;i++)seq.push(Array.from({length:N},(_,k)=>Number(k===i%N)))
   }
   track(o,'morphTargetInfluences',seq,duration)
 }
 const steps=Math.round(duration*24),times=Array.from({length:steps+1},(_,i)=>i/steps)
 const rotate=(node,fn)=>track(node,'quaternion',times.map(u=>new T.Quaternion().setFromEuler(new T.Euler(...fn(u))).normalize().toArray()),duration)
 const shift=(node,fn)=>track(node,'position',times.map(fn),duration)
 if(name==='PaperCrane'){
   for(let {pivot,d} of w.paperCrane.wings)rotate(map.get(pivot),u=>[0,0,d*(.19+.679*sin(tau*u*6)+.041*sin(tau*u*12))])
   shift(body,u=>[0,.048*sin(tau*u*6-.487),0])
   rotate(body,u=>[.091*cos(tau*u*6),.11*sin(tau*u),.08*sin(tau*u*2)])
 }
 if(name==='WishingLamp'){
    shift(body,u=>[.055*sin(tau*u),.083*cos(tau*u*2),0])
    rotate(body,u=>[.041*cos(u*tau),tau*u,.038*sin(u*tau)])
 }
 if(name==='MemoryVase')rotate(body,u=>[0,u*tau,0])
 if(name==='Clamshell'){
    const open=u=>smooth(.051,.293,u)*(1-smooth(.727,.971,u))
    const pearl=map.get(w.grotto.pearl)
    rotate(map.get(w.grotto.lid),u=>[-.036-open(u)*1.26,0,0])
    shift(pearl,u=>[0,-2.151+open(u)*(.75+.069*sin(u*tau*3)),-7.331])
    track(pearl,'scale',times.map(u=>[1,1,1].map(()=>.657+.341*open(u))),duration)
    rotate(pearl,u=>[0,tau*u,.293*cos(u*tau*3)])
 }
 if(name==='Furnace'){
    const f=u=>smooth(.16,.321,u)*(1-smooth(.655,.851,u))
    for(let [i,leaf] of inst.entries()){
       const a=tau*i/9
       leaf.position.set(.501*sin(a),1.216,.501*cos(a))
       rotate(leaf,u=>[(1.159+.08*cos(i*4))*f(u),a,0,'YXZ'])
    }
    const seed=map.get(src.children.find(o=>o.isMesh&&o.children.some(q=>q.isSprite)))
    if(seed){
       shift(seed,u=>[0,1.114+.779*f(u)+.024*sin(5*tau*u),0])
       rotate(seed,u=>[tau*u,2*tau*u,0])
       track(seed,'scale',times.map(u=>[1,1,1].map(()=>.001+f(u))),duration)
    }
 }
 const probe=test?witness(name,rig,src,map,duration):null
 fabricKeys(rig,map,track,duration)
 if(rig?.bake)bakeCoat(scene,rig,map,track,duration)
 if(rig||name==='Xiaoman'||name==='MoonFox'){
   const pose=rig?.pose||(u=>{
      if(name==='Xiaoman'){
         const target=src.localToWorld(vec(1.081*sin(tau*u),.892+.391*cos(tau*u),1.684))
         w.kiln.guard.animate(10+u*duration,target,{elapsed:key=>key==='talk-potter'?u*duration:40})
      }else w.cub.pose(10+u*duration,{look:.536*sin(tau*u),tilt:.112*cos(tau*u*2),extra:1})
   })
   const lids=[...map].filter(([a,o])=>name==='Yantie'&&a.isMesh&&a.name.endsWith('眼 · 琥珀')).map(([a,o])=>({a,o,id:-1,v:[],frames:[]}))
   const motion=[...map].filter(([a])=>a!==src&&!a.isSkinnedMesh).map(([a,o])=>({a,o,p:[],q:[],s:[]}))
   const morphs=[...map].filter(([a,o])=>a.morphTargetInfluences?.length&&o.morphTargetInfluences?.length===a.morphTargetInfluences.length)
     .map(([a,o])=>({a,o,keys:[]}))
   // Carry inertia across the loop for creatures that follow the viewer.
   if(name==='MoonFox'||name==='Tuanxue'||name==='Yantie')for(let u of times)pose(u)
   for(let u of times){
      pose(u)
      probe?.capture(u)
      for(const rec of lids){
         const {a,o,frames,v}=rec,p=a.geometry.attributes.position
         if(rec.id!==p.version){
            rec.id=p.version
            const delta=Float32Array.from(p.array,(x,i)=>x-o.geometry.attributes.position.array[i])
            const old=frames.findIndex(([d])=>d.every((x,i)=>Math.abs(x-delta[i])<1e-5))
            if(old>=0)rec.key=old
            else if(!delta.some(x=>Math.abs(x)>1e-5))rec.key=-1
            else {
              rec.key=frames.length
              frames.push([delta,Float32Array.from(a.geometry.attributes.normal.array,(x,i)=>x-o.geometry.attributes.normal.array[i])])
            }
         }
         v.push(rec.key)
      }
      for(let {a,keys} of morphs)keys.push(a.morphTargetInfluences.slice())
      for(let rec of motion){
         const {a,p,q,s}=rec
         p.push(vec().copy(a.position));q.push(new T.Quaternion().copy(a.quaternion).normalize())
         s.push(vec().copy(a.scale).multiplyScalar(a.visible||rig?.showAll?1:.00005))
      }
   }
   for(let {o,v,frames} of lids){
      if(!frames.length)continue
      o.geometry.morphTargetsRelative=true
      o.geometry.morphAttributes={position:frames.map(q=>new T.BufferAttribute(q[0],3)),normal:frames.map(q=>new T.BufferAttribute(q[1],3))}
      o.updateMorphTargets()
      const seq=v.map((k,j)=>frames.map((q,i)=>Number(k===i)*(1-smooth(rig.smoothAt,1,times[j]))))
      track(o,'morphTargetInfluences',seq,duration)
   }
   for(let {o,keys} of morphs){
      const seq=keys.map((v,i)=>{
         const f=smooth(rig?.smoothAt??.906,1,times[i])
         return v.map((x,k)=>x+(keys[0][k]-x)*f)
      })
      o.morphTargetInfluences.splice(0,seq[0].length,...seq[0])
      track(o,'morphTargetInfluences',seq,duration)
   }
   for(let {o,p,q,s} of motion){
     o.position.copy(p[0]);o.quaternion.copy(q[0]);o.scale.copy(s[0])
     for(let [key,seq] of [['position',p],['quaternion',q],['scale',s]]){
        const keys=seq.map((v,i)=>{
           const blend=smooth(rig?.smoothAt??.906,1,times[i])
           if(key==='quaternion')v.slerp(seq[0],blend)
           else v.lerp(seq[0],blend)
           return v.toArray()
        })
        track(o,key,keys,duration)
     }
   }
 }
 if(name==='LotusLift'){
   shift(body,u=>[0,.133*sin(tau*u),0])
 }
 if(name==='StarTablet'){
   shift(body,u=>[0,.074*cos(tau*u*2),0])
   rotate(body,u=>[.031*sin(u*tau),.127*sin(u*tau),.025*sin(2*tau*u)])
 }
 if(test)return probe.out
 const clips=tracks.length?[new T.AnimationClip(name+'_cycle',duration,tracks)]:[]
 scene.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(scene,true),center=bounds.getCenter(vec()),size=bounds.getSize(vec())
 let triangles=0
 scene.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3})
 let morphs=0,joints=0,keys=0
 scene.traverse(o=>{if(o.isBone)joints++;if(o.morphTargetInfluences?.length)morphs++})
 for(let t of tracks)if(t.name.endsWith('.morphTargetInfluences'))keys++
 return {scene,clips,meta:{name,triangles,skins:skins.length,joints,morphs,morphChannels:keys,skinReport,size:size.toArray(),center:center.toArray(),duration:tracks.length?duration:0,channels:tracks.length}}
}
window.sampleModel=name=>compile(name,true)
window.sculpture=async name=>{
 const {scene,clips,meta}=compile(name)
 const file=await new GLTFExporter().parseAsync(scene,{animations:clips,binary:true,trs:true,onlyVisible:false})
 const data=new Uint8Array(file)
 // Binary in bounded chunks. The controller writes the exact bytes and
 // validates the resulting GLB after each model.
 const str=[]
 for(let i=0;i<data.length;i+=49152)str.push(btoa(String.fromCharCode(...data.subarray(i,i+49152))))
 return {meta,data:str.join('')}
}
