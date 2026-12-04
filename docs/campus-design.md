# JLing's Frontend 暖窝 · Campus TCG 设计语言提炼

> 设计拆解对象：Campus TCG。所有值来自其 `frontend/static/css/*` 与 `frontend/static/js/*`。

## 设计命题

**把东方书院做成一张可发牌的宝石战桌：暗墨底、鎏金祖母绿、切角器物，每一步操作都给出有节拍的音画反馈。**

不是“二次元抽卡站”，而是“学者书案上的策略对局”：宋体题名 + 等宽 HUD + 珠宝色学科，装饰服务于读牌与出手。

---

## Design Tokens

### 配色（`theme.css:7-145`，dark 为准）

| 类别 | 精确值 |
|---|---|
| 结构墨 | `--ink-950 #07080d`、`--ink-900 #0b0e15`、`--ink-850 #111620`、`--ink-800 #161c28`、`--ink-700 #1e2634`、`--ink-600 #2a3444` |
| 纸与字 | `--paper #f0e7d3`、`--text #ece3d2`、`--muted #9aa4b6`、`--muted-2 #6f7a8d` |
| 主金 | `--gold #d7b25e`、`--gold-2 #f4dd9b`、`--gold-deep #8a6a2f` |
| 祖母绿 | `--emerald #3fae87`、`--emerald-2 #79d9b4`、`--emerald-deep #175c46` |
| 辅助珠宝 | `--ruby #c8405c` / `--ruby-2 #ef7f95`、`--sapphire #3f6fd8` / `--sapphire-2 #7fa2ff`、`--jade #57c6b4`、`--violet #8a6fd6`、`--amber #e0903c` |
| 语义 | `--primary: var(--gold)`、`--accent: var(--emerald-2)`、`--danger: var(--ruby-2)`、`--success #6fe0b0` |

**八学科色（`theme.css:137-145`）**：语文 `#e8698c`、数学 `#5b8cff`、英语 `#a07bf0`、物理 `#41c7e8`、化学 `#3fbf8f`、生物 `#86cf4a`、技术 `#39c9c9`、体育 `#ef9a3e`、万能 `#e8c04a`。用 `.subject-<id>` 驱动 `--subject-color`，禁止页内写死学科色。

**渐变与面**：`--grad-primary: linear-gradient(135deg,#f4dd9b,#d7b25e 46%,#9c7a36)`；`--grad-accent: linear-gradient(135deg,#79d9b4,#3fae87 55%,#175c46)`；`--surface: rgba(20,26,38,.82)`；`--border: rgba(215,178,94,.22)`；`--glass-border: rgba(215,178,94,.28)`。

`light.css` / `:root[data-theme="light"]` 有整套对应值：金 `#b8912f`、绿 `#2f9e7a`、学科色整体加深，不能简单反相。

### 字体

- `--font-display`：`"Songti SC","STSong","SimSun","Noto Serif SC",Georgia,serif`（`theme.css:17`）
- `--font-sans`：system-ui + 微软雅黑 / 苹方 / Noto Sans SC
- `--font-mono`：`"Cascadia Code","JetBrains Mono",ui-monospace,...`
- **注意：源码没有 Bebas Neue / Rajdhani，也没有 Google Fonts / CDN 字体**。若暖窝需要拉丁 TCG 味，可把 Bebas Neue 仅用于 `.kicker`、`.f-num` 等 ASCII 短标签，Rajdhani 作为 `--font-mono` 的自托管替代；中文标题仍应保留宋体，否则“东方学者”基调会断裂。 `.kicker` 为 0.7rem、字距 .32em、大写、金色。

### 圆角、切角

- 旧 token：`--radius-sm 6px / --radius 10px / --radius-lg 14px`（`theme.css:82-84`）。
- **主题层把面板、按钮、导航的圆角归零**，改用切角：`--cut 14px`、`--cut-sm 8px`；`--clip-panel` 八边切角；`--clip-tab` 左右 10px 斜切；`--clip-chip` 7px 对角切（`theme.css:114-127`）。
- 卡牌：抽卡正面/背面用 9px 切角（`gacha.css:236-257`）；阵容槽 14px 切角（`lineup.css:62`）；骰子是六边形 `polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)`（`battle.css:904`）。
- 圆角仅保留给旧 `base.css` 的 legacy 卡片/胶囊；新组件应优先切角。

### 发光、描边

