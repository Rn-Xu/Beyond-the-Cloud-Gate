const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const pairs=[
 ...require('./festivalpairs.cjs'),
 ['firbridge','过桥入院','浮生院 · 朱桥全景','沿朱桥向浮生阁走。桥柱顶端是青瓷莲苞，左右栏板刻着卷草和透空花窗，走到桥那头就能从正门进屋。','courtBase','courtFinal','woodwayDay'],
 ['firarch','云中一跨','朱桥 · 桥拱与斜撑','御剑从桥侧掠过，能看到两端贴着山石的拱肋、横梁和斜撑。桥拱下方也留出了能飞过的空间。','courtBase','courtFinal','bridgeArchDay'],
 ['fircarve','凭栏看云','朱桥 · 花窗与桥柱','靠近桥栏能看到镂空的卷草、中央花心和木板上的铆钉。桥灯立在柱头，背后是云海。','courtBase','courtFinal','upperRail'],
 ['paintedwick','鹤过远岫','朱桥 · 绢灯画面','绕到灯柱侧面，能看到绢面被撑成曲面，画里的云山随着视角绕到背后。灯座和竹篾都做了单独的结构。','courtBase','courtFinal','edgeLampDay'],
 ['courtarrival','入夜归家','浮生院 · 夜间入口','沿着亮起的桥灯回家。檐下的绢灯把暖光落在窗格、石阶和靠近门槛的地方。','courtBase','courtFinal','woodwayDusk'],
 ['wicksteps','灯火照阶','浮生院 · 踏步受光','同一段石阶，左边已经换上了新灯，右边再加上灯火落在石材、窗纸和柱头上的反光。','unlit','courtFinal','bentDusk'],
 ['herbcourt','桃下小园','药圃 · 叠石与根系','药圃夹在桃树和朱桥之间。绕过树根能看见石头的两个孔洞，沿花盆边缘能走回桥头。','courtBase','courtFinal','gardenBed'],
 ['stoneseye','石中借景','药圃 · 对窗小洞','把视线放低，透过石孔能看到一截木阶和门廊。两个洞都能从石头另一面望回来。','courtBase','courtFinal','eastNeg'],
 ['herbstudy','露满花房','药圃 · 月见草','一盆里有三朵开花、两枝待放。花心托住露水，外层花瓣向下翻折，宽叶从盆土里一层层长出来。','courtBase','courtFinal','herbDay'],
 ['blueherb','夜露','药圃 · 暮色','入夜后露珠泛青。向花丛靠近，循着花心的微光找到可以采露的那一朵。','courtBase','courtFinal','herbBlue'],
 ['dewharvest','画圆凝露','药圃 · 采露','对花画圆，花心的水珠会聚到手边。采到的是一滴药露，带着药露进屋，泡过茶便可以开炉。','courtBase','courtFinal','dewRise'],
 ['dewseed','一盏复开','药圃 · 再生','采露之后，花瓣合拢，植株留在盆中。等十二秒再看，花会重新展开。','courtBase','courtFinal','dewBud'],
 ['cypressfoot','看得见的树根','桃林 · 根下草木','绕到树后能看到分叉的板根贴着坡面张开，蕨草和碎花沿着根间的空隙生长。','courtBase','courtFinal','plumRoots'],
 ['dougong','檐角见榫','浮生阁 · 飞椽','从二楼仰看翘檐。椽子跟着屋面弧度向墙头收拢，斜撑和木板挡住了原来露在外面的瓦背。','rafterBefore','courtFinal','rafterUpper'],
 ['verandajoist','回廊仰视','浮生阁 · 绢灯与梁','沿回廊走到风灯下方，能看见挑出的灯臂、托住它的曲撑和横过椽底的檩木。','rafterBefore','courtFinal','rafterLevel'],
 ['candleswing','檐下桃影','浮生阁 · 廊下灯光','灯下的木窗有了一层暖色，竹篾、灯穗和梁底仍保留暗部。仰望时可以从灯顶一直看到悬挂它的扣件。','unlit','courtFinal','courtLampDusk'],
 ['chimepass','过檐听铃','浮生阁 · 悬铃与屋檐','原先铃绳上方空了近一米。现在三股红绦一路接到檐底，贴近飞过时能带起铃铛和下方的丝穗。','chimeBefore','cordC','cordView'],
 ['windtemple','风过听风台','听风台 · 檐铃','在门内向外看。两只铜铃的下沿有八道起伏，铃腹嵌着青色花叶，里面的铃舌可以摆动。','chimeBefore','cordC','chimeFull'],
 ['sacredcarp','双鱼衔珠','听风台 · 玉坠','从铃下看，两条玉鱼共衔一颗红珠。鱼鳍接到珠座，鱼尾伸向外圈，透过镂空处能看到另一侧的门和云海。','chimeBefore','cordC','chimeCoin'],
 ['chimeback','檐外回望','浮生院 · 铜胎与珐琅','飞到楼外回头看铃身，可以分辨旧铜、凸起的花瓣、青色珐琅与磨亮的卷边。后方的圆门正对着云海。','chimeBefore','cordC','chimeOuter'],
 ['cranes','鹤从匣中来','密室 · 纸鹤离匣','俯身看匣盖上的白鹤。盖子刚立稳，垫上的纸鹤就沿折痕展开双翼，带着信筒飞到面前。','caseBefore','scholarM','nestBoxWing7'],
 ['tea','盏中山河','浮生院 · 茶盏','从月窗这一侧看，茶盏里升起小山、亭子和一条瀑布。绕到另一面，还能看见鹤从山后飞出来。','originalTea','scholarM','cupReed'],
 ['sealpaper','落款','浮生院 · 家书','靠近书案按 F，兔钮印章会沾上朱泥，落在字旁。读完师父的信，再去楼上找朱卷。','brushOld','scholarM','sealDeskAfter'],
 ['courtlight','入户','浮生院 · 正厅','走到门槛里，留意半夏的背毛、地板上的窗影和药柜脚下的暗部。远窗仍能看到桃枝。','roomOld','scholarM','hallEnter'],
 ['moonlight','夜读','浮生院 · 夜色','用 T 切换昼夜。六盏灯照进两层书房，地板反光沿木纹铺开，月窗透进的蓝光更容易分辨。','roomOld','scholarM','hallTonight'],
 ['teapot','春山入釉','浮生院 · 窑青茶壶','从壶嘴往回看，山色沿壶身铺开。壶把缠藤，旁边的小香炉上有一圈透光的孔。','originalTea','scholarM','cupPort'],
 ['pour','悬壶','浮生院 · 月窗前','靠近茶案，按 F。壶嘴抬高，茶汤落入碗里。水柱粗细和落点随壶身的倾角改变。','originalTea','scholarM','cupSail'],
 ['teadrip','水满则收','浮生院 · 碗沿','从另一侧看出水口、注水弧线和壶下空出的托座。茶盏盛到沿口以下，壶就会回到原位。','originalTea','scholarM','cupBrew'],
 ['toptea','拾起一缕香','浮生院 · 俯看茶盘','盘底并列三十一根木条。壶离开后能看到三圈细纹，壶落下时正好收进圆形托座。','originalTea','scholarM','cupOver'],
 ['catcup','半夏来作伴','浮生院 · 东侧回望','绕过茶案，能把壶、山和门边的狸花猫一起看进画面。留意从山头飞过的第二只鹤。','originalTea','scholarM','cupEast'],
 ['wee','山融入夜','浮生院 · 夜茶','天暗后，山的轮廓映在青瓷釉面旁。等雾气散开，盏中山会慢慢沉回茶里。','originalTea','scholarM','cupAfterdark'],
 ['study','文房四宝','浮生院 · 书案','从桌前看，左手是笔架、笔山和朱泥，中间是卷轴，右手摆着线装册和有深浅两处的砚池。','brushOld','scholarM','paperWindow'],
 ['brushes','悬笔','浮生院 · 笔架','俯身能看清笔身上的竹节、吊笔用的绳结，以及笔毛从根部到尖端的颜色变化。','brushOld','scholarM','paperStand'],
 ['jade','伏兔','浮生院 · 印钮','印章上的兔子收起长耳，伏在玉石方台上。注意印章后面的笔杆和盛朱泥的浅碟。','brushOld','scholarM','sealDeskRest'],
 ['sealflight','沾朱','浮生院 · 行印','沾过印泥以后，印章掠过卷边。此刻低头，能看清卷芯截面一层接一层的纸。','brushOld','scholarM','sealDeskFlight'],
 ['stamp','钤印','浮生院 · 低处平视','印面在卷纸上停留一刻，随后归位。再次走进这间屋子，信上还留着那枚朱印。','brushOld','scholarM','sealDeskPress'],
 ['roll','一卷春色','浮生院 · 砚端','从靠窗一侧看，玉轴头插在纸卷中。端砚向墨池内倾，边缘比研墨处高。','brushOld','scholarM','sealDeskRim'],
 ['table','木上生云','浮生院 · 书案正面','案面和腿足之间添了弧形牙板，正中嵌着螺钿。近看手边，木料从案面包到边缘。','caseBefore','scholarM','deskEnd'],
 ['feet','马蹄足','浮生院 · 案脚','把视线移到桌角下方。牙板向下收束，木腿内翻，脚底有一小片接触阴影。','caseBefore','scholarM','deskFoot'],
 ['teadesk','茶席','浮生院 · 茶案边角','壶与茶叶罐落在一张矮案上。桌面细线顺着转角折回，弧形托木把案面和四条腿连起来。','caseBefore','scholarM','deskTeaSide'],
 ['bookkey','朱卷藏风','浮生院 · 楼上书架','在二楼找垂着红穗的书脊。拉动它，再离开脚下两道铜轨，整座书架会滑向一侧。','caseBefore','scholarM','redShelfGrip'],
 ['cranechest','云外有鹤','密室 · 漆匣侧面','沿着弧盖看铜箍、排钉和两侧包边。盖子下有独立的内腔，翻起来才看得到里面的画。','caseBefore','scholarM','nestBoxSide'],
 ['hasp','鹤首扣','密室 · 横销','先抽出下方的横销，弧盖才沿背后的铰链转动。扣舌、销杆和盖子是分开的零件。','caseBefore','scholarM','nestBoxLock'],
 ['inlay','匣中画','密室 · 螺钿画','匣盖内侧有一只舒翼的白鹤。飞羽、山形和金色勾线随盖子一同转过来。','caseBefore','scholarM','nestBoxLid'],
 ['envelope','信笺与软垫','密室 · 开匣','左边是一封压好封印的信，右边是册页。中间的纸鹤先抬头，再从垫上起身。','caseBefore','scholarM','nestBoxHigh4'],
 ['craneview','一双鹤','密室 · 从旁看','站在香炉旁看纸鹤起飞。转身离开时，它会从书架滑开的门洞里跟出来。','caseBefore','scholarM','nestBoxDay'],
 ['swallow','含云吞脊','浮生院 · 正脊东首','沿正脊看过去，龙鱼的上下颌衔住梁端。鳞片顺着脊背转弯，鳍尖分作两道向内的卷浪。','kissOld','kissA','chiFull'],
 ['closeup','龙吻衔梁','浮生院 · 脊端近看','看眼睑、獠牙和鼻翼，再顺着眉脊看一条细细的米黄釉线。耳后的鳞片一层盖着一层。','kissOld','kissA','chiSide'],
 ['chiyue','月下望脊','浮生院 · 西首夜色','按 T 看夜景。冷色天光落在釉面，琥珀眼和口沿留一点暖色。转到尾鳍下面，能看到封住背部的莲花钉。','kissBefore','kissMore','chiCloud'],
 ['bird','凤栖檐角','浮生院 · 东侧飞檐','看檐角落爪处。凤鸟踩在卷云托上，朱羽叠过胸前，青羽沿屋坡拢回。再往上是鹿、灵狐和星鲲。','kissOld','kissA','jiaoFull'],
 ['firstlight','朝阳衔珠','浮生院 · 垂兽正面','正面能看到钩喙、羽冠和爪下的青釉珠。胸前的羽片沿胸腹曲面排列，翅尖之间留着一线天空。','kissBefore','kissMore','phoHead'],
 ['roofkin','三灵上檐','浮生院 · 斜脊','屋檐上的小兽也能在山中遇见。留意鹿鸣涧小鹿的玉坠、月白眉间的朱砂和游衡的双叶尾鳍。','kissOld','kissA','wuLine'],
 ['roofdeer','卧鹿','浮生院 · 靠近斜脊','鹿角向后分叉，四条腿收在身下。肩背留着梅花斑，玉坠下是浅色的胸毛。','kissOld','kissA','wuBird'],
 ['rooffox','月白抬爪','浮生院 · 斜脊第二席','从船帆一侧靠近，灵狐抬着前爪，三束尾毛向上卷。米白釉在日照和背阴处各有深浅。','kissBefore','kissMore','kinJade'],
 ['ridethewind','御剑看山','实飞 · 盘旋回望','从浮生院桥头召剑，沿檐角飞到正脊上方再回头。巡航时剑尖降到视野下方，仍能看到剑身和风痕。','gable','cruiseB','pass9','3.0 开发阶段对照　·　相同控制输入与时间步　·　桌面版连续飞行采样'],
 ['peachroof','檐外桃枝','浮生院 · 低檐','墙边桃树向院外生长，收回伸向屋面的侧枝。沿廊飞过时，花簇留在檐外，瓦面铺到边缘。','tileOld','tileD','tileSmall'],
 ['ridge','雨落千鳞','浮生院 · 主屋瓦面','隔着一臂看屋面。半圆筒瓦压在两道板瓦之间，一行行顺坡收窄，在檐端露出切面。','tileOld','tileD','tileRoll'],
 ['ceramic','莲华滴水','浮生院 · 低檐仰望','圆形瓦当中有八瓣莲花。下方的滴水瓦向檐外探出，起翘的部分也沿弧线逐片转向。','tileOld','tileD','tileSmallRim'],
 ['fret','山在门中','听风台 · 起身','退后几步看整扇门，山水横贯下部的裙板。正中的兽面衔环会随着拉门轻轻摆动。','lintelJ','fretF','home'],
 ['shou','海棠门开','浮生院 · 入内','走近时，两扇门各向一边收。花格的木框、压线和绢面分了层，五金件跟着门走，不再扫过柱础。','lintelJ','fretF','brightGate'],
 ['front','浮生阁前','浮生院 · 桥头','院门和楼上的窗格用同一种海棠纹样。进门可以煮茶、炼药，沿右边楼梯上楼还能找到一扇暗门。','lintelJ','fretF','brightWalk'],
 ['tuanxue','桂月捣香','鳌背市集 · 桂月坊','街口往西逛，先遇见白兔团雪。它把杵歇在石臼旁，抬眼看人。桂花簪偏向一侧，青玉坠子跟着耳朵轻摆。','tuBASE','tu22','keeperW'],
 ['striketool','举杵','桂月坊 · 工装与臂弯','绕到柜台侧面看它发力。两只爪子始终按在缠绳上，肘部外展，袖口留在石臼外边。','tuBASE','tu22','kitHold'],
 ['knot','系红绫','桂月坊 · 脑后','从柜台侧边走进去。红绫从眉心绕到两耳之间，在脑后打了一个偏心结，两条长短不同的带子垂下来。','tuBASE','tu22','kitTied'],
 ['eyesugar','团雪','桂月坊 · 眼睑与兔唇','眼睑沿眼球收拢。沿着鼻下的人中往下看，能看到两颗刚好露出来的门牙。','tuBASE','tu22','kitSmile','3.0 开发阶段对照　·　越过柜台的近摄机位　·　桌面版 WebGL 实机帧'],
 ['mortar','杵落莲心','桂月坊 · 石臼','向下画一笔，团雪跟着落杵。米团的形状由杵底的高度控制，臼口磨出一圈浅色。','tuBASE','tu22','pestle'],
 ['taste','一碗花蜜','桂月坊 · 糯米、艾叶与桂花蜜','一颗颗糯米落在碗边，艾叶保持卷曲的轮廓，糖浆里浮着桂花。漆盘盛着两块刚压出花纹的糕。','tuBASE','tu22','meal','3.0 开发阶段对照　·　柜台上方的近摄机位　·　桌面版 WebGL 实机帧'],
 ['steam','笼里三只兔','桂月坊 · 竹笼','第三杵落下，笼盖绕着后沿的铜销翻开。艾草、桂花、桃花三种米团各落一处，底下垫着有叶脉的竹叶。','tuBASE','tu22','treats'],
 ['warmlight','灯下桂月','桂月坊 · 入夜','按 T 入夜。八棱纱灯把暖光落在团雪的耳朵上，炉口透出一点橙红。从窗口望出去，外面还是蓝色的月夜。','tuBASE','tu22','kitDusk'],
 ['fuchun','负春而行','鳌背市集 · 云外访客','顺着市集边缘起剑，绕到左颊。眉骨向外舒展，层层颊鳞从鼻翼排到耳后，金须末端回钩。','aoH','aoL3','ao3'],
 ['eyes','琥珀照山','玄鳌 · 目光','留意上睑的弧度和眼尾两道褶，眨眼时它们沿眼球合拢。偏过头，还能看见旧铜环上垂下的小玉坠。','aoH','aoL3','aoeye'],
 ['chin','听风','玄鳌 · 正面','下颌长须从嘴角往正中层层交错。看两边的风向，鬓角和下巴的须束朝不同方向弯。','aoH','aoL3','head'],
 ['coronet','角间春色','玄鳌 · 额冠','在两角之间看青玉的嵌托。铜丝从眉心绕过两侧的小珠，向下收在额鳞上方。','aoH','aoL3','aobrow'],
 ['journey','掌中星路','鳌背市集 · 五色航标','走出市集，沿着肩甲一步步登上颈背。五枚航标嵌进拱起的甲壳，在这里可以亲手为玄鳌定一条航线。','aoHmore','aoL3','fiveNeck3'],
 ['scute','衔枝','玄鳌 · 甲上的纹样','沿街边登上外圈背甲。叶片伏在每一块鼓起的甲片上，红铜和旧金之间藏着细细的刻痕。','aoH','aoL3','plate'],
 ['oar','云桨','玄鳌 · 前鳍','盘旋到壳缘下方，看鳍面上的鳞片如何从宽厚的鳍根一路收束到边缘。前端的两枚爪向下扣住云海。','aoH','aoL3','fin'],
 ['wake','回澜','玄鳌 · 尾羽','尾下有层浅色的腹甲。飞到侧后方，能看见尾梢几缕羽片在转弯时跟着起伏。','aoH','aoL3','aostern'],
 ['plastron','覆舟','玄鳌 · 腹甲','从云海里向上看。四鳍划过天际，腹甲中央浅，两侧渐深，鳍根退进两层甲之间。','aoH','aoL3','aounder'],
 ['whale','游衡负灯','云鲸渡 · 负灯星鲲','嘴线在吻部连成一道弧，眼睑贴着角膜闭合。顺着眉梢的潮纹往后看，胸鳍根部长出弧形肩部，鳍条伸入薄薄的鳍膜。','beforeKun','kunH4','kuneye'],
 ['sail','展翼入云','摘星楼 · 展翼','从摘星楼往长明洲，星鲲先向着渡口浮出云海，转身靠岸。双翼从肩向后舒展，最外侧各有四缕鳍丝。','beforeKun','kunH4','skykun'],
 ['nocturne','灯河夜渡','入夜 · 星盘与游丝','暮色里看琥珀色的眼睛、玉色额饰和翼上散落的亮点。飞到渡口附近按 T，也能等到夜色降临。','beforeKun','kunH4','moonkun'],
 ['filigree','星盘入额','俯视 · 星盘与潮纹','抬头时，额头两列隆起的潮纹把星盘围在中央。八角星、铜托和玉石凸面有各自的曲率。','beforeKun','kunH4','kunhalo'],
 ['brocade','披霞','近看 · 绣鞍侧面','一道铜圈压着顺应背部曲面的锦布。包边在下摆打了折，挂穗从绳孔里垂下来，随风小幅摆动。','beforeKun','kunH4','kuncloth'],
 ['deck','踏星','近看 · 鞍心与星图','中间的落脚处平整，花叶藏在外圈的深红织物里。启程以后，低头可以看到鲲背的北斗七星随航程依次点亮。','beforeKun','kunH4','kunpad'],
 ['flukes','月鳞','背面 · 追风的分叉尾','从鞍后到尾柄，月牙状的鳞片逐片收窄。双叶尾鳍有厚度，金色的鳍条上有细小的色差。','beforeKun','kunH4','fluke'],
 ['crossing','掠过鹿鸣涧','实玩 · 航线避让','从摘星楼出发后，旧航线会钻进枫树的树冠。新航线先直行驶离灯笼，再绕到鹿鸣涧东侧。此组比较同一出发时间的乘客视野，两帧的空间位置不同。','acrossH1','rideH3','ride11','3.0 航线调整　·　同期第一人称视角　·　桌面版 WebGL 实机帧'],
 ['moon','月下归璧','月轮台 · 九相奔兔','还月之后，玉璧上的月光会慢慢盈满。沿着月牙铜托，从一侧的弦月数到另一侧。两边的铃铛和月白胸前出自同一副铸模。','altarF','moonG7','newmoon'],
 ['yuebai','月白','浮生院 · 与灵狐相遇','走近后院的灵狐。绒毛沿着耳廓、额头和侧颊生长，眼睑随弧度闭合。系在颈下的八瓣云铃，内外两层都能随脚步摆动。','woodsF','foxG8','fox7'],
 ['pupil','秋水为眸','侧前方 · 目光与颈饰','放大看眼睛里的暖色内圈，眉心嵌金的朱砂印，以及从脸颊到吻部的弧线。低头和抬头时，胸毛从绳结下方向两旁分开。','woodsF','foxG8','fox1'],
 ['pelt','霜绒','浮生院 · 肩颈与后腿','腹部、四肢和趾瓣现在是一片连续的皮毛。月白会向旁侧腾跃，等你走过之后再回到草坪。','woodsF','foxG8','fox2'],
 ['waning','阴晴圆缺','近看 · 月相与叶纹','月相嵌在深色的凹槽中，鎏金和翠色的小叶从相邻两枚月相之间伸展。交还月光后，听月铃可以再摇响两边的铜铃。','altarF','moonG7','moonbell'],
 ['lotus','承月莲座','细部 · 莲瓣与锁边','从台座底部往上看，仰莲与覆莲的弧度各不相同。金线沿着叶片中间的脊线走，隔片中嵌有小块青玉。','altarF','moonG7','moonsocket'],
 ['watch','月在桂枝','山巅 · 逐月终点','原先月轮立在一块不平的石头上。现在可以绕着月轮走，循石阶到桂树下，也可以从崖下御剑回看整座悬挑的台基。','altarF','moonG7','moondawn'],
 ['azure','龙来云上','驭云 · 望向龙首','留意青龙回头时的肩颈。原先前爪会伸进鬃毛，长须有时又穿过爪尖。现在颈骨顺着龙首转动，手腕与爪尖也会逐节收拢。','blueD','blueF','hero'],
 ['mane','风动耳后','侧面 · 耳廓与鬃毛','原先有一束鬃毛横穿耳朵，几缕金须也没有接入脸颊。现在毛束从耳后顺势分开，侧面能看到完整的耳轮。','blueD','blueF','profile'],
 ['gaze','金睛','细部 · 眼窝与瞳仁','从眼角看向鼻梁。金色的眼框和眼球共用一圈边缘，眼尾下方有两层压叠的小鳞。转过头时还会看到琥珀色的瞳光。','blueD','blueF','eye'],
 ['horn','苍玉生枝','细部 · 龙角分叉','龙角向五处分枝。分叉与根部的刻槽都在同一片连续角质上，深色的角根留有一道嵌金卷云纹。','blueD','blueF','horns'],
 ['jaw','吐息','细部 · 上颌与下颌','原先的几片硬质颊饰收进了颧弓，鼻翼两侧贴着小鳞。下唇和颏下的长须随下颌一同起落。','blueD','blueF','mouth'],
 ['nape','回首','背面 · 颈鳞','从背后能看见，旧版回头时会露出一块圆形后脑。现在转身的动作从龙首逐渐传到颈椎，颈鳞与鬃毛自然相接。','blueD','collarF','spine',undefined,'spineD'],
 ['foyer','听风台','修复 · 亭下望天门','画面下方的白色菱形来自借形诀。法术结束后，四十八颗发光粒子叠在了这里。修复后，站在同一处能看到完整的石板路。','coreC','woodsF','view'],
 ['tree','一树秋光','鹿鸣涧 · 树舍全景','从山径上空看鹿鸣涧。顺着老枫树干入门能找到药房，绕外侧木梯可以上二层，隔窗望向群山。','copper0','woodsF','autumn'],
 ['chi','鸣玉泉','溪岸 · 螭首与水石','螭首口中的泉水落到水面，在青苔与溪花之间荡开涟漪。顺着石板往前走，能直接涉进泉里。','copper5','woodsF','pondwards'],
 ['wind','松风索桥','桥头 · 迎客松','原先的松枝正好穿过桥头视线。把树根挪到岩脊右侧，树冠向高处伸展，脚下留出落剑和步行的空间。','ledge0','ridgeD2','abovebridge'],
 ['crest','松下听风','远望 · 初上山岭','站在桥上能看见松树长在崖边，树梢伸向云海。跨过索桥，走近右边的铜铎，能看到随风摆动的燕尾绸。','ledge0','ridgeD2','cloudgate'],
 ['ford','步过悬桥','近看 · 木板与扶索','桥面由三十一块单独削边的木板铺成。细看抓绳的绞股和红色绑结，再沿两列铆钉走向树舍。','ledge0','ridgeD2','overrope'],
 ['bank','崖上的秋草','侧面 · 山石层理','草皮与裸岩之间多了起伏的土层，石缝中长出金茅和络石。崖壁纹理沿坡面展开，贴着山崖飞也能分辨石纹。','ledge0','ridgeD2','lowcliff'],
 ['rock','雁归崖','侧面 · 凌空岩台','云海一侧的岩层向外探出。每块突出岩台的表面也参加落点计算，缓坡和陡壁分别判定。','ledge0','ridgeD2','westfoot'],
 ['bell','林间一缕风','细部 · 六瓣风铎','铜铎外壁嵌着九颗小珠，叶纹沿着铃身绕成一圈。铃舌与下方的燕尾绸各有自己的摆动。','ledge3','ridgeD2','windbell'],
 ['stud','绳结与莲座','细部 · 桥头木柱','用六枚弯曲的萼片包住青釉柱顶。红绳的两端收进绑结，扶索绕股而行。','ledge2','ridgeD2','giltbud'],
 ['return','回看鹿鸣涧','回望 · 桥尾石槛','从桥头回望，比较原来挡在眼前的平面松树，以及山脊与最后一块桥板之间补上的过渡石。','ledge2','ridgeD2','meeting']
]
const linked=process.argv.includes('--linked')
const base=[process.env.CLOUDGATE_COMPARE,'work/review','../Gallery/Compare','Gallery/Compare','production/Gallery/Compare'].filter(Boolean)
const copied=new Set()
const description='3.0 开发阶段对照　·　同一时刻与视角　·　桌面版 WebGL 实机帧'
function read(dir,key){
 const name=dir+'/'+key+'.jpg'
 const file=base.map(k=>path.join(k,name)).find(f=>fs.existsSync(f))
 assert(file,'Missing comparison frame '+name+'. Place the source alongside Gallery or set CLOUDGATE_COMPARE.')
 const buf=fs.readFileSync(file),url='Gallery/Compare/'+name
 if(linked&&!copied.has(name)){
    const dest=path.join('production',url)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    if(path.resolve(file)!==path.resolve(dest))fs.writeFileSync(dest,buf)
    copied.add(name)
 }
 const marker=buf.indexOf(Buffer.from([255,192]))
 assert(marker>=0,'JPEG SOF marker required '+file)
 return {file,w:buf.readUInt16BE(marker+7),h:buf.readUInt16BE(marker+5),sha256:crypto.createHash('sha256').update(buf).digest('hex'),url:linked?url:'data:image/jpeg;base64,'+buf.toString('base64')}
}
// Only the selected pair needs the full resolution. Decode small
// fingerprints for the catalogue instead of all the 1080p frames at boot.
const binary=process.env.FFMPEG_PATH||require('@ffmpeg-installer/ffmpeg').path
function preview(file){
 const h=require('node:child_process').spawnSync(binary,['-hide_banner','-loglevel','error','-threads','1','-i',file,'-vf','scale=192:-2:flags=lanczos','-frames:v','1','-c:v','mjpeg','-q:v','4','-f','image2pipe','-'],{windowsHide:true,maxBuffer:1<<19})
 if(h.status!==0||!h.stdout?.length)throw new Error('Preview generation failed '+file+' '+String(h.stderr||''))
 return 'data:image/jpeg;base64,'+h.stdout.toString('base64')
}
const vocabulary=[
 ['firbridge firarch fircarve paintedwick courtarrival wicksteps','浮生院 朱桥 木桥'],
 ['paintedwick courtarrival wicksteps verandajoist candleswing','风灯 灯笼 灯火'],
 ['herbcourt stoneseye herbstudy blueherb dewharvest dewseed cypressfoot','药圃 庭院 桃林 浮生院'],
 ['herbstudy blueherb dewharvest dewseed','花盆 月见草 月华草 画符 采露'],
 ['dougong verandajoist candleswing chimepass chimeback','屋檐 浮生阁 梁 椽'],
 ['chimepass windtemple sacredcarp chimeback','檐铃 铜铃 风铃 双鱼 听雨 风铎 玉坠'],
 ['cranes tea sealpaper courtlight moonlight teapot pour teadrip toptea catcup wee study brushes jade sealflight stamp roll table feet teadesk bookkey cranechest hasp inlay envelope craneview swallow closeup','浮生院 浮生阁 室内 屋子 房子'],
 ['teapot pour teadrip toptea catcup wee tea','茶盏 茶杯 煮茶 茶壶 茶具'],
 ['cranes cranechest hasp inlay envelope craneview swallow closeup','暗门 纸鹤 匣子 密室'],
 ['chiyue bird firstlight roofkin roofdeer rooffox ridethewind peachroof ridge ceramic fret shou front','屋顶 屋檐 屋脊 瓦'],
 ['tuanxue striketool knot eyesugar mortar taste steam warmlight','玉兔 兔子 月兔 团雪 桂月坊 鳌背集'],
 ['fuchun eyes chin coronet journey scute oar wake plastron','玄鳌 负春 海龟 灵兽 鳌背集'],
 ['whale sail nocturne filigree brocade deck flukes crossing','游衡 星鲲 鲸鱼 灵兽'],
 ['moon yuebai pupil pelt waning lotus watch','月白 灵狐 狐狸 月轮台 灵兽'],
 ['azure mane gaze horn jaw nape','青龙 苍龙 玉宸 灵兽'],
 ['tree chi wind crest ford bank rock bell stud return','鹿鸣涧 山路 树屋']
].map(([ids,words])=>[new Set(ids.split(' ')),words])
const manifest=[]
assert.equal(new Set(pairs.map(item=>item[0])).size,pairs.length,'Repeated comparison id')
const rows=pairs.map(([id,title,nav,text,a,b,key,label=description,newKey=key,extra=''])=>{
 const old=read(a,key),now=read(b,newKey)
 const {w,h}=old
 assert(w===now.w&&h===now.h&&old.sha256!==now.sha256,'Check shot '+a+'/'+key)
 const tags=extra+' '+vocabulary.filter(([ids])=>ids.has(id)).map(([,v])=>v).join(' ')
 const row={id,title,nav,text,label,tags,w,h,thumb:preview(now.file),old:old.url,new:now.url}
 delete old.url;delete now.url
 manifest.push({id,title,old,now})
 return row
})
fs.mkdirSync('production',{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/pairs.json',JSON.stringify(manifest,null,2))
const out=linked?'production/Views.html':'production/Compare.html'
fs.writeFileSync(out,fs.readFileSync('src/twins.html','utf8').replace('/*PAIRS*/',()=>JSON.stringify(rows)))
console.log('Pairs',rows.length,out,fs.statSync(out).size)
