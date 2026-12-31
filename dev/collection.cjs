// Preserve the original WebGL/WebXR frames byte-for-byte. The resized
// contact sheet images are used only in the navigation strip.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const frames=require('./frames.cjs'),dir='work/remaster',out='production/Edition'
fs.mkdirSync(out+'/Gallery/thumbs',{recursive:true})
const parity=JSON.parse(fs.readFileSync(dir+'/parity.json'))
assert.equal(parity.length,frames.length)
const sources=[]
for(const [i,p] of frames.entries()){
 const kind=p.xr?'xr':'view'
 assert.equal(p.id,parity[i].name)
 assert.equal(kind,parity[i].kind)
 p.key=kind+'-'+p.id
 for(const v of ['20','21']){
   const part=kind+v+'/'+p.id+'.jpg',src=dir+'/'+part
   fs.mkdirSync(out+'/Gallery/'+kind+v,{recursive:true})
   fs.copyFileSync(src,out+'/Gallery/'+part)
   if(v==='21')sources.push(fs.readFileSync(src))
 }
 p.thumb='Gallery/thumbs/'+String(i+1).padStart(2,'0')+'.jpg'
}
cp.execFileSync(require('@ffmpeg-installer/ffmpeg').path,['-hide_banner','-v','error','-y','-f','image2pipe','-framerate','1','-vcodec','mjpeg','-i','pipe:0','-vf','scale=320:180:flags=lanczos','-q:v','3',out+'/Gallery/thumbs/%02d.jpg'],{input:Buffer.concat(sources)})
assert(frames.every(p=>fs.statSync(out+'/'+p.thumb).size>500))
fs.mkdirSync(out+'/Gallery/art',{recursive:true})
for(const name of ['CloudGate','Yuchen','JadeLotus','LunarClock','Portrait']){
  cp.execFileSync(require('@ffmpeg-installer/ffmpeg').path,['-v','error','-y','-i','production/Art/'+name+'.jpg','-vf',name==='Portrait'?'scale=576:1024:flags=lanczos':'scale=896:504:flags=lanczos','-q:v','2',out+'/Gallery/art/'+name+'.jpg'])
}
fs.mkdirSync(out+'/Gallery/probe',{recursive:true})
for(const pose of ['hero','front','profile','rear'])for(const pass of ['noWake','noFine']){
   const name=pose+'-'+pass+'.jpg'
   fs.copyFileSync(dir+'/isolate/'+name,out+'/Gallery/probe/'+name)
}
const page=(src,outName)=>{
 const template=fs.readFileSync('dev/'+src+'.html','utf8')
 const title=fs.readFileSync('src/page.html','utf8').match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0]
 const body=template.replace('/*FRAMES*/',()=>JSON.stringify(frames)).replace('<!--TITLE-->',()=>title)
 fs.writeFileSync(out+'/'+outName+'.html',body)
}
page('album','同机位对照')
page('foyer','先看这里')
console.log('Verified',frames.length,'pairs and thumbnails in',out)
