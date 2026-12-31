// Fixed inspection of the granite and cloud bed. camera and time locked.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const label=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'stone'
const dir='work/review/'+label,mobile=process.argv.includes('--mobile')
fs.mkdirSync(dir,{recursive:true})
// Poses below standing height inspect the mesh. block refers to standing
// capsule clearance at that pose. Walkable summits are tested by ridge30.
const scenes=[
 ['rootbed',[-101.817,26.972,48.047],[-102,26.107,46]],['trunk',[-103.503,26.493,45.139],[-101.99,26.267,46.123]],
 ['bark',[-101.41,26.429,45.065],[-102.142,25.945,46.43]],['bough',[-103.323,27.901,49.54],[-102,27.717,46]],
 ['saddle',[-39.159,4.897,66.589],[-39,4.065,69]],['hollow',[-40.617,4.486,69.271],[-39.193,3.908,69]],['pavilion',[-41.697,5.871,71.11],[-39.61,5.343,68.084]],
 ['needle',[-39.972,6.546,67.134],[-39,5.641,69]],['cliff',[-42.518,11.33,79.569],[-39,4.11,69]],['tall',[-148.511,27.32,-72.661],[-154,24.31,-76]],
 ['approach',[-103.382,35.141,109.513],[-102.129,16.51,46.117]],['knoll',[-86.697,23.397,55.317],[-101.8,23.784,45.881]],
 ['tarn',[-80.41,11.711,18.567],[-113.78,2.731,-24.614]],['windgap',[-136.753,28.154,-49.375],[-153.98,25.104,-75.641]],
 ['lower',[-111.651,28.213,122.018],[-102.78,5.531,46]],
 ['fins',[-111.651,25.79,120.991],[-104.411,17.89,107.079]],
 ['roots',[-111.651,25.79,120.991],[-102,-18.041,46]],['crags',[-82.07,29.39,97.18],[-102,-8.197,46]],
 ['rim',[-111.651,25.79,120.991],[-102,-16.46,46],1],['shade',[-128.127,33,83.769],[-102,-5.931,46]],
 ['fly',[-98.78,54.7,80.71],[-102,-1.65,46]],['stone',[-74.5,31.113,83],[-39,-13.87,69]],
 ['ravine',[-62.58,37.531,53.301],[-39,-16.14,69]],['shelf',[-83.95,2.72,29.4],[-102,-13.28,46]],
 ['pass',[-94.17,27.6,70.721],[-102,21.9,46]],['view',[-93.09,36.3,64.353],[-102,24.42,46]],
 ['across',[-104,29,115],[-39,-9,69]],['apron',[-70,29,110],[-39,-12,69]],['deeper',[-61,2.32,88],[-38,-11,69]],
 ['shoulder',[-52,6.83,82],[-39,1.6,69]],['summit',[-31,8.521,58],[-39,3.32,69]],['loft',[-94,37,77],[-102,19.8,46]],
 ['shroud',[-114.55,42.9,38.86],[-102,19.21,46]],['basin',[-72,29,84],[-102,12.7,46]],['ridge',[-141.5,42.653,5],[-146,16.77,-76]],
 ['gate',[-84,27.739,112.375],[-84,27.739,88]],['brow',[-84,31.764,72],[-84,34.58,18.8]],['moon',[-70.29,30,109.25],[-39,3.721,69],1],
 ['blue',[-84,27.739,112.375],[-84,27.739,88],1],['low',[-56,-15,101],[-41,-23.93,73]],
 ['north',[44,20.692,15],[70,4.218,-20]],['white',[71.035,33,-103],[120,17,-149]],['spark',[54.229,69.662,-113],[43.596,19.341,-151]],
 ['bell',[49.75,19,-45.3],[100,7.69,-124]],['atoll',[90.379,48.793,32.29],[115.5,6,37.08]],['edge',[136.5,26.7,-2.9],[98.237,8.32,26.26]]
]
require('./browser.cjs')(async p=>{
 const frames={}
 await p.evaluate(()=>{
    const {w,j,draw}=dev
    j.start('play')
    w.sky.set(false,0)
    j.dock=-1;j.motion='';j.fly=false;j.flight=j.arm=0
    draw()
 })
 for(const [name,pos,target,night=0] of (process.argv.includes('--canopy')?scenes.slice(0,15):scenes)){
    const [state,image]=await p.evaluate(({name,pos,target,night})=>{
       const {w,T,pose,j,blocked}=dev
       const t=11.4,[x,y,z]=pos,[a,b,c]=target
       w.sky.set(!!night,0)
       const stat=pose(x,y,z,Math.atan2(a-x,z-c),Math.atan2(b-y,Math.hypot(x-a,z-c)),t,0,0)
       const raw=w.renderer.domElement.toDataURL('image/jpeg',.969).split(',')[1]
       const probes=[]
       {
         const cast=new T.Raycaster(),uv=new T.Vector2(),list=w.ridgeDepth.map(q=>q.peak)
         for(let m=0;m<12;m++){
            cast.setFromCamera(uv.set(0,.916-m/6),w.eye)
            const q=cast.intersectObjects(list,false)[0]
            probes.push(q?[q.object.name,q.faceIndex,...q.point.toArray().map(x=>+x.toFixed(2))]:null)
         }
       }
       return [{eye:w.eye.position.toArray(),target,night,t,probes,dark:w.dark.value,steps:j.t,block:!!blocked(w,x,y,z,true),gl:w.renderer.getContext().getError(),triangles:stat.triangles},raw]
    },{name,pos,target,night})
    assert(!state.gl&&state.night===Math.round(state.dark))
    fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(image,'base64'))
    frames[name]=state
    console.log(name,state.block,state.triangles,state.probes[5])
 }
 fs.writeFileSync(dir+'/poses.json',JSON.stringify(frames,null,1))
},{width:mobile?756:1920,height:mobile?1088:1080,mobile})
