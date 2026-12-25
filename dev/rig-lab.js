import '../src/main'
import {T,vec} from '../src/base'
import {swim} from '../src/coil'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'

// Keep the geometry of the live meshes. Replace view/light-dependent shaders with
// portable vertex-colour metallic-roughness surfaces and bake the important motion.
function geometry(src,skin){
 const g=src.geometry,original=g.attributes
 const out=new T.BufferGeometry()
 if(g.index)out.setIndex(g.index.clone())
 for(const key of ['position','normal'])out.setAttribute(key,original[key].clone())
 const n=out.attributes.normal,N=n.count,v=vec(),c=new Float32Array(N*3)
 for(let i=0;i<N;i++){
   v.fromBufferAttribute(n,i)
   if(v.lengthSq()<1e-16)v.set(0,1,0)
   v.normalize();n.setXYZ(i,v.x,v.y,v.z)
   if(src.material.isShaderMaterial){
     const x=Math.abs(original.uv.getX(i))
     v.fromArray(x<.056?[.61,1,1]:x<.134?[.031,.9,1]:x<.194?[1,.7,.247]:x>.757?[1,.947,.794]:[.3,.546,.728])
   }else if(original.color)v.fromBufferAttribute(original.color,i)
   else if(src.material.color)v.fromArray(src.material.color.toArray())
   else v.set(1,1,1)
   v.clampScalar(0,1).toArray(c,i*3)
 }
 out.setAttribute('color',new T.BufferAttribute(c,3))
 if(skin){
   const idx=original.skinIndex.clone(),weights=original.skinWeight.clone()
   for(let i=0;i<idx.array.length;i++)idx.array[i]=weights.array[i]===0?0:idx.array[i]+1
   out.setAttribute('skinIndex',idx);out.setAttribute('skinWeight',weights)
 }
 return out
}
function material(src){
 const key=src.material.customProgramCacheKey(),bright=src.material.isMeshBasicMaterial
 const metal=key==='celadon1'||key==='celadon4'||key==='bronze-casting'||src.material.isShaderMaterial
 const m=new T.MeshStandardMaterial({
   vertexColors:true,side:T.DoubleSide,metalness:metal?.45:.132,
   roughness:metal?.308:key==='celadon3'?.518:.402
 })
 m.name=metal?'Burnished gold':bright?'Inlaid stone':key==='celadon3'||key==='celadon2'?'Silk':'Glazed jade'
 if(bright)m.emissive.setRGB(.23,.156,.083)
 return m
}
function motion(name,seconds,n,parts,pose){
 const keys=new Map(),times=[]
 for(const o of parts)keys.set(o,{position:[],quaternion:[],scale:[]})
 for(let i=0;i<=n;i++){
   const t=i*seconds/n
   times.push(t);pose(t)
   for(let [o,vals] of keys){
     vals.position.push(...o.position.toArray())
     vals.scale.push(...o.scale.toArray())
     const q=o.quaternion.clone().normalize(),a=vals.quaternion
     if(i&&q.dot(new T.Quaternion().fromArray(a,a.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w)
     a.push(...q.toArray())
   }
 }
 const tracks=[]
 for(let [o,values] of keys){
  for(const [kind,vals] of Object.entries(values)){
   const rot=kind==='quaternion',dim=rot?4:3
   if(!vals.some((x,i)=>Math.abs(x-vals[i%dim])>1e-6))continue
   let track=rot?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
   tracks.push(new track(o.uuid+'.'+kind,times,vals))
  }
 }
 pose(0)
 return new T.AnimationClip(name,seconds,tracks)
}

window.cloudExport=async key=>{
 const {w}=window.dev
 const scene=new T.Scene(),map=new Map(),instances=new Map(),animated=[]
 let count=0
 const clone=(o,parent,name,skel)=>{
   if(o.isSprite||o.isLight)return null
   const next=()=>{
     if(!o.isMesh||o.isInstancedMesh)return new T.Group()
     return skel?new T.SkinnedMesh(geometry(o,true),material(o)):new T.Mesh(geometry(o),material(o))
   }
   const obj=next()
   map.set(o,obj)
   obj.name=name||o.name||key+' Part '+String(++count).padStart(3,'0')
   obj.position.copy(o.position);obj.quaternion.copy(o.quaternion);obj.scale.copy(o.scale)
   if(skel)obj.bind(skel,new T.Matrix4())
   if(o.isInstancedMesh){
      const geo=geometry(o),mat=material(o),matrix=new T.Matrix4(),items=[]
      for(let i=0;i<o.count;i++){
        const m=new T.Mesh(geo,mat);m.name='Wing '+(i+1)
        o.getMatrixAt(i,matrix);matrix.decompose(m.position,m.quaternion,m.scale)
        items.push(m);obj.add(m)
      }
      instances.set(o,items)
   }
   parent.add(obj)
   for(let child of o.children)clone(child,obj)
   return obj
 }
 if(key==='SwordDragon'){
   const rig=w.dragonProps
   rig.hide(true);rig.pose(9.35)
   const {body,head}=rig
   const armature=new T.Bone()
   armature.name='Sky'
   scene.name='Azure Dragon'
   scene.add(armature)
   const bones=body.bones.map((_,i)=>{
     const b=new T.Bone()
     b.name='Spine '+String(i+1).padStart(3,'0');armature.add(b)
     return b
   })
   const skeleton=new T.Skeleton([armature,...bones],[new T.Matrix4(),...body.skeleton.boneInverses.map(m=>m.clone())])
   for(let mesh of body.skinList)clone(mesh,scene,null,skeleton)
   const face=clone(head,scene,'Yuchen')
   const legs=body.legs.map(({at,d,rear,anchor,paw})=>{
      const group=clone(anchor,scene,(rear?'Rear ':'Front ')+(d>0?'right':'left'))
      return {at,d,rear,anchor:group,paw:map.get(paw)}
   })
   const preset={head:face,body:{bones,legs}}
   const nodes=[...bones,face,map.get(head.children[0]),...legs.flatMap(l=>[l.anchor,l.paw])]
   animated.push(motion('Across the clouds',6,144,nodes,swim(preset)))
   scene.userData={spine:bones.length,rows:body.rows,scales:15*body.rows}
 }else if(key==='Lotus'){
   const {base,rings,pearl}=w.flowerProps
   const lens=w.lens.picture,start=44.42,duration=8
   scene.name='Jade Lotus'
   // Sample the same opening motion as the game. Sprites remain runtime-only.
   w.lens.picture=()=>({})
   try{
     window.dev.go(start)
     const root=clone(base,scene,'Jade Lotus')
     root.position.set(0,-.297,0)
     const live=[...rings,pearl],parts=live.map(o=>map.get(o))
     const rest=parts.map(o=>({p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}))
     parts[3].name='Golden dew'
     animated.push(motion('Peach Spring',duration,192,parts,t=>{
        window.dev.go(start+t)
        const u=Math.max(0,(t-6)/2),smooth=u*u*(3-2*u)
        for(let i=0;i<parts.length;i++){
          const a=live[i],b=parts[i]
          b.position.copy(a.position).lerp(rest[i].p,smooth)
          b.quaternion.copy(a.quaternion).slerp(rest[i].q,smooth)
          b.scale.copy(a.scale).lerp(rest[i].s,smooth)
        }
     }))
     scene.userData={petals:33,layers:3,stamens:30}
   }finally{w.lens.picture=lens}
 }else if(key==='TempleBell'){
   const bell=w.bellProps
   scene.name='Bell of Heaven'
   const fixed=clone(bell.bearing,scene,'Suspension'),hull=clone(bell.moving,scene,'Lotus bell')
   hull.position.set(0,0,0);fixed.position.set(0,0,0)
   const hammer=map.get(bell.clapper)
   hammer.name='Clapper pivot'
   animated.push(motion('Peal',9,216,[hull,hammer],t=>{
     bell.animate(t,0)
     hull.quaternion.copy(bell.moving.quaternion);hammer.quaternion.copy(bell.clapper.quaternion)
   }))
 }else if(key==='SwordArray'){
   const a=w.arrayProps,mat=new T.Matrix4()
   scene.name='Sword Sanctuary'
   const sample=t=>a.pose({active:t>=.65},t+23.27,t-.65,0)
   sample(0)
   const root=clone(a.center,scene,'Sanctuary')
   root.position.setScalar(0)
   map.get(a.main).name='Jiguang'
   animated.push(motion('Rising blades',6,144,[...map.values(),...instances.get(a.flank)],t=>{
      sample(t)
      for(let [original,copy] of map){
        if(copy===root)continue
        copy.position.copy(original.position);copy.quaternion.copy(original.quaternion);copy.scale.copy(original.scale)
      }
      instances.get(a.flank).forEach((o,i)=>{
        a.flank.getMatrixAt(i,mat);mat.decompose(o.position,o.quaternion,o.scale)
      })
   }))
 }else throw Error('Unexpected model '+key)
 scene.updateMatrixWorld(true)
 const glb=await new GLTFExporter().parseAsync(scene,{binary:true,animations:animated,trs:true})
 const bytes=new Uint8Array(glb),chunks=[]
 for(let i=0;i<bytes.length;i+=24000)chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24000))))
 return chunks.join('')
}