```css
--glow-gold: 0 0 0 1px rgba(215,178,94,.30), 0 0 26px rgba(215,178,94,.22);
--glow-jade: 0 0 0 1px rgba(121,217,180,.32), 0 0 26px rgba(63,174,135,.28);
--glow-cyan: 0 0 0 1px rgba(56,225,255,.30), 0 0 26px rgba(56,225,255,.20);
--glow-ruby: 0 0 0 1px rgba(200,64,92,.32), 0 0 26px rgba(200,64,92,.22);
```

描边结构：1px 金线为主，选中/焦点用 2px 高亮 + 外发光。面板用 `border-box` 渐变描边（`theme.css:425-433`），比单纯 border 更“器物质感”。

### 噪点 / 网格 / 间距

- 全局底纹：`body::before` 两组 `repeating-linear-gradient(45deg/-45deg)`，1px 线、22px 间距，金 5% / 绿 4%，径向 mask 向下淡出，`weave 40s linear infinite`（`theme.css:247-259`）。**没有位图噪点**，避免逐帧重绘。
- 面板顶饰 `.panel-braid`：3px 高，金色 10px、透明 6px、绿色 10px、透明 6px 重复，14s 横移（`theme.css:438-452`）。
- 抽卡卡背/阵容 binder 用 12–14px / 26px 斜纹或横纹，作为“纸／织物”层。
- 间距：`--space-1..7 = 4/8/12/16/24/32/48px`；顶栏 `--topbar-h:60px`；正文 `width:min(1120px,100%)`；导航 gap 3px、链接 padding 7px 12px（`theme.css:355-371`）；主区块多用 24–48px。

---

## 导航

**结构（`base.html:21-50`）**：`header.topbar` > `.brand` + `nav[aria-label=主导航]`。登录后：介绍/大厅/匹配/聊天/阵容/抽卡/资料（管理员再加管理）+ `.coins` + 主题/音效/设置 + `.who` + 退出表单；未登录：介绍/登录/注册。末尾固定 `.phigros-entry`，它是刻意不同的“传送门”，用青白品红渐变 + `skewX(-6deg)` + 2px 圆角，**不要拿它当普通 tab 的样式模板**。

**active/hover**：`.topbar nav a` 用 `--clip-tab`；默认 `color:var(--muted)`；hover 变 `--gold-2`、背景金 12%，并保留 `base.css:220-225` 的 `translateY(-2px) scale(1.04)`；active 用 `--grad-primary` 金底 + `--primary-ink` 深字（`theme.css:361-376`）。`topbar::after` 是 1px 金绿扫光，8s 循环（`theme.css:317-334`）。

**登录态差异**：不只是多几个链接——金币、主题、音效、设置、用户名、退出都只在登录后出现；未登录不显示 `.coins/.who`，避免空状态。active 由 Django `request.resolver_match.url_name` 判定，不是 JS。

**移动端（`mobile.css:18-55`）**：≤820px 顶栏换行，`nav` 变为 `order:3; width:100%; flex-wrap:nowrap; overflow-x:auto`，隐藏滚动条，`.who` 隐藏，链接 `flex:0 0 auto`；没有汉堡菜单，靠横向滚动。横屏矮屏（`max-height:560px`）恢复单行、`nav order:0`、缩小 padding。**问题**：主题层 `.topbar{position:relative;z-index:2}`（`theme.css:280-284`）覆盖了 `base.css:175-176` 的 sticky/z20，实际顶栏不吸顶；若复用应先修复这一层叠冲突。

---

## 特殊动画

