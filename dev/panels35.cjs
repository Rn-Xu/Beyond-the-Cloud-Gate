'use strict'
// Names of the saved views from the real game. No shots are synthesised
// by this catalogue. Day and night are alternative captures, never tints.
const sites=[
 {id:'Court',file:'guideview35',deck:'摘星楼',lead:'summerLit',light:0,old:['pre35','prem35','prex35'],scenes:[]},
 {id:'Crown',file:'tideview35',deck:'海月门',lead:'cap',light:1,old:['prePearl35',null,'prePearlX35'],scenes:[]},
 {id:'Market',file:'gateview35',deck:'鳌背集',lead:'moonFace',light:1,old:['oldGate35',null,'oldGateX35'],scenes:[]},
 {id:'Relief',file:'miniature35',deck:'皮影与海天台',lead:'HareNear',light:0,old:['miniOld35',null,'miniOldX35'],scenes:[]},
 {id:'Kun',file:'faceview35',deck:'游衡',lead:'smile',light:1,old:['frontBefore35',null,'frontBeforeX35'],scenes:[]},
 {id:'Galley',file:'galley35',deck:'桂月坊',lead:'malt',light:1,old:['honeyOld35','honeyOldM35','honeyOldX35'],scenes:[]}
]
const devices=['Desk','Touch','Stereo'],sizes=[[1920,1080],[393,852],[2016,1104]]
function set(i,group,keys,labels,caption,model){
  const names=labels.split(' ')
  for(let [j,key] of keys.split(' ').entries()){
     if(!names[j])throw Error('missing title for '+key)
     sites[i].scenes.push({key,title:names[j].replace(/_/g,' '),group,caption,model})
  }
}
function turn(i,group,prefix,n,caption,model){
   for(let k=0;k<n;k++)sites[i].scenes.push({key:prefix+k,title:'第 '+(k+1)+' 视角',group,caption,model,ring:[k,n]})
}
set(0,'周天仪','isle stair stir rising gate under dial',
 '全岛俯瞰 南桥入阁 铜环初起 星轨升空 仰观星轴 从仪下穿行 八卦地盘',
 '沿南桥走向星仪。外环先让开头顶的空间，走过圆心再回头，就能看见一圈圈铜环落回去。','Vault')
set(0,'西楼','entryW approachW west small pin westFoot gilt bell',
 '西桥回望 花台与月窗 日月石 内环近看 轴端镶钉 木座与光斑 环面刻度 金乌',
 '靠近圆窗边的日月石，准星对向金色的太阳，按 F 转动星轴。它能让这座仙山昼夜轮转。','Orrery')
set(0,'东楼','east wind eastRock eastRoll','东阁书案 风经 釉口近观 轴头与绢面',
 '东楼留着一册《风经》。卷轴有木芯、裱边和沿卷面收紧的绢层，瓷器从瓶口一直塑到内壁。','Treatise')
set(0,'西楼藏书','westRoll westPages','卷轴与扣 线装书页','看轴头、扣带，再沿线装书的书背找四眼订线。纸页、绢边和案板各有厚度。','Silk')
for(let i=0;i<2;i++)set(0,i?'霜花台':'芙蓉台',i?'groundE lapE':'groundW lapW','俯视花盘 花缘侧看',
 i?'东阁用霜纹。踏上花心，便能去上层寻冬灯。':'西阁用莲纹。上层是夏灯，走上花盘按 F 踏莲。',i?'Frost':'Dawn')
set(0,'过桥','bridgeE dock course courseW courseE courseS','横越中庭 向南看渡口 归星纹 西桥引灯 东桥引灯 南桥引灯',
 '读过《天门志》后，留意桥上的铜嵌石。金光流向尚未点灯的一侧，四盏齐明时改指向南渡口。','Vault')
