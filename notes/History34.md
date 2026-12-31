# 叩天门 · 五曜入剑
Beyond the Cloud Gate · Five Stars · 3.0 · H34

第一人称仙侠世界，使用 JavaScript、Three.js 和 WebXR。你可以从玉兔的摊位开始，画一颗星，把这笔星纹送给云里的鲲。也可以留在浮生院，进屋翻书煮茶，去照花汀的水下找鲛珠，或在藏剑峰御剑破封。

## H34 · 案上乾坤

按 M 去天阙宫。按 E 召剑，空格升高，找到天钟上方的玉兔月梁，从主殿二楼正中的门洞飞进去。按 C 降在案前，等剑绕回脚下，按 E 归鞘，走到月窗前对准《天门志》按 F。让纸上的金光给你指路。

- 墨迹成水，手卷上升起两座楼、一座桥和九座山。金光会停在下一盏灯所在的楼层。去摘星楼，西楼点春、夏，东楼点秋、冬。乘莲台上楼。点亮后再回来看，卷上对应的窗会常亮。四灯全明时，看渡口的圆环，到摘星楼的南渡口画圆唤鲲。读卷只给线索，进度来自实际点灯。H34 中央星仪周围的落脚处很窄，从石盘外沿绕向两侧的平桥。也可以御剑飞到阁前再落下。
- 「案上乾坤.html」可以拉动开卷时间、预览不同灯数、对照 288 组同机位画面、转看梅瓶、香炉与锦垫，或观看 37.7 秒的双眼读卷过程。单件模型采用中性展灯和简化材质，真实光照看右侧新版实景。近景环拍使用检查机位，可能越过行走边界。画面中有桌面、触屏模拟和双眼模拟。
- 「月下天阙.html」和 Court 保留上一轮 H33 的月梁、门窗、牌匾和旧书室。历史的 H32 主线检查、青龙、荷花和松峰资料在「实测报告.html」及 Records 中。「独显实测.html」和 Field 记录 H34 的主线实跑，旧版 H33 的独显数据另存于 Records/H33-G15。
- Windows 可运行「独显启动.cmd」，它向 Chrome 请求高性能显卡并打开 Start.html。启动页显示检测到的设备。独显入口单独使用 %LOCALAPPDATA%\CloudGateXR\H34。请保持同一文件位置、浏览器和打开方式，普通浏览器、旧版和独显入口之间不会自动同步进度。直接双击 HTML 不会执行脚本。
- 本轮在 G15 的 RTX 3060 Laptop 上测得，正式页市集入口站立时，1920 × 1080 桌面浏览器平均每秒回调 75.84 次，393 × 852 竖屏模拟为 128.85 次，2016 × 1104 的 IWER 双眼模拟为 44.50 次。双眼未达到连续 72 Hz。另测实验页一次冷启动到标题约 55.87 秒，首次转身最慢一帧 89.8 毫秒。以上仅代表这台电脑当时的浏览器。实体手机、真实头显、佩戴舒适性和长时间运行仍待验证。

## 直接体验

把完整交付包解压到一个文件夹，用支持 WebGL 2 的 Chrome 或 Edge 打开「先看这里.html」。主游戏「叩天门.html」单独复制也能运行。电脑无需本地服务器。按 Enter 开五曜入剑，空格从浮生院步行出发，E 御剑入山。进入之后再按空格可以升空。在触屏上点相应入口。右上角可切换中英文。首次启动要解码材质并建立地形、角色和碰撞数据，请等山景进度条走完。

| 操作 | 键鼠 |
| --- | --- |
| 环顾、平移 | 拖动画面或方向键、WASD |
| 交互、作画 | F 跟随眼前提示，Q 在附近重画，按住鼠标一笔画完 |
| 召剑、归鞘 | E，需在可落脚平台上收剑 |
| 升降、落地 | 空格上升，C 下降。C 落地后可重新起飞，迈步自动归鞘 |
| 近看、入水 | 照花汀可走下水阶，在浅水按住 C 俯身。摘星楼入水后按 E 潜游，空格上浮，C 下潜，E 落底 |
| 导航 | M 山图，J 山行录，F1 帮助 |
| 画面 | T 昼夜，H 隐藏界面，G 全屏，V 声音 |

