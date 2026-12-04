# Components

五个零构建的设计组件页。每个目录包含 `index.html` + `style.css` + `demo.js`，没有框架、没有 CDN、没有安装步骤。

```bash
python3 -m http.server 8200
# http://localhost:8200/components/canary/
```

| 目录 | 导航 | 特殊动画 |
| --- | --- | --- |
| `canary/` | 左侧玻璃栏 / 移动端药丸 | 判定线 1.875s、透视网格、流光边、故障字 |
| `canary-pro/` | 左缘把手 + 抽屉 | 液态玻璃实验台、弹簧 Tab 指示器、环境光漂移 |
| `astra-alpha/` | 底部深度轨 | Canvas 星场、3D 景深卡、指针视差、陀螺仪、缩放 HUD |
| `stairs/` | 分组侧栏 / 5 栏底栏 | 侧栏折叠、方向感知推纸转场、分段统计、月历 |
| `campus-tcg/` | 顶栏切角 Tab | 逐词入场、轨道环、骰子、翻牌、命中反馈 |

这些页面是从原项目提炼的**独立实现**，不是应用 bundle 的拷贝。它们只保留设计语言，不连接后端。需要完整应用时参考根目录 README 中的来源仓库。

交互约定：

- `Esc` 关闭抽屉/弹层；`←` / `→` 在 Astra 中切换模块。
- 每个动画都有重播按钮或可重复触发。
- `prefers-reduced-motion` 下保留静态终态。