for(let [k,prefix]of ['spring','summer','autumn','winter'].entries()){
   const labels=['春分','夏至','秋分','冬至']
   const name=labels[k]
   const blurb=['西阁下层。梅瓶瘦肩，书边收在深红的绢面内。','西阁上层。月光落在莲灯的水面，荷叶纹沿着瓶腹收进圈足。','东阁下层。菊纹绕过瓜棱，收在一对浅金色的弦纹之间。','东阁上层。雪色压低了山影的明度，壶身只留几笔冬枝。'][k]
   set(0,name,['','Lit','Paper','Books','Vase','Glaze','Seal'].map(s=>prefix+s).join(' '),
    '灯前 点灯后 屏上山水 书与器 瓷身轮廓 釉面近看 书签与印',blurb+'点灯会照亮一旁的瓷器、书页和窗格。',['Peach','Lotus','Harvest','Snow'][k])
}
turn(0,'周天环拍','rotor',12,'沿着相同轨道看星仪内外各层的轴心、环距和与地面的距离。','Vault')
set(1,'临水','bridge eastDoor westDoor down beneath step rise flank',
 '南桥 东水阶 西水阶 顺阶入水 门下仰望 阶沿 回看星仪 拱肋侧影',
 '两道金拱内侧都有水阶。顺阶入水，看到「潜游」后按 E。移动时从门下回看，留意弓肋和内弧的距离。','Gateway')
set(1,'门冠','cap fans catch side doorNight','海月珠 两翼花瓣 珠上弧光 侧看镶爪 西门与灯',
 '玉珠收进金托，周围是带中脊的瓣片。左右眼的高光由当下视线计算，转头时能看出前后层次。','Tide')
turn(1,'门冠环拍','crown',12,'沿着珠座绕行，重点看玉珠的外轮廓和环抱它的金爪。','Tide')
set(2,'入市','gate plaza bridge half joint tile step low walk market silk screen inside pillars hearth',
 '进牌楼 牌楼仰望 桥上近看 半身与台阶 石缝 转角砖 迈进市集 狮座侧面 初入长街 街心 桂月坊后窗 千灯铺后窗 桂月坊内 柱脚 炉边',
 '从双狮之间走进牌楼。脚下青石逐块切角，瓷狮下有逐层收放的石座。两间铺子的背窗加了透光绢。','Pedestal')
for(let side of ['moon','sun']){
   const name=side==='moon'?'青瓷狮':'金釉狮'
   const line='顺着'+name+'两颊看鬃毛。每个卷尖由粗向细收成单独一簇，釉色随曲面转折。完整狮身可在「万象阁」里转看。'
   set(2,name,['Face','Tag','Base','Eave','Feet','Ear','Eye','Back'].map(s=>side+s).join(' '),
       '正面 牌铭 须弥座 座缘 兽爪 耳际 眉眼 后颈',line,'Pedestal')
   turn(2,name+'环拍',side+'Angle',12,line,'Pedestal')
}
for(let [n,k] of ['South','East','North','West'].entries())set(3,'海天图 · '+['南','东','北','西'][n],
   ['Hall','Crest','Aster','Tide','Angle','Side'].map(s=>k+s).join(' '),
   '内壁全貌 脊线 五曜 波涛 斜观 侧光',
   '天阙宫右侧的莲台穿过四面潮山图。随台升降，铜线依次亮起。北面还可核对早先探入井口的筒瓦。','Tapestry')
set(3,'海天台','LotusWalk LotusBoard LotusLow LotusStone LotusPortal LotusReturn','循廊而入 登台 低视角 花心 门洞 回程',
    '从一楼走向莲台，按 F 升到书室。到二楼再走向月窗前的《天门志》。','Tapestry')
