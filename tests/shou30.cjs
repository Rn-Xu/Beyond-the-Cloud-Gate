const fs=require('fs'),es=require('esbuild')
const [name='shou',...args]=process.argv.slice(2),mobile=args.includes('--mobile'),W=+(process.env.W||1360)
const dir='work/review/'+name
fs.mkdirSync(dir,{recursive:true})
const code=`import {Batch,T,vec,PI} from './src/base'
import {beastPull} from './src/shou'
import {sash} from './src/woodscreen'
import {loadMaps,daylight,palette} from './src/palette'
import {silkNoise} from './src/atmosphere'
async function main(){
 const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 R.setSize(${W},${Math.round(W*9/16)})
 const time={value:5.13},scene=new T.Scene(),eye=new T.PerspectiveCamera(36,16/9,.012,125)
 const maps=await loadMaps(R),pal=palette(maps,time)
 maps.lace=silkNoise()
 const w={renderer:R,maps,scene,eye,pal,time,dark:{value:0},compact:${mobile}}
 daylight(w)
 R.shadowMap.enabled=false
 const p=new T.Group()
 scene.add(p)
 const b=new Batch()
 b.compact=w.compact
 const W=1.424,H=2.625,off=W*.5-.158
 b.frame(-off,-1.196,0,0,()=>sash(b,W,H,0,true,1,-.5))
 const n=b.faces
 beastPull(b,0,0,1,w.compact)
 const o=b.draw(p,pal.arch)
 o.geometry.computeBoundingBox()
 const stats={leaf:n/3,pull:(b.faces-n)/3,pos:o.geometry.boundingBox.toJSON?.()||o.geometry.boundingBox}
 const a=o.geometry
 window.dev={w,stats,draw([at,target,angle=34,rad=0,mask=0]){
   let r=rad
   p.rotation.y=r;p.updateMatrixWorld(true)
   if(mask===1)a.setDrawRange(n,b.faces-n)
   else if(mask===2)a.setDrawRange(0,n)
   else a.setDrawRange(0,b.faces)
   scene.background=new T.Color(mask?0x525968:0x3b4247)
   eye.position.copy(p.localToWorld(vec(...at)))
   eye.lookAt(p.localToWorld(vec(...target)));eye.fov=angle;eye.updateProjectionMatrix()
   R.render(scene,eye)
   return R.domElement.toDataURL('image/jpeg',.987).split(',')[1]
 }}
}
main()`
const bundle=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.png':'dataurl','.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/_shou.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const ctr=[0,-.051,.097],face=[0,.017,.111]
const shot={
 shell:[[.098,.224,1.18],[-.151,.064,.046],54],
 full:[[.714,.093,2.974],[-.562,.071,.064],55,Math.PI],
 handle:[[0,-.033,.832],ctr,36,Math.PI],
 sun:[[.348,.181,.676],ctr,44,2.788],
 front:[[0,.071,.53],face,48,Math.PI],
 turn:[[-.415,.071,.485],face,36,Math.PI],
 flank:[[.519,.049,.147],face,41,Math.PI],
 iron:[[0,.014,.794],ctr,41,1.17,1],
 seal:[[.401,.112,.614],ctr,43,Math.PI,1],
 back:[[.111,.103,-.608],ctr,38,Math.PI],
 low:[[-.178,-.325,.462],face,46,Math.PI],
 rose:[[-.417,.619,.962],[-.55,.691,0],46,Math.PI],
 cloud:[[-.883,-.673,1.189],[-.55,-.642,0],47,Math.PI]
}
if(args.includes('--orbit'))for(let i=0;i<30;i++){
 const a=i*Math.PI/15
 shot['orbit'+i]=[[Math.sin(a)*.74,.053,.112+Math.cos(a)*.74],ctr,41,Math.PI,1]
}
require('./browser.cjs')(async p=>{
 console.log(await p.evaluate(()=>dev.stats))
 for(let [n,param] of Object.entries(shot)){
    const data=await p.evaluate(a=>dev.draw(a),param)
    fs.writeFileSync(dir+'/'+n+'.jpg',Buffer.from(data,'base64'))
 }
},{file,width:W,height:Math.round(W*9/16)})
