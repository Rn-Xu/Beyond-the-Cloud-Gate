const fs=require('fs')
const views={
  peach:[-86,8.12,-44.8,0,.034],star:[89,23.9,-20,0,.173],sanctum:[27,9.9,-165.7,0,.089],palace:[30.9,36.42,-87.4,.265,.175],peaches:[-70,22,-33,-86,7,-54],stars:[74,33,-12,89,24,-30],swords:[44,19,-156,27,11,-176],home:[-.892,1.65,-2.032,.017,.034],open:[-.889,1.66,-3.04,.024,.041],air:[.63,3.818,-12.18,.211,.061],
  full:[9,12,-36,32,13,-91],gate:[32,13,-64,32,13,-91],thru:[32,13,-90,27,12,-176],
  summit:[29.574,34.65,-82.04,.265,.072],over:[47,46,-58,32,32,-91],out:[32,35,-82,0,3,1],
  back:[0,1.66,-2,0,2,10],front:[4,8,-26,0,0,0]
}
let sel=process.argv.slice(2)
if(!sel.length)sel=Object.keys(views)
require('./browser.cjs')(async p=>{
 for(let name of sel){
  let v=views[name]||name.split(',').map(Number)
  let t=Date.now()
  let a=await p.evaluate(v=>{let b=window.dev;b.w.flight=1;b.w.arm=v[1]>7?0:1;const stat=v.length<6?b.pose(...v,1.25):b.look(...v);return [stat,document.querySelector('#scene').toDataURL('image/jpeg',.95).split(',')[1]]},v)
  fs.writeFileSync('work/'+name+'.jpg',Buffer.from(a[1],'base64'))
  console.log(name,a[0]?.calls,a[0]?.triangles,Date.now()-t)
 }
},{width:parseInt(process.env.W||'1280'),height:parseInt(process.env.H||'720')})