在鳌背集进门左转，找团雪捣三杵。蒸笼打开后带走桂花团，到长街尽头奉上。从金线上任一枚星结开始，顺向或反向连完五颗，回到起点松手。抬头看双角，等飞剑收下这一笔。绕过供盘走到鳌首，对云海画一条线，再按 F 循墨御剑。七盏莲灯沿路打开。站稳后等游衡俯首，对准额心按 F。转身朝向来路返航。赠礼和剑印各有自己的记录，之后重画不会悄悄替换星鲲已经收到的星。

WebXR 需要支持沉浸式 VR 的浏览器和安全来源。在有权限的 HTTPS 静态服务中使用 Web.zip 的内容。先选择五曜入剑，再点 VR。左手短捏交互，左手捏住平移行走，双手捏合后右手凌空画阵。放开时放低手看向双角。手柄可以用左扳机互动、右握键画符。模拟测试不能代替真机验证。

## 本地构建

开发环境为 Windows、Node.js 24、npm、Chrome。首次构建按锁文件安装依赖。运行成品无需联网。脚本使用工作目录内的 production 和 work 存放输出。打开新的源码目录进行重建，不必碰原交付包。

~~~sh
npm ci
npm run build
npm run lab
~~~

- production/index.html 是不含测试接口的单文件。work/lab.html 用于重放。设置环境变量 CHROME_PATH 可指定浏览器。
- npm run cabinet 导出 43 件本轮展品、独立骨骼青龙，并读取 9 件同项目旧藏，生成 production/Models 和可离线使用的 production/Cabinet.html。每件作品可独立导出 GLB。通用 PBR 播放器没有游戏中的雾、动态眼神和交互状态。
- npm run test:cabinet 在生成万象阁后运行。node --expose-gc tests/collection30.cjs 核对独立 GLB 与展厅内嵌数据，检查 glTF 格式。用 node tests/showcase30.cjs --all 检查列表内每个展品，并在六件重点模型上暂停，截取同一姿态的线框。模型导出需要较多内存，避免与影片录制并行。
- 若只查看个别模型，在「实测报告.html」的三维近观部分展开「按名称取出单件模型」，搜索作品名、场景或 GLB 文件名。页面提供 53 份独立文件的链接。Records/catalogue.json 可核对中英文名、来源分组、面数、顶点数、骨骼关节数及 SHA-256。
- 原始形体由 src 中的曲面、骨架、参数和动作代码及 assets 中的烘焙数据共同定义。GLB 便于检查几何与选定动画。展品之外的世界结构请在源码或运行版中查看。

### H34 书室复查

从已构建的源码根目录运行。先做几何测试和 GLB 导出，再逐项启动浏览器。每个 --label 请使用未占用的名字，保留原始记录。使用本机 RTX 3060 复现时可以在 node 后面插入 -r ./tests/g15rtx33.cjs，该参数会检查并请求 3060，其他 GPU 直接运行原命令即可。

~~~sh
node tests/incense34.cjs --check
node tests/petals34.cjs --check
node tests/deskfit34.cjs --check
node tests/paperfit34.cjs --check
node tests/foundry34.cjs --check
node dev/chamber34.cjs
node tests/study34.cjs --orbit --label=inspectDay
node tests/study34.cjs --mobile --orbit --label=inspectPhone
node tests/study34.cjs --xr --orbit --label=inspectEyes
node tests/study34.cjs --paper --states --label=observeLamps
node tests/deskstep34.cjs --check --again --label=walkStudy
node tests/deskstep34.cjs --check --again --mobile --label=tapStudy
node tests/palacexr34.cjs --room --near --check --capture --label=palaceRide
node tests/palacexr34.cjs --room --near --check --stalls --label=palaceHold
node tests/inkroute34.cjs --label=readToWhale
node tests/tilesweep34.cjs --sweep --repeat --surface --label=partsNow
node tests/tilesweep34.cjs --sweep --repeat --label=colourNow
node tests/silkflight34.cjs --room --near --check --label=filmStudy
~~~

