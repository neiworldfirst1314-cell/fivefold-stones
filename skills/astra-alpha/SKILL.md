---
name: astra-alpha-3d
description: Use when building a dark deep-space workspace with CSS 3D depth, a bottom depth-rail navigation, a canvas starfield, pointer parallax, device-orientation gyroscope, and instrument-style HUD controls. Triggers on Astra-Alpha, 3D 工作台, 深空, 星场, 景深卡片, 深度轨, 指针视差, 陀螺仪.
---

# Astra-Alpha · 3D 星系工作台

**设计命题：把业务卡片放进一个纯 CSS 透视 + Canvas 星场的“可驾驶”太空舱，深色独占、克制的仪器化 HUD。**

3D 只做视觉分层，不牺牲可点击尺寸。卡片始终是可点击的普通元素；深度轨始终可读、可键盘操作。

## 何时使用

- 需要一个有空间感、但不做真 3D 引擎的深色工作台。
- 内容天然是“模块/舱段”，适合沿一条轨切换。
- 需要星场、视差、缩放 HUD 等仪器感，但希望零 WebGL 依赖。
- 不要用于：亮色阅读界面、需要大量表格、需要 VR/真 3D 场景。

## Design Tokens

```css
:root {
  --color-bg: #05070D;
  --color-ink: #EAF0FF;
  --color-ink-soft: #A9B6D0;
  --color-ink-faint: #75839F;
  --color-accent: #6DB4FF;
  --color-accent-strong: #3D8DFF;
  --color-jade: #6FD7C4;
  --color-panel: rgb(16 22 36 / 0.72);
  --color-line: rgb(142 178 255 / 0.18);
  --color-line-strong: rgb(142 178 255 / 0.32);
  --color-warn: #FFC46B;
  --color-danger: #FF7D92;

  --font-sans: "SF Pro Display", "PingFang SC", system-ui, sans-serif;
  --font-mono: "SF Mono", "JetBrains Mono", ui-monospace, monospace;

  --astra-radius: 2px;
  --astra-container-radius: 12px / 18px / 26px;
  --astra-btn-h: 32px;
  --astra-btn-h-sm: 28px;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-spring: cubic-bezier(0.34, 1.4, 0.5, 1);
}
```

`color-scheme: dark` 是前提。控件和卡片圆角只有 2px；容器才用 12/18/26。HUD 标签用等宽 10px、字距 `.06em`。

## 导航配方：深度轨

底部 32px 居中，160px 轨道 + 进度条 + 8px tick + 两位计数器。

```css
.depth-rail { position: fixed; left: 50%; bottom: 32px; transform: translateX(-50%); }
.rail-track { width: 160px; height: 1px; background: rgb(142 178 255 / .2); }
.rail-progress {
  height: 3px; background: linear-gradient(90deg, #6FD7C4, #6DB4FF);
  transition: width 650ms cubic-bezier(.22,1,.36,1);
}
.rail-tick { width: 8px; height: 8px; transform: rotate(45deg); }
.rail-tick.is-past { background: rgb(169 211 255 / .55); }
.rail-tick.is-active { background: #A9D3FF; box-shadow: 0 0 12px #6DB4FF; }
```

active 由 `aria-selected` + 当前索引驱动；键盘左右箭头切段；tick 的点击热区要比 8px 大（用按钮包裹）。

## 3D 景深公式

```js
const offset = index - active
const distance = Math.abs(offset)
const x = offset * gap            // 245–270px
const y = distance * 8
const z = -distance * 260         // 每远一层后退 260px
const rotateY = offset * -13
const scale = Math.max(0.72, 1 - distance * 0.07)
const opacity = distance > 2 ? 0 : Math.max(0.22, 1 - distance * 0.3)
module.style.transform =
  `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotateY}deg) scale(${scale})`
```

容器：`perspective: 1400px`，`transform-style: preserve-3d`。切换 650ms `cubic-bezier(.16,1,.3,1)`。非当前模块 `opacity:0` 时降低 `z-index`，避免叠在可点击项上。

## 特殊动画

### 1. 星场

- 桌面 108 / 手机 62 颗；常速 `.9`，warp `16`，`WARP_STRETCH 3.2`。
- DPR 上限 `1.5`；`destination-out` 或半透明底色做拖尾。
- 每帧只画一条 path，不要把每个粒子做成 DOM。
- `prefers-reduced-motion` 只画静态星点；`visibilitychange` 暂停 rAF。

### 2. 指针视差

```js
ry = (pointerX - .5) * 12   // deg
rx = (pointerY - .5) * -8   // deg
world.style.setProperty('--ry', `${ry}deg`)
world.style.setProperty('--rx', `${rx}deg`)
```

用 `pointermove` + rAF 合帧，只写 CSS 变量；`pointerleave` 回 0。不要逐帧写布局。

### 3. 陀螺仪：设备朝向 → 世界坐标

Astra 最重要的移动端交互。不是把 `beta/gamma` 直接塞进 `rotateX/rotateY`，而是先构建设备→世界旋转矩阵，再按屏幕方向求出 **pitch / roll / yaw**，最后取相对基准的增量。

