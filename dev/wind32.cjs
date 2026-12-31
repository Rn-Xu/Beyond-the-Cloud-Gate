// The report stores two actual camera records and two JPEG hashes for
// each comparison. All sources are in the local review tree. The public
// reader only needs the resulting JSON, HTML and original photographs.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
function dimensions(b){
  assert(b[0]===255&&b[1]===216,'Unexpected JPEG')
  for(let i=2;i+8<b.length;){
    assert(b[i]===255)
    while(b[i]===255)i++
    const marker=b[i++]
    if([192,193,194].includes(marker))return [b.readUInt16BE(i+5),b.readUInt16BE(i+3)]
    assert(marker!==218&&marker!==217)
    const len=b.readUInt16BE(i)
    assert(len>=2);i+=len
  }
  throw Error('Missing JPEG dimensions')
}
module.exports=function wind({proof,photos,reports,logs,digest,picture,record,save,copies}){
   const store=(key,data)=>{save(key+'.json',data);copies.add('Records/'+key+'.json')}
   const collect=key=>JSON.parse(record(reports+key+'.json'))
   const data=(folder,file)=>JSON.parse(record(photos+folder+'/'+file+'.json',folder+'-'+file+'.json'))
   const build=collect('build32')
   assert.equal(build.game,proof.build.game);assert.equal(build.lab,proof.build.lab)
   const A=data('mountH31','poses'),B=data('pinesH31','poses'),C=data('mountS32','poses')
   const before=data('finsPrior32','draws'),after=data('matchS32','draws'),mobile=data('matchS32m','draws')
   const eyes=collect('matchS32xr'),orbit=['turnH31','turnS32'].map(collect)
   assert(eyes.sha===build.lab&&orbit[1].sha===build.lab)
   assert.deepEqual(after.cameras,before.cameras)
   assert(Object.keys(C).length===46)
   const rawPose=(group,name)=>{
      if(group.cameras)return group.cameras[name]
      const {eye,target,night,t,dark,steps,gl}=group[name]
      assert(!gl&&night===Math.round(dark))
      return {eye,target,time:t,night,dark,steps}
   }
   for(let k of Object.keys(C))assert.deepEqual(rawPose(B[k]?B:A,k),rawPose(C,k))
   for(let turn of orbit){
      assert(turn.trace.length===97&&!turn.errors.length&&turn.trace.every(v=>v.eyes===2&&!v.hit&&!v.error))
   }
   const sections=[
      ['云海',[
         ['roots','鳌背望山','看右侧鳌甲下面。以前雾气沿着岩壁一层层排开，现在山脚逐渐沉入云海。'],
         ['rim','月下云根','与上一幅相同的视点换到夜间。沿山壁看下去，仍能分辨出近处鳍甲和后方山影。'],
         ['pass','日出松峰','留意日轮下的山口。石脊顺岩层起伏，阳面的草坡与背光的山凹分开。'],
         ['shoulder','桃林前山','山顶向一侧倾斜，留下能步行的缓坡。前方是悬在云上的桃林。'],
         ['white','远山留白','从天钟一带望向远山。最远一层只留轮廓，近处能看见云在石隙里聚散。']
      ]],
      ['松石',[
         ['bough','枝上天门','沿着枝梢往回看，短枝接到承重的侧枝，再汇入弯曲的主干。'],
         ['rootbed','石上盘根','侧根依照脚下石面的三角网格起伏，岩缝间留有苔痕与小金盏。'],
         ['pavilion','松间楼阁','绕到树的另一侧，近处有松皮和侧枝，远处能看见过云的天门与楼阁。'],
         ['cliff','临崖俯望','从上空看这棵树的根脚。险峻的一侧切出窄脊，朝向楼阁的一侧留有肩坡。'],
         ['tall','斜坡古木','镜头贴近山肩。顺着树根和明暗分界找出岩层的朝向。']
      ]],
      ['玄鳌',[
         ['side-0-1-8','扬鳍','在画面边缘看鳍尖上扬。原来切换到局部网格时，鳍突然失去了弯曲。'],
         ['side-1-0-8','压浪','另一边的鳍尖下探。运动中保留造型变化，鳍纹与边缘一同弯曲。'],
         ['side-3-1-6','鳌背侧影','看背甲下的后鳍与远处云峰的交界。这一组摆动姿态由检查脚本固定。']
      ]]
   ]
   const pairs=sections.flatMap(([group,rows])=>rows.map(([key,title,note])=>{
      const fin=group==='玄鳌',old=fin?'finsPrior32':B[key]?'pinesH31':'mountH31',now=fin?'matchS32':'mountS32'
      const history=fin?before:B[key]?B:A
      if(fin)assert(before.fail.includes(key)&&!after.fail.includes(key))
      else assert(!history[key].block&&!C[key].block)
      const poses=[rawPose(history,key),rawPose(fin?after:C,key)]
      assert.deepEqual(poses[0],poses[1])
      const file=[old,now].map(dir=>picture(dir,key))
      const sha256=[old,now].map(dir=>{
         const b=fs.readFileSync(photos+dir+'/'+key+'.jpg')
         assert.deepEqual(dimensions(b),[1920,1080])
         return digest(b)
      })
      assert.notEqual(sha256[0],sha256[1])
      return {group,key,title,note,file,sha256,poses}
   }))
   store('wind-frames',pairs)
   const coverage=[after.coverage,mobile.coverage,eyes.mask]
   assert(coverage.every(v=>v.compared>60&&!v.errors.length&&v.w*v.h*v.compared===v.pixels))
   assert(after.stats.lost===0&&mobile.stats.lost===0&&before.stats.lost>0)
   const rail=collect('rail32'),sleeve=collect('stitchFinal32')
   assert(rail.prior&&rail.diff===0&&sleeve.checks.every(v=>!v.different&&!v.bad))
   const clock=orbit.map(({entry:q})=>[q.ready.time,q.first,q.initial.max,q.initial.added,q.repeat.max])
   const details={pairs,clock,coverage,hardware:orbit[1].entry.ready.gpu,
          samples:Object.keys(C).length,stats:[before.stats,after.stats,mobile.stats],rail:rail.ticks,
          normals:sleeve.checks.reduce((n,t)=>n+t.vertices,0)}
   const roots=collect('canopyFinal32')
   assert(roots.data.length===24&&!roots.missing&&roots.data.every(d=>Object.values(d.checks).every(a=>a.every(n=>n>0))))
   details.grove={sets:roots.data.length,...roots.total}
   const sky=collect('skyFinal32').rows
   assert(sky.length===72&&sky.every(q=>q.worst<5&&q.bend<2))
   details.sky={scans:sky.length,peak:Math.max(...sky.map(q=>q.worst)),curve:Math.max(...sky.map(q=>q.bend))}
   details.ledger=['peaks32','peaksTouch32'].map(key=>{
      const {landings,outside,samples,routes,triggers}=collect(key)
      assert(landings.length===14&&landings.every(r=>r.request&&r.ok&&!r.contacts&&r.walk>.5))
      assert(!outside&&routes.every(v=>v.ok&&!v.contacts)&&triggers.length===1)
      return {peaks:landings.length,walk:Math.min(...landings.map(v=>v.walk)),samples,routes:routes.length}
   })
   const views=[
      ['depart','启程','从鳌背集的牌楼前出发。白天更容易认清远处的山势。'],
      ['overhead','越檐','拔剑后先升高。越过屋檐，向左前方看。'],
      ['between','寻峰','桃林与天门之间有一座顶上长着松树的高峰。'],
      ['fall','落剑','对准树旁的石面，降到坡顶。'],
      ['circle','回旋','看剑尖从树干前掠过，剑绕回脚下。'],
      ['sheathed','归鞘','收剑，再靠近树根。'],
      ['roots','盘根','步行到树根前，低头可见岩缝里的小花。'],
      ['turn','回望','回到落剑处转过身，能看见负春托着整座市集。'],
      ['call','再召','召剑，剑尖重新对准玄鳌。'],
      ['sea','归市','升到檐角上方，越过云海。'],
      ['above','降落','牌楼外有空地可以落脚。'],
      ['home','步行','降下，归鞘。从这里还可以走回桂月坊。']
   ]
   details.trails=['pathMountain32','pathMobile32'].map((tag,i)=>{
      const {trail,mesh,frames,fringe,err,issues,view}=data(tag,'path')
      assert(!issues.length&&!err&&trail.steps===trail.images&&!trail.ghost&&!trail.invalid)
      assert(!trail.hits&&!trail.blocked&&trail.home<.16&&trail.ground>.76&&trail.touches>500)
      assert(!mesh.skipped.length&&!mesh.hits&&mesh.samples>200)
      const near=frames.find(f=>f.name==='circle')
      const tree=mesh.fixed.findIndex(([name])=>name.indexOf('松干')>=0)
      assert(tree>=0)
      const gap=mesh.gaps.find(q=>q[0]===near.step)[tree+1]
      assert(gap>0)
      const stills=views.map(([key,title,note])=>{
         const {step,pos,t,arm,fly}=frames.find(f=>f.name===key)
         return {key,title,note,step,pos,t,arm,fly,file:picture(tag,key)}
      })
      assert(fringe.length>=2&&fringe.every(x=>x.match.high/(x.match.W*x.match.H)<.0002))
      return {tag,stills,view,trail,fringe,gap,samples:mesh.samples,faces:mesh.movableFaces,pairs:mesh.pairs}
   })
   for(const key of ['pathMountain32','pathMobile32','peaks32','peaksTouch32','skycheck32','turnS32','film32','fins32','fins32m','aowing32','handloss32']){
      record(logs+key+'.log')
   }
   {
      const lens=require('../tests/verifyreturn30.cjs')
      const arc=JSON.parse(fs.readFileSync('production/Grove/Return.json','utf8'))
      const wood=fs.readFileSync('production/Grove/Pine-H32.glb')
      const sword=fs.readFileSync('production/Grove/Return.glb')
      assert.equal(arc.lab,build.lab);assert.equal(arc.validation.numErrors+arc.validation.numWarnings,0)
      for(const file of ['path.json','circle.jpg']){
         assert.equal(digest(fs.readFileSync(photos+'traceInk32/'+file)),digest(fs.readFileSync(photos+'pathMountain32/'+file)))
      }
      details.arc=lens.verify(arc,wood,sword,JSON.parse(fs.readFileSync(photos+'pathMountain32/path.json','utf8')))
      record(logs+'traceInk32.log');record(logs+'recordArc32.log')
   }
   const assisted=[['knotDesk32','knot32'],['knotTouch32-mobile','knot32m']].map(([name,log])=>{
      const {records,shots,error}=data(name,'track')
      const flow=data(name,'motion')
      const at=k=>shots.find(v=>v.name===k)
      assert(!at('loomfail').done&&at('loomout').done)
      assert(shots.every(x=>!x.blocked)&&records.at(-1)[1]===5)
      assert(at('loomout').direction===-1&&at('loomout').start===3&&at('signalseal').done)
      const visible=flow.out.filter(v=>v.show),ink=visible.filter(v=>v.ink)
      const gap=Math.min(...visible.map(v=>v.rice)),drift=Math.max(...ink.map(v=>v.drift))
      assert(!flow.clips.length&&ink.length>=42&&gap>0&&drift<.001&&Math.max(...error)<1.86)
      record(logs+log+'.log')
      return {tag:name,gap,drift,count:ink.length,error:Math.max(...error),
        panel:['loomfail','loomline7','signalup','signalseal'].map(k=>picture(name,k))}
   })
   details.retry=assisted
   return details
}
