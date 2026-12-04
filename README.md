# JLing's Frontend 暖窝

**给 AI coder 的设计暖窝。**

把 Canary、Canary Pro、Astra-Alpha、拾级与 Campus TCG 拆成可复用的设计语言：
每套一份 Skill、一组能直接打开的 HTML/CSS 组件，以及经过脱敏的界面截图。
写给对前端设计感兴趣的 AI coder：拿走 Skill，打开 Demo，直接改造。

这个仓库只做三件事：**介绍、Skill、Demo**。不包含应用源码、构建产物、后端或部署配置。

![暖窝展厅](assets/shots/fivefold-gallery.jpg)

**在线展厅：** <https://neiworldfirst1314-cell.github.io/fivefold-stones/>

## 五种设计

| 设计 | 一句话 | 组件 | Skill |
| --- | --- | --- | --- |
| **Canary** | 天蓝 Apple 纪律，压进 Phigros 的暗色几何框。 | [打开](components/canary/) | [SKILL](skills/canary/SKILL.md) |
| **Canary Pro** | 自包含渐变霜面，让液态玻璃稳定、可读。 | [打开](components/canary-pro/) | [SKILL](skills/canary-pro/SKILL.md) |
| **Astra-Alpha** | 纯 CSS 透视 + Canvas 星场，把卡片放进深度轨。 | [打开](components/astra-alpha/) | [SKILL](skills/astra-alpha/SKILL.md) |
| **拾级 The Stairs** | 纸色、墨色与学科色，把学习做成安静阅读。 | [打开](components/stairs/) | [SKILL](skills/stairs/SKILL.md) |
| **Campus TCG** | 深色东方学者，鎏金祖母绿，每一步都有节拍。 | [打开](components/campus-tcg/) | [SKILL](skills/campus-tcg/SKILL.md) |

## 截图预览

截图采集于 2026-12-04。ZVMS 三套主题登录 `zvp.xiaobopisces.top` 后截取；昵称、学号、头像、角色、活动名与发起人已替换或隐藏，不包含任何账号凭据。

| Canary | Canary Pro |
| --- | --- |
| ![Canary](assets/shots/canary-desktop.jpg) | ![Canary Pro](assets/shots/canary-pro-desktop.jpg) |
| **Astra-Alpha** | **拾级 The Stairs** |
| ![Astra-Alpha](assets/shots/astra-alpha-desktop.jpg) | ![拾级](assets/shots/stairs-desktop.jpg) |
| **Campus TCG** | |
| ![Campus TCG](assets/shots/campus-tcg-desktop.jpg) | |

### 移动端

| Canary | Canary Pro | Astra-Alpha |
| --- | --- | --- |
| <img src="assets/shots/canary-mobile.jpg" width="220" alt="Canary 移动端" /> | <img src="assets/shots/canary-pro-mobile.jpg" width="220" alt="Canary Pro 移动端" /> | <img src="assets/shots/astra-alpha-mobile.jpg" width="220" alt="Astra-Alpha 移动端" /> |

## 组件

每个组件页都是零构建的独立 HTML：导航、卡片、一段可重播的特殊动画。

| 组件 | 演示内容 |
| --- | --- |
| [`components/canary/`](components/canary/) | 玻璃侧栏、判定线、切角卡、故障字、透视网格 |
| [`components/canary-pro/`](components/canary-pro/) | 左缘把手抽屉、弹簧指示器、液态玻璃实验台 |
| [`components/astra-alpha/`](components/astra-alpha/) | 深度轨、Canvas 星场、3D 卡片、指针视差、陀螺仪 |
| [`components/stairs/`](components/stairs/) | 分组侧栏折叠、推纸转场、今日卡、月历 |
| [`components/campus-tcg/`](components/campus-tcg/) | 逐词标题、轨道环、学科骰、翻牌、命中反馈 |

| | |
| --- | --- |
| ![Canary 组件](assets/shots/component-canary.jpg) | ![Canary Pro 组件](assets/shots/component-canary-pro.jpg) |
| ![Astra 组件](assets/shots/component-astra-alpha.jpg) | ![拾级组件](assets/shots/component-stairs.jpg) |
| ![Campus 组件](assets/shots/component-campus-tcg.jpg) | |

## Skills

`skills/<name>/SKILL.md` 是给编码代理看的设计约束，包含设计命题、精确 tokens、导航范式、特殊动画、组件片段、反模式与验收清单。

| Skill | 重点 |
| --- | --- |
| [`canary-phi`](skills/canary/SKILL.md) | 暗色 Phi/HUD、切角、判定线、玻璃侧栏 |
| [`canary-pro-glass`](skills/canary-pro/SKILL.md) | 液态玻璃配方、左缘抽屉、弹簧 Tab、可读性降级 |
| [`astra-alpha-3d`](skills/astra-alpha/SKILL.md) | 深空 3D、星场、深度轨、陀螺仪与指针视差 |
| [`stairs-paper`](skills/stairs/SKILL.md) | 纸墨、学科色、侧栏折叠、推纸转场 |
| [`campus-tcg-gilded`](skills/campus-tcg/SKILL.md) | 鎏金卡牌、骰子、翻牌、战斗反馈 |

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
| 拾级 The Stairs | `xiaobo2010/hs-study` |
| Campus TCG | `neiworldfirst1314-cell/swormless-chickles` |

三份设计拆解在 [`docs/`](docs/)：`zvp-design.md`、`stairs-design.md`、`campus-design.md`。

## 脱敏与边界

- 截图中的测试账号信息全部替换为「同学 / 2026**** / 学生」；活动名、发起人、头像与管理员入口已隐藏或泛化。
- 仓库不保存任何账号、密码、Token、Cookie 或 localStorage 数据。
- 组件 Demo 使用虚构数据，不连接任何后端。
- Canary / Canary Pro / Astra-Alpha 的截图来自公开测试站点；拾级与 Campus TCG 使用其公开预览或组件页截图。
- 这不是应用源码镜像；需要完整应用请参考上方来源仓库。

## License

代码 MIT。截图与设计语言来自原项目，版权归原作者；见 [`NOTICE.md`](NOTICE.md)。
