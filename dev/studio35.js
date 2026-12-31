// Offline study turntable. Orthogonal to the game's cinematic camera.
// The binaries are the actual local GLB exports. Never fetch a resource.
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {paperMark} from '../src/wish'
import {castStar} from '../src/gesture'
import {formWire} from '../src/foilwire'
const $=id=>document.getElementById(id)
const loader=new GLTFLoader()
async function decode(key){
 const data=atob($('mesh'+key).textContent)
 const view=new Uint8Array(data.length)
 for(let i=0;i<view.length;i++)view[i]=data.charCodeAt(i)
 const stream=new Blob([view]).stream().pipeThrough(new DecompressionStream('gzip'))
 const buffer=await new Response(stream).arrayBuffer()
 return loader.parseAsync(buffer,'')
}
function release(root){
 const inverse=new Set()
 root.traverse(o=>{
    if(o.isMesh){
       inverse.add(o.geometry);inverse.add(o.material)
       if(o.material.map)inverse.add(o.material.map)
    }
 })
 for(let m of inverse){
    if(m.isTexture)m.image?.close?.()
    m.dispose()
 }
}
export function createStage(){
 const canvas=$('model')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(33,1,.005,100)
 const orbit=new OrbitControls(eye,canvas)
 orbit.enablePan=false
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
 const rooms=new RoomEnvironment(),filter=new T.PMREMGenerator(renderer)
 const env=filter.fromScene(rooms,.038)
 filter.dispose();rooms.dispose()
 scene.environment=env.texture
 scene.environmentIntensity=.697
 const sun=new T.DirectionalLight(0xffe4b4,2.089),rim=new T.DirectionalLight(0xffdda6,2.18),sky=new T.DirectionalLight(0x9ce7ff,.813)
 sun.position.set(-3.1,4.34,3.21)
 rim.position.set(.21,3.76,-3.193)
 sky.position.set(2.8,-1.49,2.032)
 const skylight=new T.HemisphereLight(0xeafff8,0xbd7654,.713)
 scene.add(skylight,sun,sky,rim)
 const stand=new T.Group(),middle=new T.Group()
 scene.add(stand);stand.add(middle)
 const pad=new T.PlaneGeometry(4.3,4.3)
 const board=document.createElement('canvas')
 board.width=board.height=512
 const ctx=board.getContext('2d')
 const grad=ctx.createRadialGradient(256,256,8,256,256,252)
 grad.addColorStop(0,'#000b');grad.addColorStop(.46,'#0005');grad.addColorStop(1,'#0000')
 ctx.fillStyle=grad;ctx.fillRect(0,0,512,512)
 const shadow=new T.Mesh(pad,new T.MeshBasicMaterial({map:new T.CanvasTexture(board),transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2
 shadow.material.allowOverride=false
 scene.add(shadow)
 // One warm porcelain clay for inspection. Override the draw pass only.
 // The animated surface, pose, camera, and the materials sent to the
 // exporter do not change when looking at the bare form.
 const bisque=new T.MeshStandardMaterial({color:0xa39a8c,roughness:.88,metalness:0,envMapIntensity:.11,side:T.DoubleSide})
 const slip=new T.MeshBasicMaterial({color:0x142b30,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:1.32,polygonOffsetUnits:1})
 const strands=new T.MeshBasicMaterial({color:0xd6b873,wireframe:true,transparent:true,opacity:.59,depthWrite:false,toneMapped:false})
 const facing=new T.Plane(new T.Vector3(0,0,-1),.177)
 renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.shadow.mapSize.setScalar(2048)
 Object.assign(sun.shadow.camera,{left:-1.65,right:1.65,top:1.65,bottom:-1.65,near:.4,far:13})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.000103
 let clay=false
 let active=null,wire=null,motion=null,clock=0,duration=0,speed=0,running=false,grid=false
 let visible=true,request=0,idle=0,last=0,rad=1,front=.42,elevation=.207,key='',select='',low=false
 let pen=null,original=null,studies=null
 // A model-inspection mode may separate rigid groups. It can never
 // overwrite an exported node or replace a part of the play scene.
 function examine(parts,fullHeight){
   if(!active||!['Pear','Willow'].includes(select)||!active.children[0]?.children)return false
   if(!studies){
      const nodes=active.children[0].children
      const count=nodes.length
      if(count!==5)throw Error('分件不完整')
      studies=[]
      // Two collars are a single assembly. Separate by index, without
      // cutting triangles or duplicating any face. All coordinates are
      // taken directly from the unaltered GLB.
      const planes=select==='Willow'?[-.19,-.136,.066,.151,.294]:[0,.16,.335,.532,-.529]
      for(let i=0;i<count;i++){
         const root=nodes[i],list=[]
         root.traverse(o=>{if(o.isMesh)list.push(o)})
         for(const o of list){
            const record=(mesh,lift)=>studies.push({mesh,lift,i,base:mesh.position.y})
            if(select==='Willow'||i!==1&&i!==2){record(o,planes[i]);continue}
            const g=o.geometry,ind=g.index.array,p=g.attributes.position
            const up=[],down=[]
            for(let n=0;n<ind.length;n+=3){
               const s=p.getY(ind[n])>0
               if((p.getY(ind[n+1])>0)!==s||(p.getY(ind[n+2])>0)!==s)throw Error('分件跨越了中线')
               ;(s?up:down).push(ind[n],ind[n+1],ind[n+2])
            }
            if(up.length&&down.length){
               const other=o.clone(false)
               other.geometry=g.clone()
               other.geometry.setIndex(down)
               g.setIndex(up)
               o.parent.add(other)
               record(other,-planes[i])
            }
            record(o,up.length?planes[i]:-planes[i])
         }
      }
   }
   const show=parts<0
   const amount=show?T.MathUtils.clamp(fullHeight,0,1):0
   let top=-9,low=9,width=0
   for(const {mesh,lift,i,base} of studies){
     mesh.visible=show||parts===i
     mesh.position.y=base+lift*amount
     if(!mesh.visible)continue
     const g=mesh.geometry
     if(!g.userData.pearBounds){
       const box=new T.Box3(),v=new T.Vector3()
       for(const id of g.index.array)box.expandByPoint(v.fromBufferAttribute(g.attributes.position,id))
       g.userData.pearBounds=box
     }
     const bounds=g.userData.pearBounds
     width=Math.max(width,bounds.max.x,-bounds.min.x,bounds.max.z,-bounds.min.z)
     top=Math.max(top,bounds.max.y+mesh.position.y)
     low=Math.min(low,bounds.min.y+mesh.position.y)
   }
   const scale=2/Math.max(top-low,2*width)
   middle.scale.setScalar(scale)
   middle.position.set(0,-(top+low)*.5*scale,0)
   shadow.position.y=-(top-low)*.5*scale-.067
   canvas.dataset.part=String(parts)
   canvas.dataset.spread=String(amount)
   start()
   return true
 }
 const playing=()=>{
    $('run').setAttribute('aria-pressed',!!running)
    $('run').textContent=running?'暂停动作':'播放动作'
    $('spin').setAttribute('aria-pressed',!!speed)
    $('grille').setAttribute('aria-pressed',grid)
    $('clay').setAttribute('aria-pressed',clay)
    canvas.dataset.surface=clay?'clay':grid?'wire':'original'
    $('meshNote').dataset.study=clay?'素胎':grid?'线框':''
 }
 function seek(t){
    if(motion){
       clock=T.MathUtils.clamp(t,0,duration)
       motion.setTime(clock===duration?clock-1e-6:clock)
       $('seek').value=clock/duration
       $('time').textContent=clock.toFixed(2)+' / '+duration.toFixed(2)+' s'
    }
 }
 function refresh(){
    if(!visible||!active||document.hidden)return
    // Look into the actual four-sided lift cabin. Only open the section
    // facing the viewer. Looking down the shaft reveals its full rim.
    const planes=renderer.clippingPlanes
    if(select==='Tapestry'&&Math.abs(eye.position.y)<.936*eye.position.length()){
       facing.normal.set(-eye.position.x,0,-eye.position.z).normalize()
       planes[0]=facing
    }else planes.length=0
    if(clay&&select==='Tapestry'){
       // Raking light through the open top. The very shallow moulding
       // casts down the wall without the near panel eclipsing it.
       sun.position.set(eye.position.x,0,eye.position.z).normalize().multiplyScalar(1.63)
       sun.position.y=6.52
    }
    if(!grid){renderer.render(scene,eye);return}
    // A first depth pass keeps edges on the far side from showing through
    // the face. Both passes use the paused model and the same pose.
    try{
       scene.overrideMaterial=slip
       renderer.render(scene,eye)
       renderer.autoClear=false
       scene.overrideMaterial=strands
       renderer.render(scene,eye)
    }finally{
       renderer.autoClear=true
       scene.overrideMaterial=null
    }
 }
 function animate(t){
    request=0
    if(!visible||!active||document.hidden)return
    const dt=last?Math.min(.08,(t-last)/1000):0
    last=t
    if(speed)stand.rotation.y+=speed*dt
    if(running&&motion)seek((clock+dt)%duration)
    refresh()
    if(running||speed)start()
 }
 function start(){if(!request&&visible&&!document.hidden)request=requestAnimationFrame(animate)}
 function resize(reset=false){
    const w=$('stage').clientWidth,h=$('stage').clientHeight
    if(!w||!h)return
    const ratio=Math.min(1.7,devicePixelRatio,Math.sqrt(3300000/w/h))
    renderer.setDrawingBufferSize(w,h,ratio)
    eye.aspect=w/h;eye.updateProjectionMatrix()
    if(reset&&active)orient()
    else start()
 }
 function orient(where='front'){
    const tilt=where==='base'?-1.334:where==='top'?1.416:where==='edge'?.011:where==='back'?.219:elevation
    const turn=where==='edge'?1.35:where==='back'?Math.PI:where==='top'?.123:front
    const angle=Math.atan(Math.tan(eye.fov*Math.PI/360)*Math.min(1,eye.aspect))
    const r=rad/Math.sin(angle)
    const span=r*Math.cos(tilt)
    orbit.minDistance=.29;orbit.maxDistance=Math.max(14,r*2.35)
    eye.position.set(Math.sin(turn)*span,r*Math.sin(tilt),Math.cos(turn)*span)
    orbit.target.set(0,0,0);orbit.update()
    stand.rotation.y=0;speed=0;playing();start()
 }
 function useMetal(){
    if(!active)return
    // Keep the room unchanged in the normal view. With colour removed
    // light the relief from the side so the lowest ridges still cast.
    if(clay)sun.position.set(-6.12,3.47,2.317)
    else sun.position.set(-3.1,4.34,3.21)
    sun.intensity=clay?(select==='Tapestry'?5.12:3.41):2.089
    sun.shadow.normalBias=select==='Tapestry'?.00194:.0018
    skylight.intensity=clay?.46:.713
    sky.intensity=clay?.364:.813
    rim.intensity=clay?1.347:2.18
    renderer.toneMappingExposure=clay?1.13:1.04
    scene.environmentIntensity=clay?.146:.697
    renderer.shadowMap.enabled=sun.castShadow=clay
    scene.overrideMaterial=clay?bisque:null
    shadow.visible=!grid&&select!=='Tapestry'
    playing();start()
 }
 function inscription(mark){
    if(!active||select!=='Seal'||!wire)return
    if(wire.geometry!==original)wire.geometry.dispose()
    if(mark){
       const g=formWire(mark,low)
       g.deleteAttribute('uv');g.deleteAttribute('line35')
       wire.geometry=g
    }else wire.geometry=original
    pen=mark;start()
 }
 async function choose(next,mark=null){
    const stamp=++idle
    const t=await decode(next)
    if(stamp!==idle){release(t.scene);return false}
    if(motion&&active){motion.stopAllAction();motion.uncacheRoot(active)}
    if(active){
       if(wire&&wire.geometry!==original)original.dispose()
       middle.remove(active);release(active)
    }
    studies=null;active=t.scene;key=next;select=key.replace('-compact','');low=select!==key
    wire=original=pen=null
    if(select==='Seal'){
       const target=t.parser.json.nodes.findIndex(n=>n.name?.startsWith('亲书'))
       active.traverse(o=>{if(t.parser.associations.get(o)?.nodes===target&&o.isMesh)wire=o})
       if(!wire)throw Error('找不到星纹载体')
       original=wire.geometry
       inscription(mark)
    }
    motion=null;duration=0;clock=0;running=false
    active.traverse(o=>{
       if(!o.isMesh)return
       o.castShadow=o.receiveShadow=true
       // The two piles sit on opposite sides of the dial in play. Bring
       // them together on the plinth, keeping their scale and binding.
       if(select==='Silk'){
          o.geometry.computeBoundingBox()
          o.position.x+=o.geometry.boundingBox.max.x<0?.535:-.505
       }
    })
    const box=new T.Box3().setFromObject(active,true)
    if(t.animations.length){
       motion=new T.AnimationMixer(active)
       const clip=t.animations[0];duration=clip.duration
       motion.clipAction(clip).play()
       for(let k=0;k<25;k++){
          motion.setTime(duration*k/25)
          box.expandByObject(active,true)
       }
       seek(0);running=!window.matchMedia('(prefers-reduced-motion: reduce)').matches
    }
    $('timeBar').hidden=!motion
    const size=box.getSize(new T.Vector3()),scale=2/Math.max(...size.toArray())
    // Centre the entire motion, not the origin of a single keyframe.
    middle.scale.setScalar(scale)
    middle.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-scale)
    middle.add(active)
    shadow.position.y=-size.y*.5*scale-.043
    const plan={Willow:[.382,.323,1.143],Pear:[.202,-.084,1.167],Honey:[-.288,.391,1.258],Seal:[.031,.052,1.211],Carp:[-.202,.045,1.23],Hare:[.187,.044,1.16],Tapestry:[.135,.045,1.221],
       Gateway:[-.435,.107,1.41],Orrery:[-.357,.226,1.33],Vault:[.287,.236,1.38],Dawn:[-.397,.914,1.344],
       Frost:[.334,.998,1.34],Silk:[-.407,.745,1.052],Pedestal:[.398,.367,1.369],Tide:[.23,.085,1.183]}
    ;[front,elevation,rad]=plan[select]||[.297,.184,1.246]
    resize();orient();useMetal()
    canvas.dataset.asset=key
    return true
 }
 async function save(){
    if(!wire||!pen||select!=='Seal')return
    const child=active.clone(true)
    child.traverse(o=>{
       if(o.isMesh){
          o.material=o.material.clone();o.material.wireframe=false
          if(o.geometry===wire.geometry)o.name='亲书 · Personal mark'
       }
       if(o.userData?.name?.startsWith('亲书'))delete o.userData.name
    })
    child.name='海棠剑璧'
    child.userData={project:'Beyond the Cloud Gate',part:'Personal inscription',unit:'metre',expanded:!low}
    const exporter=new GLTFExporter()
    const data=await exporter.parseAsync(child,{binary:true,onlyVisible:false,trs:true})
    const link=document.createElement('a')
    const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}))
    link.href=url;link.download='海棠剑璧'+(low?'·归位':'·展开')+'.glb'
    document.body.append(link);link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    child.traverse(o=>{if(o.isMesh)o.material.dispose()})
 }
 orbit.addEventListener('change',start)
 orbit.addEventListener('start',()=>{if(speed){speed=0;playing()}})
 $('grille').onclick=()=>{grid=!grid;clay=false;useMetal()}
 $('clay').onclick=()=>{clay=!clay;grid=false;useMetal()}
 $('spin').onclick=()=>{speed=speed?0:.351;playing();start()}
 $('run').onclick=()=>{if(motion){running=!running;playing();start()}}
 $('seek').oninput=()=>{running=false;seek(+$('seek').value*duration);playing();start()}
 document.addEventListener('visibilitychange',()=>{last=0;start()})
 const size=new ResizeObserver(()=>resize(true))
 size.observe($('stage'))
 canvas.addEventListener('webglcontextlost',()=>{$('busy').textContent='显存暂不可用，恢复后继续显示。';$('busy').hidden=false})
 canvas.addEventListener('webglcontextrestored',()=>{$('busy').hidden=true;start()})
 return {choose,orient,examine,inscription,save,
    visibility(s){visible=s;if(!visible){idle++;cancelAnimationFrame(request);request=0}else{resize();start()}},
    pause(){running=false;speed=0;playing()},
    get active(){return key},
    get animated(){return !!motion},
    get vertices(){return wire?.geometry.attributes.position.count}
 }
}