- work/reports 是数值记录，work/review 是游戏原帧。封装的记录在 Records/Chamber。桌面和触屏绕桌各走 6,902 个步进，三处入口分别定点起步，行走、升降、读卷和点灯使用游戏逻辑。未直接写入亮灯标识。连续进门测试从山图开始，以模拟手指操作，走到书案前，再召剑出门。双眼短片另录，头部方向转动做过缓动处理，60 Hz 推进、30 帧输出，个别手部转向较快。手部由脚本控制。
- inkroute34 使用正式页、空存档、游戏山图和键鼠输入。实拍记录 Chamber/Trip/story.json，标明 45 个检查点和 5,303 个固定时钟推进帧。实走含入室、三次读卷、两座楼共四盏灯、两次画圆与乘鲲往返。没有手动写入灯或航行标记。时钟由脚本控制，存档中的游玩时间不能用作性能基准。脚本的 --rehearse 参数另用实验页读取诊断坐标。
- tilesweep34 在书室的窗、门和楼板附近测试视野裁剪，与关闭该项的同一版画面对照。给命令分别加 --mobile、--xr 并换标签可运行其余两种模式。--surface 保留几何和着色器裁切，给写深度的片元编码物体与分段深度，不包括透明层，哈希可能碰撞。普通模式检查含透明层的颜色输出。只针对第一组有差异的通道做 6 次交错重绘，记录两边取值范围是否重叠。详情见 Records/Chamber/可见面核对.json。双眼的编码重绘有 1 个通道残差 1 级，位于没有减少绘制面的白天升降台机位。颜色输出三种视图分别为 8、8、94 个通道有稳定差异，最大 1/255。单次比较有更大波动，详见原始数值，不能据此宣称逐像素一致。
- 新旧两侧用完全相同的时刻、位置和朝向。复原 H33 请看 Chamber/复核资料.zip，在另一份干净源码上还原八个源文件，执行 npm run lab。将 LAB_FILE 设为旧实验页绝对路径，用三条 --orbit 命令换标签拍摄。复查上版入室动作用 --room --near --check --capture --prior。比较结束后移除该环境变量。对照中的部分相机专为观察器物设置，不能用来证明角色能走到镜头位置。
- 香炉烟迹测试仅覆盖约四分之一半径的烟芯穿孔，烟晕可掠过金属。梅花与花蕊、枝梗等有意衔接，几何检查关注指定的非连接部位。书卷的桥顶与飞檐按每秒 120 段检查，一次开合共 1,248 段。这里只对列出的结构、动作和时间区间负责，不能证明全部场景的任意轨迹都没有穿插。
- 书室光照数据在 assets/rooms34.png。若改动几何或光源，在单独源码副本先 npm run lab，再运行 node dev/silkscan34.cjs、node dev/silkfield34.cjs，并重新构建。前者读取场景的三角面，后者使用体素区域及书案阴影采样。默认不需重新烘焙。
- 查看器可重建。将完整包中的 Chamber 和 Records/Chamber 连同相对路径复制到单独的 production 目录，运行 node dev/deskspread34.cjs。dev/welcome34.html 为首页原稿。完整成品的检查将 KIT_DIR 设为含「先看这里.html」的目录，运行 node tests/studioview34.cjs --all --complete --label=checkChamber 和 node tests/fieldview34.cjs --label=checkField。
- 额外的室内与市集耗时取自四次独立启动。设 OLD_LAB 为 H33 实验页，LAB_FILE 为 H34 实验页，运行 node tests/deskpair34.cjs --study --label=roomNow 和 node tests/deskpair34.cjs --label=fairNow。均按 H34、H33、H33、H34 顺序采样，每版每套 1,302 帧。用 COURT_GPU 指定 ./tests/g15rtx33.cjs 可请求同款独显。详见 Field/Records.zip。

### H33 月下天阙历史复查

本节在按上文复原的 H33 副本上逐条运行。不要同时开多个图形进程。生成结果位于 work/reports 与 work/review。--capture 保存完整双眼帧。需要复现本机 3060 检测时，可在 node 后插入 -r ./tests/g15rtx33.cjs，其他 GPU 直接运行原命令。

