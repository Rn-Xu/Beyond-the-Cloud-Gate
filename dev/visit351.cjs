'use strict'
// Build a smaller, offline set for a screening from the assembled H35.1 release.
// Leave the game byte-for-byte intact. All viewer links stay within this set.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const archive="叩天门-XR-3.0-五曜入剑-H35/"
const hex=b=>crypto.createHash('sha256').update(b).digest('hex')
const digest=file=>{
   const fd=fs.openSync(file,'r'),buf=Buffer.alloc(1024*256),h=crypto.createHash('sha256')
   try{for(;;){const n=fs.readSync(fd,buf);if(!n)break;h.update(buf.subarray(0,n))}}
   finally{fs.closeSync(fd)}
   return h.digest('hex')
}
function pageForTrip(source){
   assert(source.includes('3.0 · H35.1')&&source.includes(archive+'五曜入剑.mp4'))
   let doc=source.replaceAll(archive,'')
   function sub(a,b){
      assert(typeof a==='string'?doc.split(a).length===2:a.test(doc),String(a).slice(0,97))
      doc=doc.replace(a,()=>b)
   }
   sub(/<nav>.*?<\/nav>/,'<nav><a href="#path" data-en="Journey">五曜入剑</a><a href="#memory" data-en="Reunion">回星帖</a><a href="#world" data-en="Explore">山中闲游</a></nav>')
   sub(/<div class="hint"><a class="fieldlink".*?<\/div>/,'<div class="hint"><a href="#teaWalk" data-en="Explore on foot ↗">进屋下水 ↗</a>　<a href="入山须知.txt" data-en="Controls ↗">操作手册 ↗</a></div>')
   sub(/<section class="wrap tower" id="chamber">[\s\S]+?(?=<section class="meadow" id="world">)/,'')
   sub(/<section class="wrap" id="studio">[\s\S]+?<\/section>/,'')
   sub(/<footer>[\s\S]+?<\/footer>/,'<footer><div class="wrap"><div class="foot"><a href="#arrival"><svg><use href="#bloom"/></svg><span data-en="Beyond the Cloud Gate">叩天门</span></a><a href="叩天门.html" data-en="Play">进入仙山</a><a href="入山须知.txt" data-en="Controls &amp; credits">操作与来源</a></div>'+
      '<p data-en="Extract the whole folder and use Chrome or Edge with WebGL 2. The H35 film shows scripted gameplay recorded frame by frame at 30 fps. Stereo and touch were simulated on a PC.">完整解压，用支持 WebGL 2 的 Chrome 或 Edge 打开。短片取自 H35，由脚本在游戏内操作，逐帧录制，每秒 30 帧。双眼和触屏经电脑模拟，实物设备待测。</p></div></footer>')
   sub(/<a href="回星帖.html#studio">.+?<\/a>/,'<a href="Axis/H35/Seal/Desk/detailUi.jpg"><img src="Axis/H35/Seal/Desk/detailUi.jpg" alt="" loading="lazy"><span data-en="The blade">剑心星纹</span></a>')
   sub('href="回星帖.html#Letter/signalOut"','href="Records/Axis/Letter/after/signalOut.jpg"')
   sub('href="回星帖.html#xr"','href="Axis/Journey/eyes.jpg"')
   sub('data-en="Simulated XR">双眼全程','data-en="Stereo still">模拟双眼原图')
   for(const [href,target,en,cn] of [['实景对照.html#catcup','#teaWalk','Brew tea','进屋煮茶'],['实景对照.html#gravelglow','#koiWalk','Wade in','涉水观鲤'],
      ['万象阁.html#SeaLord','#seaWalk','Take a dive','潜游取种'],['实景对照.html#tree','Gallery/Journey/wood.jpg','Tree house','看树屋原图']]){
      sub(new RegExp('<a href="'+href+'">.+?</a>'),'<a href="'+target+'"><span data-en="'+en+'">'+cn+'</span> ↗</a>')
   }
   sub(/　<a href="独显实测.html#lotus">.+?<\/a>/,'')
   sub('<a class="hillside" href="实测报告.html#wind">','<a class="hillside" href="Gallery/Journey/oldfriend.jpg">')
   sub(/<a href="实测报告.html#wind"><span[\s\S]+?<a href="松峰近观.html#return">.+?<\/a>/,
       '<a href="#bladeWalk"><span data-en="Landing and sheathing">落剑归鞘</span> ↗</a>')
   sub("source=first?'五曜入剑.mp4':'盏中山河.mp4'","source='五曜入剑.mp4'")
   sub("first?text('五曜入剑','Five Stars'):text('盏中山河','A mountain in a teacup')","text('五曜入剑','Five Stars')")
   assert(!/盏中山河|循星实测|独显实测|回星帖\.html|万象阁\.html|松峰近观|实景对照|实测报告|source\.zip/i.test(doc))
   return doc
}
function direct(doc){
 const files=new Set(['LocalXR.cjs','THIRD-PARTY-THREE.txt','五曜入剑.mp4','五曜入剑.zh.vtt','五曜入剑.en.vtt'])
 for(const [,f]of doc.matchAll(/(?:src|href)="([^"#]+)(?:#[^"]*)?"/g)){
    if(f==='入山须知.txt')continue
    assert(!/:|\\|\.\./.test(f)&&!path.isAbsolute(f))
    files.add(f)
 }
 return files
}
function build(){
 const [inside,outside]=process.argv.slice(2)
 assert(inside&&outside,'Pass a full kit directory and a new folder.')
 const home=fs.realpathSync(inside),out=path.resolve(outside),check=process.argv.includes('--check')
 assert(!out.toLowerCase().startsWith(home.toLowerCase()+path.sep)&&out.toLowerCase()!==home.toLowerCase())
 const read=f=>fs.readFileSync(path.join(home,f),'utf8')
 const intro='先看这里.html',doc=pageForTrip(read(intro))
 const files=direct(doc),step='Records/Axis/Circuit/'
 const track=JSON.parse(require('./steps35.cjs')(home))
 assert.equal(track.length,38)
 for(const [key]of track)files.add(step+'Steps/'+key+'.jpg')
 for(const info of ['steps','ramble','rebuild'])files.add(step+info+'.json')
 const written=new Map([[intro,doc],['入山须知.txt','\ufeff'+fs.readFileSync(path.join(__dirname,'../notes/Visitor351.txt'),'utf8').replace(/\r?\n/g,'\r\n')]])
 assert.equal(digest(path.join(home,'叩天门.html')),'2b4937db9a9337b47672c2794827aa6a8dbed0ccc48fddc6e8ccdff56b94cb9e')
 assert.equal(digest(path.join(home,archive,'五曜入剑.mp4')),'4322191ea948d4c87922a668912aeade34ee36417bdba412abef59eb6d9e916c')
 if(!check)fs.mkdirSync(out)
 const manifest=[]
 for(let k of [...files,...written.keys()].sort()){
    const useHere=written.has(k)||['叩天门.html','THIRD-PARTY-THREE.txt','Kun.jpg','LocalXR.cjs'].includes(k)||k.startsWith(step)
    const from=useHere?path.join(home,k):path.join(home,archive,k),to=path.join(out,k)
    assert(path.relative(home,from).split(path.sep)[0]!=='..'&&path.relative(out,to).split(path.sep)[0]!=='..')
    if(!check){
       fs.mkdirSync(path.dirname(to),{recursive:true})
       if(written.has(k))fs.writeFileSync(to,written.get(k),{flag:'wx'})
       else fs.copyFileSync(from,to,fs.constants.COPYFILE_EXCL)
    }
    const sha=written.has(k)?hex(written.get(k)):digest(from)
    assert.equal(digest(to),sha,k)
    manifest.push(sha+'  '+k+'\n')
 }
 const release=path.join(out,'SHA256.txt')
 if(!check)fs.writeFileSync(release,manifest.join(''),{flag:'wx'})
 assert.equal(digest(release),hex(manifest.join('')))
 assert.deepEqual(JSON.parse(require('./steps35.cjs')(out)),track)
 console.log('PASS',manifest.length+1,'files, 38 steps. Game and film unchanged.',digest(release))
}
module.exports={pageForTrip,direct}
if(require.main===module)build()
