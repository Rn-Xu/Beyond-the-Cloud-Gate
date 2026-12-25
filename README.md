# 叩天门 · Beyond the Cloud Gate

这是一座可以步行、御剑、书写剑迹的云中门派。入口为单个 HTML 文件，运行时不依赖 CDN。所有三维世界逻辑均在本地执行，模型用 JavaScript 生成，图像和声音以构建时嵌入的方式加载。

## 快速开始

如果只想玩，打开成品目录中的「叩天门.html」。想近看青龙，打开「观龙台.html」，可转动、缩放、暂停和保存无界面的 PNG。从源码构建时请用 Node.js 与 npm，本次使用 Node.js 24、Windows 和本机 Chrome 测试。

~~~sh
npm ci
npm run build
~~~

用支持 WebGL 2 的浏览器打开 `production/index.html` 或 `production/Jade.html`。从 HTTPS 静态站点打开可以请求 WebXR 沉浸模式。支持手柄，裸手互动依赖浏览器提供手部关节追踪。网页不需要服务器端程序、账户或 API 密钥。

## 工程

| 位置 | 作用 |
| --- | --- |
| src/main.js · page.html · style.css | 场景入口、内嵌题字、加载与自适应分辨率 |
| src/base.js · palette.js · film.js | 几何合批、材质、高度雾、后期光照 |
| src/sky.js · atmosphere.js · dusk.js | 云海、星河、月面、山岚、流水、灯火和昼夜插值 |
| src/nature.js · timber.js · places.js · shrines.js | 植被、屋顶、浮岛、天门、平台、机关与碰撞体 |
| src/moonbridge.js · blossom.js · armillary.js | 朱桥的桥面及步行高度、三层玉莲与金露、六组星环与昼夜星核 |
| src/ride.js · scabbard.js · clearance.js | 飞剑回旋、青玉鞘、拔剑、归鞘、再次起飞和近物避让 |
| src/blade.js · guard.js · wake.js · ink.js | 金羽剑格、双翼剑阵与三维笔迹 |
| src/sanctuary.js · bell.js | 藏剑峰莲台与十剑、天钟铸件、钟舌、转轴与碰撞体 |
| src/carving.js · longface.js · longbody.js · dragon.js | 青龙造型、表面明暗、蒙皮、骨架和绕山飞行路线 |
| src/coil.js · jade.js · jade.html | 独立观龙台与 GLB 使用的六秒游动循环 |
| dev/rig-lab.js · props.cjs | 六个独立 GLB 的几何和关键帧导出 |
| src/life.js · pilgrims.js | 鹤群、落花、飘带和同门 |
| src/flight.js · tour.js | 步行、御剑、降落、穿门、共鸣与连续导览 |
| src/input.js · xr.js · ui.js | 鼠标、键盘、触摸、手柄、WebXR 追踪和中英文界面 |
| src/sound.js | 实时声像、距离、速度混音及事件声 |
| assets/ | 运行时使用的五张 PNG、八个 MP3 |
| notes/ | 成品介绍、图鉴模板与图像和声音的提示词 |
| tests/ | Playwright 操作场景、IWER 手部与控制器输入测试 |
| dev/ | 构建、几何导出、逐帧渲染、混音与打包脚本 |

## 修改后验证

设置环境变量 `CHROME_PATH` 可以指定 Chrome 或 Chromium 可执行文件。未设置时会使用本机 Chrome。测试脚本需要系统支持 WebGL 2 和本地浏览器，桌面与触控回归使用本地文件。IWER 测试把虚拟 HTTPS 地址直接拦截到本地构建，不发布到公网。

~~~sh
npm test
~~~

该命令生成带调试接口的 `work/lab.html` 与正式单页，沿导览每 0.1 秒验证相机和静态碰撞体，逐一检查五个落点、交互、接管与降落、昼夜、写剑、山图、模拟触控、WebXR 手柄和手势，并检查天钟运动包络、青龙飞行路径、六件 GLB 的格式及动画回读和独立观龙台。输出存入 `work/` 和 `production/`。单独执行如下步骤可查看指定画面。

~~~sh
node dev/build.cjs --lab
node tests/view.cjs peach star palace
node tests/journey.cjs 14.61 21.41 41.31 45.81 50.4 69.66666 69.68333 90.6 99.36
node tests/layout.cjs --views --check
node tests/reach.cjs --check
node tests/continuity.cjs
node tests/scabbard.cjs
node tests/celestial.cjs --shots
node tests/dragonpath.cjs --check
node dev/props.cjs
node tests/models.cjs
node tests/jade.cjs
node dev/gallery.cjs
~~~

GLB 是附送的独立模型。材质与光效按可移植的金属度、粗糙度与顶点色近似呈现。霁光剑保留静态造型，青龙、玉莲、莲台剑阵、天钟、浑天仪保留了动画。六个文件均可直接在支持 glTF 2.0 的软件中查看。光晕、风中的细丝、光照和非线性材质由游戏着色器计算。

## 宫院、回剑和昼夜

照花汀的三座朱桥按两端石台之间的距离放样，步行面与桥拱使用相同的高度函数。种植时为建筑和屋脊预留空隙。`tests/layout.cjs` 对照本地坐标系中的树木、山石与建筑包围盒。桥面测试分别从中央石台走进两侧水亭。