for(let [name,k] of ['Hare','Carp'].entries()){
   set(3,name?'千灯牖':'桂月牖',
      ['Gate','Path','Full','Near','Face','Link','Hinge','Edge','Back'].map(s=>k+s).join(' '),
      '门脸 街边 圆窗 皮影 眼睛 拉杆 枢纽 剪口 背面',
      name?'试一试染缸，结穗时纸鲤会换上你选的颜色。鳍片可以单独摆动。':'桂月坊外的皮影会随着石臼一起落杵。凑近看耳朵的镂空和两片手臂之间的铰接。',k)
}
set(4,'近观游衡','port nose front eye low whisker lips seam cheek throat arch rider below smile bow aft fin',
 '渡口 鼻端 正面 眼周 仰视 长须 唇角 须根 面颊 喉褶 额饰 鞍座 下颌 微笑 低首 背部 鳍窗',
 '须根接进皮肤，唇线和鼻端沿同一片曲面起伏。走完七莲，把自己的笔迹赠给游衡。四时灯亮齐后，在渡口再画五角星。')
turn(4,'全身环拍','hull',16,'核对全身轮廓、腹线和两片长鳍。完整动画在万象阁中。')
turn(4,'口鼻环拍','mouth',16,'留意唇线与侧颊的连续转折，检查鼻下和须根有无空隙。')
turn(4,'细部复查','lash',8,'从近处检查弯曲时的曲面衔接。')

set(5,'进坊','outside street counter child behind fromStove hairpin smile',
 '铺门 街口 柜前 矮座 臼旁 灶边 桂花簪 团雪',
 '沿朱栏走进桂月坊。到玉兔面前按三次 F，跟着它把桂花团捣好。再去找驮着这座小市集的玄鳌。','Hare')
set(5,'手作','board stack drawer lattice hook leftJars rightJars knot tag lid chilis',
 '月中桂 青釉叠碗 铜环竹屉 挑压竹篾 木钉与挂环 左柜 右柜 束口绳 贴罐笺签 折布盖 檐下椒串',
 '圆屏上的桂枝、金蕊和山谷都有起伏。看竹篾在交点轮流翻到上方，再看看食材罐的笺签怎样顺着瓷胎弯过来。')
set(5,'青花','beans rice malt neck lip foot scent glaze',
 '豆粉 米臼 月下游 收肩 翻口 圈足 浮桂 釉下绘',
 '从翻口内侧一直看到蜜面。绕过瓶腹能找到一只玉兔和穿云的游衡。','Honey')
set(5,'落杵','fall touch surge return impact scatter bloom brew',
 '将落 初震 涌浪 回波 臼边 溅起 第三杵 起笼',
 '在杵头落下前后，从同一位置看蜜面和散瓣。展开独立器物，俯看瓶口并拖动时间条，可重看水波怎样传向对岸。','Honey')
turn(5,'蜜罐环拍','potAngle',12,'围着案上的青花罐看一圈。连贯的桂枝画带在背面接合。','Honey')

