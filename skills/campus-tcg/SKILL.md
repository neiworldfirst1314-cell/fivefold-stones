---
name: campus-tcg-gilded
description: Use when building a dark scholarly card-game UI with gilded emerald panels, clipped geometry, subject-color dice, word-by-word landing reveals, card reveals, and impact feedback. Triggers on Campus TCG, 校园卡牌, 鎏金, 祖母绿, 学科骰, 切角面板, 翻牌, 命中反馈.
---

# Campus TCG · 深色东方学者 · 鎏金祖母绿

**设计命题：把东方书院做成一张可发牌的宝石战桌：暗墨底、鎏金祖母绿、切角器物，每一步操作都给出有节拍的音画反馈。**

不是“二次元抽卡站”。宋体题名 + 等宽 HUD + 珠宝色学科；装饰服务于读牌与出手。

## 何时使用

- 卡牌/策略/对战类网页游戏，需要“器物感”而不是普通 SaaS。
- 需要骰子、手牌、抽卡、命中、技能演出等强反馈。
- 需要深色 + 金/绿 + 多学科色的识别系统。
- 不要用于：阅读类（用 `stairs-paper`）、轻量工作台（用 `canary-pro-glass`）。

## Design Tokens

```css
:root {
  --ink-950: #07080D;
  --ink-900: #0B0E15;
  --ink-850: #111620;
  --ink-800: #161C28;
  --ink-700: #1E2634;
  --paper: #F0E7D3;
  --text: #ECE3D2;
  --muted: #9AA4B6;
  --muted-2: #6F7A8D;

  --gold: #D7B25E;
  --gold-2: #F4DD9B;
  --gold-deep: #8A6A2F;
  --emerald: #3FAE87;
  --emerald-2: #79D9B4;
  --emerald-deep: #175C46;

  --ruby: #C8405C;   --ruby-2: #EF7F95;
  --sapphire: #3F6FD8; --sapphire-2: #7FA2FF;
  --violet: #8A6FD6;
  --amber: #E0903C;

  --surface: rgb(20 26 38 / .82);
  --border: rgb(215 178 94 / .22);
  --glass-border: rgb(215 178 94 / .28);
  --grad-primary: linear-gradient(135deg, #F4DD9B, #D7B25E 46%, #9C7A36);
  --grad-accent: linear-gradient(135deg, #79D9B4, #3FAE87 55%, #175C46);

  --clip-panel: polygon(14px 0, calc(100% - 14px) 0, 100% 14px,
    100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%,
    0 calc(100% - 14px), 0 14px);
  --clip-tab: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
  --clip-chip: polygon(7px 0, 100% 0, 100% calc(100% - 7px),
    calc(100% - 7px) 100%, 0 100%, 0 7px);

  --ease-out: cubic-bezier(.22,1,.36,1);
  --ease-back: cubic-bezier(.34,1.56,.64,1);
  --ease-quint: cubic-bezier(.22,1,.36,1);
}
```

**八学科色**：语文 `#E8698C`、数学 `#5B8CFF`、英语 `#A07BF0`、物理 `#41C7E8`、化学 `#3FBF8F`、生物 `#86CF4A`、技术 `#39C9C9`、体育 `#EF9A3E`、万能 `#E8C04A`。用 `.subject-<id>` 写 `--subject-color`，禁止页内硬编码。

字体：宋体 display（Songti SC / STSong / SimSun / Noto Serif SC）+ 系统 sans + Cascadia/JetBrains mono。**不要引入 Bebas Neue / Rajdhani / Google Fonts**；要拉丁字就自托管并只用于 `.kicker`/`.f-num` 等短标签。中文标题必须保留宋体，否则“东方学者”基调断裂。

## 导航配方

顶栏：品牌 + 主导航 + 金币 + 主题/音效/设置（登录后）+ 用户。未登录只显示介绍/登录/注册。

```css
.topbar nav a {
  padding: 7px 12px;
  color: var(--muted);
  clip-path: var(--clip-tab);
  transition: color 160ms ease, background 160ms ease, transform 160ms var(--ease-back);
}
.topbar nav a:hover {
  color: var(--gold-2);
  background: rgb(215 178 94 / .12);
  transform: translateY(-2px) scale(1.04);
}
.topbar nav a.active {
  background: var(--grad-primary);
  color: #1A1205;
  font-weight: 700;
}
.topbar::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 1px;
  background: linear-gradient(90deg, transparent, var(--gold), var(--emerald-2), transparent);
  animation: scan 8s linear infinite;
}
```

