'use strict'
// All data are from the assembled offline package. The browser never needs
// to read adjacent JSON over HTTP, or to enable special file permissions.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const chapter=[
 ['market/mortar',['桂月坊','The mooncake stall'],['帮玉兔捣三次米。装好一笼桂花团，再去长街尽头的星台。','Pound the rice three times with the hare. Take the basket to the altar at the end of the street.']],
 ['market/dish',['五曜布阵','The five-star seal'],['把团子奉在星盘上。循金线一笔连星，让最后一划回到起点。','Lay out the offering and follow the gold line. Close the seal in a single stroke.']],
 ['market/receive',['引星入剑','Into the blade'],['看着亲手画的星落进剑心。绕过供盘，沿鳌背走向双角。','Watch your drawing settle into the blade. Walk around the dish toward the two horns.']],
 ['market/fly',['御剑逐莲','The lotus trail'],['向云海落笔，唤出一条路。依次飞过七朵莲。','Draw a path into the clouds. Ride through the seven lotuses.']],
 ['market/gift',['额间赠星','The gift'],['靠近游衡，望向它的额心。把第一颗星留给它。','Approach the whale and look at its brow. Leave your first star there.']],
 ['market/new-blade',['再画一笔','A second stroke'],['回到星台换个起笔方向。剑上会留下另一枚星印。','Return to the altar. Start from a different direction to give your sword another mark.']],
 ['echo0-signal',['南渡重逢','Reunion at the pier'],['读过《天门志》，点亮四季，在渡口唤回游衡。它回应的是最初那一笔。','Read the chronicle and light the four seasons. At the pier the whale answers with the first mark.']],
 ['isle',['长明洲','The far shore'],['乘鲲越过群峰，到长明洲落脚。再画星，唤它送你返航。','Ride over the peaks and set foot on the far shore. Draw again to call the whale back.']],
 ['restored',['旧印仍在','A memory kept'],['回到鳌背集后重载页面。两枚笔迹、四时灯和往返记录还在。','Reload at the market. Both marks, the four lights and the return voyage persist.']]
]
const xr=[
 ['market/press','捣米','Pound'],['market/star','连星','Trace'],['market/catch','入剑','Receive'],['market/forward','绕盘','Round the dish'],['market/route','画路','Draw a path'],['market/give','赠星','Offer'],
 ['read','翻书','Read'],['draw','召剑','Summon'],['returnArc','落剑','Land'],['stowing','归鞘','Sheathe'],['sheathed','步行','On foot'],['clouds0','乘鲲','Ride']
]
function page(root,preview=false,incoming=null){
 root=path.resolve(root)
 const read=p=>{assert(!p.includes('..')&&!path.isAbsolute(p));return fs.readFileSync(path.join(root,p))}
 const json=p=>JSON.parse(read(p+'.json'))
 const get=p=>json('Records/Trail/'+p)
 const checked=o=>{assert.equal(o.sha,sha(read(o.path)),o.path);return o.path}
 const entry=get('Public'),route=get('Route'),pads=get('Buttons'),hands=get('Hands')
 const game=sha(read('叩天门.html'))
 assert.equal(game,entry.page)
 assert.equal(game,route.page)
 assert.equal(game,pads.page)
 assert.equal(route.lab,hands.page)
 const book={story:chapter.map(([key,title,detail])=>({title,detail,files:entry.tracks.map(t=>checked(t.captures[key]))}))}
 const {gift,star}=json('Records/Axis/Walk/story').promise
 assert.equal(gift.length,49);assert.equal(star.length,49);assert.notDeepEqual(gift,star)
 book.seals={gift,star}
 book.pairs=route.angles
 assert.equal(book.pairs.length,30)
 for(const f of book.pairs)for(const k of ['Old','New'])checked(f[k])
 book.oldMissing=route.oldMissing
 for(const [key,i] of [['was',0],['now',1]])book[key]=[route.paths[i].complete,route.paths[i].cases]
 book.taps=[pads.groups.Old.taps,pads.groups.New.taps]
 const from=pads.groups.Old.deck,to=pads.groups.New.deck
 assert(from.lines===to.lines&&!to.cut&&!to.blocked)
 book.steer=['步行与御剑共 '+to.lines+' 次朝向检查。路标越界从 '+from.cut+' 次减到 0，与控件重叠从 '+from.blocked+' 次减到 0。','Across '+to.lines+' directions on foot and in flight, off-screen markers fell from '+from.cut+' to zero, and control overlaps from '+from.blocked+' to zero.']
 for(const list of book.taps)for(const q of list)for(const p of q.shots)checked(p)
 const x=hands.runs[0]
 const parity=get('StereoParity')
 assert.equal(parity.page,hands.page)
 assert.equal(parity.summary.samples,hands.runs.reduce((sum,r)=>sum+r.summary.entries,0))
 book.xr=xr.map(([k,cn,en])=>{
   const item=parity.frames.find(s=>s.key===k),photo=checked(x.captures[k])
   assert.equal(photo,item.current);assert.equal(item.to,x.captures[k].sha)
   assert.equal(sha(read(item.src)),item.from)
   return {title:[cn,en],file:photo,archive:item.src,forward:k==='market/forward'}
 })
 book.frames=x.summary.entries;book.pans=x.turns
 const {letter:l,star:y}=x.summary
 assert.equal(l.eyes,l.seen*2);assert(!l.misses&&!l.mismatch&&!y.arms)
 book.eyeText=['两次重逢共 '+l.seen+' 个星纹时点，左右眼合计 '+l.eyes+' 次视野检查。'+y.walking+' 个步行采样里，脚下都没有剑。','Both encounters contributed '+l.seen+' mark samples and '+l.eyes+' eye checks. No sword remained underfoot in '+y.walking+' sampled moments on foot.']
 if(preview){
   book.timing=[]
   for(const k of ['timingLine','result','limit'])book[k]=['测试中','Test in progress']
 }else{
   const native=get('Native'),suite=get('Suite'),portal=get('Portal'),balance=get('Balance')
   assert([native,suite,portal,balance].every(t=>t.page===game))
   assert(suite.total===281&&suite.pass+suite.fail===suite.total&&suite.untested===0)
   book.timing=[native.lines[0],native.lines[1],balance.label]
   assert(book.timing.length===3&&book.timing.every(q=>q.hz>0&&q.p95>0&&q.late>=0))
   book.timingLine=balance.legend
   const {total,initial,pass,fail,untested}=suite
   book.result=['九组回归共 '+total+' 个用例位次，首次通过 '+initial+' 项。计入单独复测后，通过 '+pass+' 项，未通过 '+fail+' 项，未测 '+untested+' 项。','Nine suites cover '+total+' checks, including repeated scenarios. '+initial+' passed on the first run. After separate rechecks, '+pass+' passed, '+fail+' failed and '+untested+' were untested.']
   book.limit=portal.legend
   assert(book.limit.length===2&&book.timingLine.length===2)
 }
 const template=fs.readFileSync(path.join(__dirname,'field351.html'),'utf8')
 assert.equal(template.split('@TRAIL@').length,2)
 const result=template.replace('@TRAIL@',()=>JSON.stringify(book).replaceAll('<','\\u003c'))
 assert(!/file:\/\/\/|[CD]:\\|https?:\/\//i.test(result))
 if(!preview)for(const m of result.matchAll(/href="([^"#]+)"/g)){
   if(m[1]==='先看这里.html'&&incoming!==null){
      assert(incoming.includes('href="循星实测.html"')&&incoming.includes('href="叩天门.html"'))
   }else assert(fs.statSync(path.join(root,m[1])).isFile(),m[1])
 }
 return result
}
module.exports=page
if(require.main===module){
 assert(process.argv[2],'Pass the release folder')
 const doc=page(process.argv[2]),file=path.join(process.argv[2],'循星实测.html')
 if(process.argv.includes('--check'))assert.equal(sha(fs.readFileSync(file)),sha(doc))
 else fs.writeFileSync(file,doc,{flag:'wx'})
 console.log('H35.1',sha(doc),Buffer.byteLength(doc))
}
