import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
// Decoder for the inspection meshes exported by dev/moonasset33.cjs only.
// The original index buffers and floating-point coordinates are shared.
function decode(text){
 const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),dv=new DataView(bytes.buffer)
 if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(8,true)!==bytes.length)throw Error('Invalid binary')
 const length=dv.getUint32(12,true),start=28+length
 const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+length)))
 const group=new T.Group(),materials=doc.materials.map(m=>new T.MeshStandardMaterial({
    color:0xffffff,vertexColors:true,roughness:m.pbrMetallicRoughness.roughnessFactor,
    metalness:m.pbrMetallicRoughness.metallicFactor,side:T.DoubleSide
 }))
 const attribute=(index,n)=>{
   const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],C={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
   return new T.BufferAttribute(new C(bytes.buffer,start+v.byteOffset,a.count*n),n)
 }
 group.position.fromArray(doc.nodes[0].translation)
 for(const node of doc.nodes.slice(1)){
   const p=doc.meshes[node.mesh].primitives[0],g=new T.BufferGeometry()
   for(const [key,slot]of [['position','POSITION'],['normal','NORMAL'],['color','COLOR_0']])g.setAttribute(key,attribute(p.attributes[slot],3))
   g.setIndex(attribute(p.indices,1))
   const o=new T.Mesh(g,materials[p.material])
   o.name=node.name;o.userData=node.extras
   group.add(o)
 }
 return group
}
export function display(data){
 const id=k=>document.getElementById(k),canvas=id('art'),host=id('stage')
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 const camera=new T.PerspectiveCamera(32,1,.003,130)
 camera.position.set(0,0,4)
 renderer.setClearColor(0,0)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.02
 const room=new RoomEnvironment(),baker=new T.PMREMGenerator(renderer)
 const probe=baker.fromScene(room,.052)
 scene.environment=probe.texture;scene.environmentIntensity=.325
 room.dispose();baker.dispose()
 const hemi=new T.HemisphereLight(0xfff1d9,0x857797,.883)
 const key=new T.DirectionalLight(0xffdcc0,2.38),edge=new T.DirectionalLight(0x89dcff,2.08),fill=new T.DirectionalLight(0x9bd9ff,.6)
 key.position.set(-.58,.862,.634)
 edge.position.set(.32,.166,-.74)
 fill.position.set(.7,-.183,.514)
 scene.add(key,hemi,edge,fill)
 const bars=new OrbitControls(camera,canvas)
 bars.minDistance=.042;bars.maxDistance=83;bars.enableDamping=false
 bars.zoomSpeed=.85;bars.rotateSpeed=.67;bars.panSpeed=.81
 const models={},layers=Array.from(document.querySelectorAll('[data-layer]'))
 let mode='full',view='rabbit',mesh,dirty=false,angle=0,explode=0
 const grid=id('wire'),detach=id('separate'),warm=id('shine'),support=id('support')
 const mount=decode(data.mount)
 scene.add(mount)
 function repaint(){
   if(dirty)return
   dirty=true
   requestAnimationFrame(()=>{
      dirty=false
      // Scale the near plane with viewing distance to keep the millimetre
      // profile of the floorboards legible even in an overhead view.
      camera.near=Math.min(.48,Math.max(.003,bars.getDistance()*.007))
      camera.updateProjectionMatrix()
      renderer.render(scene,camera)
   })
 }
 bars.addEventListener('change',repaint)
 function show(){
   if(!mesh)return
   let faces=0
   key.position.set(-Math.sin(angle),.48,Math.cos(angle))
   fill.position.set(.75*Math.cos(angle),-.22,.55*Math.sin(angle))
   mount.visible=support.checked
   for(const o of mount.children)o.material.wireframe=grid.checked
   for(const o of mesh.children){
      const layer=o.userData.layer
      o.material.wireframe=grid.checked
      o.visible=layers[layer].checked
      if(o.visible)faces+=o.geometry.index.count/3
      o.position.z=[0,.165,.394,-.256][layer]*explode
   }
   id('faces').textContent=faces.toLocaleString('zh-CN')+' 面'
   id('glblink').href=mode==='full'?'Court/Moon.glb':'Court/Moon-compact.glb'
   repaint()
 }
 function fit(name){
   view=name
   const views={
     rabbit:[[0,-.66,.090],[.366,.086,1],.747,.774],
     panel:[[0,-.625,.049],[.115,.122,1],3.762,1.336],
     front:[[0,-.584,.057],[-.133,.028,1],18.92,3.756],
     corner:[[-8.05,-.43,-.608],[-.71,.246,.736],3.927,2.713],
     inside:[[0,.973,-.372],[.267,.06,-1],4.47,5.206],
     door:[[-1.38,1.598,-.31],[-.381,.083,1],1.896,3.824],
     all:[[0,.089,-4.676],[.185,.926,1],22.27,15.277]
   }
   const [target,direct,w,h]=views[name]
   const dist=Math.max(w/camera.aspect,h)*.5/Math.tan(T.MathUtils.degToRad(camera.fov)*.5)
   bars.target.fromArray(target)
   if(name==='rabbit')bars.target.z+=explode*.335
   camera.position.fromArray(direct).normalize().multiplyScalar(dist).add(bars.target)
   bars.update();repaint()
   document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===name)))
 }
 function resize(first=false){
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h)return
   const changed=Math.abs(camera.aspect-w/h)>.065
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt(2800000/(w*h))))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
   if(first===true||changed)fit(view)
   repaint()
 }
 function choice(model){
   if(mesh)scene.remove(mesh)
   mode=model
   mesh=models[mode]??=decode(data[mode]);scene.add(mesh)
   document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===mode)))
   show()
 }
 function recenter(){
    for(const input of layers)input.checked=true
    support.checked=true;grid.checked=false;detach.value='0';explode=0;warm.value='36';angle=.628
    show();fit('rabbit')
 }
 function shape(name){
    explode=0;detach.value='0'
    for(const el of layers)el.checked=true
    show();fit(name)
 }
 document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>shape(btn.dataset.view))
 document.querySelectorAll('[data-level]').forEach(btn=>btn.onclick=()=>choice(btn.dataset.level))
 id('reset').onclick=recenter;grid.onchange=support.onchange=show
 warm.oninput=()=>{angle=+warm.value*Math.PI/180;show()}
 detach.oninput=()=>{
   const last=explode;explode=+detach.value/100
   if(view==='rabbit'){
      const dz=.335*(explode-last)
      camera.position.z+=dz;bars.target.z+=dz;bars.update()
   }
   show()
 }
 for(const el of layers)el.onchange=()=>{
   if(!layers.some(o=>o.checked))el.checked=true
   show()
 }
 canvas.onkeydown=e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return
   const pan={ArrowLeft:-.159,ArrowRight:.159},tilt={ArrowUp:-.095,ArrowDown:.095}
   const vec=camera.position.clone().sub(bars.target),s=new T.Spherical().setFromVector3(vec)
   if(e.key in pan)s.theta+=pan[e.key]
   else if(e.key in tilt)s.phi+=tilt[e.key]
   else if(e.key==='-'||e.key==='_')s.radius*=1.071
   else if(e.key==='+'||e.key==='=')s.radius/=1.071
   else if(e.key==='0'){recenter();e.preventDefault();return}
   else return
   e.preventDefault();s.makeSafe()
   camera.position.setFromSpherical(s).add(bars.target);bars.update();repaint()
 }
 canvas.ondblclick=()=>fit(view)
 choice('full');recenter();resize(true)
 const ro=new ResizeObserver(()=>resize(false));ro.observe(host)
 canvas.addEventListener('webglcontextrestored',()=>{resize(false);repaint()})
 host.classList.add('on')
}
