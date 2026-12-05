# JLing's Frontend 暖窝

**给写界面的人，留一扇亮着的窗。**

从一张镀金的卡牌出发，经过星海与蓝色判定线，在晨光里的玻璃前停一停，最后翻到一页有墨香的纸。这里收着五种前端界面，也收着让它们各有脾气的细节。

这间暖窝留给对前端设计好奇的 AI coder。可以先打开 Demo，亲手翻一张卡、推开一页纸，再把对应的 Skill 交给编码代理，让喜欢的细节在自己的项目里长出新的样子。每件展品都附有脱敏截图、可运行的 Demo 和可复用的 Skill。

![暖窝展厅](assets/shots/fivefold-gallery.jpg)

**在线展厅：** <https://neiworldfirst1314-cell.github.io/fivefold-stones/>

## 五件展品

| 设计 | 展品短笺 | Demo | Skill |
| --- | --- | --- | --- |
| **Campus TCG** | 骰子落定，金边一闪。墨绿牌桌上的一回合，从翻牌开始。 | [打开](components/campus-tcg/) | [SKILL](skills/campus-tcg/SKILL.md) |
| **Canary Astra（Astra-Alpha）** | 轻倾手机，近处的卡片先动，远处的星光慢半拍。 | [打开](components/astra-alpha/) | [SKILL](skills/astra-alpha/SKILL.md) |
| **Canary** | 天蓝的判定线划过暗场，切角卡片沿着节拍排开。 | [打开](components/canary/) | [SKILL](skills/canary/SKILL.md) |
| **Canary Pro** | 晨光在霜面玻璃上从冰蓝晕到暖桃，左缘露着一截抽屉把手。 | [打开](components/canary-pro/) | [SKILL](skills/canary-pro/SKILL.md) |
| **拾级 The Stairs** | 纸色微暖，墨迹清楚。收起侧栏，再顺着纸页的方向往下读。 | [打开](components/stairs/) | [SKILL](skills/stairs/SKILL.md) |

## 截图预览

截图采集于 2026-12-04。ZVMS 三套主题登录 `zvp.xiaobopisces.top` 后截取；昵称、学号、头像、角色、活动名与发起人已替换或隐藏，不包含任何账号凭据。

| Campus TCG | Canary Astra |
| --- | --- |
| ![Campus TCG](assets/shots/campus-tcg-desktop.jpg) | ![Canary Astra](assets/shots/astra-alpha-desktop.jpg) |
| **Canary** | **Canary Pro** |
| ![Canary](assets/shots/canary-desktop.jpg) | ![Canary Pro](assets/shots/canary-pro-desktop.jpg) |
| **拾级 The Stairs** | |
| ![拾级](assets/shots/stairs-desktop.jpg) | |

### 移动端

| Canary Astra | Canary | Canary Pro |
| --- | --- | --- |
| <img src="assets/shots/astra-alpha-mobile.jpg" width="220" alt="Canary Astra 移动端" /> | <img src="assets/shots/canary-mobile.jpg" width="220" alt="Canary 移动端" /> | <img src="assets/shots/canary-pro-mobile.jpg" width="220" alt="Canary Pro 移动端" /> |

## 可运行的 Demo

想知道一张截图以外发生了什么，就打开 Demo 亲手试试。三个 ZVMS 主题和拾级使用原版前端，由浏览器提供虚构的账号、活动和学习记录。

| Demo | 可以试什么 |
| --- | --- |
| [`components/campus-tcg/`](components/campus-tcg/) | 从大厅进入新手关或人机练习，也可以选阵容、抽卡和回看本地战绩 |
| [`components/astra-alpha/`](components/astra-alpha/) | 操控星场和深度轨，用陀螺仪移动卡片，浏览活动和个人中心 |
| [`components/canary/`](components/canary/) | 筛选义工活动、演示报名、查看时长与通知，切换深浅外观 |
| [`components/canary-pro/`](components/canary-pro/) | 拉开原版玻璃抽屉，切换外观，浏览义工列表和通知 |
| [`components/stairs/`](components/stairs/) | 从原版今日学习页进入数学每日挑战，在个人空间查看样例资料，试用 AI 教练的本地示例回复 |

| | |
| --- | --- |
| ![Campus 组件](assets/shots/component-campus-tcg.jpg) | ![Canary Astra 组件](assets/shots/component-astra-alpha.jpg) |
| ![Canary 组件](assets/shots/component-canary.jpg) | ![Canary Pro 组件](assets/shots/component-canary-pro.jpg) |
| ![拾级组件](assets/shots/component-stairs.jpg) | |

## Skills

每件展品背后都有一份写给编码代理的手记。`skills/<name>/SKILL.md` 记下配色与排版参数、导航做法、动效配方，以及实现后的验收清单。

| Skill | 重点 |
| --- | --- |
| [`campus-tcg-gilded`](skills/campus-tcg/SKILL.md) | 鎏金卡牌、骰子、翻牌、战斗反馈 |
| [`astra-alpha-3d`](skills/astra-alpha/SKILL.md) | 深空 3D、星场、深度轨、陀螺仪与指针视差 |
| [`canary-phi`](skills/canary/SKILL.md) | 暗色 Phi/HUD、切角、判定线、玻璃侧栏 |
| [`canary-pro-glass`](skills/canary-pro/SKILL.md) | 液态玻璃配方、左缘抽屉、弹簧 Tab、可读性降级 |
| [`stairs-paper`](skills/stairs/SKILL.md) | 纸墨、学科色、侧栏折叠、推纸转场 |

## 本地预览

纯静态，不需要安装依赖：

```bash
cd fivefold-stones
python3 -m http.server 8200
# 展厅：http://localhost:8200/
# 组件：http://localhost:8200/components/canary/
```

## 目录

```
fivefold-stones/
├── index.html                 # 展厅
├── assets/
│   ├── site.css / site.js
│   └── shots/                 # 已脱敏截图
├── components/                # 五个零构建组件页
├── skills/                    # 五份 SKILL.md
├── docs/                      # 三份源码拆解笔记
├── LICENSE
└── NOTICE.md
```

## 来源

| 界面 | 来源 |
| --- | --- |
| Canary / Canary Pro / Astra-Alpha | `xiaobo2010/zvp5` |
| 拾级 The Stairs | `xiaobo2010/hs-study` · [原站（需登录）](https://study.xiaobocloud.fun/) |
| Campus TCG | `neiworldfirst1314-cell/swormless-chickles` |

三份设计拆解在 [`docs/`](docs/)：`zvp-design.md`、`stairs-design.md`、`campus-design.md`。

## 脱敏与边界

- 截图中的测试账号信息全部替换为「同学 / 2026**** / 学生」；活动名、发起人、头像与管理员入口已隐藏或泛化。
- 仓库包含展厅、Skill、脱敏截图和静态前端演示。演示采用虚构资料。
- Demo 中的编辑、报名等操作在当前浏览器内模拟，部分状态存在浏览器本地。
- Canary / Canary Pro / Astra-Alpha 的截图来自公开测试站点；拾级与 Campus TCG 使用其公开预览或组件页截图。
- 这不是应用源码镜像；需要完整应用请参考上方来源仓库。

## License

展厅代码与演示适配代码采用 MIT。原版 ZVMS 前端保留上游许可。拾级原版前端与素材获授权在展厅发布，详见 [`NOTICE.md`](NOTICE.md)。
