import {returnView} from './returnview30.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const by=id=>document.getElementById(id)
const all=k=>Array.from(document.querySelectorAll(k))
const stage=by('stage'),canvas=by('model')
const scenes=[],links=[]
const parts={crag:'rock',roots:'buttress',limbs:'timber',foliage:'needles'}
const key='whole'
const shots={
  return:{near:[.345,.93,.29],height:2,vec:[-.52,.32,1],text:'剑尖有没有碰到树？从原视角点「回旋实景」，对照同一帧。选「最接近」看剑尖，或拖动时间条逐帧看。'},
  whole:{near:[-.47,2.64,.28],height:8.05,vec:[.571,.234,1],text:'试着转到松树背后。旧树把几团松针架在短枝上，新树从主干伸出六枝，再向两侧分叉。'},
  limbs:{near:[-.28,2.58,.443],height:6.54,vec:[-.478,.27,.931],text:'藏起松针，沿弯曲的主干向上看。每一条侧枝都从粗枝上分出，再细到托起一簇松针。'},
  roots:{near:[.045,-.171,.27],height:3.31,vec:[.522,1.134,1],text:'沿坡面看树根的起伏。关掉岩体，能看到埋入石缝的根尖。旧树在这个位置仅有树干。'},
  stone:{near:[0,-45.8,0],height:119,vec:[-.437,.27,.93],text:'同一座山，顶部保留了落脚处。新版调整了山肩的切口和崖壁起伏，主峰底部延伸至云下。此处单独显示主峰。'}
}
const label={color:'本色',clay:'白模',edges:'线框'}
let renderer,orbit,cam,mode='both',style='color',preset=key,spin=false,last=0,pending=0
let lens,earlier='both'
let ready=false,width=0,height=0,ratio=1,fit=1,resetting=false
const number=v=>v.toLocaleString('zh-CN')
function select(where,flag,s){
  for(const button of all('#'+where+' button'))button.setAttribute('aria-pressed',String(button.dataset[flag]===s))
}
function redraw(){
  if(!pending&&ready&&!resetting&&!document.hidden)pending=requestAnimationFrame(draw)
}
function resetLights(){
   const far=preset==='stone',close=preset==='roots'||preset==='return',extent=far?66:close?3.32:6.9
   for(const {lamp} of scenes){
      const sh=lamp.shadow,c=sh.camera
      lamp.target.position.set(...(far?[0,-40,0]:close?[0,.45,0]:[0,2,0]))
      lamp.position.set(...(close?[-.818,.599,.215]:[-.66,.717,.39])).normalize().multiplyScalar(extent*2.86).add(lamp.target.position)
      Object.assign(c,{left:-extent,right:extent,top:extent,bottom:-extent,near:.08,far:extent*6.71})
      sh.normalBias=far?.078:close?.004:.008
      c.updateProjectionMatrix()
      sh.needsUpdate=true
   }
}
function showStyle(){
  select('style','style',style)
  const edges=style==='edges'
  for(const {meshes,lamp,rim,bounce,caption} of scenes){
     const matte=style==='clay'
     // A raking key separates the relief. Keep the sky fill lower on
     // untextured surfaces. Both models get the same light in every view.
     lamp.intensity=matte?2.68:3.06
     rim.intensity=matte?.93:1.41
     bounce.intensity=matte?.967:1.67
     let sum=0
     for(const {o,base,clay,wire,edge,layer,count} of meshes){
        // At the wood-study scale the underlying smooth-shaded rock is
        // a receiver. Large cliff faces cast stepped self-shadows when
        // interpolated normals cross the terminator. Keep relief shadows
        // from the entire tree. In mountain view include all casters.
        o.castShadow=layer!=='rock'||preset==='stone'
        o.visible=by(layer).checked
        if(o.visible)sum+=count
        o.material=edges?wire:style==='clay'?clay:base
        edge.visible=edges
     }
     caption.querySelector('span').textContent=number(sum)+' 面　'+label[style]
     lamp.shadow.needsUpdate=true
  }
   lens?.style(style)
   orbit.maxPolarAngle=by('rock').checked&&preset!=='stone'?1.643:Math.PI
  orbit.update()
  redraw()
}
function frame(){
   const q=shots[preset]
   const fill=preset==='whole'?.968:preset==='limbs'?.836:preset==='stone'?.591:1.179
   return Math.max(1,fill/ratio)*q.height/(2*Math.tan(cam.fov*Math.PI/360))
}
function arrange(reframe){
   const size=stage.getBoundingClientRect()
   const w=Math.max(1,Math.floor(size.width)),h=Math.max(1,Math.floor(size.height))
   const twin=mode==='both',stack=twin&&w/h<1.12,split=twin&&!stack
   stage.classList.toggle('split',twin)
   stage.classList.toggle('stacked',stack)
   for(const row of scenes)row.caption.hidden=!(twin||mode===row.key)
   width=split?w>>1:w;height=stack?h>>1:h;ratio=width/height
   renderer.setSize(w,h,false)
   cam.aspect=ratio
   cam.updateProjectionMatrix()
   select('mode','mode',mode)
   const next=frame()
   if(reframe&&lens?.active)lens.resize()
   else if(reframe&&fit>0){
      cam.position.sub(orbit.target).multiplyScalar(next/fit).add(orbit.target)
      orbit.update()
   }
   fit=next
   redraw()
}
function cancel(){
   spin=false;last=0
   by('rotate').setAttribute('aria-pressed','false')
   by('rotate').textContent='环绕'
}
function focus(k){
   if(!Object.hasOwn(shots,k))k=key
   cancel()
   resetting=true
   if(k==='return'&&!lens.active){earlier=mode;mode='now'}
   if(k!=='return'&&lens.active)mode=earlier
   preset=k;select('shots','at',k)
   lens.transition(k==='return')
   arrange(false)
   const q=shots[k]
   fit=frame()
   {
      for(const el of all('#layers input'))el.checked=true
      if(k==='limbs'||k==='roots')by('needles').checked=false
      if(k==='limbs'){by('grass').checked=false;by('rock').checked=false}
   }
   orbit.target.set(...q.near)
   cam.position.set(...q.vec).normalize().multiplyScalar(fit).add(orbit.target)
   cam.far=850;cam.near=k==='stone'?.113:.012
   cam.updateProjectionMatrix()
   orbit.minDistance=k==='stone'?2.18:.228
   orbit.maxDistance=k==='stone'?710:65
   resetLights();showStyle()
   by('note').textContent=q.text
   if(lens.active)lens.change('side')
   resetting=false
   redraw()
}
function shift(yaw,pitch,scale=1){
   const p=cam.position.sub(orbit.target)
   const polar=new T.Spherical().setFromVector3(p)
   polar.theta+=yaw
   polar.phi=T.MathUtils.clamp(polar.phi+pitch,.001,Math.PI-.001)
   polar.radius*=scale
   cam.position.setFromSpherical(polar).add(orbit.target)
   orbit.update()
}
function draw(t){
   pending=0
   lens.advance(t)
   if(spin){
      const delta=last?Math.min(.055,(t-last)*.001):0
      last=t;shift(-delta*.224,0)
   }
   const stack=stage.classList.contains('stacked'),twin=mode==='both'
   renderer.setScissorTest(false)
   renderer.clear()
   renderer.setScissorTest(true)
   for(const [i,row] of scenes.entries()){
      if(!twin&&mode!==row.key)continue
      const x=twin&&!stack?width*i:0,y=stack?height*(1-i):0
      const frame=lens.viewport(width,height)
      if(frame){
         renderer.setViewport(frame.x,frame.y,frame.w,frame.h)
         renderer.setScissor(frame.x,frame.y,frame.w,frame.h)
         renderer.render(row.scene,frame.eye)
      }else{
         renderer.setViewport(x,y,width,height)
         renderer.setScissor(x,y,width,height)
         renderer.render(row.scene,cam)
      }
   }
   renderer.setScissorTest(false)
   const dist=orbit.getDistance()
   by('readout').textContent=lens.locked?'16∶9':'视距 '+dist.toFixed(dist<14?2:1)+' m'
   stage.dataset.view=[mode,preset,style].join('-')
   if(spin)redraw()
}
function bind(){
   const input=window.matchMedia('(pointer: coarse)')
   const help=()=>{by('how').textContent=lens.locked?'固定游戏视角　切回侧看可旋转':input.matches?'单指旋转　双指缩放或平移':'拖动旋转　滚轮缩放　右键平移'}
   help();input.addEventListener('change',help)
   new MutationObserver(help).observe(document.body,{attributes:true,attributeFilter:['class']})
   document.addEventListener('visibilitychange',()=>{last=0;redraw()})
   orbit.addEventListener('change',redraw)
   orbit.addEventListener('start',cancel)
   canvas.addEventListener('keydown',e=>{
      const keys={ArrowLeft:[-.097,0],ArrowRight:[.097,0],ArrowUp:[0,-.097],ArrowDown:[0,.097],'+':[0,0,.89],'=':[0,0,.89],'-':[0,0,1/.89]}
      if(lens.locked||!Object.hasOwn(keys,e.key))return
      e.preventDefault();cancel();lens.pause();shift(...keys[e.key])
   })
   by('rotate').onclick=()=>{
      if(spin)return cancel()
      lens.pause();spin=true;last=0
      by('rotate').textContent='暂停';by('rotate').setAttribute('aria-pressed','true');redraw()
   }
   by('reset').onclick=()=>lens.active?lens.reset():focus(preset)
   for(const b of all('#shots button'))b.onclick=()=>{focus(b.dataset.at);lens.showStage()}
   for(const b of all('#mode button'))b.onclick=()=>{mode=b.dataset.mode;arrange(true)}
   for(const b of all('#style button'))b.onclick=()=>{style=b.dataset.style;lens.uncover();showStyle();lens.showStage()}
   for(const el of all('#layers input'))el.onchange=()=>{
      if(!all('#layers input:checked').length)el.checked=true
      showStyle()
   }
   by('show').onclick=()=>{for(const el of all('#layers input'))el.checked=true;showStyle()}
   window.addEventListener('hashchange',()=>focus(location.hash.slice(1)))
   new ResizeObserver(()=>arrange(true)).observe(stage)
}
async function build(key,tag){
   const e=by('pine-'+tag),raw=atob(e.textContent.trim()),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   const uri=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
   by(key).href=uri;links.push(uri)
   const world=await new GLTFLoader().parseAsync(bytes.buffer,'')
   const scene=new T.Scene(),meshes=[]
   const caption=document.querySelector('[data-version="'+key+'"]')
   const lamp=new T.DirectionalLight(0xffedc7,2.82)
   lamp.castShadow=true;lamp.shadow.mapSize.setScalar(Math.min(1536,renderer.capabilities.maxTextureSize))
   lamp.shadow.bias=-.00039;lamp.shadow.autoUpdate=false
   const rim=new T.DirectionalLight(0xb9e9ff,1.51)
   rim.position.set(1,1,-2)
   const bounce=new T.HemisphereLight(0xe2f4ff,0xbe9381,1.67)
   scene.add(lamp,lamp.target,rim,bounce,world.scene)
   const art=[]
   world.scene.traverse(o=>{if(o.isMesh)art.push(o)})
   for(const o of art){
      const layer=parts[o.name]||'grass'
      const base=o.material,clay=new T.MeshStandardMaterial({color:layer==='rock'?0xbec3bf:0xdcd7c6,roughness:.88,side:T.DoubleSide})
      if(base.map)Object.assign(clay,{alphaMap:null,map:base.map,alphaTest:base.alphaTest})
      // Keep only the cutout from textured needles in the clay pass.
      if(base.map)clay.onBeforeCompile=program=>{
         program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>','diffuseColor.a *= texture2D( map, vMapUv ).a;')
      }
      const wire=new T.MeshStandardMaterial({color:0x153f46,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2})
      if(layer==='needles')Object.assign(wire,{transparent:true,opacity:.24,depthWrite:false})
      const lines=new T.LineBasicMaterial({color:layer==='rock'?0x96c8c3:layer==='buttress'?0xf0b378:layer==='grass'?0xbbda82:0xf5e4bd,transparent:true,opacity:layer==='rock'?.67:.91})
      const edge=new T.LineSegments(new T.WireframeGeometry(o.geometry),lines)
      edge.renderOrder=3;edge.visible=false
      o.add(edge);o.castShadow=true;o.receiveShadow=true
      const count=o.geometry.index.count/3
      meshes.push({o,base,clay,wire,edge,layer,count})
   }
   if(meshes.reduce((a,v)=>a+v.count,0)!==+e.dataset.total)throw Error('Unexpected detail level')
   e.remove()
   return {key,caption,scene,lamp,rim,bounce,meshes}
}
async function main(){
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'default'})
   renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1))
   renderer.autoClear=false
   renderer.shadowMap.enabled=true
   renderer.shadowMap.type=T.PCFSoftShadowMap
   renderer.toneMapping=T.ACESFilmicToneMapping
   renderer.toneMappingExposure=1.04
   cam=new T.PerspectiveCamera(34,1,.02,850)
   cam.position.set(3,2,11)
   orbit=new OrbitControls(cam,canvas)
   orbit.enableDamping=false
   orbit.zoomSpeed=.875;orbit.rotateSpeed=.704
   scenes.push(await build('old','H31'),await build('now','H32'))
   lens=await returnView({...scenes[1],orbit,cam,cancel,redraw,links,renderer})
   bind();arrange(false)
   ready=true;focus(location.hash.slice(1))
   by('loading').hidden=true;by('versions').hidden=false
   window.addEventListener('pagehide',e=>{if(!e.persisted)links.forEach(k=>URL.revokeObjectURL(k))})
}
main().catch(error=>{
   console.error(error)
   by('loading').textContent='无法打开三维视图。请用支持 WebGL 2 的浏览器打开，或从 Grove 文件夹取出两个 GLB。'
})
