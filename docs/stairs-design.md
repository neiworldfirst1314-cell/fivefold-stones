# 拾级 The Stairs — 可复用设计语言

## 设计命题

**一张会呼吸的纸：用纸色、墨色和一套学科色，把“学习”做成安静、可拾级而上的阅读体验；动效只服务于空间关系，不表演。**

---

## Design Tokens

### 颜色（`packages/xiaobo-ui/src/tokens.css`）

浅色（L3–31）：

| Token | 值 | 用途 |
|---|---|---|
| `--c-paper` | `#f5f4ed` | 页面底 |
| `--c-surface` | `#faf9f5` | 卡片/浮层 |
| `--c-sand` | `232 230 220` | 次级底、选中轨道 |
| `--c-line` | `#e8e6dc` | 1px 描边 |
| `--c-ink` | `20 20 19` | 主文字 |
| `--c-ink-soft` | `94 93 89` | 正文次级 |
| `--c-ink-faint` | `107 106 100` | 注释/图标 |
| `--c-brand` | `173 83 52` | 品牌赭红 |
| `--c-brand-bright` | `201 100 66` | 选中/高亮 |
| `--c-chinese` | `175 68 42` | 语文学科 |
| `--c-math` | `47 95 208` | 数学学科 |
| `--c-english` | `19 120 105` | 英语学科 |
| `--c-success` | `23 122 70` | 学习记录 |
| `--c-danger` | `181 51 51` | 错误 |
| `--c-focus` | `151 105 81` | 焦点环 |

深色（L33–56）：`paper #141413`、`surface #30302e`、`sand 64 63 59`、`line #494742`、`ink = ivory 250 249 245`、`ink-soft 192 189 179`、`ink-faint 176 174 165`、`brand 220 144 115`、`chinese 239 151 142`、`math 155 180 242`、`english 123 195 176`。不是简单反相：纸更黑、surface 更亮、学科色提亮降饱和。Tailwind 映射见 `theme.css` L1–19。

### 字体与排版（`theme.css` L20–39，`base.css` L21–41）

- `--font-display: Georgia, 'Times New Roman', 'Songti SC', STSong, SimSun, 宋体, … serif` —— 标题、日期、数字。
- `--font-body: ui-sans-serif, -apple-system, … 'PingFang SC'`。
- 字号：`2xs 13/20`、`xs 15/22`、`sm 16/24`、`base 18/28`、`lg 20/28`、`xl 22/30`、`2xl 26/36`、`3xl 32/42`、`4xl 38/50`。
- body：`18px / 1.7`、`font-weight:500`、`letter-spacing:.012em`、`-webkit-text-stroke:.01em currentColor`（`base.css` L21–28）——这是“墨感”的关键：略粗、略松、字缘微扩。
- 标题统一 `font-weight:500; line-height:1.4`（L30–36），不用 700。

### 圆角 / 阴影（未抽 token，用 Tailwind 默认 + 两个阴影变量）

- 卡片 `rounded-2xl`(16px)、图标块 `rounded-xl`(12px)、按钮/导航项 `rounded-lg`(8px)、日历格 `rounded-lg`、极小标记 `rounded-xs`(2px)、胶囊 `rounded-full`。
- `--shadow-card: 0 0 0 1px rgb(var(--c-ring)/.04), 0 4px 24px rgb(var(--c-shadow)/.035)`（`tokens.css` L23）。
- `--shadow-pop: 0 0 0 1px rgb(var(--c-ring)/.16), 0 12px 32px rgb(var(--c-shadow)/.09)`（L24）；深色提升到 `.05` / `.35`（L54–55）。
- 卡片 = `rounded-2xl + bg-surface + shadow-card + 1px solid line`（`base.css` L87–90），阴影与描边同时存在，形成“纸片压边”。
- 阴影暗环 `--c-ring: 113 102 81`（深色 `209 190 166`）；警示 `--c-warn: 138 91 17`。

### 纸感 / 墨感材质（`src/style.css`）

- `.shell-layout::before`：固定全屏、`z-index:-1`、`background rgb(var(--c-ink))`、`opacity:.018`，用 SVG `mask-image` 平铺手绘符号（480×420），深色 `.025`（L14–29）。
- `.paper-workspace::before`：局部 `feTurbulence fractalNoise baseFrequency .8` 纸纤维，`.025`，`border-radius:inherit`（L36–46）。
- 两者均 `pointer-events:none`；纹理是“墨点/纸纤维”，不是渐变光晕。

### 间距与布局（`base.css` L144–163，`AppLayout.vue` L120–151）

