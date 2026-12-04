---
name: stairs-paper
description: Use when building a calm paper-and-ink study interface with subject-color navigation, a grouped sidebar, a five-tab mobile bar, and horizontal push-paper page transitions. Triggers on 拾级, The Stairs, 纸感, 墨感, 学科色, 侧栏导航, 推纸转场, 学习助手.
---

# 拾级 The Stairs · 纸与墨

**设计命题：一张会呼吸的纸。用纸色、墨色和一套学科色，把“学习”做成安静、可拾级而上的阅读体验；动效只表达空间关系，不表演。**

这是五套里唯一以“阅读”为主的设计。不要用暗色 HUD、玻璃、霓虹或大圆角卡片；纸张的克制就是它的识别度。

## 何时使用

- 教育/阅读/笔记类产品，需要长时间停留、低刺激。
- 需要按学科分组导航，并用颜色做轻量识别。
- 需要页面转场有“翻页/推纸”的方向感，而不是淡入淡出。
- 不要用于：游戏、HUD、深色仪表盘。

## Design Tokens

### 浅色

```css
:root {
  --c-paper: #F5F4ED;
  --c-surface: #FAF9F5;
  --c-sand: 232 230 220;
  --c-line: #E8E6DC;
  --c-ink: 20 20 19;
  --c-ink-soft: 94 93 89;
  --c-ink-faint: 107 106 100;
  --c-brand: 173 83 52;          /* 赭红 */
  --c-brand-bright: 201 100 66;
  --c-chinese: 175 68 42;
  --c-math: 47 95 208;
  --c-english: 19 120 105;
  --c-success: 23 122 70;
  --c-danger: 181 51 51;
  --c-focus: 151 105 81;
  --c-ring: 113 102 81;
  --shadow-card: 0 0 0 1px rgb(var(--c-ring) / .04),
                 0 4px 24px rgb(var(--c-ring) / .035);
  --shadow-pop: 0 0 0 1px rgb(var(--c-ring) / .16),
                0 12px 32px rgb(var(--c-ring) / .09);
}
```

### 深色

`paper #141413`、`surface #30302E`、`sand 64 63 59`、`line #494742`、`ink 250 249 245`、`ink-soft 192 189 179`、`brand #DC9073`、`chinese #EF978E`、`math #9BB4F2`、`english #7BC3B0`。不是简单反相：纸更黑、surface 更亮、学科色提亮降饱和。

### 字体与排版

- display：`Georgia, "Times New Roman", "Songti SC", STSong, SimSun, serif`。
- body：system-ui + 苹方/微软雅黑；18px / 1.7 / 500。
- 关键“墨感”：`letter-spacing: .012em` + `-webkit-text-stroke: .01em currentColor`。
- 标题统一 500 字重、`line-height: 1.4`；不要 700。
- 字号阶梯：13/15/16/18/20/22/26/32/38。

### 纸感

- 全屏固定手绘符号 mask，opacity `.018`；局部 `feTurbulence fractalNoise baseFrequency .8` 纸纤维，opacity `.025`。
- 纹理 `pointer-events:none`；不是渐变光晕。
- 卡片 = 16px 圆角 + `surface` + 1px `line` + `shadow-card`；阴影与描边成对，形成“纸片压边”。

## 导航配方

### 桌面侧栏

固定 `16rem`，折叠 `4.875rem`；`border-right: 1px solid var(--c-line)`；`bg: paper`。

```css
.sidebar { width: 16rem; transition: width 240ms var(--ease-soft); }
.sidebar.is-collapsed { width: 4.875rem; }
.nav-item {
  display: flex; align-items: center; gap: 12px;
  height: 44px; padding: 0 12px; border-radius: 8px;
}
.nav-item.is-active {
  background: color-mix(in srgb, var(--subject) 6%, transparent);
  color: var(--subject); font-weight: 500;
}
.nav-item.is-active::before {
  content: ""; position: absolute; left: -16px;
  width: 2px; height: 20px; border-radius: 999px;
  background: var(--subject);
}
```

active = 6% 学科底 + 学科文字 + 20px×2px 竖条。不要整行品牌色填充。

折叠时不要把文字直接 `display:none`，否则侧栏会“跳”一下。用 `max-width / max-height + opacity + translateX(-6px)` 一起收，宽度 240ms 走同一个缓动；组标题收到 0 后，组间改用 12px 短横线。图标 18px、描边 1.7；给每项 `title` / `aria-label`。

```css
.nav-item span {
  max-width: 10rem; overflow: hidden; white-space: nowrap;
  transition: max-width 240ms var(--ease-soft), opacity 160ms ease,
              transform 220ms var(--ease-soft);
}
.shell.is-collapsed .nav-item span {
  max-width: 0; opacity: 0; transform: translateX(-6px);
  pointer-events: none;
}
.shell.is-collapsed .nav-item { gap: 0; }
/* 分组标题同理：max-height + padding + opacity，而不是 display:none */
```

### 移动端

5 等分底栏，单项 `min-height:64px`；`padding-bottom: env(safe-area-inset-bottom)`；active 顶部 28px×2px 学科色条。有子项的分组点按后在底栏上方弹 2 列面板，`max-height:min(50dvh,18rem)`，Esc/外部点击/路由变化关闭。

