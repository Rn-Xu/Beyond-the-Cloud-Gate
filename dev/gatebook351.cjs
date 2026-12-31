'use strict'
// Two actual accepted strokes exported from the public entry, same session.
// No player history is read from the visitor's browser.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const root=path.resolve(process.argv[2]||'dist/叩天门-XR-3.0-五曜入剑-H35.1')
const archive='叩天门-XR-3.0-五曜入剑-H35/'
const load=n=>fs.readFileSync(path.join(root,n))
const hex=b=>crypto.createHash('sha256').update(b).digest('hex')
const data=JSON.parse(load('Records/Axis/Walk/story.json'))
assert(!data.rehearsal&&!data.mobile&&data.complete&&data.gifted&&data.foot)
assert.deepEqual(data.entry.slice(0,2),['undefined',null])
assert.equal(data.sha,hex(load('叩天门.html')))
assert(data.templates.length===2&&data.states.at(-1).marks.includes('return-kun'))
const {gift,star}=data.promise
assert.notDeepEqual(gift,star)
const trace=q=>{
 assert(q.length===49&&q.every(t=>t.length===2&&t.every(n=>Number.isInteger(n)&&n>=0&&n<256)))
 return 'M'+q.map(t=>t.join(' ')).join('L')
}
let page=fs.readFileSync('dev/welcome35.html','utf8').replace('@MARKGIFT@',trace(gift)).replace('@MARKBLADE@',trace(star))
assert.equal(page.split('@STEPJSON@').length,2)
page=page.replace('@STEPJSON@',()=>require('./steps35.cjs')(root))
// Keep the new game and the new unpacked route here. Historic art plates,
// offline viewers, recorded films and galleries stay in the H35 archive.
const sameFolder=new Set(['叩天门.html','Kun.jpg','Start.html','README.md','来源说明.txt','Source.zip','Web.zip','循星实测.html'])
const sub=(a,b)=>{assert.equal(page.split(a).length,2,a);page=page.replace(a,()=>b)}
sub('3.0 · H35','3.0 · H35.1')
sub('H35　 /　 A STAR REMEMBERED','H35.1　 /　 A STAR REMEMBERED')
sub('Chinese H35 desktop','Chinese H35.1 desktop')
sub('取自 H35 正式网页','取自 H35.1 正式网页')
sub('Choose where to begin the H35 playthrough.','Play a chapter from the original H35 film.')
sub('点一幅实景，从这一刻看 H35 里的五曜入剑。','点选镜头，从这里看原版 H35 的御剑旅程。')
sub('class="fieldlink aux" href="独显实测.html" data-en="Simulated XR ↗">双眼模拟 ↗','class="fieldlink aux" href="循星实测.html" data-en="Field notes ↗">循星实测 ↗')
sub('<a href="独显实测.html" data-en="H35 tests">H35 实测</a>','<a href="循星实测.html" data-en="H35.1 tests">H35.1 实测</a><a href="独显实测.html" data-en="H35 archive">H35 存档</a>')
sub('实时回调、双眼模拟和重启存档见 H35 实测。','游戏和步行导览为 H35.1。历史画册与短片收入 H35 存档。双眼和触控用电脑模拟，实体设备待测。')
sub('Its 30 fps is the export rate.','The H35 film was exported at 30 fps. The game and walking tour are H35.1. Stereo and touch were simulated on a PC.')
page=page.replace(/(src|href)="([^"#]+)(#[^"]*)?"/g,(all,attr,f,frag)=>sameFolder.has(f)||f.startsWith('Records/Axis/Circuit/')?all:attr+'="'+archive+f+(frag||'')+'"')
for(const key of ['五曜入剑.mp4','盏中山河.mp4']){
   sub("'"+key+"'","'"+archive+key+"'")
   assert(fs.statSync(path.join(root,archive,key)).size>0)
}
const links=new Set([...page.matchAll(/(?:src|href)="([^"#]+)(?:#[^"]*)?"/g)].map(m=>m[1]))
// Resolve the two linked local documents together before anything is written.
// --check always reads the real files on disk, including the companion page.
const together=process.argv.includes('--pair')
assert(!together||!process.argv.includes('--check'))
const field='循星实测.html'
const paired=together?require('./field351.cjs')(root,false,page):null
if(together)assert(links.has(field)&&paired.includes('href="先看这里.html"'))
for(const file of links){
 assert(!/:|\\|\.\./.test(file),file)
 if(together&&file===field)assert(Buffer.byteLength(paired)>0)
 else assert(fs.statSync(path.join(root,file)).size>0,file)
}
assert(!/@MARK|[CD]:\\|file:\/\/\//i.test(page))
const result=path.resolve(root,'先看这里.html')
if(process.argv.includes('--check'))assert.equal(hex(load('先看这里.html')),hex(page))
else{
   if(together){
     assert(!fs.existsSync(result)&&!fs.existsSync(path.join(root,field)))
     fs.writeFileSync(path.join(root,field),paired,{flag:'wx'})
   }
   fs.writeFileSync(result,page,{flag:'wx'})
}
console.log(links.size,'direct links',Buffer.byteLength(page),hex(page))
