---
name: canary-pro-glass
description: Use when building a light liquid-glass workspace with frosted gradient panels, an edge-handle drawer, spring tab indicators, and large calm typography. Triggers on Canary Pro, 液态玻璃, frosted glass, 左缘抽屉, 弹簧指示器, 晨光渐变, 工作台.
---

# Canary Pro · 液态玻璃工作台

**设计命题：用「自包含渐变霜面」替代真实 backdrop-filter，在平板与桌面上都得到稳定、可读的液态玻璃。**

Pro 的玻璃不是“透明 + 模糊”，而是四层材质：噪点、径向白光、135° 多色渐变、三向内高光。按钮和链接一律不用 `backdrop-filter`。

## 何时使用

- 需要一个明亮、安静、带晨光渐变的工作台/仪表盘。
- 需要大字号、低密度、强留白的页面，而不是密集表格。
- 需要“玻璃”但担心低端平板/Gecko 合成层丢失。
- 不要用于：暗色数据 HUD（用 `canary-phi`）、深空 3D（用 `astra-alpha-3d`）、纸张阅读（用 `stairs-paper`）。

## Design Tokens

```css
:root {
  --color-brand: #0071E3;
  --color-brand-hover: #0077ED;
  --color-ink: #1D1D1F;
  --color-ink-soft: #6E6E73;
  --color-canvas: #F3F6FA;
  --color-line: rgb(0 0 0 / 0.08);

  --glass-border: rgb(255 255 255 / 0.83);
  --glass-blur: blur(16px) saturate(150%);
  --glass-rim:
    0 1px 0 rgb(255 255 255 / 0.9) inset,
    0 0 0 1px rgb(255 255 255 / 0.38) inset;
  --glass-shadow:
    var(--glass-rim),
    0 1px 2px rgb(34 63 91 / 0.06),
    0 10px 28px rgb(49 78 105 / 0.08);

  --frosted-grain: url("data:image/svg+xml,...feTurbulence baseFrequency=.9 opacity=.06...");
  --frosted-bg:
    var(--frosted-grain),
    radial-gradient(120% 90% at 12% 0%, rgb(255 255 255 / .62), transparent 58%),
    linear-gradient(135deg,
      rgb(255 255 255 / .84) 0%,
      rgb(204 232 255 / .62) 32%,
      rgb(224 222 255 / .54) 62%,
      rgb(255 240 228 / .60) 100%);

  --font-size-body: 17px;
  --font-size-hero: clamp(56px, 7vw, 96px);
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 22px;
  --radius-2xl: 28px;
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-settle: cubic-bezier(0.22, 0.8, 0.24, 1);
}
```

字体：SF Pro Display / Text，中文回退苹方/微软雅黑。hero `clamp(56px, 7vw, 96px)`，正文 17px。四套调色板只改 `--palette-main/edge/low + --accent-ink`，过渡 850ms。

## 液态玻璃配方（实验台）

Pro 最重要的实现不是 `backdrop-filter`，而是可调的 **四层自包含霜面**。完整可拖拽实验台在 `components/canary-pro/#lab`，调 `blur / tint / grain / rim` 四个变量实时看可读性。

```css
.glass-lab {
  --tint: .62;      /* 霜面浓度：0–1 */
  --grain: .06;     /* 噪点：0–1 */
  --rim: .9;        /* 内高光：0–1 */
  --blur: 18px;     /* 只给大面板，默认关闭 */

  background:
    var(--grain),
    radial-gradient(120% 90% at 12% 0%,
      rgb(255 255 255 / calc(var(--tint) * .8 + .18)), transparent 58%),
    linear-gradient(135deg,
      rgb(255 255 255 / var(--tint)) 0%,
      rgb(204 232 255 / var(--tint)) 32%,
      rgb(224 222 255 / calc(var(--tint) * .92)) 62%,
      rgb(255 240 228 / var(--tint)) 100%);

  border: 1px solid rgb(255 255 255 / var(--rim));
  box-shadow:
    0 1px 0 rgb(255 255 255 / var(--rim)) inset,
    1px 0 0 rgb(255 255 255 / calc(var(--rim) * .65)) inset,
    -1px -1px 0 rgb(58 102 148 / .12) inset,
    0 24px 70px rgb(49 78 105 / .22);
}
.glass-lab::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-image: var(--grain);
  opacity: var(--grain);
  mix-blend-mode: multiply;
  pointer-events: none;
}
/* 只有大面板可以加： */
.glass-lab[data-backdrop="on"] {
  backdrop-filter: blur(var(--blur)) saturate(1.18);
}
```

四层顺序不能换：

1. **Grain**：`feTurbulence baseFrequency=.9`，6% 左右，压住渐变色带。
2. **径向白光**：左上角 `rgb(255 255 255 / .6)`，制造“光从纸面透出”的体积。
3. **135° 多色渐变**：白 → 冰蓝 → 淡紫 → 暖桃；每段 alpha 由 `--tint` 控制，而不是叠一层实色。
4. **三向 rim**：上缘、左缘、右下各一条极细白光；右下用冷灰内阴影给厚度。

