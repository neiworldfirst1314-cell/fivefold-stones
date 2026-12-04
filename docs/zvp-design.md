# JLing's Frontend 暖窝 · ZVMS 三套可复用设计语言

> 设计拆解结论，源码路径均相对 ZVMS 各前端 `src/`。

---

## 一、Canary — 经典 Phi 界面

**设计命题**：用「天蓝 Apple 纪律 + 青色 HUD 装饰」把严谨业务界面压进 Phigros 的暗色几何框里。

### Design tokens
- 基础令牌：`assets/styles/yg/design-tokens.css`
  - 主色 `--yg-sky-500 #0EA5E9`，hover `#0284C7`，active `#0369A1`；功能色 `#34C759/#FF9500/#FF3B30`。
  - 中性 Apple 灰 `#FAFAFC… #1C1C1E`；页面底 `#F5F5F7`，暗色 `#0D0D0F`；边框 `#F0F0F3/#E5E5EA/#D1D1D6`。
  - 圆角 `6/8/12/16/20/24/999px`；间距 4px 网格 `4…64`；控件高 `28/36/44`。
  - 阴影仅扁平层级：`--yg-shadow-sm 0 1px 2px rgba(28,28,30,.05),0 2px 6px rgba(28,28,30,.06)`。
  - 动效 `100/200/300/450ms`；`--yg-ease-out cubic-bezier(.25,.1,.25,1)`、`--yg-ease-spring cubic-bezier(.34,1.56,.64,1)`。
- Phi 覆盖：`assets/styles/yg/phi-theme.css`
  - `.yg-phi` 底 `#050608`，面 `#0c0e12`，文字 `#f4f6f8`；主色改 `#49f4e2`，`--phi-pink #ff4e9b`，`--phi-breathe #1de9b6`。
  - 字体 `Bebas`（英文 display）、`Rajdhani`（数字 HUD）、系统字体（中文），`@font-face` 内 `font-display:swap`。
  - 切角统一 `clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)`（卡片）/16px（Hero）。

### 导航
- DOM：`App.vue` 的 `.yg-app-shell > .yg-layout > UserNav + .yg-layout__main > .yg-layout__content > RouterView`；`UserNav.vue` 渲染 `.yg-glass-nav`。
- 桌面横屏 `.yg-glass-nav--landscape`：宽 `4rem`，`blur(28px) saturate(175%)`，右侧 1px 高光边；移动竖屏 `.yg-glass-nav--portrait`：`fixed` 底部药丸，`left:50%; translateX(-50%)`，`blur(18px)`，`safe-area-inset-bottom`。
- 高亮真源 `route.path`（`UserNav.vue` 的 `judge`）；`.is-active` 天蓝文字；`.is-protruding` 主导航项 `translate3d(-7px,0,0) scale(1.08)` 并加双层 `drop-shadow`；按压缩放 `scale(.86)`。
- 指示器 `.yg-glass-nav__indicator`：`clip-path` 8px 切角；位移由 WAAPI 显式弹簧，`--yg-dur-page` + `--yg-ease-spring`，中段 `scaleX(.58)` 左端锚点。

### 特殊动画
- **透视网格** `.yg-phi::before`：`rotateX(67deg)`，双 `mask` 亮带；`phi-grid-float 18s` + `phi-grid-sweep 10s`。
- **判定线** `.yg-phi-judgment`：`top:62%`，2px 白线 + 青色辉光，`phi-judgment-pulse 1.875s cubic-bezier(.19,1,.22,1)`。
- **大框流光边**：`@property --phi-edge-angle` + `conic-gradient` + `mask-composite:exclude` 只留 1px 边，`phi-edge-flow 7.6s linear`；`utils/phiEdgePhase.ts` 用 MutationObserver 为每个框写 `--phi-edge-delay` 随机负相位，防同步闪。
- **标题故障** `phi-title-glitch 8s steps(2)`：`text-shadow: 4px 0 #ff4e9b, -3px 0 #49f4e2` 偶发换向。
- **登录揭示** `components/system/ZLoginReveal.vue`：2.8s 时间线，文字切片+粒子（手机≤16/桌面≤32），只动 `transform/opacity`；`App.vue` 先挂幕布，路由离开登录页后启动，6s 兜底。