const craft={
   Honey:['月下游 · 桂花蜜','俯看罐口，放大一点。时间条约五分之一处落杵，蜜面从臼边漾开，七朵桂花、九片散瓣顺着涟漪起伏。转至背面能找到游衡。','Galley','surge'],
   Seal:['五曜 · 海棠剑璧','青玉里封着试玩时一笔画下的星。五颗彩石各有金托，外沿嵌了两列金珠。试着翻到背面看纹样，或亲手画颗星，看看交叉的金线如何一上一下。','Market','gate'],
   Hare:['皮影 · 捣桂','把时间拖到落杵处，转至侧面。可以分清胳臂、杵头和身体各自的皮片。','Relief','HareNear'],
   Carp:['皮影 · 衔穗','看鳍片单独摆动。游戏里的染缸会改变鱼身的颜色，展台保留原色。','Relief','CarpFace'],
   Vault:['星台 · 周天仪','外圈抬升，内圈继续各自转动。游戏里走到装置下方可以穿过圆心。','Court','rising'],
   Orrery:['西楼 · 日月石','推转星轴，观察三个方向的转环。游戏里能在西楼用它改变时辰。','Court','small'],
   Tapestry:['天阙 · 海天图','侧转看铜线高出画面的厚度。随着莲台升至二楼，光线会沿壁上的潮纹推移。','Relief','EastCrest'],
   Gateway:['海月 · 水阶','侧看拱形肋条之间的留空，再对照实景看哪道阶梯通向水下。','Crown','down'],
   Tide:['海月 · 珠冠','看上方的月珠如何嵌入座中。实景中珠内的云纹和高光由视线决定。','Crown','cap'],
   Dawn:['西楼 · 芙蓉台','从斜上方看莲瓣层层收向中心，踏上去就能寻得夏灯。','Court','lapW'],
   Frost:['东楼 · 霜花台','外沿霜纹和西楼不同。游戏中光会指向下一盏灯。','Court','lapE'],
   Pedestal:['牌楼 · 须弥座','由下向上可辨认每层切角的坡度和瓷面边线。完整的两尊门狮在「万象阁」。','Market','moonBase'],
   Silk:['日月 · 绢书','压低视角看书脊穿线、纸层和绢轴的裱边。','Court','westPages'],
   Treatise:['风经 · 双耳瓶','看瓶口如何收拢到肩部，两侧的器耳留出孔洞。','Court','wind'],
   Peach:['春分 · 梅瓶','梅枝过肩，留出大片釉色。实景里窗格和春灯在两侧映到瓶身。','Court','springVase'],
   Lotus:['夏至 · 荷瓶','转动瓶子，看荷纹沿着弧面展开。','Court','summerVase'],
   Harvest:['秋分 · 瓜棱罐','由口沿向下看收腰和瓜棱。菊纹贴着每片弧面展开。','Court','autumnVase'],
   Snow:['冬至 · 玉壶春','颈细而长，瓶腹渐宽。俯看壶口，可以看到内壁。','Court','winterVase']
}
const parts=[
 ['outgoing','起笔','等五盏灯沿着你刚画的星纹重新连起来。'],
 ['circuit','折返','灯阵在鳌角转向，星火开始回到你身边。'],
 ['answerUi','相应','留意提示出现的位置。星璧展开前，文字会先退场。'],
 ['unsheath','拔剑','脚下不再留一柄静止的剑。剑与剑鞘先分离，再接住星光。'],
 ['turn','出鞘','看剑尖和穗子沿相反的弧线摆动。'],
 ['fan','离格','从剑格上浮起的是同一件东西。'],
 ['catch','展璧','看星璧与剑格分开的方向。'],
 ['opalUi','初明','一笔青金从当时落笔的地方开始亮起。'],
 ['ruby','行笔','转弯处线条收细，回描时后面一笔从前一笔越过。'],
 ['trail','落珠','一颗颗岁珠随五束光的落点依次亮起。'],
 ['jade','收笔','能辨认自己的笔迹吗？五角的宽窄和落笔的位置都留着。'],
 ['detailUi','入璧','星纹落进青玉，外圈的五颗珠子已经接住回光。'],
 ['gold','余光','看金托内侧两圈相接的腰线。'],
 ['cross','收璧','转动的外沿逐渐收回剑格。'],
 ['heart','落格','看剑格上的位置与星纹对齐。'],
 ['release','归位','星璧回到剑上，剑身带着这笔光。'],
 ['foldUi','归鞘','照着新提示，从供盘一侧绕过去。'],
 ['sleeve','收剑','看剑鞘如何跟上剑，回到身侧。'],
 ['next','向云海','剑已入鞘。继续步行到双角之间，面朝云海画路。']
]
const coin={id:'Seal',deck:'引星入剑',lead:'detailUi',light:0,scenes:parts.map(([key,title,caption])=>({key,title,caption,model:'Seal',group:'连星后'}))}
const seals=[['coinOld35','夜 · 键鼠',1920,1080],['coinOldM35','夜 · 触控',393,852],['coinOldDay35','昼 · 染穗',1920,1080]]
module.exports={sites,devices,sizes,craft,coin,seals}
