import '../src/main'
import {T,vec} from '../src/base'
import {swim} from '../src/coil'
import {eyelidName,blinkAt,weightLids} from '../src/lids'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'

// Keep the geometry of the live meshes. Replace view/light-dependent shaders with
// portable vertex-colour metallic-roughness surfaces and bake the important motion.
// Bake the bands of the live etched steel shader to a view-independent
// palette for viewers that support only standard glTF material channels.
window.bakeSteel=(u,z,across)=>{
 const x=Math.abs(u),a=.5+.5*Math.sin(z*47+1.39*u)
 if(Math.abs(x-Math.abs(across))>.49)return x>.5?[.044,.177,.242]:[.007,.032,.072]
 if(x>.955)return [.838,.944,1]
 if(x>.766)return [.434,.658,.797]
 if(x>.736||x>.16&&x<.222)return [.872+.103*a,.433+.162*a,.135+.108*a]
 if(x<.019)return [.572,.991,1]
 if(x<.094)return [.045,.646+.172*a,.841+.117*a]
 if(x<.16)return [.031,.184,.226]
 return [.024+.039*a,.113+.063*u,.182+.087*u]
}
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
     v.fromArray(window.bakeSteel(original.uv.getX(i),original.uv.getY(i),original.uv.getX(i^1)))
   }else if(src.name==='Sunstone'){
     const q=.5+.5*Math.cos(v.x*8+v.z*5+Math.sin(7*v.y))
     v.set(1,.429+.497*q,.105+.241*q)
   }else if(original.color)v.fromBufferAttribute(original.color,i)
   else if(src.material.color)v.fromArray(src.material.color.toArray())
   else v.set(1,1,1)
   v.clampScalar(0,1).toArray(c,i*3)
 }
 out.setAttribute('color',new T.BufferAttribute(c,3))
 for(const key of ['position','normal'])if(g.morphAttributes[key]){
    out.morphAttributes[key]=g.morphAttributes[key].map(a=>a.clone())
 }
 out.morphTargetsRelative=g.morphTargetsRelative
 if(skin){
   const idx=original.skinIndex.clone(),weights=original.skinWeight.clone()
   for(let i=0;i<idx.array.length;i++)idx.array[i]=weights.array[i]===0?0:idx.array[i]+1
   out.setAttribute('skinIndex',idx);out.setAttribute('skinWeight',weights)
 }
 return out
}
function material(src){
 const key=src.material.customProgramCacheKey().replace('sovereign','celadon'),bright=src.material.isMeshBasicMaterial
 // The live iris is unlit. A uniform PBR emissive factor would brighten
 // the black pupil as well, wiping out the slit in GLB viewers. Preserve
 // the painted light and dark values with KHR_materials_unlit.
 if(bright&&src.name==='Amber eyes and forehead stone'){
    const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    glass.name='Amber iris and inlaid jade'
    return glass
 }
 const metal=key==='celadon1'||key==='celadon4'||key==='bronze-casting'||key==='bell-filigree'||src.material.isShaderMaterial
 const m=new T.MeshStandardMaterial({
   vertexColors:true,side:T.DoubleSide,metalness:metal?.45:.132,
   roughness:metal?.308:key==='celadon3'?.518:.402
 })
 m.name=src.material.isShaderMaterial?'Folded steel':metal?'Burnished gold':bright?'Inlaid stone':key==='celadon3'||key==='celadon2'?'Silk':'Glazed jade'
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

// x and y of the live wind are linear in sine and cosine. Cache the
// corners of that square, then use positive bilinear weights summing to
// one. Even viewers that renormalize weights keep every strand closed.
// The spin is adjusted to an integer number of cycles in the six-second
// gallery swim. The pose at the loop seam matches the in-game portrait.
function exportWind(src,dest,clip,phase,turns){
 const g=dest.geometry,base=g.attributes.position
 const corners=[[1,1],[1,-1],[-1,-1],[-1,1]]
 g.morphAttributes.position=corners.map(([x,y],k)=>{
    const target=base.clone()
    target.name='Wind '+(k+1)
    src.captureWind(x,y,target.array)
    return target
 })
 dest.updateMorphTargets()
 const times=[],values=[]
 for(let i=0;i<=144;i++){
    const angle=phase+Math.PI*2*turns*(i%144)/144
    const k=Math.sin(angle),q=Math.cos(angle)
    times.push(i*clip.duration/144)
    for(const [s,c] of corners)values.push((1+s*k)*(1+c*q)*.25)
 }
 dest.morphTargetInfluences.splice(0,4,...values.slice(0,4))
 clip.tracks.push(new T.NumberKeyframeTrack(dest.uuid+'.morphTargetInfluences',times,values))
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
   const flight=motion('Across the clouds',6,144,nodes,swim(preset))
   // The same contracture moves the nail sockets and the toes.
   for(const {paw,d,rear} of body.legs){
      const times=[],values=[]
      for(let i=0;i<=144;i++){
         times.push(6*i/144)
         values.push(paw.grip(d*1.42+(rear?2.871:0)+1.371+2*Math.PI*i/144))
      }
      for(const mesh of paw.children)if(mesh.userData.stroke){
         const node=map.get(mesh)
         node.morphTargetInfluences[0]=values[0]
         flight.tracks.push(new T.NumberKeyframeTrack(node.uuid+'.morphTargetInfluences',times,values))
      }
   }
   // Bake lid weights into the same six-second loop for glTF viewers.
   const lids=face.getObjectByName(eyelidName),times=[],weights=[]
   const value=lids.morphTargetInfluences.slice()
   for(let i=0;i<=360;i++){
      const t=i/60
      if(t>0&&t<4.43||t>4.932&&t<6)continue
      weightLids(value,blinkAt(t))
      times.push(t);weights.push(...value)
   }
   flight.tracks.push(new T.NumberKeyframeTrack(lids.uuid+'.morphTargetInfluences',times,weights))
   for(const [name,rate,turns] of [['Cloud mane',1.221,2],['Beard',.873,1],['Whiskers',1,2]]){
      const live=head.getObjectByName(name)
      exportWind(live,map.get(live),flight,9.35*1.776*rate,turns)
   }
   animated.push(flight)
   scene.userData={spine:bones.length,rows:body.rows,scales:15*body.rows}
 }else if(key==='CloudScabbard'){
   const {o,sheath}=w.blade
   const sword=clone(o,scene,'Jiguang'),caseBody=clone(sheath,scene,'Cloud scabbard')
   scene.name='Jiguang and its scabbard'
   for(const item of [sword,caseBody]){
      item.scale.setScalar(1)
      item.quaternion.identity()
   }
   const cord=sword.children[3],silk=sword.children[4]
   cord.name='Pendant knot';silk.name='Tassel'
   const smooth=T.MathUtils.smoothstep,P=new T.Vector3()
   animated.push(motion('Draw and sheathe',7,210,[sword,caseBody,cord,silk],t=>{
      const a=Math.min(t,7-t)
      const slide=smooth(a,.31,1.744),apart=smooth(a,1.771,2.362),align=smooth(a,2.396,3.185)
      // First clear the throat. Only then part the two axes for inspection.
      const shift=slide*(1-align)
      sword.position.set(1.241*apart,0,.554+5.486*slide-2.933*shift-6.04*align)
      caseBody.position.set(-1.241*apart,0,-2.933*shift)
      const k=Math.sin(slide*Math.PI)
      cord.rotation.set(.235+.368*k,.101*Math.sin(2*Math.PI*t/7),0)
      silk.position.copy(P.set(0,0,.513).applyQuaternion(cord.quaternion)).add(cord.position)
      silk.rotation.set(.378+.552*k,.193*Math.sin(2*Math.PI*t/7),0)
   }))
   scene.userData={throat:0,seated:.554,extended:6.04}
 }else if(key==='Crane'){
   scene.name='Red-crowned crane'
   const bird=w.cranes.packs[0],base=clone(bird.p,scene,'Crane')
   base.position.setScalar(0);base.quaternion.identity();base.scale.setScalar(1)
   const wings=bird.wings.map(o=>map.get(o))
   const nodes=[base,...wings.flatMap(arm=>[arm,arm.children[0]])]
   animated.push(motion('Ride the updraft',6,180,nodes,t=>{
      const a=2*Math.PI*t/6,u=4*a
      const f=.16+.84*T.MathUtils.smoothstep(Math.sin(a),-.613,.427)
      base.rotation.set(.038*Math.sin(a+.372),.049*Math.sin(a),-.143*Math.sin(a))
      base.position.y=.049*Math.cos(u)*f+.065*Math.sin(a)
      wings.forEach((wing,i)=>{
         const d=i===0?-1:1,hand=wing.children[0]
         wing.rotation.z=d*(.089+f*.584*Math.sin(u))
         hand.rotation.z=d*(-.127+f*.623*Math.sin(u-1.018))
         hand.rotation.x=-.082+f*.079*Math.cos(u-.764)
      })
   }))
 }else if(key==='Couriers'){
   scene.name='Hanbi / Liuxia'
   const actors=w.pilgrims.set.map(({near},i)=>clone(near,scene,i?'Liuxia':'Hanbi'))
   const clip=motion('Travelling companions',6,144,actors,t=>{
     const a=t*Math.PI/3
     actors.forEach((o,i)=>{
       const d=i*2-1
       o.position.set(d*(.86+.174*Math.cos(a)),.334*i+.157*Math.sin(a+i),.498*d+.287*Math.cos(2*a+i))
       o.rotation.set(.037*Math.sin(a),d*.085,.117*Math.cos(a+i))
     })
   })
   // Four relative morphs represent travelling folds in the ribbons and
   // hair. Smooth cyclic weights retain that movement outside the game.
   for(const rider of actors)for(const obj of rider.children.slice(0,2)){
     const geo=obj.geometry,p=geo.attributes.position
     const shapes=[]
     for(let k=0;k<4;k++){
       const pos=new Float32Array(p.count*3)
       for(let m=0;m<p.count;m++){
         const x=p.getX(m),y=p.getY(m),z=p.getZ(m)
         const free=T.MathUtils.smoothstep(z,.17,1.86)
         const a=4.64*y-5.18*z+k*Math.PI/2
         pos[3*m]=free*.129*Math.cos(a+x*2.46)
         pos[3*m+1]=free*.12*Math.sin(a)
       }
       shapes.push(new T.Float32BufferAttribute(pos,3))
     }
     geo.morphAttributes.position=shapes;geo.morphTargetsRelative=true;obj.updateMorphTargets()
     const times=[],values=[]
     for(let frame=0;frame<=144;frame++){
       const u=frame/144
       times.push(u*6)
       for(let k=0;k<4;k++){
          const d=(1+Math.cos(u*8*Math.PI-k*Math.PI/2))*.5
          values.push(d*d/1.5)
       }
     }
     clip.tracks.push(new T.NumberKeyframeTrack(obj.uuid+'.morphTargetInfluences',times,values))
   }
   animated.push(clip)
 }else if(key==='CloudPearl'){
   scene.name='The dragon pearl'
   const base=clone(w.dragonProps.orb,scene,'Sunstone')
   const hoops=base.children.filter(o=>o.isGroup)
   base.position.setScalar(0);base.scale.setScalar(1)
   animated.push(motion('Solar wheels',8,192,[base,...hoops],t=>{
      const a=t*Math.PI*.25
      base.rotation.set(.137*Math.sin(a),a,.348*Math.cos(a))
      hoops[0].rotation.set(.836,a,-2*a,'YXZ')
      hoops[1].rotation.set(-.561,-a,a,'YXZ')
   }))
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

