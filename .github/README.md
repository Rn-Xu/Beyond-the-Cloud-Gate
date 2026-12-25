![叩天门 · Beyond the Cloud Gate 封面插画，御剑者在天门前与青龙玉宸相遇](images/cover.jpg)

# 叩天门 · Beyond the Cloud Gate

入山时，檐下的风铃响了一声。到了云海之上，最后一声钟要由你自己敲响。

《叩天门》是一个可以步行、御剑和用手势探索的三维世界。踏剑穿过天门，在藏剑峰写下一笔，去照花汀唤醒玉莲，再到摘星楼转动浑天仪。三枚灵印可以按任意次序点亮。叩响天阙宫的钟后，记得回头看一眼。

*A first-person WebXR journey through a mountain monastery. Fly on a sword, trace a path for blades in midair, and ring the bell that calls a jade dragon from the clouds.*

## 游戏实景

| 御剑穿门 | 空中写剑 |
| --- | --- |
| ![踏剑飞过圆形山门](images/flight.jpg) | ![飞剑沿手绘轨迹飞行](images/ink.jpg) |
| **照花汀** | **青龙玉宸** |
| ![朱桥与玉莲](images/lotus.jpg) | ![越过云层的青龙](images/dragon.jpg) |

## 运行

用 Node.js 24 和 npm 在项目根目录运行以下命令。

```sh
npm ci
npm run build
```

用支持 WebGL 2 的浏览器打开 `production/index.html`，选择「御剑入山」或「随剑漫游」。另一个入口 `production/Jade.html` 可以单独观赏青龙。构建后的两个页面都能离线运行，界面可切换中英文。

## 操作

| 动作 | 桌面 | WebXR |
| --- | --- | --- |
| 移动与转向 | WASD、拖动视角 | 右扳机或右手捏合指引飞行 |
| 召剑与归鞘 | E，按 C 单独降落 | 平台上空远离灵物时左手短按降落 |
| 写剑 | 按 Q，拖动并松开 | 双手捏合，用右手画出轨迹，再松开双手 |
| 与灵物共鸣 | 靠近后按 F | 靠近后左手短按 |
| 换峰 | M 打开山图 | 左手长按 |

头显体验需要通过 HTTPS 打开网页，并在支持沉浸式 WebXR 的浏览器中选择 VR。手势功能依赖手部追踪。双眼视图、手柄和手势已通过 IWER 模拟验证，尚待实体头显实测。

## 制作与验证

场景、飞剑与青龙由程序建模。Three.js 负责三维渲染，Web Audio 根据位置和速度混音。项目保留运行时贴图、声音、几何导出脚本和测试用例。使用本机 Chrome 执行 `npm test` 可检查飞行路径、场景碰撞、归鞘动作、双眼交互和模型导出。

[开发与测试说明](../README.md) · [操作指南](../notes/说明.txt) · [图像制作记录](../notes/ImageGen.txt) · [声音制作记录](../notes/Sound.txt) · [Three.js 许可](../THIRD-PARTY-THREE.txt)

封面插画使用 OpenAI ImageGen 创作，参考了游戏中的[青龙](images/dragon.jpg)和[天门](images/gate.jpg)。上方四幅游戏实景均由项目渲染。
