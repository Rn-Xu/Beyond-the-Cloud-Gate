import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

const catalogue=[
 ['Kun','游衡 · 星鲲','Starlit Kun','渡灵','鳍翼先向外舒开，尾端随水势起落。背上的星盘留出一块平稳的乘台。',
    [[0,.054,-.301],[.583,.51,1],10.36,14.27],[[0,.272,2.338],[.79,.317,.93],4.48,6.93]],
 ['Xiaoman','小满','Xiaoman','守窑灵','拨一拨小满的视角，能看见垂耳金环、颊侧卷鬃和颈下陶铃。它在浮生阁西院守着转盘。',
    [[-.025,.409,.043],[.369,.167,1],1.216,1.072],[[0,.553,.151],[-.369,.094,1],.641,.871]],
 ['MoonFox','月白','Moon Fox','灵兽','听风铃穿过十座月门，银白的尾巴会从一条绽成三条。这里收录的是三尾形态。',
    [[-.268,.698,-.087],[.66,.246,1],2.46,2.914],[[0,.783,.526],[-.017,.079,1],1.106,.831]],
 ['MoonJelly','烛离','Moon Jelly','水灵','潮生殿里的海月。伞缘生出十二条光带，长须和短须的摆动幅度各不相同。',
    [[0,-.271,0],[.633,.083,1],1.78,1.298],[[0,.063,0],[.32,.294,1],1.021,1.093]],
 ['MemoryVase','山河瓶','Memory Vessel','灵器','瓶口、腹线、釉纹和内壁一同成形。这里演示四种轮廓，游戏里可以自己画。',
    [[0,.5,0],[.451,.189,1],1.469,1.349],[[0,.65,0],[-.864,.721,1],.817,.989]],
 ['GoldenCarp','金鳞','Golden Carp','引路鱼','鱼鳞逐片叠在脊背两侧。看金须和鳍骨怎样随身体摆动，再到照花汀找它带路。',
    [[0,.026,-.126],[1,.274,.435],1.047,1.946],[[0,.037,.178],[-.612,.258,.91],.714,.842]],
 ['Clamshell','鲛珠台','Pearl Reliquary','水府','上瓣绕铰轴开启，露出双环间的鲛珠。取走珍珠，整座蚌台会沿弧形导轨让出石门。',
    [[0,.116,.018],[.356,.37,1],2.847,2.311],[[0,.396,-.071],[-.69,.684,1],1.926,1.716]],
 ['Furnace','九瓣莲华炉','Lotus Furnace','丹器','兽足托着镂花的炉身。丹火升起时，九瓣铜叶向外翻开，炉中托出一粒金丹。',
    [[0,.971,0],[.519,.336,1],3.231,2.794],[[0,.867,.327],[.621,.275,1],1.66,1.634]],
 ['PaperCrane','衔书','Paper Crane','纸灵','暗室里藏着一只纸鹤。翅尖沿折痕展开，腹下还系着旧信和绳结。',
    [[0,.04,0],[.567,.379,1],1.803,2.547],[[0,-.08,.064],[1,-.339,.469],.763,1.353]],
 ['WishingLamp','一笔长明','Wishing Lantern','灯火','四面灯纸在竹骨之间向外弯曲。长明洲许下的心愿，会随灯回到家门前。',
    [[0,.001,0],[.618,.173,1],2.194,1.725],[[0,.108,0],[.054,.123,1],1.236,1.053]],
 ['StarTablet','步斗浮石','Star Tablet','星桥','七枚星位各有一对嵌玉金轮。翻到底面，可以看见晶坠和承接悬链的耳环。',
    [[0,-.371,0],[.936,.419,.265],2.539,4.262],[[0,-.053,1.187],[1,.591,.423],1.239,1.394]],
 ['LotusLift','回风莲台','Lotus Lift','升降台','四面包角，中间嵌着十六瓣莲纹。在摘星楼踏上莲台，就能去楼上点亮四时灯。',
    [[0,-.11,0],[.446,1,.712],2.523,2.883],[[.147,.028,.051],[.247,1,.126],1.291,1.719]],
 ['Banxia','半夏','Banxia','守药灵狸','摸摸半夏，跟着金色的足印去开药屉。炼成轻身散以后，它还想带你去一个小得出奇的院子。',
    [[.021,.511,.022],[.472,.193,1],1.326,1.193],[[.021,.701,.256],[-.326,.179,1],.734,.72]],
 ['LittleTheatre','一寸戏台','A Pocket Theatre','楼梯下','先从门上找一双猫耳。进门向左，绢幕上有一折游龙戏珠，曲折都由你来画。',
    [[-.054,.388,-.117],[-.368,.661,1],2.698,2.993],[[-.054,.334,-.794],[.111,.097,1],.874,1.98]],
 ['Tongqian','铜钱','Tongqian','司鼓','小鼓吏红巾上戴着一枚方孔钱。两只小手交替起落，槌头落到鼓皮上的时候，另一只手已经在蓄力了。',
    [[.003,.151,.089],[.457,.293,1],.447,.492],[[-.01,.22,.064],[-.367,.107,1],.313,.316]],
 ['ShadowDragon','灯影游龙','Shadow Dragon','皮影','铜钉穿过十九节鱼鳞，四足、耳后金须和下颌分开活动。转到侧面，看镂空的皮片怎样前后相叠。',
    [[0,-.022,.04],[.081,.064,1],.639,1.28],[[0,-.008,.045],[.28,.117,1],.399,.692]],
 ['Fuchun','负春','Fuchun','载市玄鳌','老鳌的甲背托起了整座集市。这一件移开街屋，露出层叠的甲片、前后鳍和双角间的行路处。',
    [[0,-3,-2],[-.616,.641,-1],54.2,78.3],[[0,-1.17,-25.21],[.44,.236,-1],18.89,22.547]],
 ['Tuanxue','团雪','Tuanxue','桂月坊','小兔举起木杵，两手跟着杵柄走。把桂花米捣三回，揭开笼盖，看看它把点心做成了谁的模样。',
    [[0,1.229,.294],[-.392,.199,1],3.328,2.994],[[.021,1.491,.201],[-.218,.109,1],2.417,2.473]],
 ['Jindeng','锦灯','Jindeng','千灯铺','锦灯的长尾巴拖在身后，握笔的手在颜料碗和灯纸之间来回。选一碗颜色，帮它收好鱼灯的穗。',
    [[.149,1.038,.053],[.448,.191,1],2.85,2.723],[[0,1.616,.245],[.274,.147,1],1.467,1.747]],
 ['SilkKoi','游鳞灯','Paper Carp','竹骨鱼灯','竹篾拱起鱼腹，透光的彩纸分片裱上。各看一眼胸鳍、燕尾和腹下的如意结，它们摆起来有先有后。',
    [[0,-.061,-.28],[1,.31,.719],1.883,2.16],[[0,.019,.259],[.71,.133,1],1.018,1.176]],
 ['MoonLion','引月','Moonrise','护市狮','西狮的青鬃在月色里泛光。走到门边请它引月，点亮沿街的鱼灯。',
    [[0,.806,.026],[.501,.264,1],2.152,1.826],[[0,1.052,.254],[-.273,.167,1],1.08,1.319]],
 ['DawnLion','司晨','Daybreak','护市狮','红金鬃毛结成旋纹，铜铃坠在颈下。天亮以后，请从东狮的爪边回望整条长街。',
    [[0,.797,.039],[-.479,.13,1],2.131,1.833],[[0,1.072,.303],[.448,.067,1],1.096,1.313]],
 ['Jiuqiu','九秋','Autumn Stag','鹿鸣涧','从树屋沿石阶下到浅溪。靠近九秋时，先动的是耳尖。它低头衔食时，颈背鬃毛随之伏下。',
    [[0,1.312,.046],[.593,.198,1],3.744,2.956],[[0,1.93,.782],[-.541,.164,1],1.57,1.673]],
 ['SeaLord','驮灯螺君','The Lantern Bearer','蜃汐海','沿海底石阶寻找一盏会走的灯。转到背面，能看见螺旋壳、负重的步足和壳口下的关节。',
    [[0,2.012,-.041],[.61,.347,1],6.52,5.85],[[0,1.413,.676],[-.368,.226,1],3.222,4.632]],
 ['Yantie','晏铁','Yan Tie','剑庐','晏铁抡锤时，肩、肘、腕随锤柄一起转。看准火星迸出的间隙，再落下你自己的剑痕。',
    [[0,.938,.217],[-.601,.232,1],2.857,2.493],[[0,1.62,.27],[.453,.132,1],.904,1.055]],
 ['Luna','蘧蘧','Dream Moth','蝶梦','上翅比下翅先动。跟着这只合欢蝶，画一卷自己的山水，再跨过画框，到山里走走。',
    [[0,.142,.261],[.381,1,.451],2.047,2.437],[[.198,.16,.181],[.196,1,-.358],1.166,1.341]],
 ['LuanShip','扶摇','Windborne Luan','栖鸾埠','从船首看鸾鸟的羽片，再绕到尾舱。九幅绸拼成的帆会鼓起，最上端的长旒各随一股风。',
    [[0,5.431,-1.018],[.641,.326,-1],25.9,34.3],[[0,1.842,-9.07],[-.833,.433,-1],8.83,9.32]],
 ['TeaService','盏中山河','Spring Tea','茶事','水从莲瓣壶口滑出，顺着弧线落进客盏。到浮生阁再沏一回，等一会儿，杯里还有山川。',
    [[.008,.167,.019],[.166,.694,1],1.353,2.222],[[.145,.249,.112],[.272,.529,1],1.061,1.315]],
 ['Writing','雁来书','Letter Home','文房','五支笔并挂，左边是朱泥，右边是端砚。挪近些看白玉章上的小兔，它还留着一对垂耳。',
    [[-.071,.174,.007],[-.376,.946,1],1.461,2.237],[[-.572,.171,-.036],[.39,.677,1],.967,1.124]],
 ['SilkLantern','鹤入画','Cranes at Dusk','宫灯','画面顺着绢面绕过八角，竹骨贴在绢外。从灯底仰看，能看见灯罩下沿的收口。',
    [[0,-.176,0],[.309,.113,1],1.97,1.12],[[0,.03,.07],[-.391,.028,1],.75,.787]],
 ['Qinghe','檐下听雨','Twin Fish Chime','檐铎','檐下有三处可动的结。风先推开铜铎，双鱼玉佩和最下端的流苏才跟着晃动。御剑从檐下经过，听听它的回声。',
    [[0,-.832,0],[.415,.048,1],2.32,1.126],[[0,-.697,.021],[.356,-.117,1],1.07,.806]],
 ['Moonwort','月见草','Moonwort','药草','花瓣从外层往内收。走过浮生院的桥，在花前画一个圆，等凝成的露珠落到掌心。',
    [[0,.577,.012],[.421,.29,1],1.894,1.504],[[0,.896,.066],[-.511,.594,1],1.052,1.293]],
 ['Lingbi','叠岫','A Mountain in Miniature','庭石','山石上有两个相通的孔洞。沿石眼转到侧后方，能看到细薄的石脊和被水磨平的转折。',
    [[0,.695,.009],[.483,.181,1],2.879,2.29],[[0,.909,.044],[.249,.134,1],1.746,1.992]],
 ['Chiwen','吞脊','Ridge Guardian','脊吻','鱼尾高卷，龙口衔住屋脊。站在翼角旁看它背后的鳞列和覆在两颊的卷云。',
    [[0,.44,.037],[1,.193,.632],1.736,1.512],[[0,.271,-.174],[-.889,.186,-1],.974,1.187]],
 ['Xuanniao','归凤','Returning Phoenix','垂兽','凤首伸出瓦垄，尾羽朝天。侧边的羽片长短错开，檐角的光会照进羽根之间。',
    [[0,.344,-.034],[1,.219,.513],1.483,1.651],[[0,.482,.181],[-.587,.238,1],.841,1.013]],
 ['Yulu','鹿衔玉','Jade Deer','屋上小兽','回看鹿鸣涧屋顶，会看见一头小鹿守着檐角。耳、角和胸前玉饰都烧在同一座瓦上。',
    [[0,.216,.006],[.748,.217,1],.762,.731],[[0,.339,.088],[-.731,.148,1],.394,.487]],
 ['FoxTile','月白迎客','Roof Fox','屋上小兽','门下有活泼的月白，檐上也蹲着一只。绕到背后，看它的尾尖怎样向瓦当收拢。',
    [[0,.193,.02],[.744,.227,1],.791,.772],[[0,.261,.128],[-.415,.151,1],.451,.48]],
 ['KunTile','游衡出水','Leaping Kun','屋上小兽','把载人过海的游衡缩成一件瓦兽。大鳍和尾梢仍留着离开水面时的弧度。',
    [[0,.207,.019],[1,.284,.691],.788,.891],[[0,.218,.091],[-.647,.319,1],.502,.551]],
 ['Tianshu','天枢衡','Celestial Pivot','观星仪','转动外圈，沿一百二十道刻线寻找北斗。内环各有一根轴，天心的八芒斗杓能单独转动。',
    [[0,1.465,0],[.247,.177,1],3.277,2.794],[[0,1.934,0],[.162,.183,1],1.126,1.24]],
 ['Yuepan','桂月承露盘','Osmanthus Dish','星台供器','青艾、桂米和胭脂三味小兔安坐在白釉内胆上。沿双耳往下看，盘身的十二瓣铜莲托着一圈玉珠。',
    [[0,.525,0],[.302,.482,1],1.532,1.853],[[0,.888,0],[-.161,.461,1],.626,.843]],
 ['Wuyao','引星玦','Star Knot','五曜阵','翻到背面能看见五道交织的金线。哪一根在上面？沿流珠绕完一圈，下一处交叉就会换到下面。',
    [[0,.039,0],[.152,.07,1],1.037,1.031],[[0,.338,0],[.51,.19,1],.327,.286]],
 ['Zhaohua','暮合','Evening Bloom','照花汀','从上方看两圈花蕊。外圈稍低，收拢时会先抬头，再和内圈一起靠近莲房。放慢动作，能看见花药上那道浅沟。',
    [[0,.104,0],[.377,.873,1],.667,.825],[[0,.129,0],[.169,1,.238],.207,.251]],
 ['Huaxin','五曜花信','The Five Star Lamps','五曜阵','看青灯收瓣。五枝长瓣向前合，间隙里的小瓣往后让。转到侧面，能看清镂空金边和珐琅槽之间的高低差。',
    [[0,.046,0],[.062,.048,1],1.466,1.534],[[0,.475,0],[.27,.102,1],.502,.526]],
 ['SwordDragon','玉宸苍龙','Jade Sovereign','灵兽','沿龙脊看一千九百三十五枚鳞片依次翻转，特写可看角枝、瞳仁和龙须。',
    [[0,.38,-.63],[-.915,.158,-1],16.6,19.3],[[-5.77,-4.3,21.7],[.95,.76,-.315],37.2,78.5]],
 ['Jiguang','霁光','Jiguang','仙剑','碧光沿剑脊的细槽流转，金羽剑格的两面嵌着青玉。',
    [[0,0,-1.23],[.463,1,.156],4.81,10.93],[[0,.055,-.214],[.24,1,.41],1.78,2.81]],
 ['CloudScabbard','霁光归鞘','Return to the Sheath','剑鞘','剑尖离鞘后，剑与鞘分开平放。归鞘前，两条中轴重新对齐。',
    [[0,0,-1.24],[.944,.477,.192],6.3,15.2],[[0,0,-.25],[.667,.986,.172],3.411,5.021]],
 ['SwordArray','十方剑阵','Ten Blades','法阵','十把分剑沿两翼依次升起，主剑立在青莲座上。',
    [[0,3.264,0],[.166,.162,1],8.43,13.7],[[0,1.63,0],[-.29,.483,1],4.67,5.14]],
 ['Lotus','金露玉莲','Golden Dew','灵植','三重花冠次第舒展。放慢动作，沿花瓣的金丝看金露升起。',
    [[0,1.45,0],[.494,.391,1],4.05,4.177],[[0,1.169,0],[.024,.814,1],1.851,2.546]],
 ['Orrery','太虚浑仪','Celestial Orrery','星仪','六重星环环抱日心，刻度、云纹与玉钉跟着各自的铜环转动。',
    [[0,0,0],[.44,.325,1],9.586,10.11],[[0,1.21,0],[.41,.32,1],4.24,5.1]],
 ['TempleBell','天阙钟','Bell of Heaven','法器','钟纽跨在肩上。看钟身与钟舌反向摆动，余响渐歇。',
    [[0,-1.24,0],[.663,.117,1],4.93,4.08],[[.034,-.503,.132],[.337,-.149,1],2.31,2.876]],
 ['CloudPearl','骊珠','Flaming Pearl','灵宝','两重金轮绕着珠心交错而过，外轮的十二道火纹向同一方向卷起。',
    [[0,0,0],[-.38,.21,1],2.417,2.62],[[0,0,0],[.648,.217,1],1.44,1.52]],
 ['Crane','丹顶鹤','Red-crowned Crane','仙禽','腕羽比肩翼晚半拍展开，滑翔时收住黑色飞羽。',
    [[0,.013,-.132],[.74,.331,-1],2.684,3.79],[[0,.194,-.853],[1,.258,-.419],.974,1.51]],
 ['Couriers','寒碧与流霞','Cloud Couriers','同门','一青一赤，两名同门踏剑同行。发带与衣摆各自随风起落。',
    [[0,1.165,-.11],[.568,.279,-1],4.258,6.092],[[-.86,1.424,-.818],[-.16,.093,-1],1.55,2.067]]
]
const folios=[...document.querySelectorAll('#volumes button')].map(b=>({b,first:catalogue.findIndex(([key])=>key===b.dataset.first)}))
const volume=n=>folios.findLastIndex(v=>n>=v.first)
const el=id=>document.getElementById(id),stage=el('stage'),vec=(...p)=>new T.Vector3(...p)
const buttons=[],nav=document.querySelector('nav'),loader=new GLTFLoader()
const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
gl.setPixelRatio(Math.min(window.devicePixelRatio,1.67))
gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.876
stage.append(gl.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.008,600)
const controls=new OrbitControls(camera,gl.domElement)
controls.enableDamping=true;controls.dampingFactor=.129
controls.rotateSpeed=.674;controls.zoomSpeed=.931
const env=new T.PMREMGenerator(gl),room=new RoomEnvironment()
const studio=env.fromScene(room,.032)
scene.environment=studio.texture;scene.environmentIntensity=.417
room.dispose();env.dispose()
scene.add(new T.HemisphereLight(0xe1f5fd,0x819ebe,1.156))
function sun(rgb,intensity,d){
 const o=new T.DirectionalLight(rgb,intensity);o.position.set(...d)
 scene.add(o);return o
}
sun(0xffdca6,2.762,[.81,1.47,-.582]);sun(0xa5ecff,1.436,[-1,.73,.617]);sun(0xffecbb,.889,[.57,.325,1])
const rim=sun(0xffe4af,.794,[.21,.415,-1])
let model,mixer,clip,bytes,idx=-1,loading=false,zoom=false,wire=false,playing=true,speed=1,elapsed=0,last=0,serial=0
const clock=el('time')
const before=vec(),after=vec(),vertical=vec(0,1,0),turnStep=vec()
let spinning=false
function orbit(angle){
 if(!model||loading)return
 turnStep.copy(camera.position).sub(controls.target).applyAxisAngle(vertical,angle)
 camera.position.copy(controls.target).add(turnStep)
 controls.update()
}
function revolve(on){
 spinning=!!on
 el('spin').setAttribute('aria-pressed',String(spinning))
}
controls.addEventListener('start',()=>revolve(false))
function toThroat(v){
 const p=model.getObjectByName('Cloud_scabbard').position
 return v.set(p.x*.231,p.y,p.z)
}
function pose(force=false){
 if(!model)return
 const [origin,dir,area,width]=catalogue[idx][zoom?6:5]
 let dist=Math.max(area,width/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360))
 const target=vec(...origin),unit=vec(...dir).normalize()
 if(catalogue[idx]?.[0]==='SwordDragon'&&zoom&&camera.aspect<.89){
   unit.set(.038,.968,-.634).normalize()
   dist=Math.max(76,38/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360))
 }
 const offset=vec(0,-dist*.005,0)
 if(catalogue[idx]?.[0]==='CloudScabbard'&&zoom)offset.add(toThroat(before))
 if(!force)unit.copy(camera.position).sub(controls.target).normalize()
 controls.target.copy(target).add(offset)
 controls.maxDistance=dist*4.8;controls.minDistance=Math.max(.216,dist*.0348)
 camera.position.copy(controls.target).addScaledVector(unit,dist)
 camera.near=catalogue[idx]?.[0]==='SwordDragon'?.086:.009;camera.far=catalogue[idx]?.[0]==='SwordDragon'?1400:488
 camera.updateProjectionMatrix();controls.update()
}
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight
 if(!w||!h)return
 camera.aspect=w/h;camera.updateProjectionMatrix()
 gl.setSize(w,h,false)
 pose(false)
}
// Reserve space for the caption at the *current* font and wrapping.
 // The interactive canvas always ends above the first line, even in a
 // detail crop, when orbiting, or on a phone with long exhibit titles.