~~~sh
node tests/run30.cjs release quick flight water
node tests/palacexr33.cjs --check --capture --label=flightNow
node tests/palacexr33.cjs --check --room --capture --label=loftNow
node tests/palacexr33.cjs --check --stalls --capture --label=slowNow
node tests/angles33.cjs --label=hallNow
node tests/angles33.cjs --label=hallXrNow --xr
node tests/angles33.cjs --label=hallMobileNow --mobile
node tests/pane33.cjs --label=windowsNow
node tests/framefit33.cjs --label=fitNow --check
node tests/moonclear33.cjs --check
node dev/moonasset33.cjs
~~~

- 上面第一条会重建正式页和调试页。最后一条从当前源码导出月梁到 production/Court，导出的几何由 glTF Validator 检查。
- 想重建近观页，先将完整包中的 Court 文件夹复制到这个源码副本的 production 下。执行 node dev/atelier33.cjs。检查页面时设置 KIT_DIR 为包含全部成品的目录，再运行 node tests/courtview33.cjs --all --complete --label=inspectCourt。双眼手势由 IWER 生成，窗口模拟的相机诊断没有用到真实头显。
- 复原 H32 的参考页用第二份源码，在该副本上使用 Court/复核资料.zip 内的 H32/src 文件替换同名文件，重新执行 npm run lab。把 OLD_LAB 指向它的实验页，在未替换的 H33 源码副本上执行 node tests/deskpair33.cjs --label=pairNow。四次独立启动按 H33、H32、H32、H33 顺序。历史报告的 H31 和 H32 对照使用另一套脚本。
- H33 只精修了五间月梁、二层门扇、暖窗与匾额，校正了隔层敲钟和起飞提示。标准版月梁及门扇合计 53,960 个三角面，轻量版 38,400 个，楼板与柱网单列。瓦面检查覆盖天阙宫这一层屋顶，书室实跑也只代表给出的路线。未穷举所有视点和室内转身动作。

## 验收与复现

~~~sh
npm test
npm run test:stars
npm run test:water
npm run test:flight
npm run test:release
~~~

tests/run30.cjs 按顺序运行浏览器并将每项的状态、时长与版本摘要写入 work/checks。test:all 包含大量长测。建议先跑上面几组。碰撞检测包括实走、剑的扫掠和部分网格的三角面相交。采样不能证明所有玩法轨迹都无接触。

~~~sh
node tests/publicfestival30.cjs --again --capture --label=publicReview
node tests/publicfestival30.cjs --again --capture --signature --label=signatureReview
node tests/publicfestival30.cjs --mobile --en --again --capture --signature --label=phoneReview
node tests/starloom30.cjs --wrong --check --flow --reverse --wiggle --aim --capture --hd --label=knotDesk
node tests/starloom30.cjs --wrong --check --flow --reverse --wiggle --aim --capture --mobile --label=knotTouch
node tests/handloss.cjs
node tests/threshold30.cjs --label=titleReview
node tests/edgeblade30.cjs --capture --label=clearanceReview
node tests/study.cjs hero front profile rear ear nose eye scales talon lid0 lid1 lid2 lid3 lid4 lid5 lid6 lid7 lid8 lid9 full
node tests/publicramble30.cjs --seed --label=walkReview
node tests/realtime30.cjs --label=liveReview
node tests/realtime30.cjs --mobile --label=liveReview
node tests/realtime30.cjs --xr --label=liveReview
node tests/lilyshow30.cjs --full --label=flowerReview
node tests/marketxr30.cjs --gift --parcel --loom --blossom --rest --capture --hand-arc --profile --label=handsReview
node tests/festivalcost30.cjs --sweep --bench --label=rangeReview
node tests/festivalcost30.cjs --sweep --bench --mobile --label=rangeReview
node tests/festivalcost30.cjs --sweep --bench --xr --label=rangeReview
~~~

仅复现 H32 历史数据时，若另有 H31 的实验页，可把 OLD_LAB 环境变量设为它的本地路径。以当时 H32 的 work/lab.html 为新版，运行 node tests/balance30.cjs --label=pairedReview。四次独立启动按新版、旧版、旧版、新版排列。固定各自的相机和时刻，先预热再计时。脚本核对 21 个位置、两眼、画布尺寸、图形设备与每版实际提交的几何数量。每次复测请换标签，以免混入之前的计数。上版实验页不随本版分发。只看结果可直接打开实测报告的「性能」或读取 Records/duo32.json。