**可读性规则**：正文压在玻璃上时，`--tint` 不低于 `.52`；低于 `.42` 只能放装饰字。所有交互控件（button / a / input / tab）禁用 `backdrop-filter`，只保留渐变、rim 与 `brightness()` 反馈。`prefers-reduced-motion` 下实验台仍可调，但环境光停止。

## 导航配方

Pro 没有顶栏。左侧是一条 44px 玻璃把手，拖出抽屉。

```css
.handle {
  position: fixed; left: 0; top: 50%; width: 46px; height: 138px;
  border-radius: 0 22px 22px 0;
  border: 1px solid var(--glass-border); border-left: 0;
  background: var(--frosted-bg);
  box-shadow: 0 1px 0 #fff inset, 0 8px 30px rgb(49 78 105 / .12);
  transform: translateY(-50%);
}
.drawer {
  position: fixed; inset: 0 auto 0 0;
  width: min(310px, calc(100vw - 48px));
  transform: translateX(calc(-100% - 24px));
  transition: transform 420ms cubic-bezier(.34,1.12,.64,1);
}
.drawer.is-open { transform: none; }
```

抽屉内所有链接共享一个 `.drawer__indicator`；`transform/height` 420ms `cubic-bezier(.34,1.28,.64,1)`。打开时遮罩 `rgb(8 20 36 / .32)`，焦点进入抽屉；关闭后回把手。

## 特殊动画

### 1. 环境画布

三层 `radial-gradient` 读 `--palette-main/edge/low`；`ambient-drift 44s ease-in-out infinite alternate`。切色只切 `opacity 1.8s`，不要重新计算渐变。`visibilitychange` 时暂停。

### 2. Tab 指示器

```css
.tabs__indicator {
  position: absolute; left: 5px; top: 5px;
  height: calc(100% - 10px);
  transition: transform 440ms cubic-bezier(.34,1.28,.64,1),
              width 440ms cubic-bezier(.34,1.28,.64,1);
}
```

拖拽中把时长降到 260ms，`dragOffset = delta * .85`；`ResizeObserver + document.fonts.ready` 校正。

### 3. 页面入场

`.surface-enter` 用 `--i` 阶梯 `min(calc(var(--i) * 32ms), 120ms)`，`translate: 0 8px` 上浮；首屏 500ms `--ease-settle`。长页面用 `IntersectionObserver(rootMargin: -60px)` 逐段加 `.visible`，位移 12–20px。

## 可复用组件

1. **玻璃面板**：`background: var(--frosted-bg)` + 1px `--glass-border` + `--glass-shadow` + `isolation: isolate`；`::after` 115° 高光，opacity .55。
2. **霜面胶囊/按钮**：只用渐变与内高光，`:hover { filter: brightness(1.035) saturate(1.04) }`，`：active { filter: brightness(.955) }`；**禁用 backdrop-filter**。
3. **左缘把手**：`::before` 竖向白色渐变，`::after` 80% 径向反光；hover 加 1px 品牌色外环。

完整样例：`components/canary-pro/`；液态玻璃可调参数在 `#lab`，Skill 与 Demo 使用同一组 `--tint / --grain / --rim / --blur`。

## 实现规则

- 大面板可以 `backdrop-filter`；button / a / input 一律 `none`。
- 玻璃色用预组合的 `--frosted-bg`，不要用 `color-mix()` 在运行时混玻璃色（Gecko 可能整条失效）。
- 主题切换只改 `--palette-*`，加 850ms 过渡；不要给根元素所有属性加 transition。
- 移动端把手不要遮住主按钮/标题；放到左下或右下安全区。
- 抽屉打开时必须锁 body 滚动、Esc 关闭、焦点回归。
- `prefers-reduced-motion` 下环境光停、抽屉瞬开、指示器瞬移。

## 反模式

- ❌ 给按钮加 `backdrop-filter`：合成层丢失时按钮直接变灰块。
- ❌ 用大面积 `filter: blur()` 代替霜面渐变。
- ❌ 每个导航项单独一个背景；应共享一个指示器。
- ❌ 低端移动端维持 16px 以上模糊半径。
- ❌ 在抽屉里放第二套视觉语言（圆角、颜色、字号都应一致）。

## 验收清单

- [ ] 交互控件没有 backdrop-filter
- [ ] 玻璃面板有 grain + 径向白光 + 135° 渐变 + rim
- [ ] 实验台四参可调，低 tint 时正文仍可读
- [ ] 交互控件没有 backdrop-filter
- [ ] 抽屉 420ms，指示器 440ms spring
- [ ] 移动端把手不遮挡主 CTA 与标题
- [ ] Esc / 遮罩 / 关闭按钮都能关，焦点回到把手
- [ ] 低端设备降级后仍可读