```js
// R = Rz(α) · Rx(β) · Ry(γ)
const ca = Math.cos(a), sa = Math.sin(a)
const cb = Math.cos(b), sb = Math.sin(b)
const cg = Math.cos(g), sg = Math.sin(g)
const r31 = -cb * sg, r32 = sb, r33 = cb * cg

const theta = screenAngle * Math.PI / 180
const c = Math.cos(theta), s = Math.sin(theta)
const pitch = Math.asin(clamp(r33, -1, 1))
const roll = Math.atan2(r31 * c + r32 * -s, r31 * s + r32 * c)
// yaw 直接用 alpha（罗盘朝向），再做 ±180 归一化
```

```js
const pitchDelta = normalizeAngleDiff(pitch, basePitch)
const rollDelta  = normalizeAngleDiff(roll, baseRoll)
const yawDelta   = normalizeAngleDiff(alpha, baseYaw)

const gx = clamp(pitchDelta * 0.55, -9, 9)   // 前后俯仰，±9°
const gz = clamp(rollDelta * 0.65, -9, 9)    // 左右滚转，±9°
const targetYaw = clamp(yawDelta * 1.05, -26, 26)
yawSmooth += (targetYaw - yawSmooth) * 0.25  // yaw 低通，抗罗盘噪声

world.style.setProperty('--gx', `${-gx}deg`)
world.style.setProperty('--gz', `${gz}deg`)
world.style.setProperty('--gy', `${-yawSmooth}deg`)
```

```css
.stage-world {
  transform:
    rotateX(calc(var(--rx, 0deg) + var(--gx, 0deg)))
    rotateZ(var(--gz, 0deg))
    rotateY(calc(var(--ry, 0deg) + var(--gy, 0deg)))
    scale(var(--zoom, 1));
  transition: transform 650ms var(--ease-out);
}
```

**权限与降级**：

- 只有 `DeviceOrientationEvent` 且 `maxTouchPoints > 0` / `ontouchstart` 才显示入口。
- iOS 必须在用户手势里调用 `DeviceOrientationEvent.requestPermission()`；拒绝后显示“未授权”，不要静默失败。
- 首次事件或“校准”时记录 `basePitch/baseRoll/baseYaw`；`screen.orientation.angle` 变化时清空基准。
- 指针视差与陀螺仪叠加：`--rx + --gx`、`--ry + --gy`；两者都只写 CSS 变量。
- `prefers-reduced-motion` 下不更新陀螺仪；仍保留静态 3D 构图。

### 4. 缩放 HUD

滚轮/按钮改 `sceneScale`，范围 `0.72–1.35`，步进 `.06`；列表内滚轮保留原生滚动。缩放只作用于 `.stage-world`，不影响顶部/底部 HUD。

## 可复用组件

1. **切角仪器面板**：`clip-path: polygon(0 8px, 8px 0, ...)`；深色渐变 + 1px 青边；四角 20px SVG 括号。
2. **空间卡片**：`background: linear-gradient(160deg, #121F36F5, #0A1323F7)`；2px 圆角；边框 `rgb(172 210 255 / .3)`；标题 300 字重。
3. **Astra 按钮**：透明底 + 细边；hover 青 10%；active 实心 `#6FD7C4` + 深字 `#06121F`；高度 32/28。

完整样例：`components/astra-alpha/`。

## 实现规则

- 深色是设计前提，不要做亮色“反相版”。
- 3D 只做视觉分层；每张卡片仍有可点击面积 ≥44px（视觉框可以更小）。
- 一屏最多一个持续运动源：星场常驻时，卡片不要再漂浮。
- 动画统一 `transform` / `opacity`；`filter` 只给短时 warp。
- 星场合并 path、限制 DPR、页面隐藏时停。
- `prefers-reduced-motion` 下静态星点、无 warp、无视差、无陀螺仪。
- 陀螺仪权限必须在用户手势中申请；拒绝要有可见状态，不能静默。
- 设备朝向先转世界坐标，再取基准增量；不要直接映射 beta/gamma。

## 反模式

- ❌ 在业务卡片上叠高饱和霓虹；Astra 的强调色只做边线与状态。
- ❌ 用 `translateZ` 造不可交互的假层，挡住点击。
- ❌ 每帧创建路径/粒子 DOM，导致低端设备掉帧。
- ❌ 给 HUD 用大圆角胶囊；仪器感来自 2px 与等宽字。
- ❌ 把星场 canvas 放在卡片上方拦截 pointer。

## 验收清单

- [ ] `perspective` 与 `preserve-3d` 在正确层级
- [ ] 非当前卡片不拦截点击/焦点
- [ ] 深度轨可用键盘、有 `aria-selected`
- [ ] 星场 DPR ≤1.5，隐藏页暂停
- [ ] 视差只写 CSS 变量，rAF 合帧
- [ ] 陀螺仪有权限/拒绝/不支持三种状态
- [ ] pitch/roll 限幅 ±9°，yaw 低通并限幅
- [ ] 屏幕方向变化会重设基准
- [ ] 指针与陀螺仪叠加，不互相覆盖
- [ ] reduced-motion 有静态终态