正式页主线与实走用空存档，测试只从页面控件、画布和输入事件进入，使用可复现的帧时钟。实验页另外使用固定眼位、游戏步进和真实绘制读回。性能脚本每个视点预热 5 帧，接着计时 31 帧。含同步读回，不能据此推断实体头显帧率。移动尺寸由桌面 Chrome 模拟触屏。IWER 为 WebXR 提供双眼和手部数据。可选 --memory 输出测试会话的临时 Chrome 进程号，Windows 下可另开 PowerShell 运行 tests/vitals30.ps1 -Label rangeReview，按 XR、桌面、触控顺序测量并在最后一组结束时停止。硬件计数器可能需要本机读取权限。

realtime30 会在正式页点击五曜入剑，站在鳌背集入口。保留画质自适应，预热 4 秒，用动画回调采集约 15 秒时间间隔和画布尺寸。双眼模式使用模拟会话。浏览器回调包含调度开销，无法得出真实设备的显示帧率。threshold30 以按键重复事件和鼠标分别测试首页三条入口。publicramble30 的 --seed 包含从摘星楼金拱门一路走到水下螺君面前、接过海种再上岸。

starloom30 在实验页上从桂月坊步行到供盘，走位、环顾与昼夜受控。先画一圈测试错误手势，然后重试，从另一枚星结反向连线，并在笔画里加入小幅摆动。另有 handloss.cjs，在模拟手部输入中逐次移除一个关节，检查失去追踪时的误触和恢复。

lilyshow30 用固定镜头观察照花汀同一朵花由日入夜。「花心」「俯视」「整株」三个视角分别采样 73 个时刻，每隔 6 步保留一幅 1920 × 1080 的原图。在完整目录打开实测报告，拖动日照滑杆，比较各 13 对新旧同机位画面。两版的采样位置、相机方向、光照进度、花瓣的收拢量等可查 Records/petalA31-poses.json 和 Records/petalD31-poses.json。旧版对照图来自历史记录，当前源码只能重建新版。

edgeblade30 从自由飞行测试里取照花汀面向栏杆的极端起飞，记录靠近障碍时的保护距离。脚本每帧绘制真实场景，同时计算不透明网格在相机近裁面附近的顶点数。这个统计不能证明相机和武器之间没有物体遮挡，还需要在 work/review/clearanceReview 看原帧。study.cjs 以独立观察机位拍摄青龙，默认输出到 work/remaster/study。它可以近到正常行走不能到达的位置。

## 松峰、松根与鳌鳍

从山图进入鳌背集，白天按 E 召剑，长按空格高过檐口，往左前方飞向孤松。落到树旁时，按 C 让剑绕回脚下，再按 E 归鞘。看过树根，转身能望见负春的全貌。回市集先升高，飞到牌楼外再降落。

完整目录的「松峰近观.html」在同一视角下旋转两版几何。点「枝杈」暂时藏起松针，点「盘根」后取消「岩体」可以检查根尖。点「回剑」看一段 4.85 秒的实际落剑动作。「最接近」跳到剑尖参考点距离木面最近的一帧。「原视角」可切换同一时刻的回旋实景和检查模型。拖动旋转，滚轮或双指缩放，右键平移。方向键与加减号也可控制相机。「实测报告.html」的松峰段有 13 组 1920 × 1080 的同机位实景，底部可逐步查看从牌楼到松峰的往返。

