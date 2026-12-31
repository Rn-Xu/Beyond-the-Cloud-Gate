'use strict'
// Rebuild 回星帖.html from the verified kit. The index lists the original
// frame files. GLBs are embedded losslessly to work offline without fetch.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),assert=require('node:assert/strict')
const z=require('node:zlib'),sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
process.chdir(path.resolve(__dirname,'..'))
const draft=process.argv.includes('--draft'),at=process.argv.indexOf('--kit')
const kit=path.resolve(draft?'work/preview':at<0?'production':process.argv[at+1])
const dir=path.resolve(draft?'production/Axis':path.join(kit,'Axis'))
const read=f=>fs.readFileSync(f,'utf8').replace(/^\ufeff/,'')
const json=f=>JSON.parse(read(f))
const {sites,coin,craft,seals}=require('./panels35.cjs')
const audit=json(draft?path.join(kit,'draft.json'):path.join(dir,'同机位核对.json'))
const {records}=json(path.join(dir,'模型记录.json'))
const banks=[]
const ui={sites:[coin,...sites],check:audit.counts,craft,layouts:{},entries:{},draft,games:draft?'../../production/index.html':'叩天门.html',
   files:draft?'../../production/Axis/':'Axis/',gallery:draft?'../../production/Cabinet.html':'万象阁.html',marks:require('../tests/stargifts35.cjs').map(t=>t.mark)}
for(let {id,edition,total,animation,name,sha256,bytes,validation} of records){
   assert(craft[id]&&!validation.warnings&&!validation.errors)
   const b=fs.readFileSync(path.join(dir,name))
   assert.equal(b.length,bytes)
   assert.equal(sha(b),sha256)
   const key=name.slice(0,-4)
   ui.entries[key]={id,total,name,edition,bytes,duration:animation[0]?.seconds||0}
   banks.push('<script type="application/octet-stream" id="mesh'+key+'">'+z.gzipSync(b).toString('base64')+'</script>')
}
assert.equal(banks.length,2*Object.keys(craft).length)
for(let [key,{roots,inside,size,pairs,peak}] of Object.entries(audit.summary)){
   ui.layouts[key]={roots,inside,size,frames:pairs.map(q=>q.key),peak}
   assert.equal(peak,0,key)
}
if(!draft&&ui.layouts['Wick/Desk'])ui.sites.splice(1,0,require('./transit35.cjs').wick)
for(let {id,scenes} of ui.sites)for(let {key,model} of scenes){
   if(model)assert(craft[model],key)
   assert(draft||ui.layouts[id+'/Desk']?.frames.includes(key),id+' '+key)
}
const dims=draft?null:JSON.parse(read(path.join(dir,'行迹.json')))
if(dims)for(let clip of dims)assert(fs.statSync(path.join(kit,clip.src)).size>2e5)
ui.takes=dims||[{title:'五曜入剑',src:'../../../frame34/dist/叩天门-XR-3.0-五曜入剑-H34/五曜入剑.mp4',note:'内部排版检查 · H34',marks:[[0,'玉兔'],[43,'引星入剑'],[65.7,'落莲']]},
 {title:'双眼',src:'../../../frame34/dist/叩天门-XR-3.0-五曜入剑-H34/Chamber/御剑读卷.mp4',note:'内部排版检查 · H34',stereo:true,marks:[[0,'山门'],[19,'两眼']]}]
if(!draft){
   const folder='Records/Axis/Letter/'
   const a=json(path.join(kit,folder,'angles.json'))
   assert.equal(a.hashes[1],sha(fs.readFileSync('work/lab.html')))
   assert.equal(a.maxDelta,0)
   const frames=a.frames.map(q=>q.key)
   const titles={appear:'初见',wave:'振鳍',up:'抬首',dip:'额心',open:'离额',flick:'提笔',trace:'入夜',crest:'舒展',signal:'认星',close:'停笔',hand:'回落',drop:'合拢',air:'入金',fold:'归印',shine:'垂首',turn:'回身',nod:'颔首',fin:'收鳍',dancing:'转向',back:'靠岸',tail:'摆尾'}
   const captions=['在第七盏莲灯前送给游衡的那一笔，随它抬头离开额饰。', '等星印展开，注意最上方的金饰和它背后的景色。只在起笔时定下位置，之后转头不会带走这颗星。','微光沿原来的笔路走完，整颗星收回游衡的额心。', '游衡侧身靠岸。这时可以从渡口登上它的背脊。']
   ui.layouts['Letter/Desk']={roots:[folder+'before/',folder+'after/'],inside:[],size:[a.width,a.height],frames,peak:0}
   const scenes=a.frames.map(q=>{
       const k=q.key.replace(/Out$/,''),t=q.seconds
       const when=t<2.25?0:t<3.42?1:t<4.46?2:3
       const group=(q.returning?'长明洲':'南渡口')+'　'+['起笔','认星','归印','靠岸'][when]
       let title=(titles[k]||['引线','描金','收笔','靠岸'][when])+'  '+t.toFixed(2)+' 秒'
       let caption=when===1&&q.returning?'低头看时，星印在游衡左上方停一停。金丝在月光前显出暗琥珀色的边，收笔时会短暂掠过月面。':captions[when]
       return {key:q.key,group,title,caption}
   })
   const location=ui.sites.findIndex(s=>s.id==='Kun')
   ui.sites.splice(location+1,0,{id:'Letter',deck:'星鲲回信',lead:'signalOut',light:0,scenes})
}
const script=es.buildSync({entryPoints:['dev/axis35.js'],platform:'browser',format:'iife',target:'es2021',bundle:true,write:false,minify:true,
    legalComments:'none',charset:'utf8',define:{__DEBUG__:'false',__ATLAS35__:JSON.stringify(ui)}}).outputFiles[0].text
const html=read('dev/axis35.html').replace('/*CSS*/',()=>read('dev/axis35.css'))
   .replace('<!--DATA-->',()=>banks.join('\n')).replace('/*APP*/',()=>script.replace(/<\/script/gi,'<\\/script'))
   .replace('<!--LICENSE-->',()=>'<!--Three.js\n'+read('node_modules/three/LICENSE')+'\n-->')
assert(!/file:\/\/\/|[A-Z]:\\\\Users|[A-Z]:\\\\比赛集/i.test(html))
const dest=path.join(kit,'回星帖.html')
fs.writeFileSync(dest,html)
console.log(draft?'draft':'kit',audit.counts.pairs,'pairs',banks.length,'models',Buffer.byteLength(html),sha(html))