const box=stage.parentElement,bar=box.querySelector('.topline'),legend=el('legend')
function compose(){
 const frame=box.getBoundingClientRect(),high=bar.getBoundingClientRect().bottom
 const base=legend.getBoundingClientRect().top
 if(frame.height<=0||base<=high)return
 const gap=Math.min(12,Math.max(3,frame.height*.012))
 stage.style.top=Math.ceil(high-frame.top+gap)+'px'
 stage.style.bottom=Math.ceil(frame.bottom-base+gap)+'px'
}
const frameObserver=new ResizeObserver(compose)
for(let e of [box,bar,legend])frameObserver.observe(e)
new ResizeObserver(resize).observe(stage)
compose();resize()
function label(){
 const a=catalogue[idx]
 el('title').textContent=a[1];el('sub').textContent=a[2]
 el('number').textContent=String(idx+1).padStart(2,'0');el('kind').textContent=a[3]
 el('desc').textContent=a[4]
 let tris=0,joints=0,targets=0
 const counted=new Set()
 model.traverse(o=>{
    if(o.isBone)joints++
    if(!o.isMesh)return
    tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3
    if(!counted.has(o.geometry)){targets+=o.morphTargetInfluences?.length||0;counted.add(o.geometry)}
 })
 el('stats').textContent=[tris.toLocaleString('zh-CN')+' 三角面',joints&&joints+' 关节',targets&&targets+' 形态键',(bytes.byteLength/1048576).toFixed(1)+' MiB',!clip&&'静态模型'].filter(Boolean).join(' · ')
 compose()
}
function wireframe(){
 model?.traverse(o=>{if(o.isMesh)o.material.wireframe=wire})
 el('wire').setAttribute('aria-pressed',String(wire))
}
function showTime(){
 const duration=clip?.duration||0,pct=duration?elapsed/duration:0
 clock.value=Math.round(1000*pct);clock.style.setProperty('--pct',100*pct+'%')
 el('seconds').textContent=clip?elapsed.toFixed(2)+' / '+duration.toFixed(2)+' s':'静态模型'
}
function tools(){
 for(const name of ['time','play','speed'])el(name).disabled=!clip||loading
 el('save').disabled=loading
 el('play').querySelector('use').setAttribute('href',playing&&clip?'#holdmark':'#playmark')
 el('play').setAttribute('aria-label',playing&&clip?'暂停':'播放')
 el('speed').textContent=speed+'×'
 el('detail').setAttribute('aria-pressed',String(zoom))
 el('detail').querySelector('b').textContent=catalogue[idx]?.[0]==='SwordDragon'?(zoom?'龙首':'全貌'):(zoom?'全貌':'特写')
}
function dispose(subject=model){
 if(!subject)return
 if(subject===model){
    scene.remove(model);mixer?.stopAllAction()
    if(mixer)mixer.uncacheRoot(model)
 }
 const textures=new Set()
 const geometries=new Set(),materials=new Set(),bones=new Set()
 subject.traverse(o=>{
   if(o.isMesh){geometries.add(o.geometry);materials.add(o.material)}
   if(o.isSkinnedMesh)bones.add(o.skeleton)
 })
 for(const m of materials)for(const key of ['map','emissiveMap','normalMap','roughnessMap','metalnessMap'])if(m[key])textures.add(m[key])
 for(const tex of textures)tex.image?.close?.()
 for(const a of [...geometries,...materials,...bones,...textures])a.dispose()
}
async function select(n){
 const seq=++serial
 idx=(n+buttons.length)%buttons.length
 document.body.dataset.ready='loading'
 loading=true;el('loading').hidden=false;el('loading').textContent='正在开卷'
 buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===idx)))
 buttons.forEach((b,i)=>b.hidden=volume(i)!==volume(idx))
 folios.forEach(({b},i)=>b.setAttribute('aria-pressed',String(i===volume(idx))))
 buttons[idx].scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})
 tools()
 try{
   const name=catalogue[idx][0],encoded=el('data-'+name).textContent.trim()
   let data
   if(Uint8Array.fromBase64)data=Uint8Array.fromBase64(encoded)
   else{
      const str=atob(encoded)
      data=new Uint8Array(str.length)
      for(let i=0;i<str.length;i++)data[i]=str.charCodeAt(i)
   }
   const file=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
   if(seq!==serial)return
   const loaded=await loader.parseAsync(file,'')
   if(seq!==serial){dispose(loaded.scene);return}
   dispose()
   model=loaded.scene;scene.add(model)
   model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
   bytes=file;clip=loaded.animations[0]
   elapsed=0;mixer=clip?new T.AnimationMixer(model):null
   if(clip){mixer.clipAction(clip).play();mixer.setTime(0)}
   zoom=false;loading=false;playing=!!clip
   if(location.hash.slice(1)!==name)try{history.replaceState(null,'','#'+name)}catch{}
   label();wireframe();pose(true);showTime();tools()
   render()
   el('loading').hidden=true;document.body.dataset.ready=name;document.body.classList.add('ready')
 }catch(error){
   if(seq!==serial)return
   el('loading').textContent='无法打开模型，请用支持 WebGL 2 的新版 Chrome 或 Edge 重试。'
   console.error(error)
 }
}
function render(){
 if(catalogue[idx]?.[0]==='CloudScabbard'&&zoom){
    toThroat(after);after.sub(before)
    controls.target.add(after);camera.position.add(after)
    toThroat(before)
 }
 controls.update()
 rim.position.copy(camera.position).sub(controls.target).normalize()
 gl.render(scene,camera)
}
for(const [i,[name,title]] of catalogue.entries()){
 const b=document.createElement('button'),span=document.createElement('span')
 span.textContent=(i+1+'').padStart(2,'0')
 b.append(span,document.createTextNode(title));buttons.push(b);nav.append(b)
 b.dataset.model=name;b.onclick=()=>select(i)
}
for(const {b,first} of folios)b.onclick=()=>select(first)
el('wire').onclick=()=>{wire=!wire;wireframe()}
el('spin').onclick=()=>revolve(!spinning)
el('reset').onclick=()=>{revolve(false);zoom=false;pose(true);tools()}
el('light').onclick=()=>{
 const on=document.body.classList.toggle('light')
 el('light').setAttribute('aria-pressed',String(on))
 gl.toneMappingExposure=on?.79:.876
}
el('detail').onclick=()=>{zoom=!zoom;pose(true);tools()}
el('play').onclick=()=>{playing=!playing;tools()}
el('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:speed===.25?1.5:1;tools()}
clock.oninput=()=>{
 if(!clip)return
 playing=false;elapsed=clip.duration*(+clock.value/1000)
 mixer.setTime(Math.min(clip.duration-.0001,elapsed));showTime();tools()
}
el('save').onclick=()=>{
 if(!bytes||loading)return
 const url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'})),a=document.createElement('a')
 a.download=catalogue[idx][0]+'.glb';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),6000)
}
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target===clock)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(idx+(e.key==='ArrowRight'?1:-1))}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();el('play').click()}
 if(e.key==='0')el('reset').click()
 if(e.code==='KeyB'){revolve(false);orbit(Math.PI)}
 if(e.code==='KeyO')revolve(!spinning)
})
gl.domElement.ondblclick=()=>el('detail').click()
gl.setAnimationLoop(ms=>{
 const dt=last?Math.min(.071,(ms-last)/1000):0
 last=ms
 if(!model||loading||document.hidden)return
 if(spinning)orbit(dt*.236)
 if(clip&&playing){
    elapsed=(elapsed+dt*speed)%clip.duration
    mixer.setTime(elapsed);showTime()
 }
 render()
})
addEventListener('hashchange',()=>{const n=catalogue.findIndex(([k])=>k===location.hash.slice(1));if(n>=0&&n!==idx)select(n)})
const initial=catalogue.findIndex(([key])=>key===location.hash.slice(1))
select(Math.max(0,initial))