### 可复用组件
1. **玻璃导航项** `views/user-v2/UserNav.vue` + `assets/styles/yg-glass-nav.css`
```css
.yg-glass-nav__item{width:44px;height:44px;clip-path:polygon(0 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%)}
.yg-glass-nav--landscape .is-protruding{transform:translate3d(-7px,0,0) scale(1.08)}
```
2. **Phi 卡片** `phi-theme.css`
```css
.yg-phi .yg-card{background:linear-gradient(120deg,#12171b,#090a0c 62%,#101217);
  border:1px solid rgba(73,244,226,.12);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}
.yg-phi .yg-card::before{width:2px;background:linear-gradient(#49f4e2,transparent 78%)}
```
3. **Hero 字标** `phi-theme.css`：`.yg-phi-title{font:400 clamp(80px,15vw,160px)/.75 Bebas;text-shadow:4px 0 #ff4e9b,-3px 0 #49f4e2}` + 45° 旋转 PHI 印章。

### 原则 / 反模式
- 原则：业务用 `--yg-*` 语义令牌；Phi 只通过 `.yg-phi` 作用域覆盖，不污染全局；装饰动画全部可被 `prefers-reduced-motion` 关闭。
- 反模式：硬编码青色十六进制；在正文容器用重滤镜；让 `clip-path` 裁掉可点击热区。

---

## 二、Canary Pro — 液态玻璃工作台

**设计命题**：用「自包含渐变霜面」替代真实 backdrop-filter，在平板与桌面上都得到稳定、可读的液态玻璃。

### Design tokens
- `styles/tokens.css`
  - 品牌 `--color-brand #0071e3`（hover `#0077ed`）；文字 `#1d1d1f/#6e6e73/#636d7b`；画布 `#f3f6fa`；边框 `rgb(0 0 0/.08)`。
  - 玻璃：`--glass-border rgb(255 255 255/.83)`，`--glass-blur blur(16px) saturate(150%)`，`--glass-rim` 三向内高光，`--glass-shadow` = rim + `0 1px 2px #223f5b0e,0 10px 28px #314e6910`。
  - 霜面：`--frosted-grain` 为 `feTurbulence baseFrequency=.9 opacity=.06` SVG；`--frosted-bg` = grain + 14% 径向白光 + `135deg #ffffffd6→#cce8ff9e→#e0deff8a→#fff0e499→#ffffffb8`。
  - 字体 `SF Pro Display/Text`；字号 `--font-size-body 17px`，hero `clamp(56px,7vw,96px)`；圆角 `6/10/14/22/28/999`；间距 `4…160`；动效 `200/350/500ms`，`--ease-spring cubic-bezier(.34,1.56,.64,1)`、`--ease-settle cubic-bezier(.22,.8,.24,1)`。
  - 主题四调色板 `.palette-dawn/day/dusk/night` 只改 `--palette-main/edge/low + --accent-ink`，850ms 过渡。

### 导航
- 无顶部/侧边常驻导航。`components/SiteNav.vue`：左侧 `fixed` 玻璃把手 `.site-nav__handle`（44px，`border-radius:0 22px 22px 0`，`blur(var(--glass-blur))`）+ 隐藏抽屉 `.site-nav__drawer`（`width:min(300px,100vw-48px)`，`translateX(calc(-100% + var(--drawer-drag)))`）。
- 交互：把手可 pointer 拖拽唤出；抽屉 `420ms cubic-bezier(.34,1.12,.64,1)`，遮罩 `rgba(8,20,36,.32)`；焦点陷阱 + `inert`。
- 选中态：全组共享一个 `.site-nav__indicator`，rAF 测量 `getBoundingClientRect + scrollTop`，`can-slide` 时 `transform/width/height 420ms cubic-bezier(.34,1.28,.64,1)`，`opacity 180ms`。