- Grove/Pine-H32.glb 取自飞来峰的一个实际近景，中心在世界坐标（−102，26，46）米。包括主峰岩体、树干与侧枝、盘根、松针和几簇地被。完整山脚在云下，通用查看器可能默认显示整座山，放大山顶即可。H31 是同一位置的历史记录。两份研究模型单列，与万象阁的 53 件展品分开。
- dev/ridgeparts30.cjs 在内存中记录各部分的网格边界，再用没有记录语句的原函数重建山体和树干，逐个比对两个缓冲区。GLB 保留主体顶点坐标和三角索引，统一在父节点移到局部原点。花草实例按各自的静止变换展开。松针仍用带透明轮廓的交叉叶片。树皮和山岩的颜色仅用于看结构，游戏中的纹理、风、雾与日夜变化请以游戏为准。
- node dev/pineasset30.cjs 生成新版 GLB 及校验记录。node tests/verifygrove30.cjs 可核对两份文件及近观页内嵌的字节。从交付包的一级源码子目录运行 node dev/grove30.cjs 即可重建近观页。其他目录可将 GROVE_DIR 指向交付包里的 Grove。若保留了 H31 工程，可把 PINE_PRIOR 指向它，从两版代码重新导出。当前代码不包括旧版本的游戏源码。
- Grove/Return.glb 是松下回剑的独立动画。沿用 H32 的松峰，另取游戏当时的七组不透明飞剑网格、21 条变换轨道和 292 个 60 Hz 姿态。按原始采样保持每个姿态，不在两帧之间重新推算位置。源于同一项目的展品 Jiguang 仅提供顶点和索引完全相同部分的剑刃色带。矩阵、眼位、投影、测距点在 Grove/Return.json。不同于游戏中实时运动的风和剑气，近观场景只保留静态草木及剑身实体。
- 近观时，橙线量的是剑尖中心参考点到最近树干或根系三角面的距离。碰撞另以整把剑、鞘的三角面核对。第 1042 步，护手中心在世界坐标相邻两帧移动约 39 厘米，受近障碍保护影响，从侧面能看到剑移近视点并缩小。原始眼位下的屏幕移动小得多。回放保留了这种尺度变化。侧看模式只平滑观察相机，原视角使用逐帧游戏相机。剑尖模式便于暂停对照，播放时返回侧看。
- 从源码重建时可运行 node tests/peakpath30.cjs --every --capture --mesh --lens --label=arcReview，再运行 node dev/returnlens30.cjs --label=arcReview。需有 production/Grove/Pine-H32.glb 和 production/Models/Jiguang.glb，或上级交付目录中的同名文件。最后运行 node dev/grove30.cjs。构建脚本会按需从上级交付目录读取旧松峰。原始回旋照片来自上级 Gallery/Trial/pathMountain32/circle.jpg，或由 RETURN_STILL 指向同一张本地原图。在原完整包的源码子目录运行 node tests/verifyreturn30.cjs 可独立从 GLB 复核距离和七组变换。
- node tests/treeprobe30.cjs 用穿过松干和移开两种情形检验相交判断。peakpath30 从山图的鳌背集落点开始，用移动和御剑指令往返，不改写人物位置。--every 对每个 1/60 秒步进绘图，--mesh 在峰顶附近分别对实际不透明剑身、剑鞘与松干、山岩检查三角面交叉。该方法不保证发现严格共面、两个采样时刻之间或透明特效的接触。
- ridge30 在各山头上空设置不同的出发点后，尝试降落、收剑并步行。firstlook30 从首页进入 IWER 并转身两圈。finframe30 在摆鳍中观察实际绘制指令。--coverage 在视野筛选之后把跳过的鳍再显示一次，逐像素比较两次绘制，不能用这个选项计时。hullcompare30 默认以未分组的查询做对照，若要对比 H31 可设置 HULL_PRIOR 指向它的 src/hulls.js。

~~~sh
node tests/peakpath30.cjs --capture --every --mesh --label=summitDesk
node tests/peakpath30.cjs --capture --every --mesh --mobile --label=summitTouch
node tests/ridge30.cjs --label=landDesk
node tests/ridge30.cjs --mobile --label=landTouch
node tests/ridgeshots30.cjs --label=landPhotos
node tests/pinejoin30.cjs --check --label=woodJoins
node tests/finframe30.cjs --coverage --check --label=finDesk
node tests/finframe30.cjs --mobile --coverage --check --label=finTouch
node tests/firstlook30.cjs --images --label=firstEntry
node tests/firstlook30.cjs --coverage --label=finEyes
node tests/horizon.cjs --check
node tests/stitch30.cjs --label=sleeve
node tests/hullcompare30.cjs --label=rail
~~~

## 逐帧影片与实景

《五曜入剑》用 H34 重录，以下命令重拍同一路线。

~~~sh
node dev/starfilm.cjs --gentle --glance --brow --signal --tag=preview
node dev/starfilm.cjs --gentle --glance --brow --movie --tag=FiveStarsNow
~~~

