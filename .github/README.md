![《叩天门》封面插画。御剑者在云海天门前与青龙玉宸相遇。](images/cover.jpg)

# 叩天门 · 五曜入剑

**Beyond the Cloud Gate · Five Stars**　｜　3.0 H35.2　｜　Three.js · WebXR

**[在线试玩](https://rn-xu.github.io/Beyond-the-Cloud-Gate/)**　·　**[下载完整离线版](https://github.com/Rn-Xu/Beyond-the-Cloud-Gate/releases/tag/v3.0.0+h35.2)**　·　[按键速查](../notes/Quick352.txt)　·　[English guide](../notes/Visitor352.txt)

在鳌背集的星台上画一颗星，把它送给云海里的鲲。回航以后，再给自己的飞剑画一颗。等四时灯都亮了，去摘星楼的南渡口，看看游衡记住了哪一笔。

*Draw a star for a whale in the clouds. Keep a second star on your blade. When you meet again at the southern pier, look for the mark it remembers.*

## 第一晚，从桂月坊出发

用支持 WebGL 2 的 Chrome 或 Edge 打开试玩页，等五曜下方的进度条走完。按 **Enter** 去鳌背集，过牌楼往左走。在桂月坊面对石臼按三次 **F**，帮玉兔捣米。带上桂花团，去长街另一端的星台。

| 一笔回到起点，等星纹落入剑心 | 按自己画的航路飞行，与游衡重逢 |
| --- | --- |
| ![鳌背集星台上的五曜星阵](images/h352-sigil.jpg) | ![游衡从月下的云海中升起](images/h352-youheng.jpg) |
| **鹿鸣涧 · 抬头看雪梨灯** | **树舍外 · 取一枚山梨喂九秋** |
| ![绢面上的梨花被灯火照亮](images/h352-pear-lantern.jpg) | ![九秋俯身接近手中的山梨](images/h352-jiuqiu.jpg) |

想先走走，标题页按 **空格** 进浮生院。穿过门扇，去右边的茶案前煮茶。也可以按 **M** 去照花汀，从桥右侧下水。按 **J** 选择鹿鸣涧，树舍的药案上有一篮山梨。

| 动作 | 键鼠 |
| --- | --- |
| 走动、环顾、互动 | WASD、拖动鼠标、F |
| 召剑或归鞘 | E。落地后，等飞剑绕回脚下再收剑 |
| 升高、降落 | 空格、C |
| 返航后重画星纹 | 回到星台按 Q |
| 山图、山行录、帮助 | M、J、F1 |

竖屏使用左下方摇杆和右侧动作键。标题页可切换语言。在线试玩、离线文件和本机 XR 分别保存进度。双眼视角和手势经过模拟验证，实体手机和头显尚待实测。

## 离线体验与展台

从发行页的 **Assets** 下载 `Beyond-the-Cloud-Gate-3.0-H35.2.zip`，完整解压后打开「先看这里.html」。GitHub 自动生成的 Source code 压缩包供开发使用。

- 「叩天门.html」可直接进入游戏。
- 「五曜留影.html」可旋转 20 件展品，分层拆看雪梨灯与竹篮。
- 「循星实测.html」可切换左右眼，逐帧观察落地回剑、归鞘与召剑。
- 「五曜入剑.mp4」沿用 H35 的主线录制，部分操作提示与本版不同。

## 从源码运行

使用 Node.js 24 和 npm，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
```

打开 `production/index.html`。需要调试页时运行 `npm run lab`，输出在 `work/lab.html`。要核验完整发行版，将环境变量 `EDITION_PATH` 设为解压后含 `SHA256.txt` 的目录，再运行 `node tests/verifykit352.cjs`。

根目录的 [README.md](../README.md) 保留了离线包原文，里面的展台、视频和实测链接需要在完整包中打开。可直接在仓库里查看 [操作指南](../notes/Visitor352.txt)、[雪梨灯建模](../src/pearshade.js)、[竹篮与山梨](../src/orchardcarving.js) 和 [飞剑控制](../src/blade.js)。

## 制作记录

上方四张图均来自 H35.2 的实时场景。第一排取自游戏路线，第二排取自树舍与鹿鸣涧的近景测试。封面插画使用 OpenAI ImageGen 创作，参考了项目中的[青龙](images/dragon.jpg)和[天门](images/gate.jpg)。

[模型与素材来源](../notes/Credit352.txt) · [图像记录](../notes/ImageGen.txt) · [声音记录](../notes/Sound.txt) · [Three.js 许可](../THIRD-PARTY-THREE.txt)