### 特殊动画
- **环境画布** `components/AmbientCanvas.vue`：`fixed; z-index:-1`；三层 `radial-gradient` 读 `--palette-main/edge/low`；`.ambient-flow` `ambient-drift 44s ease-in-out infinite alternate`，切色仅 `opacity 1.8s`；`visibilitychange` 暂停。
- **Tab 指示器** `components/AnimatedTabs.vue`：胶囊轨道 `--glass-floating-bg` + `blur`；指示器 `transform/width 440ms cubic-bezier(.34,1.28,.64,1)`，拖拽中降为 260ms，`dragOffset = delta*.85`；`ResizeObserver + document.fonts.ready` 校正。
- **页面入场**：`styles/base.css .surface-enter` 用 `--i` 阶梯 `min(calc(var(--i)*32ms),120ms)`，`translate:0 8px` 上浮；HomeView 用 `IntersectionObserver(rootMargin:-60px)` 逐段加 `.visible`，`opacity/translateY(12~20px)`，`500ms` + 100ms 延迟。
- **时钟球** `HomeView.vue`：`conic-gradient(from 210deg,#007aff52,#14b8a63d,#ff950043)` 外环，`--frosted-orb-bg` 径向高光。

### 可复用组件
1. **玻璃面板** `views/HomeView.vue`
```css
.glass-panel{background:var(--surface-matte);border:1px solid var(--glass-border);
  border-radius:var(--radius-xl);box-shadow:var(--glass-shadow);isolation:isolate}
.glass-panel::after{background:linear-gradient(115deg,transparent 18%,#ffffff61 38%,transparent 64%);opacity:.55}
```
2. **霜面胶囊 / 按钮** `styles/frosted.css`：`background:var(--frosted-neutral-bg)`，`:hover{filter:brightness(1.035) saturate(1.04)}`，`:active{filter:brightness(.955)}`，**禁用 backdrop-filter**。
3. **左缘把手** `SiteNav.vue`：`::before` 竖向白色渐变高光，`::after` 80% 径向反光，hover 加 `0 0 0 1px rgb(0 113 227/.12)`。

### 原则 / 反模式
- 原则：交互控件（button/a）一律 `backdrop-filter:none`，玻璃感靠渐变+rim+阴影；大面板才允许 blur；所有材质为自包含层，避免平板 Gecko 合成层丢失。
- 反模式：给 `button` 加 `backdrop-filter`；用 `color-mix()` 动态混玻璃色（Gecko 可能整条失效）；低端移动端维持 16px 以上模糊。

---

## 三、Astra-Alpha — 3D 星系工作台

**设计命题**：把业务卡片放进一个纯 CSS 透视 + Canvas 星场的“可驾驶”太空舱，深色独占、克制的仪器化 HUD。

### Design tokens
- `styles/base.css`
  - 底色 `#05070d`；文字 `--color-ink #eaf0ff`，次级 `#a9b6d0`，弱 `#75839f`；强调 `--color-accent #6db4ff`，强 `#3d8dff`。
  - 面 `rgb(16 22 36/.72)`；线 `rgb(142 178 255/.18)` / `.32`；功能色 `#4fd6c4/#a98bff/#ffc46b/#ff7d92`。
  - 字体 `SF Pro Display` + `--font-mono SF Mono/JetBrains Mono`；圆角控件和卡片仅 `2px`，容器 `12/18/26`；缓动 `--ease-out cubic-bezier(.22,1,.36,1)`、`--ease-spring cubic-bezier(.34,1.4,.5,1)`。
- 控件令牌：`styles/astra-controls.css` — 高 `32/28px`，`--astra-btn-radius 2px`，边框 `rgb(172 210 255/.22)`，文字 `rgb(196 226 255/.86)`，等宽 10px、字距 `.06em`。