- `--sidebar-width:16rem`，折叠 `4.875rem`；`--shell-header-height:3rem`。
- 主内容 `max-w-[96rem]`，`px-5 md:px-12 lg:px-14`，`pt-6 md:pt-7`，`pb-24 md:pb-16`。
- 侧栏项 `h-11`(44px)、图标 `18px`、组间距 `space-y-5`（折叠 `space-y-3`）、组内 `space-y-1`。
- 大区块 `mb-9`，双栏 `gap-8`，右栏 `280px`（`TodayView.vue` L145）。

---

## 导航

### 左侧栏结构（`AppSidebar.vue`，由 `AppLayout.vue` L120–136 挂载）

- 固定 `fixed inset-y-0 left-0 z-40 hidden md:flex`，`border-r border-line bg-paper`。
- 自上而下：品牌（三条递增竖线 + 衬线“拾级”，L30–38）→ tagline → 可滚动 `nav.sidebar-nav`（L40）→ footer + 折叠按钮（L70–88）。
- 分组数据 `src/lib/nav.ts` L25–79：今日学习 / 学习工具 / 语文 / 数学 / 英语 / 我的；每组 `key` 决定选中色。
- 组标题 13px `text-ink-faint`；**折叠时标题 `sr-only`，组间改用 20px 短横线分隔**（L42–43）。
- 折叠按钮 `aria-expanded`、`aria-label` 随状态切换，箭头方向随 `collapsed` 翻转（L72–85）。

### Active 状态（`AppSidebar.vue` L52–63）

`group relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm`；active 追加 `subjectSoft[key]`（`bg-*/[0.06]`）+ `subjectText[key]` + `font-medium`；左侧 `absolute -left-3 h-5 w-0.5 rounded-full bg-{subject}`。即 **6% 学科底 + 学科文字 + 20px 短竖条**，无整行重色；`aria-current="page"` 同步，折叠态仅留居中图标 + `title`。

### 折叠/展开（`base.css` L154–163）

`width` 与内容 `padding-left` 都走 `240ms var(--ease-soft)`；状态存 `localStorage: hs-study-sidebar-collapsed`（`src/stores/ui.ts` L3–22），刷新后保持。`data-sidebar-collapsed` 挂在 `.shell-layout`（`AppLayout.vue` L120）。

### 二级侧栏切换（`CompositionRail.vue` + `AppLayout.vue` L121–136）

进入作文工作台时用 `<Transition name="fade">` 在 `AppSidebar` 与 `CompositionRail` 间交叉淡入；`compositionActiveKey` 从 query 推导 active（`compositionRail.ts` L17–24），同路由不同 `?w=` 也有独立选中态。

### 移动端（`MobileNav.vue`）

- `fixed inset-x-0 bottom-0 z-40 md:hidden` 底栏，5 等分，单项 `min-h-[64px]`（L97–112）；`pb-[env(safe-area-inset-bottom)]`。
- active：顶部 28px 宽、2px 高学科色条（L117），文字/图标用学科色。
- 有子项的分组点按后在底栏上方弹面板：`absolute bottom-full mb-2 max-h-[min(50dvh,18rem)] rounded-2xl border bg-surface shadow-pop`，内部 2 列（L128–160）。
- 交互：`aria-expanded/aria-controls`、Esc 关闭并回焦、focusout/外部点击/路由变化/切到 `md` 均关闭（L48–93）。弹层用 `fade-slide`。---

## 特殊动画

### 1. 页面转场：横向“推纸”（`pageTransition.css` + `.ts`）

- 优先 View Transitions API；给 `main/[data-page-surface]` 命名 `study-page`（L1–5），根快照不动，只移动内容（L27–46）。
- old：`study-page-out 300ms var(--ease-soft) both` → `translateX(-100%)`；new：`study-page-in 300ms` → 从 `translateX(100%)` 进入（L48–62）。`overflow: clip` 防横溢。
- 触发策略：`beforeEach` 先等 **180ms**，只有慢导航才启动 loading 转场；相同 `screenKey` 不转场（`pageTransition.ts` L63–75）。
- 加载态：`.study-route-loading` 固定 `z-45` 铺 `--c-paper`，同时给内容 `visibility:hidden` 与 `inert`（`App.vue` L11–18；css L13–25）。
- 降级：WAAPI 出场 150ms `ease-in` 左移 2rem，入场 230ms `cubic-bezier(.23,1,.32,1)` 归位（L105–134）。
- `prefers-reduced-motion` 全部关闭（css L79–89）。

### 2. 内容加载 `study-load`（`pageTransition.css` L64–77）

`opacity 150ms ease` + `translate 220ms var(--ease-soft)`；enter 从 `translate:1.75rem 0`，leave 到 `-1.75rem 0`。全站 40+ 视图统一用它包 `v-if/v-else`，`mode="out-in"`。**方向与页面转场一致：新内容从右来、旧内容往左走。**

### 3. 侧栏 / 主题 / 按压

