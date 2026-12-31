import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
// Decoder for the inspection meshes exported by dev/chamber34.cjs only.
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
 if(doc.nodes[0].translation)group.position.fromArray(doc.nodes[0].translation)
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
// The camera and studio lights are for inspection alone. The index buffer,
// winding, dimensions and vertex pigment come from the assembled game props.
export function display(assets,change){
 const by=id=>document.getElementById(id)
 const canvas=by('art'),host=by('stage'),scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.001,32)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true})
 renderer.setClearColor(0,0)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.09
 renderer.localClippingEnabled=true
 const room=new RoomEnvironment(),maker=new T.PMREMGenerator(renderer),probe=maker.fromScene(room,.045)
 scene.environment=probe.texture;scene.environmentIntensity=.46
 room.dispose();maker.dispose()
 const hemi=new T.HemisphereLight(0xfff6e6,0xd8b48a,1.22)
 const lamp=new T.DirectionalLight(0xffddb3,2.61),rim=new T.DirectionalLight(0xa2defc,2.26),fill=new T.DirectionalLight(0xffeee6,.542)
 lamp.position.set(-2.4,3.82,1.94);rim.position.set(.62,1.46,-2.2);fill.position.set(1,-.15,1.2)
 lamp.castShadow=true
 lamp.shadow.mapSize.set(1024,1024)
 lamp.shadow.normalBias=.00118;lamp.shadow.bias=-.000066
 const floor=new T.Mesh(new T.PlaneGeometry(15,15),new T.ShadowMaterial({opacity:.252,color:0x000a0f,transparent:true,depthWrite:false}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true
 scene.add(hemi,lamp,lamp.target,rim,fill,floor)
 const orbit=new OrbitControls(camera,canvas)
 orbit.minDistance=.049;orbit.maxDistance=13;orbit.rotateSpeed=.71;orbit.panSpeed=.68;orbit.zoomSpeed=.81
 orbit.enableZoom=false
 canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}))
 canvas.addEventListener('focus',()=>{orbit.enableZoom=true})
 canvas.addEventListener('blur',()=>{orbit.enableZoom=false})
 canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','-','='].includes(e.key))return
    e.preventDefault()
    if(e.key==='Home')return place('front')
    const u=new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target))
    if(e.key==='ArrowLeft')u.theta-=.12
    if(e.key==='ArrowRight')u.theta+=.12
    if(e.key==='ArrowUp')u.phi-=.12
    if(e.key==='ArrowDown')u.phi+=.12
    if(e.key==='+'||e.key==='=')u.radius*=.87
    if(e.key==='-')u.radius/=.87
    camera.position.setFromSpherical(u.makeSafe()).add(orbit.target);orbit.update()
 })
 let key='Censer',light=false,scope='front',flags=[],mesh,frame=0
 const all={},directions={front:[.19,.24,1],back:[-.44,.236,-1],top:[.03,1,.287]}
 const poses={
   Plum:{m:[-.096,.741,.084],s:1.69,w:1.55,h:.34,detail:[[.077,.794,.267],[-.265,-.208,1],.163],layers:[0,1,2]},
   Censer:{m:[0,.204,0],s:.526,w:.672,h:.216,detail:[[0,.293,.044],[.606,.725,1],.338],layers:[3,4,5]},
   Pair:{m:[0,.06,0],s:1.28,w:2.38,h:.217,detail:[[.566,.135,0],[-.27,1,.483],1.145],layers:[6,7]}
 }
 const cuts=new T.Plane(new T.Vector3(0,0,-1),.0001)
 const divide=by('part'),wire=by('wire'),shave=by('shave'),shade=by('shade'),compact=by('compact')
 function redraw(){
    if(frame)return
    frame=requestAnimationFrame(()=>{
       frame=0
       camera.near=Math.max(.0006,orbit.getDistance()*.006)
       camera.updateProjectionMatrix()
       renderer.render(scene,camera)
       canvas.dataset.render=String(1+Number(canvas.dataset.render||0))
    })
 }
 function place(pose='front'){
    scope=pose
    const {m,s,w,h,detail}=poses[key]
    const extra=+divide.value*.01*h,aspect=Math.max(.251,camera.aspect)
    const d=scope==='detail',elev=key==='Pair'?2:1
    const dir=d?detail[1]:directions[pose],at=d?detail[0]:m
    let span=d?detail[2]*Math.max(1,1/aspect):Math.max(s+extra,w/aspect)
    if(!d&&pose==='top'&&key==='Plum')span=Math.max(s*.815,w/aspect)
    if(!d&&key==='Plum'&&pose==='front')span*=1.019
    orbit.target.fromArray(at);orbit.target.y+=extra*(d?1:.5)
    const dirN=new T.Vector3(...dir)
    if(!d)dirN.y*=elev
    if(key==='Pair'&&pose==='top')dirN.z=.823
    camera.position.copy(orbit.target).addScaledVector(dirN.normalize(),span*.5/Math.tan(camera.fov*Math.PI/360))
    orbit.update()
    redraw()
 }
 function update(recenter=false){
    const q=poses[key],visible=q.layers.filter(i=>flags[i])
    const opened=+divide.value/100
    floor.visible=!wire.checked&&!shave.checked
    lamp.castShadow=floor.visible
    const p=lamp.shadow.camera,l=key==='Censer'?.506:1.432
    Object.assign(p,{left:-l,right:l,top:l,bottom:-l,near:.15,far:9});p.updateProjectionMatrix()
    lamp.target.position.fromArray(q.m)
    lamp.color.set(shade.checked?0xffa252:0xffe2bd)
    lamp.intensity=shade.checked?3.44:2.64
    hemi.intensity=shade.checked?.594:1.18
    rim.intensity=shade.checked?2.89:2.16
    scene.environmentIntensity=shade.checked?.28:.529
    let faces=0,count=0
    for(const o of mesh.children){
       o.visible=visible.includes(o.userData.layer)
       o.material.clippingPlanes=shave.checked?[cuts]:[]
       o.material.wireframe=wire.checked
       if(o.visible){faces+=o.geometry.index.count/3;count++}
       const high=[1,2,5,7].includes(o.userData.layer)
       o.position.y=high?opened*q.h:0
    }
    host.classList.toggle('warm',shade.checked)
    canvas.dataset.key=key;canvas.dataset.layers=visible.join(',');canvas.dataset.type=light?'compact':'full'
    change({key,light,faces,count,visible,layers:q.layers,opened})
    if(recenter)place(scope)
    else redraw()
 }
 function choose(dest,reset=false){
    const prev=key
    key=dest;light=compact.checked
    const id=key+(light?'-compact':'')
    if(mesh)mesh.visible=false
    if(!all[id]){
       const g=all[id]=decode(assets[id])
       for(const o of g.children){o.castShadow=true;o.receiveShadow=true}
       scene.add(g)
    }
    mesh=all[id];mesh.visible=true
    if(reset||prev!==key){
       scope='front';divide.value='0';wire.checked=shave.checked=false
       flags=Array(8).fill(true)
    }
    update(reset||prev!==key)
 }
 function size(){
    const w=host.clientWidth,h=host.clientHeight
    if(w<=0||h<=0)return
    renderer.setPixelRatio(Math.min(1.8,window.devicePixelRatio||1))
    renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix()
    if(mesh)place(scope)
 }
 size();choose('Censer',true)
 new ResizeObserver(size).observe(host)
 orbit.addEventListener('change',redraw)
 divide.oninput=()=>update(true)
 compact.onchange=()=>choose(key)
 for(const c of [shade,shave,wire])c.onchange=()=>update()
 return {
    choose,place,refresh:()=>update(),
    reset:()=>choose(key,true),
    layer:i=>{
       if(!poses[key].layers.includes(i))return
       if(flags[i]&&poses[key].layers.filter(k=>flags[k]).length===1){
          for(const k of poses[key].layers)flags[k]=true
       }else flags[i]=!flags[i]
       update()
    }
 }
}