| 场景 | 触发 / 时长 / 缓动 | 实现 |
|---|---|---|
| Landing 逐词入场 | 首屏；`.word` 0.95s `--ease-out-back`，延迟 `calc(var(--i)*100ms + .15s)` | `word-in`：`translateY(46px) rotateX(-52deg) blur(6px)` → 0；`.word.accent` 金色渐变 + 26px 金辉（`pages.css:100-121,838-852`） |
| 学科符文 | 首屏；`rune-in` .55s back，`calc(var(--i)*55ms + .95s)` | `translateY(14px) scale(.9)` → 过冲 1.04 → 1；hover 上浮 4px + 学科色 20px 光（`pages.css:159-178`） |
| 轨道环 | 常驻；26s / 18s reverse / 12s，`linear` | `.orbit-ring.r1/r2/r3` 旋转，`::after` 8px 光点；核心 `core-breathe` 6s（`pages.css:19-78,890-906`） |
| 骰子滚动 | 服务器 `state` 变化使 `fxPlan.diceRolled=true`；`.fx-roll` .6s ease | `renderDice()` 重建 `.die` 并加类；`fx-roll` 旋转 360°、中段 scale .82；`FX.play("dice")` 是 5 声带通噪声（`game.js:736-762,326-357`；`base.css:1319-1324`；`fx.js:100-106`） |
| 对决骰落定 | 出牌回应；滚动 1.5s，overlay 3.7s 后移除 | `.duel-die.rolling` 用 `duel-roll .14s linear infinite`；JS 每 80ms 随机 1–3，1500ms 停表、加 `.win/.lose`、`VFX.impact` + `screenFlash`（`game.js:1050-1110`；`base.css:1704-1708`） |
| 卡牌揭示 | 抽卡结果；双击 rAF 后按 `index*300 + index²*25` 错峰 | **2D 揭示，不是 3D 翻转**：`.reveal-card.flip.revealed` 同时跑 `reveal-face .5s` / `reveal-back-out .45s` / `card-reveal .5s`；`burst-sweep .9s` 延迟 .35s（`gacha.css:196-235,335-407`；`gacha.js:150-210`） |
| 手牌发牌 | 抽牌/初始手牌；`.fx-deal` .78s `cubic-bezier(.2,.8,.2,1)` | 从 `translate(-46px,44px) rotate(-9deg) scale(.7)` 飞入，60% 过冲；hover `rotateX(6deg)`（`base.css:1239-1245`；`battle.css:413-418`） |
| 伤害数字 | `FX.floatText(anchor,text,"damage")`；1.7s ease-out | `.fx-float-up`：16% 时 `scale(1.32)`，70% 仍可见，100% 上浮 60px 淡出；颜色 `--danger`（`base.css:1285-1317`；`fx.js:207-215`） |
| 命中反馈 | `FX.shake` / `VFX.impact` | `.fx-shake` .5s 左右 5→3px；`VFX.impact` 同时 burst + shockwave + `shake("sm")`；`hitStop(90)` 用 `html.vfx-hitstop * {animation-play-state:paused}`（`base.css:1276-1283`；`vfx.js:289-305`；`battle.css:529-532`） |
| VFX 粒子 | 技能/反应/大招 | `vfx.js` 对象池 `MAX_FULL 420 / MAX_LOW 160`；`burst/shockwave/rune/beam/screenFlash/chromatic`；DPR 上限 2（低画质 1.5），`prefers-reduced-motion` 直接跳过（`vfx.js:46-53,73-131,154-287`） |
| 全屏 callout / 卡牌播报 | 召唤物、被动、出牌 | `.fx-callout` 1.9s；`.card-play` 2.45s：左侧滑入 → 停留 → 左上淡出；`reaction-badge` 1.75s（`base.css:1338-1360`；`battle.css:1344-1416`） |

**节奏区间**：轻反馈 90–250ms；进场 240–500ms；重演出 1.5–3.7s；超过 4s 会卡操作。只有轨道、扫描、跑马灯允许 `linear`。

---

## 可复用组件样例

### 1) Nav（`base.html:21-50` + `theme.css:355-376`）

```html
<header class="topbar">
  <a class="brand" href="/">校园卡牌对战</a>
  <nav aria-label="主导航">
    <a href="/intro/" class="active">介绍</a>
    <a href="/lobby/">大厅</a>
    <span class="coins">120</span>
    <button class="link-button" data-theme-toggle>主题：深</button>
  </nav>
</header>
```

```css
.topbar nav a{clip-path:var(--clip-tab);color:var(--muted);padding:7px 12px}
.topbar nav a:hover{color:var(--gold-2);background:rgba(215,178,94,.12);transform:translateY(-2px) scale(1.04)}
.topbar nav a.active{background:var(--grad-primary);color:var(--primary-ink);font-weight:700}
```

### 2) 宝石骰（`game.js:745-761` + `battle.css:896-936`）

```js
const die = document.createElement("button");
die.className = `die subject-${face}${face === "omni" ? " omni" : ""}`;
die.textContent = subjectName(face);
if (rolling) die.classList.add("fx-roll");
```