移动端：顶栏换行，`nav` 变 `order:3; width:100%; overflow-x:auto`，链接 `flex:0 0 auto`，隐藏滚动条；不要做汉堡菜单（会破坏“器物陈列”感）。注意 `position: sticky` 与 z-index 的层叠冲突。

## 特殊动画

| 场景 | 参数 | 实现 |
| --- | --- | --- |
| Landing 逐词 | `.word` 0.95s `--ease-back`，延迟 `calc(var(--i)*100ms + .15s)` | `translateY(46px) rotateX(-52deg) blur(6px)` → 0 |
| 学科符文 | 0.55s back，`calc(var(--i)*55ms + .95s)` | `translateY(14px) scale(.9)` → 1.04 → 1；hover 上浮 4px |
| 轨道环 | 26s / 18s reverse / 12s linear | 三环旋转 + 8px 光点；核心 6s 呼吸 |
| 骰子滚动 | 0.6s ease；重掷时全部加 `.fx-roll` | rotate 360°，中段 scale .82；停表后换面 |
| 对决骰 | 1.5s 滚动，overlay 3.7s 移除 | 每 80ms 随机 1–3；停表加 `.win/.lose` + impact |
| 抽卡揭示 | `.reveal-face` .5s / `.reveal-back-out` .45s | **2D face/back 交叉淡出**，错峰 `index*300 + index²*25` |
| 发牌 | .78s `cubic-bezier(.2,.8,.2,1)` | 从 `translate(-46px,44px) rotate(-9deg) scale(.7)` 飞入 |
| 伤害浮字 | 1.7s ease-out | 16% scale 1.32；70% 可见；100% 上浮 60px 淡出 |
| 命中 | shake .5s / impact | 5→3px 抖动 + 冲击环 + 粒子 + 90ms hit-stop |
| VFX 粒子 | 上限 420 / 低画质 160 | DPR ≤2；reduced-motion 跳过 |

节奏：轻反馈 90–250ms；进场 240–500ms；重演出 1.5–3.7s；超过 4s 会卡操作。只有轨道、扫描、跑马灯允许 `linear`。

## 可复用组件

1. **Nav**：`clip-path: var(--clip-tab)`；active 金底深字；hover 上浮 2px + 金 12% 底。
2. **宝石骰**：六边形 `polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)`；背景用 `color-mix` 从 `--subject-color` 提亮/压暗；选中上移 9px。
3. **揭示卡**：9px 切角；`.reveal-body` 初始 `opacity:0` + 切角；揭示时 face/back 两段动画 + burst sweep。
4. **Landing**：装饰层 `aria-hidden`，内容层独立；`.landing-orbit` + `.landing-inner` 是最值得复用的骨架。

完整样例：`components/campus-tcg/`。

## 反馈链

固定为“音 → 字 → 抖 → 粒子”：`FX.play` → `FX.floatText` → `FX.shake` / `VFX.impact` → `VFX.rune/beam`。任何新交互至少给前两级；音效失败必须静默（try/catch）。服务器权威：动画由 `seq` 差量触发，不在前端算规则。

## 实现规则

- 先定器物，再定页面：每个面板问“它是纸、木、金属还是宝石？”再选 `--clip-panel` / `--clip-chip` / 六边形。
- 金是结构，绿是生命；红只给伤害/危险；学科色只做局部识别。
- 一屏最多一个持续运动源：轨道环常驻时，卡牌不浮。
- 入场必须有预备与过冲；退场用 `--ease-out-quint`，不反向播放。
- 可读性优先：立绘下压暗遮罩；数值固定在尺寸区域；发光不计入对比度。
- 移动端点击目标 ≥40px；导航横向滚动，不撑出页面。

## 反模式

- ❌ 引入 Google Fonts / Bebas / Rajdhani 外链，破坏离线与宋体识别。
- ❌ 把异世界入口的青白品红斜切当通用按钮。
- ❌ 继续加圆角玻璃胶囊；主题层已 `border-radius:0` + 切角。
- ❌ 3D `rotateY` 翻牌却不做背面遮挡，早期漏脸/镜像；用 2D face/back 交叉淡出。
- ❌ 在 `mousemove/scroll` 里逐帧写布局。
- ❌ 全套动画同时循环，或对 `filter/box-shadow/width` 做大面积逐帧动画。

## 验收清单

- [ ] 面板/按钮/导航使用切角而非圆角
- [ ] 学科色只来自 `--subject-color`
- [ ] 入场有 stagger 与过冲；退场不反向
- [ ] 翻牌是 2D 交叉淡出，背面有遮挡
- [ ] 命中链至少有 字 + 抖 + 光
- [ ] 粒子有上限、DPR 限制、reduced-motion 降级
- [ ] 移动端导航可横向滚动且不溢出