export function paper(sample,done){
 const dialog=$('write'),p=$('paper'),C=p.getContext('2d')
 const unit=new T.Vector3(0,0,-1)
 const guide=Array.from({length:6},(_,i)=>new T.Vector2(.5+.404*Math.sin(i*Math.PI*.8),.517-.404*Math.cos(i*Math.PI*.8)))
 let points=[],mark=null,pointer=null
 function draw(){
    C.clearRect(0,0,p.width,p.height)
    C.save();C.scale(p.width,p.height)
    C.lineWidth=.0021;C.strokeStyle='#c1d6b141'
    C.beginPath();C.arc(.5,.517,.404,0,Math.PI*2);C.stroke()
    C.beginPath()
    for(let a of guide)C.lineTo(a.x,a.y)
    C.setLineDash([.012,.013]);C.strokeStyle='#f9c37aa0';C.stroke();C.setLineDash([])
    for(let [j,a] of guide.slice(0,5).entries()){
       C.fillStyle=j?'#ffc67e':'#a2eed3';C.beginPath();C.arc(a.x,a.y,j?.011:.016,0,Math.PI*2);C.fill()
       C.font='.039px Georgia';C.textBaseline='middle';C.textAlign='center'
       C.fillText(j+1,.5+(a.x-.5)*1.134,.517+(a.y-.517)*1.134)
    }
    C.beginPath();C.lineJoin=C.lineCap='round'
    for(let q of points)C.lineTo(.5+q.x,.5-q.y)
    C.lineWidth=.011;C.strokeStyle='#ffd997';C.stroke()
    C.lineWidth=.004;C.strokeStyle='#fffcde';C.stroke()
    C.restore()
    $('forge').disabled=!mark
 }
 function clear(){
    pointer=null;mark=null;points=[]
    $('prompt').textContent='从亮点出发，按住鼠标或手指，依次经过五个点，最后回到起点。'
    draw()
 }
 function add(e){
    const a=p.getBoundingClientRect()
    const q=new T.Vector3((e.clientX-a.x)/a.width-.5,.5-(e.clientY-a.y)/a.height,0)
    const prev=points.at(-1)
    if(Math.abs(q.x)>.5||Math.abs(q.y)>.5||points.length>1500)return
    if(prev){
       const dist=prev.distanceTo(q)
       if(dist<.0026)return
       const k=Math.ceil(dist/.027)
       for(let i=1;i<k;i++)points.push(prev.clone().lerp(q,i/k))
    }
    points.push(q)
 }
 p.onpointerdown=e=>{
    if(e.button!==0||pointer!==null)return
    clear();pointer=e.pointerId
    p.setPointerCapture(e.pointerId);add(e);draw()
 }
 p.onpointermove=e=>{
    if(pointer!==e.pointerId)return
    const batch=e.getCoalescedEvents?.()
    for(let s of batch?.length?batch:[e])add(s)
    draw()
 }
 p.onpointerup=e=>{
    if(pointer!==e.pointerId)return
    add(e);pointer=null
    if(points.length>10&&castStar(points,unit))mark=paperMark(points,unit,false)
    $('prompt').textContent=mark?'五点已相连。按「嵌入剑璧」看自己的笔迹。':'还差一点。从 1 出发，按顺序连到 5，再回到 1。'
    draw()
 }
 p.onpointercancel=p.onlostpointercapture=e=>{if(e.pointerId===pointer)clear()}
 $('dismiss').onclick=()=>dialog.close()
 $('again').onclick=clear
 $('try').onclick=()=>{
    mark=sample;points=mark.map(([x,y])=>new T.Vector3((x-127.5)/317,(127.5-y)/317,0))
    $('prompt').textContent='竖屏试玩时画下的斜星。点「嵌入剑璧」看它的起笔。'
    draw()
 }
 $('forge').onclick=()=>{
    if(!mark)return
    const m=mark
    dialog.close();done(m)
 }
 // Chromium can drop the synthetic click immediately after completing
 // a drawing gesture. Accept one release inside the same dialog button.
 // A drag, multi-touch, an interrupted gesture or a disabled control
 // must not forge a seal. Suppress the following compatibility click.
 for(const button of dialog.querySelectorAll('button')){
    let point=null
    button.addEventListener('touchstart',e=>{
       const t=e.touches[0]
       point=e.touches.length===1&&!button.disabled?[t.identifier,t.clientX,t.clientY]:null
    },{passive:true})
    button.addEventListener('touchcancel',()=>{point=null},{passive:true})
    button.addEventListener('touchend',e=>{
       const origin=point,t=e.changedTouches[0];point=null
       if(!origin||button.disabled||!dialog.open||e.touches.length||e.changedTouches.length!==1||t.identifier!==origin[0])return
       if(Math.hypot(t.clientX-origin[1],t.clientY-origin[2])>12||!button.contains(document.elementFromPoint(t.clientX,t.clientY)))return
       if(e.cancelable)e.preventDefault()
       button.click()
    },{passive:false})
 }
 dialog.onclose=clear
 return ()=>{clear();dialog.showModal()}
}
