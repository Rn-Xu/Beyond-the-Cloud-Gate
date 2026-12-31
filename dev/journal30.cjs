// Offline review book. Read the verified outputs of an H32 local session.
// No server, analytics, or other network access. Only referenced photos ship.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const strict=process.argv.includes('--release')
const out=strict?'production/Review':'work/sandbox-review'
const copies=new Set()
const source='work/',reports=source+'reports/',photos=source+'review/',logs=source+'logs/'
const dest=out+'/Records/',media='Gallery/Trial/'
fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(out+'/'+media,{recursive:true})
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const json=p=>JSON.parse(read(p))
const save=(name,data)=>fs.writeFileSync(dest+name,JSON.stringify(data,null,1))
const digest=d=>crypto.createHash('sha256').update(d).digest('hex')
function picture(folder,id){
   const name=folder+'/'+id+'.jpg',target=media+name
   if(!copies.has(target)){
      fs.mkdirSync(path.dirname(out+'/'+target),{recursive:true})
      const data=fs.readFileSync(photos+name)
      assert(data[0]===255&&data[1]===216)
      if(!fs.existsSync(out+'/'+target)||digest(fs.readFileSync(out+'/'+target))!==digest(data))fs.writeFileSync(out+'/'+target,data)
      copies.add(target)
   }
   return target
}
function record(file,key=path.basename(file)){
   const text=read(file).replace(/[a-z]:[\\/]users[\\/][^\\/\s"]+/ig,'User').replace(/D:[\\/]比赛集[\\/]CloudGate-3\.0[\\/]/g,'')
   assert(!/[a-z]:[\\/]+users[\\/]/i.test(text),'Redact local account names')
   fs.mkdirSync(path.dirname(dest+key),{recursive:true})
   fs.writeFileSync(dest+key,text)
   copies.add('Records/'+key)
   return text
}
const values=v=>Object.values(v),sum=(xs,k)=>xs.reduce((a,v)=>a+(v[k]||0),0)
const sample=(xs,p)=>xs.slice().sort((a,b)=>a-b)[Math.floor((xs.length-1)*p)]
const jsonlines=p=>read(p).trim().split(/\r?\n/).map(s=>JSON.parse(s))
const exists=f=>fs.existsSync(f)
const proof={}
const lab=digest(fs.readFileSync('work/probe/riverJ32.html'))
const game=digest(fs.readFileSync('work/probe/riverJ32-prod.html'))
assert.equal(game,digest(fs.readFileSync('production/index.html')))
const prior={game:digest(fs.readFileSync('work/probe/willowD31-prod.html')),lab:digest(fs.readFileSync('work/probe/willowD31.html'))}
const cmpdir=source+'checks/release-quick-flight-water/'
const field=json(cmpdir+'report.json')
assert.equal(field.page,game);assert.equal(field.lab,lab)
const completed=field.results.every(v=>v.state!=='Untested')
if(strict)assert(completed)
const totals={Pass:0,Fail:0,Untested:0}
for(const t of field.results){
   totals[t.state]++
   if(t.log)record(cmpdir+t.log,'Field/'+t.log)
}
save('field32.json',field)
const loads=field.results.slice(0,14).filter(t=>t.log).map(t=>Number(read(cmpdir+t.log).match(/Loaded (\d+)/)?.[1])/1000).filter(Number.isFinite)
proof.build={game,lab,prior,node:field.node,totals,items:field.results,loads}
const manifest=json(reports+'pairs.json')
assert.equal(manifest.length,192)
for(let pair of manifest)for(let q of [pair.old,pair.now]){
   const name='Gallery/Compare/'+q.file.replaceAll('\\','/').split('/').slice(-2).join('/')
   assert.equal(q.sha256,digest(fs.readFileSync('production/'+name)))
   q.file=name
}
save('comparisons.json',manifest)
for(let name of ['matchD31','heartBefore31','heartAfter31','coreD31','budD31','spanD31','star-lamps','movies','willowXR-profile','willowXR-wrist','entrance-frames','rebuild32','flareB31'])record(reports+name+'.json')
for(let id of ['publicD31','willowXR','petalD31','artD31','matchD31','budD31','lastfitH30','starsH30','rebuild32'])record(logs+id+'.log')
record('work/remaster/shop8/exhibit.json','sculptures.json')
record('work/review/FiveStarsH32/tracking.json','film-actions.json')
for(let key of ['hand','weave','bloom'])record(photos+'willowXR/'+key+'.json','IWER-'+key+'.json')
record(photos+'highH30xr/bloom.json','H30-raised-hand.json')
const match=json(reports+'matchD31.json')
assert.equal(match.length,53)
proof.collection={count:match.length,animated:match.filter(v=>v.animations>0).length,
   errors:sum(match,'numErrors'),warnings:sum(match,'numWarnings'),infos:sum(match,'numInfos'),triangles:sum(match,'triangles')}
// The lightweight index links directly to a single file and to the matching
// WebGL view. Read the labels used by that viewer, without evaluating its JS.
const {all,props,heritage}=require('./catalog30.cjs')
const cards=[...read('src/cabinet.js').matchAll(/^ \['([^']+)','([^']+)','([^']+)','([^']+)','([^']+)'/gm)].map(m=>m.slice(1))
assert.deepEqual(cards.map(item=>item[0]),all)
assert.deepEqual(match.map(item=>item.id),all)
proof.index=cards.map(([id,zh,en,category,note],i)=>{
   const {bytes,triangles,animations,sha256,vertices,joints}=match[i]
   const source=props.includes(id)?'场景导出':heritage.includes(id)?'历版馆藏':'骨骼导出'
   const file='Models/'+id+'.glb'
   assert.equal(fs.statSync('work/remaster/shop8/'+file).size,bytes)
   return {id,zh,en,category,note,source,file,bytes,triangles,animations,vertices,joints,sha256}
})
save('catalogue.json',proof.index)
copies.add('Records/catalogue.json')
const movie=json(reports+'movies.json')
assert(movie[0].key==='FiveStarsH32')
assert(movie.length===2&&movie.every(x=>!x.black&&!x.white&&!x.same))
proof.movie={main:movie[0].n,tea:movie[1].n,steps:movie[0].play.ticks,distance:movie[0].play.travel}
// Keep the control run separate from the final build's recheck.
const rig=process.env.RIG_TAG||'pathS32'
const phone=process.env.PHONE_TAG||'phone32'
const rechecked=exists(reports+rig+'-wrist.json')&&exists(logs+phone+'.log')&&read(logs+phone+'.log').includes('Two distinct signatures preserved')
if(strict)assert(rechecked,'Awaiting the current handheld and stereo recheck')
const stereo=rechecked?rig:'willowXR'
if(rechecked){
   for(const name of ['profile','wrist'])record(reports+stereo+'-'+name+'.json')
   for(const key of ['hand','weave','bloom'])record(photos+stereo+'/'+key+'.json','Final-IWER-'+key+'.json')
   record(logs+rig+'.log')
   record(logs+phone+'.log')
}
const profile=json(reports+stereo+'-profile.json')
const wrist=json(reports+stereo+'-wrist.json')
const times=profile.timings.map(x=>x.ms)
assert(!profile.errors.length&&profile.timings.every(x=>x.eyes===2&&!x.error))
function occlusion(file){
   const d=json(photos+file+'/bloom.json')
   return [d.length,...['checked','occluded','petals','covered','misses','viewport'].map(k=>sum(d,k))]
}
proof.hands={frames:times.length,ms:[.5,.95,.99,1].map(r=>+sample(times,r).toFixed(2)),wrist,
    slow:profile.timings.filter(x=>x.ms>=100).map(v=>[v.section,+v.t.toFixed(3),+v.ms.toFixed(1)]),
    rest:occlusion(stereo),raised:occlusion('highH30xr'),gpu:profile.gpu,stereo}
if(rechecked){
   assert(wrist.frames>=580&&wrist.block===0&&wrist.held>260&&wrist.gap<.012)
   assert.equal(proof.hands.rest[2],0);assert.equal(proof.hands.rest[4],0)
   assert(occlusion('willowXR')[0]===proof.hands.rest[0])
   assert(read(logs+stereo+'.log').includes('Wrist '))
}
const stills=id=>json(photos+id+'/eye.json')
const A=stills('petalA31'),D=stills('petalD31')
assert.equal(A.length,D.length)
for(let i=0;i<A.length;i++){
   const {triangles,...old}=A[i],{triangles:n,...now}=D[i]
   assert.deepEqual(old,now)
   assert(!D[i].near&&!D[i].error)
}
for(let id of ['petalA31','petalD31'])record(photos+id+'/eye.json',id+'-poses.json')
const before=json(reports+'heartBefore31.json').out,after=json(reports+'coreD31.json').out
const span=json(reports+'spanD31.json').reports.flatMap(r=>[r.body,r.rim])
const hearts=json(reports+'budD31.json').results
assert.equal(after.length,240);assert.equal(sum(after,'hits')+sum(span,'unresolved')+sum(hearts,'unresolved'),0)
const paired=json(reports+'heartAfter31.json').out
const act=before.filter(v=>v.q===0).map(o=>{
    const r=paired.find(x=>x.q===o.q&&x.kind===o.kind&&Math.abs(o.a-x.a)<1e-5)
    assert.equal(r.hits,0);return [o.a,o.hits,r.hits]
})
proof.plants={poses:A.length,measures:act,samples:after.length,hits:sum(after,'hits'),candidates:sum(after,'tested'),
    petal:sum(span,'tris'),core:sum(hearts,'tris'),segments:sum(span,'sectors'),joins:sum(hearts,'attachments')}
const gesture=[
 ['入市','gate','fair','过牌楼，向左找到红檐下的桂月坊。'],
 ['捣米','mortar','kitchen','与团雪捣三杵。最后一杵落下，等蒸笼揭盖。'],
 ['取糕','basket','taste','面向蒸笼取走三只桂花团。'],
 ['奉礼','approach','palmAltar','沿长街走向双角。到供盘前，放下叶托里的桂花团。'],
 ['画阵','star-draw','star','沿金线一笔画回起点，松开鼠标、手指或捏合的手。'],
 ['合阵','light','flowerEnd','双眼视图拍在五盏灯展开时。桌面和触屏记录的是刚松开手的时刻。'],
 ['入剑','receive','seal','看玄鳌送回那一笔，剑格前的圆印收住星纹。'],
 ['画路','path-draw','sky','绕过供盘走到双角之间。朝空中画一条路。三次输入的路线可以不同。'],
 ['遇鲲','kun','welcome','循着航路飞过七盏莲灯，在最后一盏上等游衡靠近。'],
 ['赠星','bow','give','面向游衡额心赠星。光沿你下笔的顺序移动。'],
 ['留纹','gift','marked','收手，观察额心。星纹已留在游衡身上，剑也回到自己手中。'],
 ['返航','home','home','回望市集，循原路返航。在双角间落剑，步行回到长街。']
]
const getView=(folder)=>JSON.parse(record(photos+folder+'/frames.json',folder+'-frames.json'))
const checkView=r=>{
  const mark=k=>r.find(t=>t.name===k)
  assert.deepEqual(mark('light').star,mark('gift').gift)
  assert.deepEqual(mark('gift').gift,mark('revisit').gift)
  assert(mark('revisit').sky===7&&mark('gift').count===5)
  return mark('gift').gift
}
proof.trace=['publicD31','publicD31-mobile-en'].map(folder=>checkView(getView(folder)))
const baseline=gesture.map(([name,key,eye,description])=>[name,description,picture('publicD31',key),picture('publicD31-mobile-en',key),picture('willowXR',eye)])
proof.gesture=baseline
const cases=process.env.CASE_TAG||'porcelain32'
const directory=photos+cases+'/'
const walkDone=exists(directory+'stages.json')&&json(directory+'stages.json').length===53
if(walkDone){
   const stages=JSON.parse(record(directory+'stages.json','stages.json'))
   assert.deepEqual(stages.map(v=>v.name),match.map(q=>q.id))
   assert.equal(stages.filter(v=>v.animate).length,proof.collection.animated)
   record(logs+cases+'.log','stages.log')
   proof.rendered=stages.length
}
if(strict)assert(walkDone,'Incomplete GLB viewer round')
proof.detail=[
 ['玉宸苍龙','SwordDragon','azure','鳞片、须与颈鬃'],
 ['团雪','Tuanxue','striketool','衣袖、木杵与石臼'],
 ['游衡','Kun','fingaze','眼帘、须和胸鳍'],
 ['引星玦','Wuyao','knotnear','一上一下的双股编结'],
 ['五曜花信','Huaxin','lampshelix','铰接的十瓣灯衣'],
 ['暮合','Zhaohua','corolla','攒向莲房的花丝']
].map(([name,key,compare,note])=>{
   const shot=manifest.find(t=>t.id===compare).now
   if(!strict){
      fs.mkdirSync(path.dirname(out+'/'+shot.file),{recursive:true})
      fs.copyFileSync('production/'+shot.file,out+'/'+shot.file)
   }
   const additional=walkDone?[picture(cases,key),picture(cases,key+'-mesh')]:[]
   return [name,key,compare,note,shot.file,match.find(t=>t.id===key).triangles,...additional]
})
// These are actual renders of the same 3.61 s change of light. Use one of
// every six recorded poses, leave the original JPEG untouched, and reuse
// frames already in the comparison gallery.
function plantPicture(folder,key){
   const shared='Gallery/Compare/'+folder+'/'+key+'.jpg'
   if(!manifest.some(p=>p.old.file===shared||p.now.file===shared))return picture(folder,key)
   const original='production/'+shared
   assert.equal(digest(fs.readFileSync(original)),digest(fs.readFileSync(photos+folder+'/'+key+'.jpg')))
   if(!strict){
       fs.mkdirSync(path.dirname(out+'/'+shared),{recursive:true})
       fs.copyFileSync(original,out+'/'+shared)
   }
   return shared
}
proof.reels=[['seed','花心'],['light','俯视'],['outer','整株']].map(([prefix,title])=>{
   const frames=Array.from({length:13},(_,i)=>{
       const key=prefix+(i*6),q=D.find(f=>f.key===key)
       assert(q&&q.rank===0&&q.plant===48)
       const at=+(q.time-8.04).toFixed(3)
       const pair=['petalA31','petalD31'].map(folder=>plantPicture(folder,key))
       return {key,at,amount:+(q.bud*100).toFixed(1),pair}
   })
   return {title,frames}
})
save('flower-frames.json',proof.reels)
copies.add('Records/flower-frames.json')
proof.albums=[
 ['浮生院','推门入屋','public/doors','courtlight'],['鹿鸣涧','九秋低头','stagrelease/stroke','tree'],
 ['蜃汐海','螺君送海种','reefrelease/arrival',''],['剑庐','回炉铸剑','steelrelease/smith',''],
 ['画中山水','入画过桥','dreamrelease/garden',''],['照花汀','潜入荷叶下','fixedF26/east-shaded','gravelglow']
].map(([title,label,file,id])=>[title,label,picture(...file.split('/')),id])
const stamp=JSON.parse(record(reports+'rebuild32.json'))
assert.equal(stamp.game,game)
assert.equal(stamp.lab,lab)
proof.build.source=stamp.source
const signature=process.env.SIGN_TAG||'signature32'
const ramble=process.env.WALK_TAG||'ramble32'
const checked=(f,message)=>exists(logs+f+'.log')&&read(logs+f+'.log').includes(message)
if(checked(signature,'Two distinct signatures preserved')&&exists(photos+signature+'/restored.jpg')){
   const a=getView(signature)
   const marks=checkView(a),last=a.find(v=>v.name==='restored')
   assert.deepEqual(last.gift,marks);assert.notDeepEqual(last.star,marks)
   record(logs+signature+'.log','signature32.log')
   if(signature!=='signature32')record(photos+signature+'/frames.json','signature32-frames.json')
   proof.signatures={a:marks,b:last.star,pictures:['star-draw','slanted','receive','new-blade','gift','restored'].map(k=>picture(signature,k))}
}
if(checked(ramble,'PASS public ramble all')){
   record(logs+ramble+'.log','ramble32.log')
   const journey=JSON.parse(record(photos+ramble+'/steps.json','journey.json'))
   const pathmark=key=>journey.find(a=>a.key===key)
   const seeded=pathmark('seed')?.marks.includes('seed')
   assert(!pathmark('porch').flying&&!pathmark('room').flying&&pathmark('tea').marks.includes('tea-home'))
   assert(pathmark('under').marks.includes('bubbles')&&pathmark('sky').region==='摘星楼')
   assert(!pathmark('walk').flying&&pathmark('walk').ride.includes('召剑'))
   const rows=[
    ['门外','porch','从标题按空格来到浮生院。'],
    ['开门','door','沿路走到门前，门扇会向两边让开。'],
    ['入室','room','径直往前，穿过门槛。左转或右转能看见两侧的陈设。'],
    ['煮茶','tea','在茶案前按 F，观察壶嘴和茶盏。'],
    ['回院','outside','从原门退出。山图可以去下一处。'],
    ['下水','shore','照花汀的桥边有通向浅水的石阶。'],
    ['俯身','carp','按住 C 慢慢下到水线，松开可以站直。'],
    ['深池','arch','摘星楼的金拱门下还有一条下水的路。'],
    ['潜游','under','到提示出现时按 E。对着阶梯下方按 W。'],
    ['落底','floor',seeded?'游过第二道金拱门，朝螺君转身。按 E 落在海床上。':'在蜃汐海按 E，可以稳稳落回水下的台阶。'],
    ...(seeded?[['海种','seed','来到螺君面前，按 F 接下海种。两粒种子会落向海床上的玉台。']]:[]),
    ['回岸','sky','沿原来的水阶返回，在上方抬头。']
   ]
   const blade=[
    ['步行','bridge-on-foot','空手站在照花汀的桥上。'],
    ['出鞘','unsheathe','按 E 召剑，剑从鞘中拔出。'],
    ['御剑','aloft','升空时剑身转到脚下。'],
    ['着地','touch','按住 C 落地。'],
    ['回旋','turn','落稳之后，剑从前方绕回。'],
    ['停驻','feet','低头看，剑回到脚下，可以再次起飞。'],
    ['归鞘','sheathe','按 E 收剑。右下角说明再按一次会做什么。'],
    ['中断','reverse','剑还没入鞘就再按 E，会从此刻的位置重新拔起。'],
    ['再落','circle','重新飞稳后按 E，落地，绕回，自动收剑。'],
    ['入鞘','sheathe-two','在归鞘的中途观察剑与鞘口的相对位置。'],
    ['收妥','clear','整个动作结束后，视野恢复。'],
    ['迈步','walk','继续按 W，低头看脚下的桥板。']
   ]
   const make=rows=>rows.map(([name,file,note])=>[name,note,picture(ramble,file)])
   proof.walk=make(rows);proof.blade=make(blade)
}
const gate=process.env.GATE_TAG||'threshold32'
if(checked(gate,'Title shortcut parity OK 3 shortcuts')){
    record(photos+gate+'/entries.json','threshold.json')
    record(logs+gate+'.log','threshold.log')
    proof.keys=[picture(gate,'space'),picture(gate,'e'),picture(gate,'enter')]
    proof.keysBefore=picture('rambleD31','porch')
    proof.keysAfter=picture(ramble,'porch')
}
if(rechecked){
   const mobile=phone+'-mobile-en'
   const repeat=getView(mobile)
   const gift=checkView(repeat)
   const last=repeat.find(t=>t.name==='restored')
   assert.equal(gift.length,49);assert.deepEqual(last.gift,gift)
   assert.equal(last.star.length,49);assert.notDeepEqual(last.star,gift)
   assert.equal(last.sky,7)
   proof.confirm={rig,phone,desktop:signature,title:'H32',prior:baseline}
   proof.gesture=gesture.map(([name,key,eye,description])=>[name,description,picture(signature,key),picture(mobile,key),picture(rig,eye)])
   const recordSet={game,lab,old:prior,former:baseline,current:proof.gesture,rig,phone,desktop:signature}
   save('star-runs.json',recordSet)
   copies.add('Records/star-runs.json')
}
if(strict){
  assert(proof.keys,'title shortcut checks missing')
  assert(proof.signatures,'signature test missing')
  assert(proof.walk,'public walk missing')
}
if(completed){
   for(let [sourceFile,distFile] of [['work/reach.json','reach.json'],['work/freeflight.json','freeflight.json'],[reports+'waterline.json','waterline.json'],[reports+'waterline-m.json','waterline-m.json'],['work/continuity.json','continuity.json'],[reports+'stepbed.json','stepbed.json']])
     if(exists(sourceFile))record(sourceFile,distFile)
}
if(completed){
   const reach=json('work/freeflight.json')
   assert(!Object.keys(reach.contacts).length&&reach.totals.land===120)
   const water=['waterline','waterline-m'].map(k=>{
      const a=json(reports+k+'.json')
      assert(!a.fail.length&&a.entries.length===2&&a.entries.every(v=>!v.hits)&&a.error<.00036)
      return {stones:a.stones,checks:a.hits,stand:a.stand,error:a.error,samples:sum(a.entries,'samples')}
   })
   proof.access={water,reach:reach.totals}
}
const fresh=process.env.PERF_TAG||'far32'
const rows=[]
const memory=fresh+'-memory.jsonl'
const mem=exists(reports+memory)?jsonlines(reports+memory):[]
if(mem.length)record(reports+memory)
for(const [ext,title] of [['','桌面'],['-m','竖屏触控'],['-xr','模拟双眼']]){
   const name=fresh+ext,comparison='farD31'+ext+'-vs-'+name
   if(!exists(reports+comparison+'.json'))continue
   const ranges=json(reports+comparison+'.json')
   const raw=json(reports+name+'.json')
   const samples=values(raw).flatMap(item=>item.run)
   assert(values(raw).every(x=>!x.error&&(ext!=='-xr'||x.eyes===2)))
   assert.equal(samples.length,651);assert.equal(ranges.last.n,651)
   const ss=mem.filter(t=>t.name===name)
   const ram=ss.length?['workingSet','privateBytes','dedicatedGpu','sharedGpu'].map(k=>Math.round(Math.max(...ss.map(r=>r[k]))/1048576)):[]
   const snap=jsonlines(reports+name+'-heap.jsonl')
   for(let f of [comparison+'.json',name+'.json',name+'-heap.jsonl'])record(reports+f)
   const draws=Object.entries(raw).map(([k,r])=>({key:k,run:r.run}))
   const worst=values(ranges.items).reduce((a,b)=>a.score<=b.score?a:b)
   rows.push({name,title,ram,readings:ss.length,gpu:snap[0].gpu,canvas:snap[0].canvas,first:ranges.first,last:ranges.last,score:worst.score,
              traces:draws,outliers:samples.filter(v=>v>1000/72).length,p99:sample(samples,.99),peak:Math.max(...samples)})
}
if(strict)assert.equal(rows.length,3)
proof.performance=rows
const pulse=process.env.PULSE_TAG||'pulse32'
proof.cadence=[]
for(const [ix,ext] of ['','-m','-xr'].entries()){
   const name=pulse+ext
   if(!exists(reports+name+'.json'))continue
   const {gaps,...r}=JSON.parse(record(reports+name+'.json'))
   assert(r.n===gaps.length&&r.elapsed>=15000&&r.region==='鳌背集'&&r.views===(ix===2?2:0))
   assert(Math.abs(gaps.reduce((a,b)=>a+b,0)-r.elapsed)<1)
   assert.equal(r.gpu,rows[ix].gpu)
   proof.cadence.push({...r,title:rows[ix].title})
}
if(strict)assert.equal(proof.cadence.length,3)
if(strict)record(logs+fresh+'.log')
const lenses=process.env.LENS_TAG||'lotusGate32'
const inspect=process.env.EDGE_TAG||'edge32'
if(exists(photos+lenses+'/study.json')){
   const d=JSON.parse(record(photos+lenses+'/study.json','dragon-lenses.json'))
   const angles=[
     ['front','正面','两侧金须'],['profile','侧面','颈鬃走向'],['rear','后颈','鬃毛衔接'],
     ['ear','耳后','长须与鬃束'],['nose','口鼻','鼻翼与上颚'],['scales','躯干','鳞甲相叠'],
     ['lid0','睁眼','上眼睑'],['lid4','眨眼','眼周褶线'],['lid9','复睁','琥珀瞳'],
     ['talon','龙爪','爪尖与腕节'],['hero','掠过','剑与青龙'],['full','远景','云海与山门']
   ]
   assert(['front','profile','rear'].every(k=>d[k].t===d.front.t))
   for(let i=0;i<10;i++)assert(d['lid'+i].triangles>0&&(!i||d['lid'+i].t>d['lid'+(i-1)].t))
   proof.lenses=angles.map(([key,what,note])=>[what,note,picture(lenses,key),d[key].t])
   proof.eyes=Array.from({length:10},(_,i)=>[d['lid'+i].t,picture(lenses,'lid'+i)])
   record(logs+lenses+'.log','dragon-capture.log')
}
if(exists(photos+inspect+'/trace.json')){
    const d=JSON.parse(record(photos+inspect+'/trace.json','edge-blade.json'))
    assert.equal(d.detail.frames,140)
    if(strict){
       assert.deepEqual(d.detail.changed,[])
       assert.deepEqual(d.detail.shortNoPoint,d.detail.belowFrame)
       assert.deepEqual(d.detail.clipped,[])
       assert.deepEqual(d.detail.body,[])
       assert(d.detail.min.held.tight>d.detail.min.near&&d.detail.min.held.inView)
    }
    const at=d.detail.min.i,stills=d.detail.capture
    const narrow=stills.slice().sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))[0]
    proof.wall={...d.detail,stills:[36,46,narrow].map(i=>[i,picture(inspect,String(i))])}
}
if(strict){
   assert(proof.lenses,'Need current world closeups')
   assert(proof.wall,'Need near-plane check')
}
if(exists(reports+'duo32.json')){
   const run=JSON.parse(record(reports+'duo32.json'))
   const H31=digest(fs.readFileSync('work/probe/porchE31.html'))
   assert.equal(run.hashes.H31,H31)
   assert.equal(H31,json(reports+'turnH31.json').sha)
   assert.equal(run.hashes.H32,lab)
   assert.equal(run.gpu,profile.gpu)
   assert.deepEqual(run,require('../tests/balance30.cjs')('duo32',{H31,H32:lab},file=>record(reports+file)))
   record(logs+'duo32.log')
   proof.paired=run
}
if(strict)assert(proof.paired,'Need both orders for the stereo comparison')
proof.wind=require('./wind32.cjs')({proof,photos,reports,logs,digest,picture,record,save,copies})
save('summary.json',proof)
copies.add('Records/summary.json')
fs.writeFileSync(out+'/实测报告.html',require('./book30.cjs')(proof))
for(let f of ['field32.json','comparisons.json'])copies.add('Records/'+f)
fs.writeFileSync(out+'/files.json',JSON.stringify([...copies,'实测报告.html'],null,2))
console.log(out,'gallery pages',copies.size,'delivered samples',proof.hands.frames,proof.build.totals)
