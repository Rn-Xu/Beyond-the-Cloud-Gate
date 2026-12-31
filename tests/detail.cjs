// Consistent photographic viewpoints for geometry reviews. Uses the local debug build only.
const fs=require('node:fs'),path=require('node:path')
const output=process.env.REVIEW||'work/remaster/new',file=process.env.REVIEW_BUILD||'work/lab.html'
const views={
 entry:[-.892,1.65,-2.032,-.164,3.108,-45],
 court:[.553,1.741,1.31,-2.163,2.52,8.789],
 chime:[-1.37,1.98,-3.72,-2.45,2.47,-5.311],
 sight:[4.45,2.98,-9.922,-1.87,1.72,1],
 skydoor:[12,10.31,-41,32.6,18.8,-90],
 ring:[27,13.23,-73.81,25.3,17.64,-85],
 passage:[33.7,14.2,-88.73,36,13,-101],
 side:[-27,32,-92,3,19,-98],
 island:[44,20,-156,27,11,-176],
 water:[-81.38,7.481,-48.177,-82.16,6.11,-51.622],
 steps:[-88.62,7.32,-49.6,-87.493,6.81,-52.417],
 array:[27,10.18,-170.62,27,11.53,-176],
 temple:[34.03,10.34,-177.812,34.924,10.274,-173.017],
 forest:[-70.72,13.104,-51.644,-86,7.92,-55.316],
 bridge:[-86,8.11,-44.34,-86,8.293,-55.316],
 flower:[-84.038,8.313,-53.65,-86,7.471,-55.316],
 lamp:[-91,8.25,-57.711,-89,9.154,-64.42],
 rafters:[-76.53,8.14,-55.353,-73.198,9.514,-56.59],
 lake:[-90.2,6.995,-50.34,-89,6.287,-53.26],
 sky:[88.66,24.14,-20.369,89,26.24,-30.7],
 pearl:[87.1,26.45,-26.56,89,26.26,-30.73],
 stars:[82.15,25.07,-35.86,83,26.1,-39],
 palace:[29.574,34.65,-82.04,32,37.439,-92.811],
 hall:[31.257,36.37,-88.546,32.59,37.616,-93.11],
 bronze:[30.05,37.43,-90.808,32.461,37.568,-93.039],
 doors:[37.837,36.51,-93.472,35,36.71,-101],
 porch:{t:40.817,fov:61},dragonEye:{t:99.561,fov:32},glance:{t:99.3,fov:39},
 mail:{t:101.3,fov:31},swordClose:{t:21.526,fov:40.7},eaves:{t:41.103,fov:55},
 home:0.9,flight:7.005,wing:14.47,sword:21.57,hide:24.775,grove:42.595,lotus:45.86,star:70.361,dusk:80.24,bell:91.37,divine:98.9,dragon:99.561,coil:103.31,high:105.168
}
const args=process.argv.slice(2),sel=args.length?args:Object.keys(views)
fs.mkdirSync(output,{recursive:true})
require('./browser.cjs')(async p=>{
 const stats=await p.evaluate(()=>{
   const {w}=dev,meshTotals={},geometry=new Set()
   w.scene.traverse(o=>{
    if(!o.isMesh||geometry.has(o.geometry))return
    geometry.add(o.geometry)
    let id=o;while(id.parent&&id.parent!==w.scene)id=id.parent
    const name=id.name||'other',g=o.geometry
    const a=meshTotals[name]??={tris:0,draws:0}
    a.tris+=(g.index?.count||g.attributes.position.count)/3;a.draws++
   })
   return {meshTotals,blocks:w.blocks.length,grids:w.collision?.stats,heap:performance.memory?.usedJSHeapSize}
 })
 console.log(stats)
 if(!process.argv.includes('stats'))for(const name of sel){
   if(!Object.hasOwn(views,name))throw new Error('Unknown view '+name)
   const [base64,draws,faces]=await p.evaluate(v=>{
     const {w,j}=dev
     let stat
     w.eye.fov=v.fov||61;w.eye.updateProjectionMatrix()
     if(typeof v==='number'||v.t!==undefined){
       w.portrait=false
       stat=dev.go(v.t??v)
     }else{
       j.resetEvents();j.start('play');w.portrait=true
       w.arm=w.flight=0
       stat=dev.look(...v,12.41)
     }
     return [document.querySelector('#scene').toDataURL('image/jpeg',.973).split(',')[1],stat?.calls,stat?.triangles]
   },views[name])
   fs.writeFileSync(path.join(output,name+'.jpg'),Buffer.from(base64,'base64'))
   console.log(name,draws,faces)
 }
 fs.writeFileSync(path.join(output,'scene.json'),JSON.stringify(stats,null,2))
},{file,width:Number(process.env.W||1280),height:Number(process.env.H||720)})
