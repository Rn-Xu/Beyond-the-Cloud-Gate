// Isolated diagnostic atlas. Inspect the same geometry and material program as the game.
const es=require('esbuild'),fs=require('fs')
const [tag='yubian',...args]=process.argv.slice(2),opts=q=>args.includes('--'+q)
const dir='work/review/'+tag,W=+(process.env.W||1440)
fs.mkdirSync(dir,{recursive:true})
const code=`import {T,vec} from './src/base'
import {cloudKun} from './src/kun'
import {silkNoise} from './src/atmosphere'
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
R.setSize(${W},${Math.round(W*9/16)});document.body.appendChild(R.domElement)
const scene=new T.Scene(),eye=new T.PerspectiveCamera(41,16/9,.01,30)
scene.background=new T.Color(0x294650)
const sun=new T.DirectionalLight(0xffdeb1,3.23),sky=new T.HemisphereLight(0xdeecff,0xb0bad9,1.146)
sun.position.set(2.35,4,2.71)
const back=new T.DirectionalLight(0xffcf9d,1.93)
back.position.set(-.61,1,-.977)
scene.add(sun,sky,back)
const w={maps:{lace:silkNoise()},dark:{value:0},time:{value:0},compact:${opts('mobile')},actors:[],eye,renderer:R}
const root=cloudKun(w,scene),model=root
root.visible=true
const list={}
root.traverse(o=>{if(o.isMesh)list[o.name||o.id]=o.geometry.index.count/3})
window.dev={model,total:Object.values(list).reduce((s,q)=>s+q,0),list,draw([at,aim,fov=41,t=1.171,params={}]) {
 if(params.up!==undefined)eye.up.set(...params.up)
 else eye.up.set(0,1,0)
 w.time.value=t
 for(let fn of w.actors)fn({t,pos:vec(...at)})
 eye.position.set(...at);eye.fov=fov;eye.lookAt(...aim);eye.updateProjectionMatrix()
 R.render(scene,eye)
 return R.domElement.toDataURL('image/jpeg',.986).split(',')[1]
}}`
const bundle=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/_kun.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const body=[0,0,-.242],face=[0,.15,2.34],eye=[1.47,.263,3.132]
const views={
 front:[[.006,1.001,11.953],body,38.7],
 side:[[11.343,.524,.503],body,39.4],
 back:[[.013,1.268,-13.17],[0,.116,-1.271],37.4],
 turn:[[7.982,4.716,9.221],body,38.36],
 dive:[[-8.892,-2.921,9.256],body,37.6],
 high:[[.001,18.429,.527],[0,0,-.832],40.8],
 below:[[.001,-17.829,1.122],[0,0,-.77],42.9],
 face:[[0,-.126,7.071],face,41.67],
 cheek:[[4.427,1.125,5.882],[1.018,.131,2.85],39.7],
 jaw:[[.628,-1.343,6.48],[0,-.476,3.373],39.739],
 mien:[[3.883,-.727,3.818],[1.158,.167,2.965],43.619],
 lid:[[2.719,.648,3.45],eye,37.79],
 iris:[[2.305,.259,3.081],eye,36.243],
 profile:[[3.778,.288,2.889],eye,37.073],
 crest:[[1.406,3.686,5.518],[0,.76,3.09],33.4],
 throat:[[-1.29,-3.451,4.087],[0,-.859,2.021],43.113],
 saddle:[[2.486,4.552,2.038],[0,1.471,.198],37.78],
 band:[[3.871,1.714,-.839],[1.416,.735,-.11],40.741,4.29],
 hoop:[[3.126,1.343,-.363],[1.416,.735,-.131],38.34,4.581],
 saddlelow:[[1.946,1.741,1.953],[0,1.478,.196],34.57,3.677],
 pendant:[[2.959,-.196,-1.282],[1.822,-.282,-.526],42.78,3.859],
 wend:[[1.748,2.683,.079],[0,1.562,-.01],38.372],
 foot:[[.041,3.232,.081],[0,1.571,0],65],
 fin:[[4.732,4.886,2.917],[3.733,.072,-.843],47.463],
 left:[[-3.588,-4.67,1.65],[-3.504,-.2,-1.835],46.46],
 fluke:[[-1.023,4.771,-7.793],[0,0,-5.329],46.018],
 wake:[[3.978,1.464,-5.926],[0,.215,-3.561],41.816],
 dorsal:[[-3.268,4.869,-5.841],[0,.31,-1.452],37.51],
 rider:[[.004,3.226,.005],[0,1.614,3.45],63.66]
}
for(let i=0;i<16;i++){
 const t=i/16*Math.PI*2
 views['orbit'+i]=[[11.7*Math.sin(t),1.33+3.262*Math.sin(3*t),11.91*Math.cos(t)-.213],body,40.859,3.931+t*.571]
 views['pulse'+i]=[[10.384,1.467,-6.255],[0,.213,-1.984],38.6,3.143+i*.26]
 views['gaze'+i]=[[2.37*Math.sin(t/5+.449)+.428,.429+.83*Math.sin(2*t),2.37*Math.cos(t/5+.449)+2.653],eye,36.124,2.146+t*.466]
 views['blink'+i]=[...views.lid,4.018+i*.029]
}
const shots=args.filter(x=>x[0]!=='-').flatMap(x=>['orbit','pulse','gaze','blink'].includes(x)?Array.from({length:16},(_,i)=>x+i):x)
require('./browser.cjs')(async p=>{
 console.log(await p.evaluate(()=>[dev.total,dev.list]))
 for(let name of shots.length?shots:Object.keys(views).slice(0,24)){
   if(!views[name])throw Error('Unknown view '+name)
   const q=await p.evaluate(v=>dev.draw(v),views[name])
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(q,'base64'))
 }
},{file,width:W,height:Math.round(W*9/16)})