```css
.die{width:54px;height:60px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);
  background:linear-gradient(160deg,color-mix(in srgb,var(--subject-color) 90%,#fff),
    color-mix(in srgb,var(--subject-color) 72%,#0b0e15) 45%,
    color-mix(in srgb,var(--subject-color) 34%,#05070b));
  filter:drop-shadow(0 5px 9px rgba(0,0,0,.5)) drop-shadow(0 0 9px color-mix(in srgb,var(--subject-color) 55%,transparent));
  transition:transform .34s var(--ease-spring);}
.die.selected{transform:translateY(-9px) scale(1.08)}
```

### 3) 抽卡揭示卡（`gacha.css:198-235,257-290` + `gacha.js:59-88`）

```html
<div class="reveal-card flip reveal-new subject-mat">
  <div class="reveal-back" aria-hidden="true"></div>
  <div class="reveal-body">
    <div class="reveal-burst" aria-hidden="true"></div>
    <span class="reveal-tag">NEW</span>
    <span class="reveal-name">函数之灵</span>
    <span class="reveal-subject">数学</span>
  </div>
</div>
```

```css
.reveal-card .reveal-body{opacity:0;clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 9px,
  100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px),0 9px);}
.reveal-card.flip.revealed .reveal-body{animation:reveal-face .5s var(--ease-out-quint) both}
.reveal-card.flip.revealed .reveal-back{animation:reveal-back-out .45s var(--ease-out-quint) both}
```

> 还可以把 `.landing` 当 Hero 组件：`landing-orbit` + `landing-inner` + `.word` + `.landing-runes`。结构上“装饰层 `aria-hidden`、内容层独立”，是最值得复用的版式骨架（`index.html:4-41`）。

---

## 可复用原则

1. **先定器物，再定页面**：所有面板问“它是纸、木、金属还是宝石？”再选 `--clip-panel` / `--clip-chip` / 六边形，而不是默认 `border-radius`。
2. **金是结构，绿是生命**：金用于边框、标题、主 CTA；绿用于能量、确认、正向状态；红只给伤害/危险；学科色只做局部识别，不做大面积背景。
3. **一层只跑一种循环**：轨道环常驻时，不再让卡牌持续浮动；一个视口最多一个“持续运动源”。
4. **入场必须有预备与过冲**：`--ease-out-back` / `--ease-spring` + stagger；退场用 `--ease-out-quint`，不反向播放。
5. **反馈链固定为“音→字→抖→粒子”**：`FX.play` → `FX.floatText` → `FX.shake` / `VFX.impact` → `VFX.rune/beam`；任何新交互至少给前两级。
6. **服务器状态驱动**：动画由 `seq` 差量触发（`skill_seq` / `duel_seq`），不在前端算规则；缺数据降级不抛错。
7. **可读性优先**：立绘下压暗遮罩，数值永远在固定尺寸区域，霓虹发光不计入对比度。

## 反模式

- ❌ 引入 Bebas Neue / Rajdhani / Google Fonts 外链，破坏离线与“宋体学者”识别；要拉丁字就自托管并限制在短标签。
- ❌ 把 `.phigros-entry` 的青白品红斜切当通用按钮；它是异世界入口，不是主系统。
- ❌ 继续加圆角玻璃胶囊；主题层已明确 `border-radius:0` + 切角，圆角只属 legacy。
- ❌ 3D `rotateY` 翻牌却不做背面遮挡，会早期漏脸/镜像；本项目用 2D face/back 交叉淡出是正确解法。
- ❌ 在 `mousemove/scroll` 里逐帧写布局；倾斜用 `pointermove` + RAF 合帧，reveal 用 IntersectionObserver。
- ❌ 全套动画同时循环，或对 `filter/box-shadow/width` 做大面积逐帧动画。
- ❌ 只用颜色表达 active/伤害/学科；必须配文字、图形或 `aria-current`。
- ❌ 移动端让导航撑出横向溢出；应使用 `overflow-x:auto` + `flex:0 0 auto`（`mobile.css:30-52`）。

---

**关键文件索引**：`theme.css`（tokens/切角/导航/面板/glitch）、`base.css`（legacy 组件 + fx keyframes + 对决）、`pages.css`（landing/guide）、`gacha.css` + `gacha.js`（揭示）、`battle.css` + `game.js`（骰/手牌/对决/召唤）、`vfx.js` + `fx.js`（粒子/音效/浮字）、`lineup.css` + `lineup.js`（拖放/落位）、`match.css`（茶桌/模式印章）、`mobile.css`（响应式）、`phigros/DESIGN_RULES.md`（另一套 HUD 规则，仅作对照，不可混用）。
