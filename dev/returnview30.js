// The inspection scene uses the game's world transforms at the exact
// observed samples. The optional ruler is independent of every mesh.
// The eye camera uses the recorded projection, including near/far planes.
import * as T from 'three'
import frame from './returnfocus30.cjs'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const get=k=>document.getElementById(k)
const vector=(...a)=>new T.Vector3(...a)
export async function returnView({scene,lamp,caption,orbit,cam,cancel,redraw,links,renderer}){
   const take=get('take'),match=get('match')
   const photograph=atob(take.src.split(',')[1])
   const originalShot=new Blob([Uint8Array.from(photograph,c=>c.charCodeAt(0))],{type:'image/jpeg'})
   const fullSize=URL.createObjectURL(originalShot)
   get('still').href=fullSize;links.push(fullSize)
   const source=get('return-model'),data=get('return-data')
   const track=JSON.parse(data.textContent)
   const raw=atob(source.textContent.trim()),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   const url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
   get('arc-file').href=url;links.push(url)
   source.remove();data.remove()
   const glb=await new GLTFLoader().parseAsync(bytes.buffer,'')
   const {sequence:frames,hz,closest,circle}=track,N=frames.length-1
   const start=frames[0].step
   const atGap=closest-start,atPhoto=circle-start
   const route=frame(frames,false)
   const moves=frames.map(({m},i)=>i?vector().fromArray(m[0],12).distanceTo(vector().fromArray(frames[i-1].m[0],12)):0)
   const dodge=moves.indexOf(Math.max(...moves))
   const controls={first:0,'at-gap':atGap,'at-photo':atPhoto,'at-dodge':dodge,'at-rest':N}
   const slider=get('step')
   slider.max=N
   const percent=i=>'calc('+i/N*100+'% + '+((.5-i/N)*15-1)+'px)'
   get('pin-near').style.left=percent(atGap);get('pin-photo').style.left=percent(atPhoto)
   const pivot=vector(102,-26,-46)
   const group=new T.Group()
   group.visible=false;group.name='Return';scene.add(group)
   let environment
   function lightMetal(){
      if(environment)return
      const box=new RoomEnvironment(),bake=new T.PMREMGenerator(renderer)
      environment=bake.fromScene(box,.04,.1,80,{size:128})
      box.dispose();bake.dispose()
      for(const {color} of occupied){
         color.envMap=environment.texture
         color.envMapIntensity=.575
         color.needsUpdate=true
      }
   }
   const occupied=track.parts.map(part=>{
      const o=glb.scene.getObjectByName('Arc'+part.name)
      if(!o||o.geometry.index.count!==part.tris*3)throw Error('Missing blade part '+part.name)
      o.matrixAutoUpdate=false
      o.castShadow=true;o.receiveShadow=true
      group.add(o)
      const color=o.material
      const clay=new T.MeshStandardMaterial({color:0xe7dfca,roughness:.72,side:T.DoubleSide})
      const edges=new T.MeshBasicMaterial({color:part.name==='Steel'?0x9ce7de:0xffcd88,wireframe:true})
      return {o,color,clay,edges}
   })
   // The animation export includes its own tree for external GLB viewers.
   // This viewer already has the same H32 tree. Retain only the blade here.
   glb.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
   const eye=new T.PerspectiveCamera()
   eye.matrixAutoUpdate=false
   const meter=new T.Group()
   const guide=(geometry,color)=>{
      const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,toneMapped:false}))
      meter.add(o);return o
   }
   const line=guide(new T.CylinderGeometry(1,1,1,10),0xff933b)
   const dot=guide(new T.SphereGeometry(1,12,10),0xffca68)
   const wood=guide(new T.SphereGeometry(1,12,10),0xa0fff0)
   const up=vector(0,1,0),axis=vector(),foot=vector(),tip=vector(),mid=vector(),target=vector()
   group.add(meter)
   let active=false,angle='side',idx=atPhoto,moving=false,clock=0,begin=0
   const title=caption.querySelector('strong'),count=caption.querySelector('span')
   const original=title.textContent
   const banner=document.querySelector('h1'),kicker=document.querySelector('.kicker')
   const normal=[banner.innerHTML,kicker.textContent]
   const stage=get('stage'),rule=get('ruler')
   const home=vector(),from=vector(),dir=vector()
   let hasHome=false,size=0
   const firstTip=vector(),firstBranch=vector()
   function showStage(){
      const r=stage.getBoundingClientRect()
      if(r.top<-16&&r.height<innerHeight) get('board').scrollIntoView({behavior:'instant',block:'start'})
   }
   function uncover(){
      take.hidden=true
      match.setAttribute('aria-pressed','false')
      match.textContent='回旋实景'
      title.textContent=active?'回剑　/　H32':original
   }
   match.onclick=()=>{
      if(!take.hidden){uncover();return}
      jump(atPhoto)
      take.hidden=false
      match.textContent='返回模型'
      match.setAttribute('aria-pressed','true')
      title.textContent='实景　/　原帧'
   }
   function pause(){
      clock=0;moving=false
      get('movie').textContent=angle==='tip'?'侧看慢放':'慢放';get('movie').setAttribute('aria-pressed','false')
   }
   const lock=()=>angle==='eye'
   function place(reset){
      const q=frames[idx]
      tip.fromArray(q.tip).add(pivot);foot.fromArray(q.point).add(pivot)
      mid.addVectors(tip,foot).multiplyScalar(.5)
      const acute=angle==='tip'
      const fromEye=lock()
      if(acute)target.lerpVectors(tip,foot,.38)
      else target.fromArray(route[idx].target).add(pivot)
      const fov=cam.fov*Math.PI/180
      let diameter=acute?Math.max(.167,Math.min(3.55,q.gap*2.45)):route[idx].size
      diameter*=Math.max(1,(acute?1.05:1.14)/cam.aspect)
      const newSize=diameter/(2*Math.tan(.5*fov))
      if(!fromEye){
         const distance=!reset&&hasHome?T.MathUtils.clamp(cam.position.distanceTo(orbit.target)/size,.077,12):1
         from.subVectors(cam.position,orbit.target).normalize()
         if(reset||!hasHome){
            from.set(-.286,.374,1).normalize()
            if(acute){
               const normal=firstTip.subVectors(tip,foot).normalize()
               const tangent=firstBranch.crossVectors(normal,up)
               if(tangent.lengthSq()>.01)from.copy(tangent).normalize().addScaledVector(normal,.263).addScaledVector(up,.31).normalize()
            }
         }
         if(!reset&&hasHome){
            dir.subVectors(orbit.target,home).multiplyScalar(newSize/size)
            orbit.target.copy(target).add(dir)
         }else orbit.target.copy(target)
         cam.position.copy(orbit.target).addScaledVector(from,distance*newSize)
         orbit.minDistance=acute?.063:.139;orbit.maxDistance=47
         cam.near=acute?.002:.008;cam.far=280;cam.updateProjectionMatrix()
         orbit.update()
      }
      home.copy(target);size=newSize;hasHome=true
      eye.matrix.fromArray(q.eye)
      eye.matrix.elements[12]+=pivot.x;eye.matrix.elements[13]+=pivot.y;eye.matrix.elements[14]+=pivot.z
      eye.matrixWorldNeedsUpdate=true;eye.updateMatrixWorld(true)
      eye.projectionMatrix.fromArray(q.projection)
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
      line.position.copy(mid)
      line.quaternion.setFromUnitVectors(up,axis.subVectors(tip,foot).normalize())
      dot.position.copy(tip);wood.position.copy(foot)
      meter.visible=rule.checked&&q.gap<=.5
   }
   function update(i,reset=false){
      uncover()
      idx=T.MathUtils.clamp(Math.round(i),0,N)
      const frame=frames[idx]
      for(const [part,{o}]of occupied.entries()){
         o.matrix.fromArray(frame.m[part])
         o.matrix.elements[12]+=pivot.x;o.matrix.elements[13]+=pivot.y;o.matrix.elements[14]+=pivot.z
         o.matrixWorldNeedsUpdate=true
      }
      lamp.shadow.needsUpdate=true
      place(reset)
      slider.value=idx
      const t=(idx/hz).toFixed(2)
      const gap=frame.gap<1?(frame.gap*100).toFixed(1)+' 厘米':frame.gap.toFixed(2)+' 米'
      get('length').textContent=gap;get('seconds').textContent=t+' s'
      get('phase').textContent='第 '+(idx+1)+' / '+(N+1)+' 帧　·　'+(N/hz).toFixed(2)+' 秒'
      slider.setAttribute('aria-valuetext',t+' 秒，剑尖距木面 '+gap)
      for(const [k,v]of Object.entries(controls))get(k).setAttribute('aria-pressed',String(idx===v))
      get('back').disabled=idx===0;get('forward').disabled=idx===N
      get('dodge-flag').hidden=Math.abs(idx-dodge)>2
      stage.dataset.frame=frame.step
      stage.dataset.angle=angle
      count.textContent='第 '+frame.step+' 步　/　60 Hz'
      redraw()
   }
   function jump(next){
      cancel();pause()
      update(next)
   }
   function change(where){
      angle=where;pause();cancel()
      document.body.classList.toggle('eyepiece',lock())
      orbit.enabled=!lock();get('rotate').disabled=lock()
      match.hidden=!lock()
      for(const el of document.querySelectorAll('[data-angle]'))el.setAttribute('aria-pressed',String(angle===el.dataset.angle))
      update(idx,true)
   }
   function rate(){
      if(moving){pause();return}
      cancel();uncover()
      if(angle==='tip')change('side')
      if(idx===N)update(0)
      begin=idx;moving=true;clock=0
      get('movie').textContent='暂停';get('movie').setAttribute('aria-pressed','true')
      redraw()
   }
   function advance(t){
      if(!active)return
      if(moving){
         if(!clock)clock=t
         const tick=Math.min(N,begin+Math.floor((t-clock)*.001*hz*.5+1e-6))
         if(tick!==idx)update(tick)
         if(tick===N)pause()
      }
      const gap=frames[idx].gap
      const distance=lock()?mid.distanceTo(getWorldPos(eye)):mid.distanceTo(cam.position)
      const r=Math.min(.012,gap*.057,Math.max(.0006,distance*.00165))
      line.scale.set(r,gap,r);dot.scale.setScalar(r*2.31);wood.scale.copy(dot.scale)
      if(moving)redraw()
   }
   const getWorldPos=c=>dir.setFromMatrixPosition(c.matrixWorld)
   function transition(next){
      pause()
      active=next;group.visible=active;match.hidden=true;uncover()
      for(const id of ['angles','timeline','meter','measure-tools','timing-info'])get(id).hidden=!next
      get('mode').hidden=next
      document.body.classList.toggle('returning',next)
      document.body.classList.remove('eyepiece')
      get('rotate').disabled=false
      banner.innerHTML=next?'松下回剑 <i>霁</i>':normal[0]
      kicker.textContent=next?'霁　光　/　飞　来　峰':normal[1]
      title.textContent=next?'回剑　/　H32':original
      orbit.enabled=true
      if(next){lightMetal();idx=atPhoto;angle='side';hasHome=false;rule.checked=true}
      else{delete stage.dataset.frame;delete stage.dataset.angle}
   }
   function style(which){
      if(!active)return
      for(const entry of occupied)entry.o.material=entry[which]
      count.textContent='第 '+frames[idx].step+' 步　/　60 Hz'
   }
   function viewport(width,height){
      if(!active||!lock())return null
      const [a,b]=[eye.projectionMatrix.elements[0],eye.projectionMatrix.elements[5]],aspect=b/a
      const w=Math.min(width,Math.round(height*aspect)),h=Math.min(height,Math.round(width/aspect))
      return {x:(width-w)>>1,y:(height-h)>>1,w,h,eye}
   }
   for(const e of document.querySelectorAll('[data-angle]'))e.onclick=()=>change(e.dataset.angle)
   for(const [k,v]of Object.entries(controls))get(k).onclick=()=>{
      jump(v)
      if(k==='at-gap'&&!lock())change('tip')
      else if(k!=='at-gap'&&angle==='tip')change('side')
      showStage()
   }
   slider.oninput=()=>jump(Number(slider.value))
   get('back').onclick=()=>jump(idx-1)
   get('forward').onclick=()=>jump(idx+1)
   rule.onchange=()=>{uncover();meter.visible=rule.checked&&frames[idx].gap<=.5;showStage();redraw()}
   get('movie').onclick=rate
   orbit.addEventListener('start',()=>{if(active)pause()})
   document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
   return {viewport,advance,transition,style,pause,change,uncover,showStage,reset:()=>change(angle),resize:()=>{if(active&&hasHome)place(false)},
      get active(){return active},get locked(){return active&&lock()}}
}
