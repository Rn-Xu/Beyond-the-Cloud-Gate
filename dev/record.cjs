// Assemble the measurements, camera metadata and the offline inspection page.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
const validator=require('gltf-validator')
process.chdir(path.resolve(__dirname,'..'))
const raw='work/remaster/',out='production/Edition/',dest=out+'Records/'
fs.mkdirSync(dest,{recursive:true})
const read=(n,prefix=raw)=>JSON.parse(fs.readFileSync(prefix+n+'.json','utf8'))
const store=(n,obj)=>fs.writeFileSync(dest+n+'.json',JSON.stringify(obj,null,2))
const get=(n,src=n,prefix=raw)=>{const value=read(src,prefix);store(n,value);return value}
const sha=data=>crypto.createHash('sha256').update(data).digest('hex')
const decimal=(n,places=2)=>Number(n).toFixed(places)
const count=x=>Number(x).toLocaleString('en-US')
const sum=(a,k)=>a.reduce((n,q)=>n+q[k],0)
const worst=(a,key)=>Math.max(...a.map(q=>q[key]))
const onDisk=(path)=>fs.existsSync(path)&&fs.statSync(path).size>0
const names={hero:'青龙抬首',profile:'龙鬃侧面',front:'正面龙首',rear:'龙颈后方',gate:'御剑向天门',tree:'桃树',lotus:'莲台',bell:'天钟',range:'远山',night:'夜航',cloudPort:'天门近景',nearEmerald:'贴近青龙'}
function photos(){
 const parity=get('parity')
 assert.equal(parity.length,54)
 const delta=['pt','angle','seconds','dark'].map(k=>worst(parity,k))
 const stereo=[]
 for(const key of ['checkEyes','checkLight','xr21']){
   const rows=Object.entries(get(key,key+'/stereo').views)
   const pose=q=>rows.reduce((a,b)=>q(a[1])>q(b[1])?a:b)
   assert(rows.every(([,v])=>v.presenting&&v.hands===2&&v.gl===0&&v.dim<.001&&v.check.noCull.max===0&&v.check.depthPass.max===0))
   const [name,v]=pose(q=>q.check.maxDetail.mean)
   stereo.push({key,count:rows.length,width:v.width,height:v.height,name,worst:v.check.maxDetail.mean,large:v.check.maxDetail.large,ipd:v.ipd})
 }
 assert.deepEqual(stereo.map(o=>o.count),[45,14,20])
 get('xr20','xr20/stereo')
 get('view20','view20/study')
 get('view21','view21/study')
 const diag=get('ablation')
 assert(Object.values(diag).every(s=>s.filtered[0]===144&&s.filtered[1]===42))
 for(const {kind,name}of parity)for(const v of ['20','21']){
   const part=kind+v+'/'+name+'.jpg'
   assert(fs.readFileSync(out+'Gallery/'+part).equals(fs.readFileSync(raw+part)))
 }
 return {stereo,delta}
}
function tilts(){
 const data=[]
 for(const folder of ['sweepEyes','sweepLight']){
   const survey=get(folder,folder+'/report')
   assert(survey.total===186&&survey.angles.length===6&&survey.measurements.every(v=>v.dim<.001&&!v.cull&&!v.depth))
   const indices=[0,15,30]
   fs.mkdirSync(out+'Gallery/'+folder,{recursive:true})
   for(const entry of survey.angles)for(const k of indices){
     const file=folder+'/'+entry.id+'Sweep'+k+'.jpg'
     fs.copyFileSync(raw+file,out+'Gallery/'+file)
     assert(fs.readFileSync(raw+file).equals(fs.readFileSync(out+'Gallery/'+file)))
   }
   data.push({folder,count:survey.total,angles:survey.angles,detail:worst(survey.angles,'detail')})
 }
 return data
}
function timeData(){
 const timing=read(process.env.PAIR_NAME||'paired')
 assert(['ABBA','ABBABAAB'].includes(timing.order))
 if(!process.argv.includes('--preview'))assert.equal(timing.revision.B,sha(fs.readFileSync('work/lab.html')))
 timing.files={A:'2.0',B:'2.1'}
 for(const datum of timing.raw){
   const rawFile=datum.file
   if(rawFile&&onDisk(rawFile)){
     const detail=JSON.parse(fs.readFileSync(rawFile))
     const frames=detail.views?Object.entries(detail.views).map(([name,x])=>({name,samples:x.samples})):detail.frames.map(x=>({name:x.t,samples:x.samples}))
     datum.series=frames
   }
   delete datum.src
   delete datum.file
 }
 store('timing',timing)
 const results=[]
 for(const [key,label,size]of [['desk','桌面','1280 × 720'],['xr','WebXR 双眼','1600 × 900'],['compact','触屏模拟','411 × 814']]){
   const {A,B,warm,steps,repeats}=timing.modes[key]
   assert.equal(A.n,B.n)
   assert.equal(A.n,(key==='xr'?864:66)*timing.order.length/4)
   assert.equal(warm,12)
   const views=A.views.map((a,i)=>{
      const b=B.views[i]
      assert.equal(a.name,b.name)
      return {name:names[a.name]||a.name+' 秒',id:a.name,a:a.mean,b:b.mean,delta:b.mean-a.mean,
        triA:a.tris,triB:b.tris,drawA:a.draws,drawB:b.draws}
   })
   results.push({key,label,size,steps,repeats,order:timing.order,n:A.n,a:A.mean,b:B.mean,ma:A.median,mb:B.median,pa:A.p90,pb:B.p90,triA:A.triangles,triB:B.triangles,da:A.draws,db:B.draws,views})
 }
 return results
}
function geometry(){
 const output=[]
 for(const mobile of [false,true]){
    const detail=n=>get(n+(mobile?'-compact':''))
    const hair=detail('lockfit'),jaw=detail('jaw'),claw=detail('talons'),tree=detail('peachfit'),bell=detail('bellfit'),falls=detail('fallfit'),links=detail('links')
    const groves=get(mobile?'boughs-compact':'boughs',mobile?'twins-compact-check':'twins-check')
    const soar=get(mobile?'soar-compact':'soar',mobile?'soar-compact':'soar','work/')
    const orbit=get(mobile?'tour-compact':'tour',mobile?'jadePhone/audit':'jadeDesk/audit')
    assert.equal(hair.contacts+hair.boundaries+hair.flat+hair.repeated+hair.unpaired+hair.invalid+hair.largestSeam,0)
    assert.equal(jaw.hits+claw.self+claw.open+claw.overlaps+claw.nailContacts+tree.hits.length+tree.issues.length,0)
    assert.equal(soar.hits.length+links.items.length+links.orphans,0)
    for(const k of ['striker','eye','bearing'])assert(bell[k].bound>0&&bell[k].collisions===0)
    assert(falls.length===13&&falls.every(f=>f.primary+f.edge+f.body+f.tip+f.exit===0&&f.support===9))
    assert(Math.max(...Object.values(orbit.display))<.967)
    output.push({hair,minJaw:jaw.min,claws:claw.seams,tree:{flowers:tree.flowers,trees:tree.branches,roof:tree.canopy,lamp:tree.lampClear,gap:groves.large},bell,falls:{n:falls.length,checks:sum(falls,'tests'),entry:sum(falls,'entry')},soar,links,orbit})
 }
 return output
}
async function models(){
 const data=[]
 for(const name of fs.readdirSync('production/Models').filter(f=>f.endsWith('.glb')).sort()){
    const bytes=fs.readFileSync('production/Models/'+name)
    const info=await validator.validateBytes(new Uint8Array(bytes),{uri:name})
    assert.equal(info.issues.numErrors+info.issues.numWarnings,0,name)
    const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
    data.push({name,bytes:bytes.length,sha256:sha(bytes),triangles:info.info.totalTriangleCount,animations:gltf.animations?.length||0,nodes:gltf.nodes.length,errors:info.issues.numErrors,warnings:info.issues.numWarnings})
 }
 assert.equal(data.length,10)
 store('models',data)
 return data
}
function input(){
 const h=get('hand-contact'),loss=get('handloss')
 const guards=['guardEyes','guardLight'].map(k=>{
   const q=get(k,k+'/report')
   assert.equal(q.count,758);assert(q.safe.length===7&&q.safe.every(s=>s.dim<.001))
   assert(q.start>.99&&Object.values(q.runs).every(v=>v.points.length===126&&v.steep<.31))
   return {count:q.count,safe:q.safe.length,total:q.distance,step:q.step,first:[...Object.values(q.runs)].map(q=>q.clear),reentry:Object.values(q.runs).filter(q=>q.reentry).length,edge:q.runs.zm.points.at(-1)}
 })
 const chase=get('pursuit','pursuit','work/')
 assert(chase.frames===7350&&chase.minEye>.052&&chase.minBlade>.02&&chase.repeat&&chase.skipped===0)
 const free=get('freeflight','freeflight','work/'),reach=get('reach','reach','work/'),sword=get('scabbard','scabbard','work/')
 const timeline=get('continuity','continuity','work/')
 assert(!h.errors.length&&!loss.errors.length&&!reach.hits.length&&!Object.keys(free.contacts).length&&!sword.errors.length&&!timeline.failures.length)
 return {poses:h.states.length,pairs:sum(h.states,'pairs'),samples:loss.states.length,free,reach,sword,chase,guards}
}
function skies(){
 const sky=get('horizon')
 const card=get('cloud-pose')
 const measure=q=>({count:q.rows.length,worst:worst(q.rows,'worst'),bend:worst(q.rows,'bend'),example:q.rows.find(q=>q.pose===0&&q.dist===42&&q.h===6).worst})
 const before=onDisk(raw+'horizon-depth.json')?measure(get('previous-sampling','horizon-depth')):null
 const roll=Object.values(card).map(q=>q.roll.mean)
 assert(worst(sky.rows,'bend')<2&&Math.max(...roll)<.2)
 return {before,after:measure(sky),roll:[Math.min(...roll),Math.max(...roll)]}
}
function media(){
 const cues=get('xr-cues','xr-cues','work/')
 assert.equal(cues.frames,1200)
 const timeline=get('timeline','timeline','work/')
 get('motion','motion','work/')
 assert(!timeline.cuts.length&&!timeline.frozen.length&&timeline.pairs===6719)
 const clips=get('movements'),fits=get('movement-fit'),tracks=get('media','media','work/')
 assert(fits.pairs===sum(clips.clips,'frames')&&!fits.failures.length&&fits.clips.every(v=>v.exactInputSelection.every(Boolean)))
 assert(tracks.length===5)
 for(const film of tracks)assert.equal(film.sha256,sha(fs.readFileSync('production/'+film.name+'.mp4')))
 const inspections=fits.clips.flatMap(q=>q.versions)
 return {cues,pairs:timeline.pairs,movementPairs:fits.pairs,compare:worst(inspections,'max'),near:sum(inspections,'neighborCloser')}
}
const fmtMs=n=>decimal(n)
const signed=n=>(n>0?'+':'')+fmtMs(n)
const compact=n=>decimal(n/1e4,1)+' 万'
const countSteps=n=>n===0?'0':n.toPrecision(3)
const pct=(a,b)=>decimal((b/a-1)*100,1)+'%'
const msRow=v=>[v.label+' · '+v.size,fmtMs(v.a)+' → '+fmtMs(v.b),fmtMs(v.pa)+' → '+fmtMs(v.pb),compact(v.triA)+' → '+compact(v.triB),decimal(v.da,1)+' → '+decimal(v.db,1)]
const shot=v=>[v.name,fmtMs(v.a),fmtMs(v.b),signed(v.delta),compact(v.triA)+' → '+compact(v.triB)]
const timings=['环境与总分辨率','平均耗时（毫秒）','第 90 百分位（毫秒）','平均三角面数','平均绘制调用']
const views=['机位','2.0（毫秒）','2.1（毫秒）','变化（毫秒）','三角面数']
const txtTable=(title,rows)=>['| '+title.join(' | ')+' |','| '+title.map(()=> '---').join(' | ')+' |',...rows.map(r=>'| '+r.join(' | ')+' |')].join('\n')
const htmlTable=(title,rows)=>'<div class="scroll"><table><thead><tr>'+title.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>'<td data-label="'+title[i]+'"'+(String(v).startsWith('+')?' class="up"':'')+'>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
function findings(data){
 const {optics,perf,geometry:[g,l],gestures:u,cloud,video}=data
 const slower=perf[1].views.filter(v=>v.delta>.005).sort((a,b)=>b.delta-a.delta)
 const raised=slower.map(v=>v.name+' '+signed(v.delta)).join('、')
 const summary=perf.map(t=>t.label+' '+fmtMs(t.a)+' → '+fmtMs(t.b)+' 毫秒').join('，')+'。'
 const first=cloud.before?'修正采样前，摘星楼下方 42 米测试面相邻行最大平均跳变为 '+decimal(cloud.before.example)+' 级，修正后为 '+decimal(cloud.after.example)+' 级。':'摘星楼下方 42 米测试面相邻行最大平均跳变为 '+decimal(cloud.after.example)+' 级。'
 const delta=optics.delta
 return {
   summary,
   slower:raised?'双眼模式下，'+raised+' 毫秒。以上机位的平均渲染耗时略有增加。':'这次双眼测试的机位均未记录平均耗时上升。',
   origin:'在 2.0 的正面、侧面、背面和漫游机位分别关闭尾迹与细饰。单独关闭尾迹后，耳后的亮丝仍在。隐藏 144 条鬃部细饰及 42 条须部细饰后，密集白线明显减弱，宽鬃上的高光仍可见。主要来源是附加的细饰和过亮的反光。没有依据把所有浅色轮廓都归为模型破口。',
   sculpt:'2.1 将细饰收进有厚度的鬃束，发根压暗、脊线迎光。两根长金须及六根短须保留独立弧线。鼻翼、唇缘和眉骨随口鼻曲面起伏，舌面与牙列随下颌开合。眼睑会贴住眼球闭合，竖瞳周围有放射纹。青鳞、鎏金和鬃毛分别控制色差与反射。',
   hair:'标准与轻量两档分别检测 '+g.hair.closed+'、'+l.hair.closed+' 束封闭鬃毛与颌须，另检查各 8 根金须。每档 129 个动作时刻，共 '+count(g.hair.samples+l.hair.samples)+' 次接缝采样，未发现开边、重复面、退化面或接缝分离。17 个开口角度中，上牙到下颌的最小抽样距离为 '+decimal(g.minJaw*100,2)+' 厘米。四肢与趾爪的专项检测未发现交叉面。',
   sea:'近处 14 组、远处 58 组山体由不同偏斜、肩部起伏和石壁层理组成。迎光面有暖色反射，阴面保留偏冷石纹，松冠和山壁在相同高度隐入云中。云层跟随世界坐标，视角侧倾时保持重力方向。',
   band:first+'在 4 处位置、9 个高度、2 种距离扫描 '+cloud.after.count+' 组云层，逐行比较连续 64 条视线的绿通道和不透明度，取两者中较大差值的均值。平视角附近每行约 0.039°。全组最大行差为 '+decimal(cloud.after.worst)+' 级，最强二阶差为 '+decimal(cloud.after.bend)+' 级，量程为 0 至 255。此项隔离了云层着色器。',
   parity:'34 组单画面和 20 组 WebXR 双眼图均为 2560 × 1440。相同镜头的位置差最大为 '+countSteps(delta[0])+' 米，动画时间差最大为 '+countSteps(delta[2])+' 秒，视向与昼夜参数也已核对。每眼原始视口为 1280 × 1440，模拟瞳距约 63 毫米。',
   rig:'观龙台每档抽查环视 '+g.orbit.cruise.frames+' 帧、固定取景 '+g.orbit.fixed.frames+' 帧、42 种切换共 '+g.orbit.change.frames+' 帧。龙角、上脸与下颌取样点在环视及三处巡龙取景内均未越出画幅。镜头运动检查以预设为准，手动平移和放大允许检查模型内部。',
   stereo:'分别在 45 个标准画质机位、14 个轻量画质机位与 20 个高清对照机位切换视野剔除和山体深度预绘。两项开关对双眼像素的最大测得差异均为 0。另将远近细节切换与完整网格对照，所有检查中最差一帧的平均像素差为 '+decimal(Math.max(...optics.stereo.map(q=>q.worst)),3)+' / 255。后者取每像素 RGB 最大绝对差的平均值，局部细线和轮廓仍有差异。',
   tilt:'额外检查 '+count(sum(data.sweeps,'count'))+' 个模拟双眼姿态。两档画质各选六处，每处沿一个小范围改变相机位置、朝向、侧倾角和动画时刻，取 31 个独立样本。两眼均无视野剔除漏画或深度预绘差异，未触发保护遮罩。与完整网格相比，最大单帧平均像素差为 '+decimal(Math.max(...data.sweeps.map(s=>s.detail)),3)+' / 255。下方保留每组的首、中、末三帧，可切换画质。大角度侧倾为测试姿态。',
   boundary:'分别将相机放到龙爪腕饰旁的保护范围内，从原点沿六个方向每隔 8 厘米取一个独立姿态，测至 10 米。每档 '+count(u.guards[0].count)+' 个姿态中，起点完全变暗。沿负 X 方向，标准档移出 '+decimal(u.guards[0].first[1])+' 米、轻量档 '+decimal(u.guards[1].first[1])+' 米后首次恢复，继续前进又会进入保护范围。沿负 Z 方向，两档到 10 米仍有部分遮罩。七个正常对照机位均无遮挡。加速追龙另测 '+u.chase.cases+' 条路线、'+count(u.chase.frames)+' 帧，视点及剑身中心线与动态碰撞体的最小间距分别为 '+decimal(u.chase.minEye,3)+' 米和 '+decimal(u.chase.minBlade,3)+' 米。',
   moving:'八段视频都取自 2.0 和 2.1 同一时段的录制。每一帧把两版各 1280 × 720 的画面拼在一起。用原片从头解码的 96 × 54 灰度图，逐一核对选段起点和 '+count(video.movementPairs)+' 对输入帧，结果一致。输出视频经过压缩，左右各自与原片比较，最大的单帧平均亮度差是 '+decimal(video.compare,3)+' / 255。在 '+count(video.movementPairs*2)+' 幅画面中有 '+video.near+' 幅在压缩后更接近相邻帧，优势均不到 0.35 级。双手片段采用 IWER 模拟录像。导出帧率与设备实时刷新率分开记录。',
   collision:[
     ['桃树与亭檐','调整桥后双树的生长朝向，分开主枝，细化树皮、根系、花萼与花蕊。'+g.tree.trees+' 株桃树，近景花朵 '+count(g.tree.flowers)+' / '+count(l.tree.flowers)+'。两株目标树的主枝近似净距 '+decimal(g.tree.gap*100,1)+' 厘米。树冠到屋檐约 '+decimal(g.tree.roof*100,1)+' 厘米，至悬灯两档最小约 '+decimal(Math.min(g.tree.lamp,l.tree.lamp)*100,1)+' 厘米。','peachfit'],
     ['天钟与钟舌','重塑莲纹、钟乳、销轴、吊耳和钟舌。每档 '+count(g.bell.count)+' 个时间点，含 '+g.bell.gaps.length+' 次追加敲击。最大摆角附近撞头与钟壁最近实测 '+decimal(g.bell.striker.closest*1000)+' 毫米，考虑角度步长的保守下界 '+decimal(g.bell.striker.bound*1000)+' 毫米。','bellfit'],
     ['石槽与悬泉','重做 '+g.falls.n+' 道泉眼的石槽、铜沿和弧形水帘。每档检查 53 个流动相位，主流、外沿和垂落段没有硬穿插。上游供水段保留入岩接合，两档分别记录 '+count(g.falls.entry)+'、'+count(l.falls.entry)+' 个入口接触样本。','fallfit'],
     ['青龙与航线','标准档按约 0.084 秒的间隔检查 '+count(g.soar.total)+' 个表面点，未记录场景接触。导览可见段离相机最近的是金须，约 '+decimal(g.soar.min)+' 米。','soar'],
     ['飞剑与步行','导览检查中，相机与场景三角面最小净距 '+decimal(u.reach.closestCamera,3)+' 米，飞剑最小净距 '+decimal(u.reach.closestBlade,3)+' 米。自由移动模拟覆盖 '+count(u.free.totals.walking)+' 次步行、'+count(u.free.totals.riding)+' 次御剑与 '+u.free.totals.land+' 次降落。归鞘检查 '+count(u.sword.checked)+' 次，无记录错误。','scabbard'],
     ['手指与袖口','重做掌指连接、袖缘及腕饰。'+u.poses+' 个姿态，'+count(u.pairs)+' 对候选三角面，未发现非预期切交。另用 '+u.samples+' 帧测试食指、拇指、手腕、无名指关节及指向射线丢失与恢复，未触发多余操作。','hand-contact'],
     ['航程与入夜','112 秒导览共 6720 帧。逐对检查 '+count(video.pairs)+' 组相邻画面，没有超过检测阈值的孤立切帧或持续冻结。40 秒模拟双眼演示记录了 '+count(video.cues.frames)+' 帧，包括手柄、裸手和五处进度。','timeline']
   ],
   protocol:'同一台电脑、Chrome 与 AMD Radeon Graphics，ANGLE Direct3D 11。第一组按 2.0、2.1、2.1、2.0 启动浏览器，'+(perf[1].order.length===8?'第二组对调版本顺序，合计每版四轮。':'每版两轮。')+'各机位预热 12 帧。桌面和触屏各用 11 个航程时点，每轮每处 3 组，每组 18 帧后读取一个像素并计算组内平均。双眼模式选 12 个机位，每轮每处 36 帧，逐帧同步读取一个像素，每版共 '+perf[1].n+' 帧。数值为浏览器测得的渲染耗时，含同步开销。第 90 百分位数按每种模式的样本分别统计。',
   limits:'WebXR 采用 IWER 模拟 Quest 3。未使用实体头显或实体手机，不能据此保证头显刷新率、真实手部追踪质量和舒适度。接触检查受姿态、采样密度和碰撞体精度限制，树根入土、花瓣搭接、关节内部、手指与掌面自然贴合及供水口入岩属于设计接合。极端俯身、冲入建筑或贴入龙身时，保护遮罩可能完全变暗。模型检查镜头可以进入正常飞行不允许的位置。'
 }
}
function documents(data){
 const text=findings(data),{perf,models}=data
 const details=perf.map(o=>'<details'+(o.key==='xr'?' open':'')+'><summary>'+o.label+' · '+o.views.length+' 个机位</summary>'+htmlTable(views,o.views.map(shot))+'</details>').join('')
 const time=htmlTable(timings,perf.map(msRow))
 const checks=text.collision.map(([label,note,link])=>'<article><h3>'+label+'</h3><p>'+note+'</p><a href="Records/'+link+'.json" target="_blank" rel="noopener">查看记录 ↗</a></article>').join('')
 const md=[
   '# 叩天门 · 2.1 精修实测',
   '[直接体验](叩天门.html)　[同机位对照](同机位对照.html)　[巡龙](观龙台.html)　[模型](万象阁.html)',
   '## 青龙的亮丝与接缝',text.origin,text.sculpt,text.hair,text.rig,
   '![青龙侧面](Gallery/view21/profile.jpg)',
   '## 云海与山体',text.sea,text.band,
   '## 两版同机位实景',text.parity,text.stereo,text.tilt.replace('下方保留','[交互报告](实测报告.html#sweep)保留'),text.boundary,'[标准档边界](Records/guardEyes.json)　[轻量档边界](Records/guardLight.json)　[追龙避让](Records/pursuit.json)',text.moving,'[八段动态对照](动态对照.html)　[选段核对](Records/movement-fit.json)　[声音与帧数](Records/media.json)',
   '## 穿模和动作复查',
   ...text.collision.map(([k,v,f])=>'### '+k+'\n\n'+v+' [原始数据](Records/'+f+'.json)'),
   '## 运行开销',text.summary,text.slower,txtTable(timings,perf.map(msRow)),
   ...perf.map(o=>'### '+o.label+'\n\n'+txtTable(views,o.views.map(shot))),
   text.protocol,'[完整统计](Records/timing.json)',
   '## 模型与材料',models.length+' 件 GLB 各自通过校验，0 个错误和 0 个警告。已核对独立模型与万象阁内嵌数据。游戏中的自定义着色与通用 GLB 材质显示会有差别。 [逐件摘要](Records/models.json)',
   '## 适用范围',text.limits,
   '这是独立的本地迭代版。没有上传 GitHub，没有提交比赛。'
 ]
 fs.writeFileSync(out+'实测报告.md',md.join('\n\n')+'\n')
 const fields={...text,checks,time,details}
 const html=fs.readFileSync('dev/report.html','utf8').replace(/\{\{(\w+)\}\}/g,(_,k)=>{
   assert.equal(typeof fields[k],'string',k)
   return fields[k]
 })
 fs.writeFileSync(out+'实测报告.html',html)
}
;(async()=>{
 const data={edition:'2.1',optics:photos(),sweeps:tilts(),perf:timeData(),geometry:geometry(),gestures:input(),cloud:skies(),video:media(),models:await models()}
 if(onDisk(raw+'prior-check.json'))data.predecessor=get('prior-check')
 data.pages=Object.fromEntries(['index','Cabinet','Jade'].map(name=>[name+'.html',sha(fs.readFileSync('production/'+name+'.html'))]))
 store('summary',data)
 documents(data)
 console.log('Wrote reports for',data.models.length,'models and',data.optics.stereo.map(k=>k.count),'stereo renders')
})()
