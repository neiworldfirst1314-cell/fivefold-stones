# Components

五个设计演示可以由静态服务器直接提供，无需安装依赖或重新构建。Canary、Canary Pro 和 Canary Astra 使用 ZVMS 原版前端资源。Campus TCG 和拾级使用本仓库的 HTML、CSS 和 JavaScript。

```bash
python3 -m http.server 8200
# http://localhost:8200/components/canary/
```

| 目录 | 界面与动效 | 可操作的流程 |
| --- | --- | --- |
| `campus-tcg/` | 顶栏切角 Tab、逐词入场与轨道环 | 大厅、新手关、人机练习、抽卡、阵容、模拟匹配与聊天、战绩 |
| `astra-alpha/` | 原版深度轨、Canvas 星场、视差、陀螺仪与缩放 | 首页、义工列表、个人中心 |
| `canary/` | 原版玻璃导航、判定线与透视网格 | 工作台、义工活动、个人资料 |
| `canary-pro/` | 原版液态玻璃、左缘抽屉与外观设置 | 工作台、义工列表、个人主页、通知 |
| `stairs/` | 分组侧栏、移动底栏、方向感知推纸转场 | 今日月历、数学题、词汇、默写与写作、课件、个人空间和学习档案 |

演示资料与活动来自虚构样例，操作在浏览器内模拟。原版三个主题共用本地数据适配器。完整服务与账户入口见根目录 README 的来源链接。

Canary 和 Canary Pro 使用 2026-12-05 取得的测试站前端。Astra 使用 2026-11-25 的 Astra-Alpha 预览。展厅中三个主题的主流程使用同一份样例资料。
