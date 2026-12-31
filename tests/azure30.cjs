// The same sculpt without scenery. Use to inspect closed edges, branch
// junctions and eyelids. These are diagnostic plates, not game captures.
const fs=require('node:fs'),es=require('esbuild')
const [folder='azure',...args]=process.argv.slice(2)
const small=args.includes('--mobile'),bare=args.includes('--bare'),w=+(process.env.W||1440)
const dir='work/review/'+folder
for(let p of [dir,'work/probe'])fs.mkdirSync(p,{recursive:true})
const code=`import {T,vec,flat,glowMap,WHITE} from './src/base'
import {visage} from './src/longface'
import {dragonGlaze} from './src/enamel'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(${w},${Math.round(w*9/16)})
document.body.appendChild(renderer.domElement)
const scene=new T.Scene(),eye=new T.PerspectiveCamera(37,16/9,.014,80)
scene.background=new T.Color(0x204354)
const sun=new T.DirectionalLight(0xffdeb1,3.45),hemi=new T.HemisphereLight(0xe7eeff,0xb0c2e6,1.65),rim=new T.DirectionalLight(0xffe0c5,1.35)
rim.position.set(.421,.337,.793);sun.position.set(-156,143,-153)
scene.add(sun,hemi,rim)
const w={compact:${small},scene,eye,renderer,dark:{value:0},maps:{glow:glowMap()}}
const m={scute:dragonGlaze(w),metal:dragonGlaze(w,1),satin:dragonGlaze(w,2),hair:dragonGlaze(w,3),shine:flat(WHITE,{vertexColors:true,side:T.DoubleSide})}
const model=visage(w,m),root=model.p
let tris=0,verts=0,mesh={}
root.traverse(o=>{if(o.isMesh){const g=o.geometry;tris+=g.index.count/3;verts+=g.attributes.position.count;mesh[o.name]=g.attributes.position.count}})
window.dev={tris,verts,mesh,render:([at,target,angle,time=.86,breath=.34,bg=0x204354])=>{
 model.update(time,breath)
 const bare=${bare}
 for(let name of ['Cloud mane','Whiskers','Beard'])root.getObjectByName(name).visible=!bare
 root.traverse(o=>{if(o.isSprite)o.visible=!bare})
 eye.position.set(...at);eye.lookAt(...target);eye.fov=angle;eye.updateProjectionMatrix()
 scene.background.set(bg);renderer.render(scene,eye)
 return renderer.domElement.toDataURL('image/jpeg',.989).split(',')[1]
}}`
const packed=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}}).outputFiles[0].text
const file='work/probe/_azure.html'
fs.writeFileSync(file,'<body><script>'+packed.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const shots={
 tine:[[5.175,3.62,-2.983],[1.959,2.997,1.018],43.35],
 tineback:[[5.11,1.981,4.16],[1.759,3.047,.663],45.76],
 tip:[[2.074,3.941,-1.785],[1.548,3.91,-.793],42.62],
 saddle:[[3.428,3.671,.231],[1.596,2.651,.722],54.11],
 horns:[[.47,4.318,-7.662],[0,2.935,1.473],33.11],
 roots:[[2.414,2.806,-.758],[.894,1.676,-.019],42.349],
 full:[[8,1,-12],[0,1,.417],54],eyeside:[[2.423,.719,-3.613],[1.505,.542,-1.491],29],
 lens:[[3.181,.786,-3.061],[1.681,.561,-1.683],26.351],
 crestside:[[2.908,.101,-5.091],[.871,.124,-3.274],36.247],
 lobe:[[5.892,1.477,-1.677],[2.434,1.386,.391],40.239],
 roll:[[1.446,1.264,-5.266],[.447,.367,-3.811],42.831],
 headwind:[[8.031,.536,1.603],[1.141,.672,2.006],44.214],
 overhead:[[1,8.773,1.421],[0,0,2],57.765],
 flared:[[0,.242,-6.021],[0,.076,-4.049],38.74],
 sidejaw:[[5.491,.163,-2.021],[.85,-.421,-2.703],31.22],
 pin:[[2.253,.241,-3.542],[.76,.104,-3.298],34.116]}
for(let l of fs.readFileSync('tests/study.cjs','utf8').split('\n')){
 const q=l.match(/^ (\w+):orbit\((\[.+?\]),(\[.+?\]),([\d.]+)/)
 if(q){
    const pos=s=>s.slice(1,-1).split(',').map(Number)
    shots[q[1]]=[pos(q[2]),pos(q[3]),+q[4]]
 }
}
for(let n=0;n<=12;n++)shots['blink'+n]=[...shots.lens,11.641+.042*n]
for(let n=0;n<24;n++){
 const a=n*Math.PI/12
 shots['orbit'+n]=[[12*Math.sin(a),.91+2*Math.sin(a*2),.7-12*Math.cos(a)],[0,.71,.712],47,6.373+.091*n,.447]
}
const list=args.filter(k=>k[0]!=='-').flatMap(k=>k==='blink'?Array.from({length:13},(_,i)=>k+i):k==='orbit'?Array.from({length:24},(_,i)=>k+i):k)
require('./browser.cjs')(async p=>{
 console.log(await p.evaluate(()=>[dev.tris,dev.verts,dev.mesh]))
 for(let name of list.length?list:['front','profile','rear','eye','nose','mouth','ear','right','bridgeNose','cheek','crown','lens','sidejaw']){
    if(!shots[name])throw Error(name)
    const buf=await p.evaluate(a=>dev.render(a),shots[name])
    fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(buf,'base64'))
 }
},{width:w,height:Math.round(w*9/16),file})
