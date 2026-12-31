# 叩天门 · 五曜入剑

Beyond the Cloud Gate · Five Stars　/　3.0 · H35.2

**送给星鲲一颗星，再给自己的飞剑画一颗。** 等你走到摘星楼的南渡口，看看游衡记住了哪一笔。

先解压整个目录。用支持 WebGL 2 的 Chrome 或 Edge 打开 [先看这里](先看这里.html)，也可以 [直接游玩](叩天门.html)。首次建景需要一点时间。五曜亮起后，按 Enter 去鳌背集，空格步行进浮生院，E 开始御剑教学。

| 想看什么 | 从这里开始 |
| --- | --- |
| 在山里自由走一程 | [跟着 38 张实景图进屋、下水、收剑](先看这里.html#walkBook) |
| 树屋里的梨花绢灯 | [拖动看新旧两景](五曜留影.html) 或 [拆开灯的五组构件看榫接](五曜留影.html#Pear) |
| 取梨喂九秋 | [看竹篮和炉边的药案](五曜留影.html#tray) 或 [分层拆看竹篮](五曜留影.html#Willow) |
| 擦着栏杆起飞，落地回剑 | [降落、归鞘与召剑的双眼对照](循星实测.html) |
| 一眼看云海 | [云海初日](五曜留影.html#dawn) |
| 检查实际使用的显卡 | [启动页](Start.html) |
| 测试条件、未覆盖范围 | [验收记录](验收记录.md) |
| 模型、材质和录制方法 | [来源说明](来源说明.txt) |

H35.2 的世界由游戏代码实时构建。展台可以拆看树屋灯和竹篮。游戏里可走到灯下，取走顶上一枚山梨。展台的拆件操作仅用于观察结构。五曜主线影片、封面和部分插图沿用 H35。走路导览、本轮近景、御剑分眼对照和游戏入口来自 H35.2。旧版记录单独保存。

继续游玩时，请用同一浏览器和同一地址。直接打开、本机 XR 和独显启动各有自己的存档。Windows 的 `独显启动.cmd` 使用单独的 Chrome 目录 `%LOCALAPPDATA%\CloudGateXR\H352`。

## 从一笼桂花团到一场重逢

1. 走过牌楼，进左侧桂月坊。看向石臼，按三次 F 帮玉兔捣米。取走桂花团。
2. 走到长街另一头，把团子奉上。按 F 起笔，从任一亮点出发，沿金线一笔回到起点。松手后抬头看双角，五盏灯会循笔迹亮起，星印落入剑心。
3. 沿金标从供盘侧面绕过去。接近盘沿时，金标会转向双角，下方的距离通向鳌首的落笔处。到达后面向云海按 F，按住鼠标左键画一条路。松开再按 F，循七朵莲御剑。
4. 等游衡低头，望向额心，按 F 送它第一颗星。转过去看向来路，按 F 返航。飞剑落稳后会绕回脚下。按 E 收剑，步行回到星台，按 Q 从另一方向开始画第二颗星。
5. 按 M 去天阙宫，进殿乘右侧莲台到二楼。月窗前按 F 读《天门志》。也可召剑从二楼门洞进入，按 C 降落，再等飞剑绕回脚下后收剑。
6. 从山图去摘星楼。西楼乘台找春夏，东楼找秋冬。四时亮起后，沿桥上的铜钉走到南渡口。
7. 按 F 起笔，循星痕唤回游衡。等它俯身，按 F 登背去长明洲。对岸可以再唤它回航。未赠星时也可以画圆唤鲲。

## 想去哪儿

| 去处 | 走法 |
| --- | --- |
| 鹿鸣涧 | 按 J 选「去鹿鸣涧」。从棲霞樹舍拱门进去，抬头看绢灯。朝药案右边的竹篮按 F 取梨。走回前门外的草坡，停下等九秋闻香走来，按 F 喂它。等它咽下，靠近鹿首，按 F 轻抚鹿额，再跟着蹄下的花走。 |
| 浮生院 | [正门石阶](先看这里.html#teaWalk) 上去，面向门缝等门打开。书案在左，茶座在右。 |
| 照花汀 | [从桥右侧下水](先看这里.html#koiWalk)，按住 C 俯身看鱼。绕到莲台背后，从灯笼旁的水阶下到池底。 |
| 自由御剑 | [召剑与归鞘](先看这里.html#bladeWalk)。按 E 唤出飞剑，空格升高，C 下降。落地等它绕回脚下，再按 E 归鞘，步行时脚下留空。 |
| 摘星楼海域 | [下水潜游](先看这里.html#seaWalk)。入水后 E 潜游，空格上浮，C 下潜，E 落底。穿过水下金拱门寻找海种。 |

WASD 走动，拖动画面转头。F 互动，M 山图，J 山行录，F1 帮助，T 昼夜，H 隐藏界面，G 全屏，V 声音。触控用左下摇杆和右侧动作区。家具、门框、桥墩和实心山体仍有碰撞。远山和部分点景楼阁没有室内空间。

## 本机 XR

在完整包根目录运行 `node LocalXR.cjs`，使用同一台电脑上的浏览器打开终端给出的回环地址。选「五曜入剑」再进入 VR。按 Ctrl+C 停止。此入口只提供游戏页面，独立头显不能通过这个本机地址连接电脑。

左手短捏互动，捏住平移可行走。双手捏合后用右手画阵，松开并放低手，再看向双角。手柄可用左扳机互动、右握键画符。在鹿鸣涧，取梨、递梨和抚额也可用左手短捏。让它自己走近，读完左边的提示再挪步。回到树屋时，提示会给袖口和药案留出位置。本轮使用电脑上的 IWER 模拟眼位和关节。实体头显、手机、手部追踪误差与佩戴舒适性仍待实测。

## 游戏源文件

[Source.zip](Source.zip) 里有完整源文件、资产、模型生成器和测试脚本。[Web.zip](Web.zip) 只含可运行的 index.html 和 Three.js 许可。双击游戏即可试玩，无需安装开发工具。本文的相对链接从完整包根目录打开。

在完整包内把两个压缩包分别解压为 Source 和 Web。以下命令在 Source 内运行。校验完整包只需 Node.js 24，不需要浏览器或联网。源码放在其他位置时，把环境变量 EDITION_PATH 设成完整包的绝对路径。

```text
node tests/verifykit352.cjs
```

完整包的 SHA256.txt 逐项列出文件摘要。校验器还核对源码、40 个 GLB 文件、展台中内嵌的模型、连续操作、两眼机位、回归日志和实时时钟。摘要用于判断内容是否和这份清单一致。

### 重新构建

首次安装依赖需要访问 npm 仓库。已有匹配的本地依赖时可以跳过第一行。正式页写入 production/index.html，实验页写入 work/lab.html。

```text
npm ci
npm run build
npm run lab
```

与 H35.1 相比，实时游戏改动集中于 src 下的 12 个源文件。飞剑姿态、避障和双眼引导见 blade.js、ride.js、clearance.js 和 xr.js。树舍与绢灯见 pearshade.js、mountainpear.js 和 maplelight.js。药案、山梨和竹编的网格见 orchardcarving.js。九秋的动作和取梨后的提示见 keeper.js 和 pearletter.js。天空与水雾见 sky.js 和 atmosphere.js。原资产保留在 assets 内。

### 操作复测

测试使用 Playwright 和本机 Chrome 或相应 Chromium，可通过 CHROME_PATH 指定浏览器。每次运行一条，保留各自输出。下一次使用新的标签或单独的源码目录。下列示例覆盖桌面、竖屏、关节模拟、极近处反向操作、落地和树屋遮挡。

```text
npm run test:journey
npm run test:touch
npm run test:reunion
node tests/promise35.cjs --gift --loom --rest --room --near --round --check --clear --fast --pan --capture --label=turnAndGive
node tests/turnback352.cjs --label=recall
npm run test:stereo-rail
node tests/pearview352.cjs --label=lampView
node tests/pearview352.cjs --mobile --label=lampTouch
node tests/pearview352.cjs --xr --label=lampXR
node tests/braid352.cjs --label=willowFull
node tests/braid352.cjs --compact --label=willowLite
node tests/pearfit30.cjs --label=stackFull
node tests/pearfit30.cjs --compact --label=stackLite
node tests/serving352.cjs --label=counterFull
node tests/serving352.cjs --compact --label=counterLite
node tests/lampcue352.cjs --check-ink --label=postcard
node tests/lampcue352.cjs --check-ink --turn=4 --label=postcardLeft
node tests/lampcue352.cjs --check-ink --turn=-4 --label=postcardRight
node tests/lampcue352.cjs --check-ink --en --label=postcardEnglish
node tests/lampcue352.cjs --check-ink --en --turn=-4 --label=postcardEnglishRight
node tests/pearwalk352.cjs --label=visitStag
node tests/pearwalk352.cjs --mobile --label=visitStagTouch
node tests/archcheck351.cjs --mobile --label=treeMobile
node tests/archscope351.cjs --label=treeDesktop
node tests/archcal352.cjs --serial --label=treeRepeat
```

绢灯与药案共有 44 个机位，每种画质均按相同姿态和时间比较 H35.1 与 H35.2。桌面和竖屏的器皿特写使用放大镜头。模拟双眼保留原始投影。高处、低角度和环看画面用来查模型，步行范围另看实走记录。

`Records/Trail/Willow.json` 记录竹编、瓷器、药签和桌面支撑检查。`Records/Trail/Cue.json` 记录另一组对照，基准是尚未发布的 H35.2 提示初稿。测试先保存正常双眼画面，再对同一状态的标题和正文分别读回像素，对比深度遮挡并恢复正常设置。每次只检查提示足够清晰的 14 个时刻，共 56 个文字区域。其他转头幅度、身体高度与随意抬手仍可能遮挡文字。

在 Source 中把 PROD_FILE 设为 `../Web/index.html`，运行 `node tests/circuit351.cjs --again --capture --signature --label=freeVisit`，从新存档执行献供、赠星、返航、重画、煮茶、涉水、收剑、潜游和重载。脚本逐步推进游戏时间。观察真实帧间隔请单独运行 `npm run test:live`。九组回归的命令与结果见 [验收记录](验收记录.md)。记录里的两版对照依赖旧版本入口，本包保留相机、原始图像和记录，不嵌套旧版整包。

### 复测树舍渲染时间

本段比较走进树舍、抬头看灯、转向竹篮和出门时的渲染开销。先分别构建 H35.1 和本版的实验入口。以下相对路径假设旧版的实验入口位于同级目录 H351/work 下。测试依次启动独立浏览器，运行旧、新、新、旧四次。每次沿固定路线走两遍，逐帧核对眼位和投影。动画采用固定步长，帧间隔读取浏览器真实时钟。行走输入与交互另用上面的实走脚本验证。

```text
node tests/treepace352.cjs --old=../H351/work/lab.html --label=treeTiming
```

只测本版时可用 `node tests/treepace352.cjs --old=work/lab.html --single --label=oneVisit`。在本次使用的 G15 上，以下命令还会核对 RTX 3060 适配器，通过本机 nvidia-smi 采样显卡温度和显存用量，并记录系统可用内存。其他电脑可以直接使用上一条实验入口命令。整包保留了旧版的逐帧读数，旧版游戏和源码独立保存。

```text
node tests/arbor352.cjs --old=../H351/work/lab.html --label=treeAndDevice
```

### 核对角色远近轮廓

在同一个源码目录中，依次运行下面两条命令。第一条生成紧凑横屏下的 260 个机位记录。第二条重跑相同的姿态，逐项比对这份记录，并在 work/review/contours 下保存需复查角度的原尺寸轮廓图。两次渲染请用同一显卡和浏览器。省略两条命令中的 `--mobile` 可以检查 1600 × 900 的 300 个机位，另选一个未用过的标签。

```text
node tests/actorlod30.cjs --long --check --mobile
node tests/outline352.cjs --long --check --mobile --compare --label=contours
```

### 模型和导览

运行 `node dev/harvest352.cjs --out=myTray` 在 work/myTray 导出两档带梨竹篮。可在展台单看经纬、缠口、底层、上层与手中山梨。托盘里十枚梨固定，顶上一枚可在游戏中取走。运行 `node dev/pearasset352.cjs --out=myPear` 导出雪梨灯的两种精度和记录，结果保存在 work/myPear。原始结构可在 src/pearshade.js 里改动。每件 GLB 都是一件可单独查看的模型，整个世界和玩家反馈请在游戏里查看。

下面的命令从完整包读取已归档的实景和模型。在 Source 目录运行，参数 `..` 指向完整包。换了开发工具版本，打包文本的字节有可能不同。要单独预览改动，可加 `--output=新的文件名.html` 并把预览页放在完整包根目录。

```text
node dev/gatebook352.cjs ..
node dev/bough352.cjs --kit ..
node dev/motion352.cjs --kit ..
```