### 导航与壳层
- `App.vue`：`.stage-app` 铺 `.stage-app__sky`（三团 34%/26%/24% 径向光）、`.stage-app__grid`（`perspective(760px) rotateX(66deg)` 地平网格，`mask-image` 上下渐隐）、`.stage-app__vignette`。
- 导航为**深度轨** `ThreeDStage.vue .stage-nav`：底部 32px 居中，`.depth-rail` 含 160px `.rail-track`、`.rail-progress`（650ms 同场景缓动）、8px `.rail-tick`（`.is-past/.is-active` 点亮为 `#a9d3ff`）、`.rail-counter` 两位数字。
- 场景缩放 HUD `.zoom-hud` 右下；`.astra-btn--square` 28px。
- 登录壳层在 `views/HomeView.vue` 的 `state==='auth'`：`.home__state` 全屏居中 + `.home__orbit` 三环 `orbit-spin 6s linear`；顶部 `.home__bar` 品牌胶囊 `blur(14px)`。

### 特殊动画 / 3D
- **透视场景** `.stage-scene{perspective:1400px}`；`.stage-track/.stage-module{transform-style:preserve-3d}`。
- **景深模块** `depthStyle()`：`z = -d*900`，`scale = 1 - |d|*.16`，非当前 `opacity:0`，`650ms cubic-bezier(.16,1,.3,1)`；切换同时触发 `warp` 星流。
- **相机/视差** `.scene-zoom` 读 `--gyro-x/y/z` 与 `--scene-scale`；指针移动写 `--pointer-x/--pointer-y`（pitch 5°、yaw 35°），卡片 `rotateY(clamp(-35deg,...)) rotateX(var(--pointer-x))`。
- **星场** `components/stage/StarfieldCanvas.vue`：桌面 108 / 手机 62 颗；常速 `.9`，warp `16`，`WARP_STRETCH 3.2`，DPR 上限 `1.5`；`destination-out` 拖尾；`prefers-reduced-motion` 直接停。
- **缩放入场**：滚轮改 `sceneScale`（`0.72–1.35`，步进 `.06`），列表内滚轮保留原生滚动。

### 可复用组件
1. **切角仪器面板**（dock / 卡片）`ThreeDStage.vue`
```css
.instrument-dock{background:linear-gradient(160deg,#0a111f .95,#060b16 .97);
  border:1px solid rgb(111 215 196/.3);
  clip-path:polygon(0 8px,8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%)}
```
2. **空间卡片** `ThreeDStage.vue .card`：`background:linear-gradient(160deg,#121f36f5,#0a1323f7)`，`border:1px solid rgb(172 210 255/.3)`，`border-radius:2px`，拖拽用 `--drag-x/y`；角标 `components/stage/CardBrackets.vue` 四角 20px SVG，色 `rgb(169 211 255/.3)`。
3. **Astra 按钮** `astra-controls.css .astra-btn`：透明底 + 细边；hover `rgb(111 215 196/.10)`，active/`.is-active` 实心 `#6fd7c4` + 深字 `#06121f`。

### 原则 / 反模式
- 原则：深色是设计前提（`color-scheme:dark`）；3D 只做视觉分层，不牺牲可点击尺寸；动画统一 `transform/opacity`，瓦片拖拽提升 `.stage-scene` z-index。
- 反模式：在业务卡片上叠加高饱和霓虹；用 `translateZ` 制造不可交互的“假层”；让星场 canvas 每帧创建路径（Astra 已合并为单 path 防卡顿）。

---

## 跨主题复用结论
- **令牌先行**：Canary 用 `--yg-*`，Pro 用 `--color/--glass/--frosted`，Astra 用 `--color-* + --astra-*`；组件只读令牌，主题切换只换根作用域。
- **导航三种范式**：Canary = 常驻玻璃栏/底部药丸；Pro = 左缘把手抽屉；Astra = 空间深度轨 + 缩放 HUD。均保留 `aria-current`、键盘与 reduced-motion 降级。
- **共同的“玻璃”底线**：主要靠渐变、内高光 rim、细边与阴影；`backdrop-filter` 仅作大面板增强，绝不给按钮。来源：`yg-glass-nav.css`、`styles/frosted.css`、`astra-controls.css`。