霁光用同一个三维对象完成回旋、归鞘、出鞘和起飞。导览的四次停驻与手动降落共用回旋曲线。自动漫游保留脚下的飞剑以便继续飞行。在自由模式下按 C 落到平台后，剑会停在脚下。按空格直接起飞，按 E 或迈步会归鞘。空中按 E 则会连贯完成降落、回旋与归鞘。地面按 E 从身侧拔剑，转平接住玩家后升起。地图直达的各处落点以徒步模式开始。

剑鞘由内衬、鞘口、云纹和包金鞘尾组成。拔出与收回共用一条可反向播放的轨迹。对准后，剑身与鞘共用朝向和比例，只沿鞘口中轴滑动。剑格落座后一起收向身侧。剑移动时，红穗的结与穗丝分别垂落。自由模式会检查从玩家到剑和鞘的采样点，遇到障碍时一起收短距离。十二剑只在穿门后短暂开道。玩家主动书写的飞剑与藏剑峰的固定剑阵各有单独的触发逻辑。

`tests/scabbard.cjs` 检查桌面与双眼模式的五处落点、剑尖与鞘底间隙、轴线、动作反转、持续按键、步行无残影、传送重置和多个刷新率。测试还通过键盘和触屏输入实际操作。IWER 会用模拟手柄完成召剑、降落和归鞘，再进入手部追踪流程。

`tests/reach.cjs` 沿 112 秒路线逐帧测试相机和剑的五条代表线段与建筑、木石三角面的位置关系。测试不覆盖所有手动操作、动态枝叶或每个动件的完整表面。`tests/continuity.cjs` 检查五处降落、快速收剑、桥上通行、转身后的飞剑数量以及花瓣、星核、星环和昼夜的逐帧变化。浑天仪的额外转角按五次平滑曲线累积，重复唤醒时保留先前角度。

## 青龙与天钟

桌面版青龙的三个蒙皮网格共用 119 节脊骨。背鳞分 129 排，每排 15 片。躯干由骨骼间距控制，飞行速度由路径关键点控制，避免转弯时鳞甲突然拉长。四肢锚定在两对肩胯节点，金角、眼睛、鬃毛和下颌分开构造。独立 GLB 另加一个公共根骨，带六秒游动循环。移动端使用简化的网格和 75 节脊骨。游戏中的青龙沿云外路径飞行，在天阙宫前转向，短暂面向殿外的玩家。

天钟按铸件的外壁和内壁分别放样，浮雕贴合收分的钟身。吊耳以固定横轴为支点，钟舌和钟体的摆动频率不同。碰撞测试同时检查摆动时的梁下、柱间、钟座与光环净空，并尝试步行和御剑正面接近。

## 复现演示素材

先执行构建和上述调试构建，再按下列次序操作。视频输出使用项目依赖中的 FFmpeg。完整导览渲染 6720 张 1920 × 1080 JPEG，中间帧预留至少 6 GB。中途退出时可用 `--resume` 续接已有帧。更改了场景后如需全部重新渲染，去掉该参数。

~~~sh
node dev/audio.cjs
node dev/capture.cjs --resume
node dev/movie.cjs
node dev/reel.cjs
node dev/scabbard.cjs
node dev/gallery.cjs
node dev/portraits.cjs
node dev/xr-take.cjs
node dev/audio.cjs --xr
node dev/vr-demo.cjs
node tests/media.cjs
node tests/motion.cjs
~~~

导览片与程序共用相机路径，独立混音。三十秒短片使用同一批帧，单独编排风声、钟声和原配乐段落。双眼片用 `dev/xr-take.cjs` 在 IWER 里模拟手柄和手部追踪，每帧提交实际 WebXR 姿态，按 1/30 秒步进同一套游戏逻辑，渲染 1200 帧。手柄和手势由脚本驱动，帧率是导出的播放帧率。若要检查实时运行，可用 `node tests/xr.cjs`。加上 `--capture` 可另存实时 WebM 和事件时刻，供后续脚本使用。两种流程均通过 `dev/xr-clock.cjs` 对齐字幕与音效。字幕绘制默认使用 Windows 已安装的微软雅黑与 Segoe UI，其他环境可设置 `CG_CJK` 与 `CG_LATIN` 指向本地字体。录制只使用捆绑在工程中的成品声音，无需生成服务。

归鞘短片用自由模式下的操作渲染 744 帧，声音使用实际的回剑、脚步、落锁和召剑事件时间。脚本把中间帧保存在 `output/playwright/blade-take`。如中间帧完整，可执行 `node dev/scabbard.cjs --encode` 单独混音和编码。

完整打包前运行模型与图库脚本，确认 `production/` 已有两个离线入口、四部影片、两条 SRT、封面、六件模型、18 张实景截图和 5 张 4K 场景图。然后使用 Python 3 运行 `python dev/pack.py`，默认写入工程旁的「叩天门-XR」目录和「CloudGate-XR.zip」。可传入一个目标父目录。打包仅包含脚本中列明的成品与源文件，工作缓存和依赖安装目录不会写入。用 `node tests/gallery.cjs` 检查默认输出目录的图鉴。运行 `python dev/audit.py` 会验证清单、成品压缩包、部署包与源码，在 `work/` 的独立目录使用已安装的依赖重新构建两个入口，逐字节比对原件。

## 交付边界

静态打包使用 Three.js，MIT 许可随页面与工程附带。生成和编写方式见 `notes/参赛文案.txt`。没有使用外部三维商城模型或在线游戏服务。WebXR 在 IWER 中验证，实体头显的交互手感、舒适度、显示质量与运行速度有待实测。