- 侧栏 240ms `--ease-soft`（上文）。
- 主题切换**没有全局颜色过渡**：仅控件自身有 `transition background-color/color/box-shadow var(--dur-base)`（`ThemeSwitcher.vue` L28），根变量切换瞬时完成，避免大面积重绘。`auto` 按 7:00/18:00 切换，边界用 `setTimeout(msUntilThemeBoundary)` 自动刷新（`lib/theme.ts` L26–37；`stores/theme.ts` L25–27）。
- 按压：非导航按钮 `scale:.98; translate:0 1px; 75ms`，松开 190ms `--ease-soft`（`base.css` L68–76）。侧栏/导航被明确排除，避免菜单项“抖动”。
- 卡片入场**没有**独立 keyframes；只有 `study-load` 容器过渡。hover 只从 `shadow-card` 到 `shadow-pop`（`card-interactive`，L91–93），不做位移。
- 数字不滚动计数：`tabular-nums` + `Intl.NumberFormat('zh-CN')`（`TodayView.vue` L55、L128），保证切换“今日/累计”时列宽不跳。

---

## 可复用组件样例

### A. 侧栏导航项（`AppSidebar.vue` L45–66）

```vue
<RouterLink :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined"
  class="group relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors"
  :class="isActive(item.to)
    ? [subjectSoft[g.key], subjectText[g.key], 'font-medium']
    : 'text-ink-soft hover:bg-surface hover:text-ink'">
  <span v-if="isActive(item.to)" class="absolute -left-3 h-5 w-0.5 rounded-full"
    :class="g.key === 'brand' ? 'bg-brand' : `bg-${g.key}`" />
  <component :is="item.icon" class="h-[18px] w-[18px]" :stroke-width="1.7" />
  <span v-if="!collapsed">{{ item.title }}</span>
</RouterLink>
```

颜色由分组 `key` 驱动；`1.7` 是统一描边粗细。

### B. 今日数据卡（`TodayView.vue` L100–143）

```vue
<div class="inline-flex rounded-xl bg-sand/60 p-1">
  <button class="min-h-11 rounded-lg px-5 text-sm transition-colors"
    :class="active ? 'bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--c-ring)/0.16)]'
                  : 'text-ink-soft hover:bg-sand/70'">{{ label }}</button>
</div>
<span class="font-display text-[32px] font-medium tabular-nums tracking-[-0.02em]
             text-ink sm:text-[38px]">{{ numberFormat.format(value) }}</span>
```

分段控件 = `bg-sand/60` 轨道 + `bg-surface` 滑块 + 1px ring 阴影，不用 border；主数字用衬线、最大 38px、`-0.02em` 收紧。

### C. 日历格与日格（`StudyCalendar.vue` L110–132）

```vue
<div class="grid grid-cols-7 gap-1.5">
  <div v-for="d in days" :key="d.date"
    class="relative grid aspect-square place-items-center rounded-lg text-[14px] tabular-nums"
    :class="[d.count > 0 ? 'bg-success/[0.08] text-success' : 'bg-ink/[0.03] text-ink-faint/70',
             isToday ? 'ring-2 ring-brand/40' : '']">
    <span>{{ d.date }}</span>
    <span v-if="d.count > 0" class="text-[10px]">{{ d.count }} 条</span>
  </div>
</div>
```

7 列 + `gap-1.5` + `aspect-square`；今天用 `ring-brand/40` 而非填充；密度只两档（有/无），避免热力色阶破坏纸感。

---

## 可复用原则

1. **纸是底，不是背景图**：纸色 + ≤2.5% 噪点/手绘纹，纹理 `pointer-events:none`。
2. **一个学科一个色，色只上文字/6% 底/2px 标记**，大面积保持 paper/surface。
3. **阴影 + 1px line 成对出现**，用 `--c-ring` 低透明度做“压边”，不用大黑投影。
4. **动效统一向右进、向左出**（300ms 页面 / 220ms 局部），缓动只用 `cubic-bezier(.23,1,.32,1)`；时长集中在 75/140/150/200/240/300ms。
5. **导航排除按压形变**，只做颜色过渡；可点击面积 ≥44px（`h-11` / `min-h-11`）。
6. **无障碍与降级是一等公民**：`aria-current/expanded/controls`、焦点回归、`inert`、`prefers-reduced-motion`、View Transition 不可用即 WAAPI 降级。

## 反模式

- ❌ 给侧栏项加 `scale` 按压：`base.css` L68 明确排除 `nav *`、`.shell-sidebar *`。
- ❌ 整行品牌色填充表示 active：只用 6% + 2px 竖条。
- ❌ 卡片 hover 上浮/放大：只换阴影，避免阅读界面“跳”。
- ❌ 折叠侧栏只隐藏文字不换分隔：应改用短横线 + `title`/`aria-label`（`AppSidebar.vue` L42–43）。
