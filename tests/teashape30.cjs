// Inspect the tea geometry independently of the game. Used for normals,
// seam, material and fit inspection before photographing it in place.
const esbuild=require('esbuild'),{chromium}=require('playwright'),fs=require('fs'),path=require('path')
const compact=process.argv.includes('--mobile'),label=process.argv.find(x=>x.startsWith('--label='))?.slice(8)||'studyPot'
const out='work/review/'+label
fs.mkdirSync(out,{recursive:true})
const js=esbuild.buildSync({stdin:{contents:`
import {T,Batch,vec} from './src/base'
import {springPot,nozzle} from './src/springpot'
const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1024,802)
document.body.appendChild(renderer.domElement)
const camera=new T.PerspectiveCamera(34,1024/802,.002,6)
scene.background=new T.Color(0x182831)
const b=new Batch();b.compact=${compact};springPot(b)
const o=b.draw(scene,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x292724,shininess:53}))
const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.index.array
g.computeBoundingBox()
const errors={degenerate:0,invalid:0,flips:0,peak:1,parts:{}}
const tri=new T.Triangle(),ctr=vec(),avg=vec(),r=vec()
let component=0
for(let i=0;i<I.length;i+=3){
 while(b.starts[component+1]!==undefined&&I[i]>=b.starts[component+1])component++
 tri.a.fromBufferAttribute(P,I[i]);tri.b.fromBufferAttribute(P,I[i+1]);tri.c.fromBufferAttribute(P,I[i+2])
 const n=tri.getNormal(ctr)
 avg.set(0,0,0)
 for(let j=0;j<3;j++)avg.add(r.fromBufferAttribute(N,I[i+j]))
 const s=n.dot(avg.normalize())
 if(tri.getArea()<1e-10)errors.degenerate++
 if(!Number.isFinite(s))errors.invalid++
 if(s<0){errors.flips++;errors.parts[component]=(errors.parts[component]||0)+1}
 errors.peak=Math.min(s,errors.peak)
}
const aperture=[]
const {x,y,phi}=nozzle
for(let i=-9;i<=9;i++){
 const c=vec(x-i*.001*Math.sin(phi),y+i*.001*Math.cos(phi),0),d=vec(-Math.cos(phi),-Math.sin(phi),0)
 const ray=new T.Raycaster(c.clone().addScaledVector(d,-.025),d,0,.2)
 aperture.push(Math.round(1e5*(ray.intersectObject(o)[0]?.distance-.025))/100)
}
scene.add(new T.HemisphereLight(0xc0eaff,0xf6bfa1,1.68))
for(let [p,c,f] of [[[-2,4,4],0xffedcf,2.374],[[2,1,-3],0xbbe1f1,1.843]]){
  const l=new T.DirectionalLight(c,f);l.position.set(...p);scene.add(l)
}
window.results={errors,box:g.boundingBox,verts:P.count,faces:I.length/3,aperture}
window.photo=(eye,target,kind)=>{
 camera.position.set(...eye);camera.lookAt(...target)
 if(kind===1)o.material=new T.MeshNormalMaterial({side:T.DoubleSide})
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1]
}
`,resolveDir:process.cwd()},define:{__DEBUG__:'true'},bundle:true,write:false}).outputFiles[0].text
const file='work/probe/shadow-pot.html'
fs.writeFileSync(file,'<body><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>')
;(async()=>{
 const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader'],headless:true})
 try{
    const p=await browser.newPage()
    p.on('pageerror',e=>console.error(e.message))
    await p.goto(require('url').pathToFileURL(path.resolve(file)).href)
    const result=await p.evaluate(()=>results)
    console.log(JSON.stringify(result))
    for(let [id,o,at,kind] of [
       ['front',[-.17,.283,.677],[-.017,.128,0]],
       ['left',[-.572,.29,-.273],[-.06,.129,0]],
       ['handle',[.413,.267,.184],[.113,.126,0]],
       ['underside',[-.063,-.416,.485],[-.009,.126,0]],
       ['nozzle',[-.481,.261,.029],[-.228,.174,0]],
       ['bud',[.029,.321,.179],[0,.223,0]],
       ['inside',[-.319,.218,.116],[-.242,.18,0]],
       ['normals',[-.018,.172,.671],[-.017,.123,0],1]
    ]){
       const photo=await p.evaluate(v=>window.photo(...v),[o,at,kind])
       fs.writeFileSync(out+'/'+id+'.jpg',Buffer.from(photo,'base64'))
    }
    if(process.argv.includes('--check')){
       const assert=require('node:assert/strict')
       assert.equal(result.errors.degenerate+result.errors.invalid+result.errors.flips,0)
       assert.ok(Math.min(...result.aperture)>23)
    }
 }finally{await browser.close()}
})()
