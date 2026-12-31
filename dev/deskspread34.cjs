// Rebuild the standalone, offline study page. --kit <unpacked parent> uses
// original camera exports from the full kit. No web server or CDN required.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),es=require('esbuild')
const assert=require('node:assert/strict'),base=path.resolve(__dirname,'..')
const key=process.argv.indexOf('--kit'),out=key<0?path.join(base,'production'):path.resolve(process.argv[key+1]||'.')
const area=path.join(out,'Chamber'),data=require('./chamberkeys34.cjs'),models={}
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const manifest=JSON.parse(fs.readFileSync(path.join(area,'模型记录.json'),'utf8'))
for(let q of manifest.records){
 const bytes=fs.readFileSync(path.join(area,q.file))
 assert.equal(q.sha256,sha(bytes));assert(!q.validation.errors&&!q.validation.warnings)
 models[q.file.slice(0,-4)]=bytes.toString('base64')
}
assert.equal(Object.keys(models).length,6)
data.dims={Desk:{width:1920,height:1080},Stereo:{width:2016,height:1104},Portrait:{width:393,height:852}}
data.close={}
for(let [suffix,platform] of [['','Desk'],['m','Portrait'],['x','Stereo']]){
   const load=v=>JSON.parse(fs.readFileSync(path.join(out,'Records','Chamber','silk'+v+suffix+'34.json'),'utf8'))
   const a=load('Old'),b=load('N')
   assert.equal(b.info.w,data.dims[platform].width);assert.equal(b.info.h,data.dims[platform].height)
   data.close[platform]=Object.keys(a.poses).filter(k=>a.poses[k].hit||b.poses[k].hit)
}
let n=0
function verify(s){
 const p=path.join(area,s+'.jpg')
 assert(fs.existsSync(p)&&fs.statSync(p).size>8192,p);n++
}
const {rate,events,frames}=JSON.parse(fs.readFileSync(path.join(area,'Ride','take.json'),'utf8'))
assert(fs.statSync(path.join(area,'御剑读卷.mp4')).size>6e6&&events.length>12&&frames>740&&rate===30)
verify('Ride/film')
data.take={rate,events,frames}
const shots=data.views.map(q=>q[0])
for(let tag of ['jade','smoke'])for(let i=0;i<12;i++)shots.push(tag+'Turn'+i)
for(let time of ['','Day']){
 for(let k of shots)for(let platform of Object.keys(data.dims))for(let stage of ['H33','H34'])verify(stage+'/'+platform+'/'+k+time)
 for(let m of [0,1,3,7,15])for(let k=0;k<data.seconds.length;k++)verify('Paper/leaf'+m+'p'+k+time)
}
for(let [k] of data.trip)verify('Trip/'+k)
for(let [k] of data.journey)verify('Ride/'+k)
for(let [k] of data.walk)for(let d of ['Walk','Touch'])verify(d+'/'+k)
const read=ext=>fs.readFileSync(path.join(__dirname,'deskspread34.'+ext),'utf8')
const js=es.buildSync({entryPoints:[path.join(__dirname,'deskspread34.js')],format:'iife',platform:'browser',bundle:true,write:false,minify:true,
 define:{__DETAILS__:JSON.stringify(data),__ASSETS__:JSON.stringify(models)}}).outputFiles[0].text
const html=read('html').replace('/*STYLE*/',()=>read('css')).replace('/*SCRIPT*/',()=>js)
assert.equal(html.split('</script>').length,2)
const dest=path.join(out,'案上乾坤.html')
fs.writeFileSync(dest,html)
console.log(n,'frames plus 6 inline GLBs',html.length,sha(html))
