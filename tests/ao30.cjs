// Isolated diagnostic atlas. Inspect the same geometry and material program as the game.
const es=require('esbuild'),fs=require('fs')
const [tag='bishell',...args]=process.argv.slice(2),opts=q=>args.includes('--'+q)
const dir='work/review/'+tag,W=+(process.env.W||1440)
fs.mkdirSync(dir,{recursive:true})
const code=`import {T,vec} from './src/base'
import {aoParts,aoPort} from './src/ao'
import {silkNoise} from './src/atmosphere'
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
R.setSize(${W},${Math.round(W*9/16)});document.body.appendChild(R.domElement)
const scene=new T.Scene(),eye=new T.PerspectiveCamera(41,16/9,.039,180)
scene.background=new T.Color(0x294650)
const sun=new T.DirectionalLight(0xffdeb1,3.23),sky=new T.HemisphereLight(0xdeecff,0xb0bad9,1.146)
sun.position.set(2.35,4,2.71)
const back=new T.DirectionalLight(0xffcf9d,1.93)
back.position.set(-.61,1,-.977)
scene.add(sun,sky,back)
const w={maps:{lace:silkNoise()},dark:{value:0},time:{value:0},compact:${opts('mobile')},actors:[],eye,renderer:R}
w.scene=scene;w.masonry=[]
w.realm={has:k=>k==='awaken'&&${opts('wake')}}
const port=new T.Group()
scene.add(port);port.position.set(aoPort.x,aoPort.y,aoPort.z)
aoParts({w,p:port})
const root=w.ao.parent,model=root
root.visible=true
const list={}
root.traverse(o=>{if(o.isMesh)list[(o.name||o.id)+o.id]=o.geometry.index.count/3})
window.dev={model,total:Object.values(list).reduce((s,q)=>s+q,0),list,draw([at,aim,fov=41,t=1.171,params={}]) {
 if(params.up!==undefined)eye.up.set(...params.up)
 else eye.up.set(0,1,0)
 w.time.value=t
 scene.updateMatrixWorld(true)
 for(let k=0;k<5;k++)for(let fn of w.actors)fn({t:t-(4-k)*.138,pos:vec(...at).add(port.position)})
 for(let {group,side,front,pose} of w.fins){
    const q=t*(front?.68:.737)+side*.286+(front?0:2.893)
    if(pose)pose(.178*Math.sin(q)+.054*Math.cos(2.016*q)-.052,q);else group.rotation.z=side*(.178*Math.sin(q)+.054*Math.cos(2.016*q)-.052)
 }
 if(${opts('isolated')})root.traverse(o=>{if(o.isMesh&&o.name.includes('鳍'))o.visible=false})
 eye.position.set(...at).add(port.position);eye.fov=fov;eye.lookAt(vec(...aim).add(port.position));eye.updateProjectionMatrix()
 R.render(scene,eye)
 return R.domElement.toDataURL('image/jpeg',.986).split(',')[1]
}}`
const bundle=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/_ao.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const views={
 front:[[0.079,0.3,-42.683],[0,-3.22,-27.4],39.55],
 nose:[[0.08,-1.56,-36.448],[0,-3.267,-30.493],46.87],
 turn:[[11.178,0.441,-38.174],[0,-3.22,-27.4],41.36],
 side:[[15.336,-2.16,-26.828],[0,-3.27,-25.913],42.2],
 behind:[[10.385,1.681,-16.941],[1.931,-3.063,-24.445],38.681],
 lid:[[7.497,-0.518,-31.06],[3.834,-1.576,-28.935],36.153],
 iris:[[6.117,-0.835,-30.086],[3.834,-1.576,-28.935],36.427],
 looking:[[6.974,-0.755,-32.877],[3.834,-1.576,-28.935],42.756],
 ear:[[11.236,0.537,-26.024],[4.698,-1.69,-24.438],40.773],
 jaw:[[-2.276,-7.971,-35.843],[0,-5.112,-29.284],46.741],
 plastron:[[6.122,-43.187,-5.644],[0,-8.588,0.852],55.632],
 under:[[16.799,-22.67,-39.63],[0,-4,-8.173],42.726],
 top:[[0.685,47.72,2.682],[0,-4,-0.771],72.442],
 flank:[[-38.142,7.666,-38.261],[0,-4,-8.173],48.772],
 distant:[[-19.87,9.56,-62.241],[0,-4,-8.173],46.915],
 shell:[[25.251,10.171,33.072],[0,-1.162,5.38],49.876],
 starboard:[[32.713,3.616,-21.327],[23.693,-6.317,-10.737],47.26],
 port:[[-21.271,3.84,-9.658],[-21.331,-6.317,-10.737],48.911],
 tail:[[7.823,-3.016,44.719],[0,-5.761,23.336],46.275],
 ridge:[[24.238,1.641,9.744],[15.105,-2.163,9.939],43.743],
 shield:[[11.828,3.059,-15.809],[10.224,-1.116,-13.605],47.439],
 back:[[49.15,9.687,39.44],[0,-3.56,2.79],43.93],
 bel:[[8.563,-22.633,16.351],[0,-9.817,1.646],48.97,4.938],
 stern:[[11.315,-6.919,42.496],[0,-5.37,18.113],48.97,4.866],
 rig:[[0.153,-5.973,-37.434],[0.01,-3.083,-30.738],48.97,2.16],
 beard:[[-9.035,-9.856,-34.433],[-1.92,-7.167,-30.094],48.97,3.736],
 mouth:[[3.091,-3.986,-35.272],[0.771,-3.224,-31.561],48.97,1.034],
 horn:[[8.411,4.171,-26.414],[3.74,1.112,-23.513],48.97,1.671],
 gill:[[11.893,-2.094,-21.21],[4.82,-2.268,-24.125],48.97,2.853],
 relief:[[14.584,1.355,12.171],[11.912,-1.427,10.261],48.97,3.868],
 high:[[32.121,32.143,-44.313],[0,-1.661,-5.312],48.97,6],
 brow:[[0.021,4.441,-33.197],[0.173,-0.395,-29.14],48.97,8.632],
 swim:[[-5.224,-4.631,-54.512],[0,-2.523,-16.33],48.97,2.3],
 dark:[[19.146,9.573,-42.311],[1.27,-2.737,-24.265],48.97,3.644],
 west:[[-29.554,-3.262,-18.234],[-24.817,-6.931,-11.58],48.97,8.339],
 low:[[-31.14,-13.772,-20.513],[-22.8,-7.414,-10.13],48.97,3.167],
 crown:[[3.365,5.891,-24.072],[0.005,-1.202,-27.191],48.97,4.138]
}
const face=[0,-3.22,-27.4],eye=[3.834,-1.576,-28.935]
for(let i=0;i<18;i++){
 const a=i*Math.PI/9
 views['orbit'+i]=[[16.836*Math.sin(a),-2.153+6.87*Math.sin(3*a),-25.412-15.957*Math.cos(a)],face,45.43,3.467+a*.435]
 views['wing'+i]=[[32.611,-3.113+7.447*Math.sin(a),-27.447],[19.681,-6.184,-11.64],40.16,2.583+i*.52]
 views['gaze'+i]=[[5.165*Math.sin(a*.332+.223)+3.511,-.556+2.74*Math.sin(a),-5.355*Math.cos(a*.332+.223)-28.954],eye,39.622,4.32+i*.36]
 views['blink'+i]=[...views.lid,2.654+i*.032]
}
const shots=args.filter(x=>x[0]!=='-').flatMap(x=>['orbit','wing','gaze','blink'].includes(x)?Array.from({length:18},(_,i)=>x+i):x)
require('./browser.cjs')(async p=>{
 console.log(await p.evaluate(()=>[dev.total,dev.list]))
 for(let name of shots.length?shots:Object.keys(views).slice(0,37)){
   if(!views[name])throw Error('Unknown view '+name)
   const q=await p.evaluate(v=>dev.draw(v),views[name])
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(q,'base64'))
 }
},{file,width:W,height:Math.round(W*9/16)})
