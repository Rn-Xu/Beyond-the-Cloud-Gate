// Isolated diagnostic atlas. Inspect the same geometry and material program as the game.
const es=require('esbuild'),fs=require('fs')
const [tag='hare',...args]=process.argv.slice(2),opts=q=>args.includes('--'+q)
const dir='work/review/'+tag,W=+(process.env.W||1440)
fs.mkdirSync(dir,{recursive:true})
const code=`import {T,vec} from './src/base'
import {pastryHare} from './src/pastryhare'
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
scene.add(port)
const hare=pastryHare(w,port)
const root=hare.root,model=root
root.position.set(0,0,0);root.rotation.set(0,0,0)
root.updateMatrixWorld(true)
const list={}
root.traverse(o=>{if(o.isMesh)list[(o.name||'mesh')+'-'+o.id]=o.geometry.index.count/3})
window.dev={model,total:Object.values(list).reduce((s,q)=>s+q,0),list,draw([at,aim,fov=41,t=1.171,param={}]) {
 w.time.value=t
 const {look=[.08,1.428,2.245],phase=10,done=0,chat=0}=param
 const fn=(dt,ph)=>hare.animate(dt,vec(...look),ph,done?ph:0,chat)
 for(let i=24;i>=0;i--)fn(t-2.1-i*.121,10)
 for(let i=124;i>=0;i--)fn(t-i/60,Math.max(0,phase-i/60))
 root.updateMatrixWorld(true)
 if(${opts("portrait")})for(let o of root.children)o.visible=o===hare.head
 if(param.hide)for(let x of param.hide)hare[x].visible=false
 eye.position.set(...at);eye.fov=fov;eye.lookAt(vec(...aim));eye.updateProjectionMatrix()
 R.render(scene,eye)
 if(param.hide)for(let x of param.hide)hare[x].visible=true
 return R.domElement.toDataURL('image/jpeg',.986).split(',')[1]
}}`
const bundle=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/_hare.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const ctr=[0,1.17,.148],head=[0,1.394,.123],eye=[.224,1.423,.382],mallet=[.026,1.473,.918],body=[0,.608,.047]
const views={
 front:[[.02,1.36,3.46],ctr,50],
 full:[[-2.251,1.69,2.85],ctr,48.35],
 turn:[[-1.07,1.7,1.51],head,38.34],
 face:[[0,1.619,1.681],head,36.38],
 ear:[[.19,2.066,1.673],[0,2.053,-.113],38],
 lid:[[.654,1.612,.999],eye,31.765],
 left:[[-1.557,1.694,.142],head,47.591,1.22],
 flip:[[1.446,1.165,.521],head,41.377,.215],
 profile:[[3.353,1.312,.562],ctr,49.133],
 butt:[[-.944,1.672,-3.196],ctr,50],
 work:[[.76,1.733,3.391],[0,1.47,.141],39],
 paw:[[-1.346,1.68,.578],mallet,41.9],
 close:[[.512,1.896,1.229],[.041,1.599,.937],45],
 back:[[.205,1.679,-1.326],head,43],
 stool:[[.727,.452,1.732],body,39],
 stake:[[1.65,1.713,2.289],[.037,1.241,.378],45.3,1.07,{phase:.422}],
 clear:[[-2.168,1.66,1.366],[0,1.318,.408],48.334,1.812,{phase:4.443,done:1}],
 lift:[[-1.682,1.936,1.963],[0,1.433,.437],46.423,1.713,{phase:.253}],
 look:[[-.633,2.524,1.568],[0,1.614,.518],43,1.551,{look:[-1.34,2.12,1.44],chat:.95}],
 tail:[[.497,.861,-1.335],body,54.38],
 apron:[[-.641,.79,1.679],body,54.38],
 flower:[[-.72,2.092,.544],[-.2,1.789,.179],31.741],
 down:[[.765,2.439,1.646],[.17,1.573,.698],42.531,3.111,{phase:.36}],
 hand1:[[-.849,1.728,1.016],[0,1.473,.864],42.238],
 hand2:[[1.049,1.93,.923],[0,1.518,.966],43.786]
}
for(let i=0;i<18;i++){
 const a=i*Math.PI/9
 views['orbit'+i]=[[1.684*Math.sin(a),1.523+.392*Math.sin(3*a),1.681*Math.cos(a)],head,45.43,3.467+a*.435]
 views['strike'+i]=[[-2.16,1.773,1.288],[0,1.314,.538],42.86,2.583+i*.058,{phase:i*.058}]
 views['gaze'+i]=[[.921*Math.sin(a*.332+.223)+.164,1.488+.274*Math.sin(a),.867*Math.cos(a*.332+.223)+.354],eye,39.622,4.32+i*.36]
 views['blink'+i]=[...views.lid,.717+i*.019]
}
const shots=args.filter(x=>x[0]!=='-').flatMap(x=>['orbit','strike','gaze','blink'].includes(x)?Array.from({length:18},(_,i)=>x+i):x)
require('./browser.cjs')(async p=>{
 console.log(await p.evaluate(()=>[dev.total,dev.list]))
 for(let name of shots.length?shots:Object.keys(views).slice(0,25)){
   if(!views[name])throw Error('Unknown view '+name)
   const q=await p.evaluate(v=>dev.draw(v),views[name])
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(q,'base64'))
 }
},{file,width:W,height:Math.round(W*9/16)})
