'use strict'
// Two actual accepted strokes exported from the public entry, same session.
// No player history is read from the visitor's browser.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const root=path.resolve(process.argv[2]||'dist/叩天门-XR-3.0-五曜入剑-H35.2')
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
for(const key of ['五曜入剑.mp4','盏中山河.mp4'])sub("'"+key+"'","'"+archive+key+"'")
page=require('./visit351.cjs').pageForTrip(page)
page=page.replaceAll('H35.1','H35.2')
sub('let english=false,',"let english=new URLSearchParams(location.search).get('lang')==='en',")
sub('Our test PC took about 40 seconds to load. At the title, press Enter for the market or Space for the manor.','Allow time for the scene to load. Press Enter for the market or Space for the manor.')
sub('测试机建景约 40 秒。','首次建景需要一点时间。')
sub('data-en="Controls ↗">操作手册 ↗</a>','data-en="Controls ↗">操作手册 ↗</a>　<a href="五曜留影.html#Pear" data-en="3D ↗">看模型 ↗</a>')
sub('<section class="meadow" id="world">',"<section class=\"wrap tower\" id=\"lantern\">\n <a class=\"look\" href=\"五曜留影.html\"><img src=\"Records/Axis/Pear/Desktop/After/front.jpg\" alt=\"木辐下的雪梨灯\" data-alt=\"The new silk lantern and its mounting\" loading=\"lazy\"><span data-en=\"Slide between the two rooms\">拖动看同机位新旧两景</span></a>\n <div>\n   <small>H35.2　 /　 UNDER THE PEAR BLOSSOMS</small>\n   <h2 data-en=\"A lamp in the hollow tree\">树屋里的一盏灯</h2>\n   <p data-en=\"Press J, choose Visit Stagwood, and step through the arch. Look up to see how the two rings meet the timber wheel. The lantern on the turntable comes apart in five sections, from its mount to the last strands of silk.\">按 J 选「去鹿鸣涧」，穿过树洞，抬头看灯环如何扣进十二瓣灯座。走近一点，绢面上的叶脉会顺着折起的中棱转弯。展台上的灯可以拆成五组，单看灯座、铜箍和垂下的穗子。</p>\n   <div class=\"chapters\">\n    <a href=\"五曜留影.html#Pear\"><img src=\"Records/Axis/Pear/Desktop/After/under.jpg\" alt=\"\" loading=\"lazy\"><span data-en=\"Inspect in 3D\">拆看三维</span></a>\n    <a href=\"循星实测.html\"><div class=\"orb\"><img src=\"Records/Axis/Blade/Return/After/at83.jpg\" alt=\"\" loading=\"lazy\"></div><span data-en=\"Blade in motion\">双眼逐帧</span></a>\n    <a href=\"五曜留影.html#dawn\"><img src=\"Records/Axis/Light/Desktop/after-dawn.jpg\" alt=\"\" loading=\"lazy\"><span data-en=\"Above the clouds\">云海留影</span></a>\n   </div>\n </div>\n</section>"+'\n<section class="meadow" id="world">')
sub('<a href="#memory" data-en="Reunion">回星帖</a>','<a href="#memory" data-en="Reunion">回星帖</a><a class="hide-mid" href="#lantern" data-en="The lamp">雪梨灯</a>')
sub('href="Gallery/Journey/wood.jpg"','href="五曜留影.html#entrance"')
sub('data-en="Tree house">看树屋原图','data-en="Tree house">进树屋看灯')
sub('href="Axis/H35/Seal/Desk/detailUi.jpg"','href="五曜留影.html#Seal"')
sub('data-en="The blade">剑心星纹','data-en="Sword seal">剑璧模型')
sub('data-en="Stereo still">模拟双眼原图','data-en="Stereo landing">双眼回剑原图')
for(const [k,v] of [
 ['Axis/Journey/reply.jpg','Records/Axis/Walk/echo0-signal.jpg'],
 ['Axis/Journey/again.jpg','Records/Axis/Walk/market/new-blade.jpg'],
 ['Records/Axis/Letter/after/signalOut.jpg','Records/Axis/Walk/echo1-signal.jpg'],
 ['Axis/Journey/eyes.jpg','Records/Axis/Blade/Return/After/at83.jpg'],
 ['Gallery/Journey/study.jpg','Records/Axis/Circuit/Steps/room.jpg'],
 ['Gallery/Journey/pond.jpg','Records/Axis/Circuit/Steps/pond.jpg'],
 ['Gallery/Journey/reef.jpg','Records/Axis/Circuit/Steps/under.jpg'],
 ['Gallery/Journey/wood.jpg','Records/Axis/Pear/Desktop/After/entrance.jpg']]){
    assert(page.includes(k),k)
    page=page.replaceAll(k,v)
}
sub('data-en="Controls &amp; credits">操作与来源</a>', 'data-en="Controls">操作手册</a><a href="本机XR说明.txt" data-en="Local XR">本机 XR</a><a href="来源说明.txt" data-en="Credits">来源与许可</a><a href="循星实测.html" data-en="Field notes">循星实测</a><a href="验收记录.md" data-en="Test log">验收记录</a><a href="Source.zip" data-en="Source">源码</a><a href="Web.zip" data-en="Web build">网页包</a>')
sub('双眼和触屏经电脑模拟，实物设备待测。','五曜星纹和进屋下水的画面录自 H35.2。封面、章节插图和孤松远眺沿用 H35。双眼和触屏经电脑模拟，实体设备待测。')
sub('Stereo and touch were simulated on a PC.','The marks and the walking guide are captured in H35.2. The cover, film stills and pine panorama are from H35. Stereo and touch were simulated on a PC.')
sub('language.onclick=()=>{english=!english;localise()}',"language.onclick=()=>{english=!english;localise();syncLinks()}")
sub('localise()\nopenPath()',`function syncLinks(){
 for(const a of document.querySelectorAll('a[href]')){
    const ref=a.getAttribute('href')
    if(!/^(?:五曜留影|循星实测)\\.html/.test(ref))continue
    const parts=ref.split('#')
    a.setAttribute('href',parts[0].split('?')[0]+(english?'?lang=en':'')+(parts[1]?'#'+parts[1]:''))
 }
}
localise()
syncLinks()
openPath()`)
const game=hex(load('叩天门.html'))
const walk=require('./pearguide352.cjs')
walk.validate(root)
sub('</style>',walk.style+'\n</style>')
const next='<section class="meadow" id="world">'
sub(next,walk.html+'\n'+next)
const check=[...new Set([...page.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)].map(v=>v[1]))]
for(const link of check){
  assert(!/[:\\]|\.\./.test(link)&&!path.isAbsolute(link))
  assert(fs.statSync(path.join(root,link)).size>0,link)
}
assert(!page.includes(archive)&&!page.includes('H35.1')&&!page.includes('@STEPJSON@'))
const target=process.argv.find(v=>v.startsWith('--output='))?.slice(9)
const dest=target?path.resolve(target):path.join(root,'先看这里.html')
if(fs.existsSync(dest))assert.equal(hex(fs.readFileSync(dest)),hex(page),'Choose a new --output= to preview revisions.')
else fs.writeFileSync(dest,page,{flag:'wx'})
console.log('Guide',check.length,game,hex(page))
