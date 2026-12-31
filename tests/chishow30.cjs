const fs=require('fs'),es=require('esbuild')
const [name='chi',...args]=process.argv.slice(2),mobile=args.includes('--mobile'),W=+(process.env.W||1360)
const dir='work/review/'+name
fs.mkdirSync(dir,{recursive:true})
const code=`import {Batch,T,vec,PI} from './src/base'
import {kilnMaterial} from './src/roofsheen'
import {roofModel} from './src/rooffire'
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
 const kind=${+(process.env.KIND||0)},tier=${+(process.env.TIER||0)},height=[.46,.313,.164,.181,.192][kind],length=[1.32,1.11,.591,.615,.64][kind]
 if(kind===0){
    b.box(0x263746,0,-.162,-.663,.295,.292,1.56)
    b.box(0xc28a46,0,-.01,-.67,.31,.037,1.56)
    b.rod(0x305566,[0,.021,-1.44],[0,.021,0],.066,.066,0,10)
 }else{
    b.rod(0x274154,[0,-.122,-1.12],[0,-.122,kind===1?0:1.12],.131,.145,0,14)
    b.rod(0xcd8d48,[0,.014,-1.12],[0,.014,kind===1?0:1.12],.041,.042,0,12)
 }
 const n=b.faces
 const first=b.n
 b.add(roofModel(kind,${!args.includes('--raw')})[tier],0xffffff)
 const o=b.draw(p,kilnMaterial(w,false))
 o.geometry.computeBoundingBox()
 const stats={kind,tier,faces:(b.faces-n)/3,pos:o.geometry.boundingBox}
 const a=o.geometry
 window.dev={w,stats,draw([at,target,angle=34,rad=0,mask=0]){
   let r=rad
   const map=P=>P.map((e,i)=>e*length+(i===1?height:0))
   p.rotation.y=r;p.updateMatrixWorld(true)
   if(mask===1)a.setDrawRange(n,b.faces-n)
   else if(mask===2)a.setDrawRange(0,n)
   else a.setDrawRange(0,b.faces)
   scene.background=new T.Color(mask?0x525968:0x3b4247)
   eye.position.copy(p.localToWorld(vec(...map(at))))
   eye.lookAt(p.localToWorld(vec(...map(target))));eye.fov=angle;eye.updateProjectionMatrix()
   R.render(scene,eye)
   return R.domElement.toDataURL('image/jpeg',.987).split(',')[1]
 }}
}
main()`
const bundle=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.png':'dataurl','.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const file='work/probe/_chi.html'
fs.writeFileSync(file,'<body><script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const front=+process.env.KIND>0?1:-1,ctr=[0,0,0],turn=1.353
const shot={
   profile:[[1.685,0,.037],ctr,39,turn],
   sun:[[-1.642,.088,.224*front],ctr,39,-1.237],
   face:[[.53,.067,1.482*front],ctr,45,-1.483],
   turn:[[1.055,-.024,1.382*front],ctr,39,turn],
   open:[[.112,-.14,1.532*front],ctr,41,-1.41,1],
   low:[[.846,-.757,.751*front],[0,-.131,0],41,-1.482],
   rear:[[-.744,.163,-1.571*front],ctr,38,turn,1],
   sky:[[.658,1.495,.546*front],ctr,38,turn,.0],
   eye:[[.621,-.178,.458*front],[0,-.169,.172*front],32,1.644],
   scales:[[-.761,.199,-.293*front],[0,.074,-.183*front],32,-1.644],
   upper:[[1.103,.465,.226*front],[0,.214,.049],29,turn],
   smile:[[.309,-.153,.861*front],[0,-.264,.176*front],34,-1.437]
}
if(args.includes('--orbit'))for(let i=0;i<36;i++){
 const a=i*Math.PI/18
 shot['orbit'+i]=[[Math.sin(a)*1.62,.153,Math.cos(a)*1.62],ctr,38,Math.PI,1]
}
require('./browser.cjs')(async p=>{
 console.log(await p.evaluate(()=>dev.stats))
 for(let [n,param] of Object.entries(shot)){
    const data=await p.evaluate(a=>dev.draw(a),param)
    fs.writeFileSync(dir+'/'+n+'.jpg',Buffer.from(data,'base64'))
 }
},{file,width:W,height:Math.round(W*9/16)})
