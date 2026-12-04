---
name: canary-phi
description: Use when building a dark Phi/HUD-flavored interface with clipped cards, cyan judgment lines, glass rail navigation, and restrained glitch motion. Triggers on Canary, Phi, 音游 HUD, 判定线, 切角卡片, 青色扫描, 暗色几何.
---

# Canary · 经典 Phi 界面

**设计命题：用「天蓝 Apple 纪律 + 青色 HUD 装饰」，把严谨业务界面压进 Phigros 的暗色几何框里。**

这不是“赛博朋克大杂烩”。Canary 的装饰只有三类：透视网格、判定线、切角。它们都服务于同一件事——让信息在正确的时刻亮起来。

## 何时使用

- 需要暗色、克制、带一点音游/HUD 气质的业务界面。
- 已有 Apple 式中性色 + 一个高饱和强调色，想在不破坏可读性的前提下加“节奏感”。
- 需要常驻侧栏/底栏导航、切角卡片、扫描线或判定线动画。
- 不要用于：需要大面积高饱和霓虹、需要暖色纸张质感、或儿童/教育类阅读界面（用 `stairs-paper`）。

## Design Tokens

```css
:root {
  /* 基础 Apple 灰 */
  --yg-sky-500: #0EA5E9;
  --yg-sky-600: #0284C7;
  --yg-sky-700: #0369A1;
  --yg-bg: #F5F5F7;
  --yg-bg-dark: #0D0D0F;
  --yg-ink: #1C1C1E;
  --yg-ink-soft: #6E6E73;
  --yg-line: #E5E5EA;

  /* Phi 作用域 */
  --phi-bg: #050608;
  --phi-panel: #0C0E12;
  --phi-ink: #F4F6F8;
  --phi-cyan: #49F4E2;
  --phi-pink: #FF4E9B;
  --phi-breathe: #1DE9B6;
  --phi-line: rgb(73 244 226 / 0.16);

  --yg-radius-sm: 6px;
  --yg-radius-md: 8px;
  --yg-radius-lg: 12px;
  --yg-radius-xl: 16px;
  --yg-dur-fast: 100ms;
  --yg-dur-base: 200ms;
  --yg-dur-page: 300ms;
  --yg-dur-slow: 450ms;
  --yg-ease-out: cubic-bezier(0.25, 0.1, 0.25, 1);
  --yg-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --phi-cut-card: 12px;
  --phi-cut-hero: 16px;
}
```

字体：英文 display 用 Bebas 类窄体，数字 HUD 用 Rajdhani 类窄体，中文回退系统字体；`font-display: swap`。不要为了字体引入不可控 CDN。

作用域原则：业务用 `--yg-*`；Phi 只通过 `.yg-phi` 覆盖 `--phi-*`，不要把青色写进全局 token。

## 导航配方

桌面：左侧常驻玻璃栏，宽 `4rem`，`backdrop-filter: blur(28px) saturate(175%)`，右侧 1px 高光边。
移动：底部药丸，`fixed; left:50%; translateX(-50%)`，`blur(18px)`，预留 `safe-area-inset-bottom`。

```css
.phi-nav {
  position: fixed; left: 0; top: 0; bottom: 0; width: 84px;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  background: rgb(9 11 15 / 0.62);
  border-right: 1px solid rgb(73 244 226 / 0.16);
  backdrop-filter: blur(28px) saturate(175%);
}
.phi-nav__item { width: 44px; height: 44px; color: #5B6670; }
.phi-nav__item.is-active {
  color: #49F4E2;
  transform: translateX(4px) scale(1.08);
  filter: drop-shadow(0 0 10px rgb(73 244 226 / .35));
}
.phi-nav__indicator {
  position: absolute; width: 44px; height: 44px;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%);
  transition: transform 420ms var(--yg-ease-spring);
}
```

指示器只做一件事：跟随 active 项。不要给每个导航项单独加背景；不要用 `scale` 做按压（Canary 的菜单项不抖）。

## 特殊动画

### 1. 判定线 `judgment`

```css
@keyframes phi-judgment {
  0%, 100% { opacity: .28; transform: scaleX(.92); }
  18% { opacity: 1; transform: scaleX(1); }
  42% { opacity: .82; }
}
.phi-judgment {
  height: 2px;
  background: linear-gradient(90deg, transparent, #fff 16%, #49F4E2 52%, transparent);
  box-shadow: 0 0 12px rgb(73 244 226 / .65);
  animation: phi-judgment 1.875s cubic-bezier(.19,1,.22,1) infinite;
}
```

### 2. 透视网格

`rotateX(67deg)` + 双 `mask` 亮带；`phi-grid-float 18s` 与 `phi-grid-sweep 10s`。网格是背景，不要盖在正文上。

### 3. 流光边

用 `@property --phi-edge-angle` + `conic-gradient` + `mask-composite: exclude` 只留 1px 边，`phi-edge-flow 7.6s linear infinite`。给每个卡片写随机负相位 `--phi-edge-delay`，避免所有边同时闪。

### 4. 标题故障

```css
.phi-title::before, .phi-title::after {
  content: attr(data-text); position: absolute; inset: 0;
  opacity: 0; pointer-events: none;
}
.phi-title.is-glitching::before { color: #FF4E9B; animation: glitch-a .55s steps(2,end); }
.phi-title.is-glitching::after  { color: #49F4E2; animation: glitch-b .55s steps(2,end); }
```

故障是低频事件（8s 一次或点击触发），不要常驻；`prefers-reduced-motion` 下直接关闭。

## 可复用组件

1. **切角卡片**：`clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)`；左侧 2px 能量边 + 1px 青色半透明边。
2. **玻璃导航项**：44×44，8px 切角；active 左移 4px + scale 1.08；移动端改药丸。
3. **Hero 字标**：`font: 400 clamp(80px,15vw,160px)/.75 Bebas`；空心描边 + 粉/青双向 `text-shadow`；45° 旋转的 PHI 印章。

完整可运行样例：`components/canary/`。先打开它看空间与节奏，再改 token。

## 实现规则

- 业务组件只读 `--yg-*` 语义令牌；Phi 只覆盖 `.yg-phi` 作用域。
- 动画只动 `transform` / `opacity`；`filter` 只给短时故障或小面积发光。
- 判定线、网格、流光边三者最多同时开两个；同一屏不要有三个持续运动源。
- 所有装饰层 `aria-hidden="true"`、`pointer-events:none`。
- `prefers-reduced-motion` 下保留静态终态：判定线常亮、网格停住、故障关闭。
- 移动端点击目标 ≥44px；底部栏留安全区。

## 反模式

- ❌ 硬编码青色十六进制到业务组件；主题切换会漏。
- ❌ 在正文容器上加 `backdrop-filter` 或大面积 `blur`。
- ❌ 用 `clip-path` 裁掉可点击热区；热区应比视觉框大。
- ❌ 让故障、扫描线、网格全部常驻。
- ❌ 给导航项加 `scale` 按压反馈。

## 验收清单

- [ ] 青色只出现在 `.yg-phi` 作用域或语义强调处
- [ ] 导航 active 由 `aria-current` / 路由真源驱动
- [ ] 判定线 1.875s，网格 18s/10s，流光 7.6s
- [ ] 所有装饰动画有 reduced-motion 终态
- [ ] 移动端底部导航不遮内容、不溢出
- [ ] 卡片切角不裁掉焦点环与点击热区
