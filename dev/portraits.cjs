const fs=require('node:fs'),path=require('node:path')
const browser=require('../tests/browser.cjs')
const lab=process.argv.includes('--draft')
process.chdir(path.resolve(__dirname,'..'))
const widths=lab?[666,540]:[3840,2160]
const scenes=[
 ['JadeLotus',46.30,56,-82.15,8.436,-53.36,-86,7.736,-55.316],
 ['LunarClock',73.39,47,95.62,26.361,-22.49,89.278,26.214,-30.38]
]
const full=[
 ['Yuchen',99.334,61],
 ['CloudGate',105.867,61],
]
const vertical=[
 ['jpg01',98.71,78],
 ['jpg02',99.21,81],
 ['jpg03',99.35,76,8.536,1.918,-11.71,0,.681,-.058],
 ['jpg04',99.28,67,10.593,1.67,-14.27,0,.319,-.328],
 ['jpg05',98.929,81,1.29,-1.491,-12.271,0,.192,-1.016],
 ['jpg06',99.353,73,9.489,-1.036,-12.057,0,.755,-.545],
 ['jpg07',105.89,76],
 ['jpg08',106.427,74],
 ['jpg09',106.623,74],
 ['jpg10',103.893,78],
 ['jpg11',106.28,80,-10.6,2.72,-12.09,.18,.466,1.291],
 ['jpg12',106.341,73,11.226,2.24,-12.451,0,.585,1.801]
]
const folder=lab?'work/stills':'production/Art'
fs.mkdirSync(folder,{recursive:true})
require('../tests/browser.cjs')(async p=>{
 const draw=async([name,t,fov,...coords],portrait,worldSpace=false)=>{
   const width=widths[+portrait],height=portrait?Math.round(width*16/9):Math.round(width*9/16)
   const data=await p.evaluate(({width,height,t,fov,coords,worldSpace})=>{
     const {j,w}=dev,{eye,renderer}=w
     if(renderer.domElement.width!==width||renderer.domElement.height!==height){
       renderer.setPixelRatio(1);renderer.setSize(width,height,false)
     }
     eye.aspect=width/height;eye.fov=fov;eye.updateProjectionMatrix()
     w.portrait=true;w.arm=0
     dev.go(t)
     if(worldSpace)dev.look(...coords,t)
     else if(coords.length){
       const {head}=w.dragonProps
       head.updateMatrixWorld(true)
       const at=i=>head.localToWorld(j.pos.clone().set(...coords.slice(i,i+3))).toArray()
       dev.look(...at(0),...at(3),t)
     }
     return renderer.domElement.toDataURL('image/jpeg',.983).split(',')[1]
   },{width,height,t,fov,coords,worldSpace})
   fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(data,'base64'))
   console.log(name,width,height)
 }
 if(lab){
   for(const item of [...vertical].sort((a,b)=>a[1]-b[1]))await draw(item,true)
 }else{
   for(let item of scenes)await draw(item,false,true)
   if(process.argv.includes('--courts'))return
   for(let item of full)await draw(item,false)
   await draw(['Portrait',...vertical[10].slice(1)],true)
 }
},{width:1200,height:675})