## 特殊动画：侧栏折叠 + 方向感知推纸

侧栏折叠和页面转场必须共用一套“纸在移动”的空间逻辑：侧栏是抽屉，页面是纸叠。两者都用 `cubic-bezier(.23,1,.32,1)`，侧栏 240ms，转场 300ms。

### 1. 侧栏折叠

```css
.shell { transition: grid-template-columns 240ms var(--ease-soft); }
.shell.is-collapsed { --sidebar: 4.875rem; }
.sidebar { transition: width 240ms var(--ease-soft), padding 240ms var(--ease-soft); }
.brand-name, .brand-tag, .nav-title, .collapse span {
  max-width: 12rem; max-height: 3rem; overflow: hidden;
  transition: max-width 240ms var(--ease-soft), max-height 240ms var(--ease-soft),
              opacity 160ms ease, transform 220ms var(--ease-soft);
}
.shell.is-collapsed .brand-name,
.shell.is-collapsed .brand-tag,
.shell.is-collapsed .nav-title,
.shell.is-collapsed .collapse span {
  max-width: 0; max-height: 0; opacity: 0;
  transform: translateX(-6px); pointer-events: none;
}
```

折叠不是“把文字删掉”，是让文字向左退出、宽度归零；图标始终留在原列，组标题消失后出现 12px 短横线。

### 2. 方向感知推纸

```css
#page-stage { view-transition-name: study-page; }
::view-transition-old(root), ::view-transition-new(root) { animation: none; }
html[data-vt="forward"]::view-transition-old(study-page) { animation: paper-out 260ms var(--ease-soft) both; }
html[data-vt="forward"]::view-transition-new(study-page) { animation: paper-in 300ms var(--ease-soft) both; }
html[data-vt="back"]::view-transition-old(study-page) { animation: paper-out-back 260ms var(--ease-soft) both; }
html[data-vt="back"]::view-transition-new(study-page) { animation: paper-in-back 300ms var(--ease-soft) both; }
```

```js
const order = { today: 0, tools: 1 }
const direction = order[nextView] >= order[currentView] ? 'forward' : 'back'
stage.dataset.direction = direction
if (document.startViewTransition && !reduced) {
  document.documentElement.dataset.vt = direction
  await document.startViewTransition(() => swapInstant(current, next)).finished
  delete document.documentElement.dataset.vt
} else {
  // 退化为 300ms CSS 关键帧：forward 从右进、back 从左进
}
```

- 优先 View Transitions API；只给内容面命名，根快照不动。前进从左、后退从右，方向由 `VIEW_ORDER` 判断。
- 降级：CSS 关键帧 `paper-in / paper-out` 300ms；`data-direction="back"` 换用反向关键帧。
- 触发：`beforeEach` 先等 **180ms**，只有慢导航才启动 loading；相同 `screenKey` 不转场。
- 加载态铺 `paper`，内容 `visibility:hidden` + `inert`。
- 局部内容用 `study-load`：opacity 150ms + translate 220ms；新内容从右来、旧内容往左走。

侧栏 240ms；按压 75ms/190ms（导航项排除）；主题切换**没有全局颜色过渡**，根变量瞬时完成，避免大面积重绘。

## 可复用组件

1. **导航项**：`h-11`、`rounded-lg`、18px 图标、6% 学科底 + 2px 竖条。
2. **今日数据卡**：`bg-sand/60` 轨道 + `bg-surface` 滑块 + 1px ring 阴影；主数字衬线 32–38px、`-0.02em`、`tabular-nums`。
3. **月历格**：7 列、`gap-1.5`、`aspect-square`；有记录 = success 8% 底 + success 文字；今天用 `ring-brand/40`，不做热力色阶。

完整样例：`components/stairs/`。

## 实现规则

- 纸是底，不是背景图；纹理 ≤2.5%，不拦截事件。
- 一个学科一个色；色只上文字/6% 底/2px 标记。
- 阴影 + 1px line 成对出现；不用大黑投影。
- 动效统一向右进、向左出；缓动 `cubic-bezier(.23,1,.32,1)`；时长集中 75/140/150/200/240/300ms。
- 导航排除按压形变；点击面积 ≥44px。
- `aria-current/expanded/controls`、焦点回归、`inert`、reduced-motion 是一等公民。

## 反模式

- ❌ 给侧栏项加 `scale` 按压：菜单会抖。
- ❌ 整行品牌色填充表示 active。
- ❌ 卡片 hover 上浮/放大：阅读界面会“跳”。
- ❌ 折叠侧栏只隐藏文字、不换分隔。
- ❌ 主题切换给根元素所有属性加 transition。
- ❌ 用大圆角玻璃胶囊替代纸张卡片。

## 验收清单

- [ ] 纸色/墨色/学科色均来自令牌
- [ ] active 只占 6% 底 + 2px 竖条
- [ ] 页面转场 300ms，前进/后退方向由 `VIEW_ORDER` 判断
- [ ] 侧栏文字以 max-width/opacity 收，而不是 display:none
- [ ] View Transitions 不可用时仍有方向感知关键帧
- [ ] 折叠态有短横线、title、aria-label
- [ ] 移动端 5 栏不溢出，留安全区
- [ ] reduced-motion 下所有位移关闭
