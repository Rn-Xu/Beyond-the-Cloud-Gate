// Distance in metres. Diagnostics for Yuebai's continuous skin, gaze,
// ornament and the three-brush sweep. Final comparisons use frames30.
const es=require('esbuild'),fs=require('fs')
const [tag='bai',...args]=process.argv.slice(2),opts=q=>args.includes('--'+q)
const dir='work/review/'+tag,W=+(process.env.W||1440)
fs.mkdirSync(dir,{recursive:true})
const code=`import {T,vec} from './src/base'
import {spiritFox} from './src/${opts('next')?'bai':'fox'}'
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
R.setSize(${W},${Math.round(W*9/16)});document.body.appendChild(R.domElement)
const scene=new T.Scene(),eye=new T.PerspectiveCamera(41,16/9,.01,30)
scene.background=new T.Color(0x294650)
const sun=new T.DirectionalLight(0xffdeb1,3.23),sky=new T.HemisphereLight(0xdeecff,0xb0bad9,1.146)
sun.position.set(2.35,4,2.71)
const back=new T.DirectionalLight(0xffcf9d,1.93)
back.position.set(-.61,1,-.977)
scene.add(sun,sky,back)
const model=spiritFox(scene,${opts('mobile')}),root=model.root
const list={}
root.traverse(o=>{if(o.isMesh)list[o.name||o.id]=o.geometry.index.count/3})
const line=${opts('floor')}
if(line){
 let pad=new T.Mesh(new T.CircleGeometry(3.75,64),new T.MeshPhongMaterial({color:0x738183,side:T.DoubleSide}))
 pad.rotation.x=-Math.PI/2;scene.add(pad)
 const grid=new T.GridHelper(3,30,0xa79569,0x405960)
 grid.position.y=.0006;scene.add(grid)
}
window.dev={model,total:Object.values(list).reduce((s,q)=>s+q,0),list,draw([at,aim,fov=41,t=1.171,params={}]) {
 if(params.up!==undefined)eye.up.set(...params.up)
 else eye.up.set(0,1,0)
 for(let k=0;k<9;k++)model.pose(t-1.35+k*.16875,params)
 eye.position.set(...at);eye.fov=fov;eye.lookAt(...aim);eye.updateProjectionMatrix()
 R.render(scene,eye)
 return R.domElement.toDataURL('image/jpeg',.986).split(',')[1]
}}`
const bundle=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/_bai.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const body=[0,.574,.067],face=[0,.809,.474],eye=[.104,.801,.596]
const views={
 front:[[.012,.733,2.33],body,37.6],
 side:[[2.338,.653,.181],[0,.656,-.274],40.3],
 back:[[.518,.953,-2.591],[0,.714,-.193],39.4],
 turn:[[1.925,.952,1.799],[0,.644,-.087],38.1],
 tail:[[2.11,.84,-1.52],[0,.842,-.458],39.7],
 face:[[0,.757,1.543],face,35.78],
 muse:[[.537,.916,1.227],face,39.9],
 nose:[[.079,.604,1.001],[.017,.706,.704],38.89],
 lid:[[.223,.829,.889],eye,31.77],
 ear:[[.16,1.036,.864],[.155,1.016,.448],41.9],
 profile:[[.827,.88,.45],face,42.51],
 bell:[[.066,.352,1.103],[.022,.556,.534],34.3],
 paws:[[.071,.142,1.061],[.021,.151,.312],31.957],
 pawside:[[.541,.078,.543],[.134,.118,.301],36.287],
 heels:[[.63,.22,-.818],[.014,.231,-.311],44.9],
 high:[[.134,2.624,.877],[0,.483,.126],50.1],
 low:[[.41,.101,1.584],[0,.533,.285],47.991],
 brow:[[.023,1.026,.936],[.002,.874,.583],33.64],
 greeting:[[.192,.936,1.856],[0,.754,.46],35.4,1.786,{tilt:.296,look:.422}],
 behind:[[.051,.874,-2.951],[0,.88,-.587],37.4,1.864,{extra:1}],
 three:[[.66,.578,2.975],[0,.787,-.367],35.61,2.487,{extra:1}],
 trotting:[[2.471,.72,-.23],body,34.441,1.129,{flight:1,bound:.14,run:1.58,extra:1}],
 earback:[[.462,1.122,-.211],[0,.903,.348],39.78]
}
for(let i=0;i<16;i++){
 const t=i/16*Math.PI*2
 views['orbit'+i]=[[2.167*Math.sin(t),.747+.426*Math.sin(3*t),2.167*Math.cos(t)-.103],[0,.62,-.103],43.616,3.376+t*.299,{extra:0}]
 views['sprint'+i]=[[2.763,.612,.283],[0,.594,-.28],38.612,6.15+t*.391,{extra:1,run:t,bound:Math.sin(t),flight:1}]
 views['look'+i]=[[.181,1.03,1.759],[0,.861,.481],37.741,3.17+t*.376,{tilt:.45*Math.sin(2*t),look:.836*Math.cos(t)}]
}
for(let i=0;i<13;i++)views['blink'+i]=[...views.lid,4.166+i*.021]
const shots=args.filter(x=>x[0]!=='-').flatMap(x=>['orbit','sprint','look','blink'].includes(x)?Array.from({length:x==='blink'?13:16},(_,i)=>x+i):x)
require('./browser.cjs')(async p=>{
 console.log(await p.evaluate(()=>[dev.total,dev.list]))
 for(let name of shots.length?shots:['front','side','back','turn','face','muse','profile','nose','bell','ear','paws','tail','greeting','three']){
   if(!views[name])throw Error('Unknown view '+name)
   const q=await p.evaluate(v=>dev.draw(v),views[name])
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(q,'base64'))
 }
},{file,width:W,height:Math.round(W*9/16)})
