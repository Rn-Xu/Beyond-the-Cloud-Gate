const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const folder='production/Gallery'
fs.mkdirSync(folder,{recursive:true})
const stills={summon:1.36,pass:10.3,wake:14.61,catch:21.41,blade:24.97,roof:41.32,spring:43.8,lotus:45.81,leave:50.44,stars:69.62,twilight:71.73,palace:78,bell:90.6,dragon:99.36,home:105.89}
function updatePress(){
 const dest='.github/images'
 fs.mkdirSync(dest,{recursive:true})
 for(const [src,key] of [['pass','flight'],['ink','ink'],['dragon','dragon'],['lotus','lotus']]){
   const vista='work/rushes-v2/00420.jpg'
   const image=key==='flight'&&fs.existsSync(vista)?vista:folder+'/'+src+'.jpg'
   fs.copyFileSync(image,dest+'/remaster-'+key+'.jpg')
 }
}
if(process.argv.includes('--press-only')){
 updatePress()
 process.exit(0)
}
require('../tests/browser.cjs')(async p=>{
 const shot=async(name)=>p.screenshot({path:'production/'+name+'.jpg',quality:97})
 const canvas=async(name)=>{
  const data=await p.evaluate(()=>document.querySelector('#scene').toDataURL('image/jpeg',.97).split(',')[1])
  fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(data,'base64'))
 }
 await p.waitForTimeout(602)
 const coverCSS=await p.addStyleTag({content:`
  #top,.startline,#tour,#load{display:none!important}
  #intro{bottom:10.7%;left:6.22vw}
  .kicker {font-size:23px;gap:15px;letter-spacing:.22em}
  .kicker svg{width:46px;height:46px}
  h1 {margin-top:9px;margin-bottom:10px}
  h1 svg{width:29vw}
  .latin{font-size:21px;letter-spacing:.354em}
  body[data-mode=title] #shade{background:radial-gradient(ellipse 59% 65% at 10% 92%,#091d2bdd,#101f30a0 36%,#170f2422 69%,transparent 80%),linear-gradient(0deg,#1422334c,transparent 21%)}
 `})
 await p.evaluate(()=>{dev.advance(.69)})
 await p.waitForTimeout(431)
 await shot('Cover')
 await coverCSS.evaluate(el=>el.remove())
 await p.evaluate(()=>{dev.j.start('play');dev.draw()})
 await canvas('dawn')
 await p.evaluate(()=>{dev.w.sky.set(true,0);dev.pose(-.892,1.65,-2.032,.017,.034,5,0,0)})
 await canvas('night')
 await p.evaluate(()=>{
  dev.w.sky.set(false,0)
  dev.pose(-86,8.12,-44.8,0,.034,8,0,0)
  const ink=dev.w.ink
  for(let i=0;i<=126;i++){
   const k=i/126,x=392+1116*k,y=521+Math.sin((k-.051)*Math.PI*2)*193
   ink.screen(x,y,i===0)
  }
  ink.end();dev.advance(.454)
 })
 await canvas('ink')
 for(let [name,time] of Object.entries(stills)){
  const src='work/rushes-v2/'+String(Math.round(60*time)).padStart(5,'0')+'.jpg'
  if(fs.existsSync(src))fs.copyFileSync(src,folder+'/'+name+'.jpg')
  else{await p.evaluate(t=>{dev.go(t)},time);await canvas(name)}
 }
 if(process.argv.includes('--press'))updatePress()
 console.log('Captured 1920 x 1080 cover and gallery')
},{width:1920,height:1080})