从实际游戏入口开始，以脚本给出平移和转头量，通过键盘和鼠标触发互动。场景每秒推进 60 步，1920 × 1080 以每秒 30 帧导出。音轨由现有游戏声源按触发时间重放。保留路径、命令和动作记录到 work/review/FiveStarsNow，影片位于 production/Film。已有同名影片时脚本停止，重拍请使用新目录或新标签。盏中山河为较早的独立室内演示，源脚本为 dev/springfilm.cjs。

若要重建对照页，在交付目录中解压 Source.zip 到下一层目录，保留同级 Gallery/Compare 中的历史截图。也可设置 CLOUDGATE_COMPARE 指向 Compare 目录。运行 node dev/twins30.cjs --linked。旧截图来自不同轮次，具体可比范围以各项说明和实测报告为准。运行 node dev/landing30.cjs 使用影片选帧和历史实景（也可从上级 Gallery/Journey 读取副本）生成 H32 样式的首页及两种语言字幕。H33 首页增补部分在 dev/tower33.html 和 dev/tower33.css。交付目录的中文文件名和相对路径需要保持一致。

H32 历史「实测报告.html」把该版录像、模型、性能和测试结果串起来。先在交付目录中解压 Source.zip 到子文件夹，再从这个子文件夹在相应旧版上执行 node tests/landing30.cjs 和 node tests/journal30.cjs。另用 node tests/pineview30.cjs 检查松峰近观。可将环境变量 EDITION_PATH 指向交付目录的绝对路径。两页与 192 组对照可直接离线查看。dev/journal30.cjs 是本轮归档时收集原始记录的制作脚本，依赖保存在开发端的历史构建、影片和测试目录。只解压源码即可重建游戏，不需要这些历史资料。

## 核对解压后的完整包

在完整包内把 Source.zip 解压到一个子目录，然后从该子目录执行下面的命令。这里只用 Node.js 自带模块，无需安装依赖、启动游戏或联网。如果源码已另存，请先把 EDITION_PATH 设为包含 SHA256.txt 的目录。

~~~sh
node tests/verifykit34.cjs
~~~

检查 SHA-256 清单、H34 正式和实验页指纹、回归记录、星纹笔迹、近景实测、六份 GLB 文件与 288 组同机位数量，以及保留的 H33 天阙记录。这里由三组器物各导出两个精度，总计六份模型文件。旧脚本 verifykit33.cjs 和 verifykit30.cjs 分别用于 H33 和 H32 当时的交付包。

需要另存一份 H32 历史报告时，运行 node dev/book30.cjs。它会读取完整包的 Records/summary.json 和源码内的模板，在完整包目录生成「实测报告-重建.html」。若已有同名文件会停止。图片、模型和影片继续使用同目录下的原件。

## 代码索引

| 主题 | 主要文件 |
| --- | --- |
| 入口、帧循环、终端 | main、input、ui、xr、starvisit |
| 门窗、梁架、照明 | portal、eaves、roomlight、firlight、amberpool |
| 水面、莲池、台阶、鱼群 | basin、pondgarden、lotusbowl、lotusheart、riverstep、silverscale、koiwalk |
| 奉糕、星结、花灯 | cakesleeve、offeringplate、skyloom、constellation、aster、lampflight、lampsilk、penflight |
| 御剑、收放、星纹 | ride、scabbard、clearance、returnstar、heartseal、goldthread |
| 鲲与玄鳌 | kunhull、kunseal、kunfilaments、kuncurrent、kunwelcome、aoskull |
| 远近与画面 | film、drawcells、distance、creaturelod、palette |
| 松下回剑与复核 | tests/returnlens30.js、dev/returnlens30.cjs、dev/returnglb30.cjs、dev/returnview30.js、tests/verifyreturn30.cjs |
| 模型陈列与原始对照 | cabinet、dev/catalog30.cjs、dev/twins30.cjs、dev/festivalpairs.cjs |

项目中的 Three.js 许可见 THIRD-PARTY-THREE.txt。纹理、远景和声音制作记录见 notes/ImageGen.txt 与 notes/Sound.txt。随附程序没有向第三方提交、上传或付费的步骤。

