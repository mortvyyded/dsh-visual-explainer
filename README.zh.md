<p align="center">
  <img src="docs/banner.png" alt="dsh-visual-explainer — 为 DeepSeek Harness 提供主动式 SVG 可视化说明卡片" width="100%">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-visual-explainer"><img alt="npm 版本" src="https://img.shields.io/npm/v/dsh-visual-explainer?style=flat-square&amp;label=npm&amp;color=cb3837"></a>
  <a href="https://github.com/mortvyyded/dsh-visual-explainer/releases/latest"><img alt="最新版本" src="https://img.shields.io/github/v/release/mortvyyded/dsh-visual-explainer?style=flat-square&amp;label=release&amp;color=4176e6"></a>
  <a href="LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/github/license/mortvyyded/dsh-visual-explainer?style=flat-square&amp;color=22c55e"></a>
  <img alt="已在 DSH 0.4.0-rc.2 上测试" src="https://img.shields.io/badge/DSH-0.4.0--rc.2-4176e6?style=flat-square">
  <img alt="零运行时依赖" src="https://img.shields.io/badge/runtime%20deps-0-22c55e?style=flat-square">
  <img alt="英文、俄文和中文文档" src="https://img.shields.io/badge/docs-EN%20%C2%B7%20RU%20%C2%B7%20ZH-f59e0b?style=flat-square">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.ru.md">Русский</a> · <b>中文</b>
</p>

**为 DeepSeek Harness 提供主动式可视化解释。** 直接提问即可——当图示能让回答更清晰时，模型会调用 `visual` 工具，在回复中插入一张干净的 SVG 卡片。流程图、架构图、对比表格、2×2 矩阵、层级结构、时序图、清单、指标、评分卡和甘特计划——共 14 种可视化类型，全部在本地按当前 DSH 主题渲染。

## ✨ 为什么选择 dsh-visual-explainer

- **主动绘图。** 配置级提示词规则会让模型在合适的解释中自动添加一张可视化，对配置中的所有预设和项目（包括子代理）都生效，无需专门要求画图；和其他模型指令一样，偶尔也可能被跳过。
- **14 种类型，一个工具。** 流程图、架构、对比、表格、象限、树、时序、清单、卡片、hero 指标、条形图、时间线、评分卡和甘特图，全部通过同一个 `visual` 调用完成，并支持安全的原始 `svg` 作为后备。
- **原生适配 DSH。** 卡片配色对齐 DSH 0.4.0-rc.2 设计令牌并跟随当前深色/浅色主题；两套主题下文本对比度满足 WCAG AA（≥ 4.5:1），状态填充色对卡片 ≥ 3:1。
- **清晰易读。** 780 px 的 SVG 卡片几乎占满聊天栏宽，点击即可全屏查看；拉丁字母、西里尔字母和 CJK 字符都能正确测量和绘制。
- **默认无障碍。** 结构化卡片自动添加 `role="img"`、`aria-label`、`<title>` 和 `<desc>`；可选的 `alt` 用于指定 Markdown 图片说明。过长的输入会得到清晰的错误提示，而不是被挤成一张难以阅读的卡片。
- **离线、安全。** 零运行时依赖，不发起网络请求；原始 SVG 会按严格白名单扫描（禁止脚本、样式、链接、图片、动画和事件处理程序）；文件只写入可视化目录（默认为 `~/.dsh/visuals/`）并保留；设置 `DSH_VISUALS_MAX_FILES` 后才会按上限清理最旧的插件卡片（`*-dsh-visual.svg`）。

## 🖼 图库

### Flow — 请求的旅程
![请求从浏览器到服务器的路径](docs/screenshots/zh/flow.png)

### Table — 存储方案对比
![PostgreSQL、MongoDB 和 SQLite 对比表](docs/screenshots/zh/table.png)

### Tree — 平台结构
![以树形展示平台结构](docs/screenshots/zh/tree.png)

### Gantt — 发布计划
![按阶段和周数展示的发布计划](docs/screenshots/zh/gantt.png)

<details>
<summary><b>更多示例 — 其余 10 种类型</b></summary>

| 卡片 | Hero 指标 |
| --- | --- |
| ![指标卡片](docs/screenshots/zh/cards.png) | ![带进度条的 Hero 指标](docs/screenshots/zh/hero.png) |

| 清单 | 评分卡 |
| --- | --- |
| ![带进度的清单](docs/screenshots/zh/checklist.png) | ![审计结果评分卡](docs/screenshots/zh/scorecard.png) |

| 条形图 | 时间线 |
| --- | --- |
| ![水平条形图](docs/screenshots/zh/bars.png) | ![垂直时间线](docs/screenshots/zh/timeline.png) |

| 架构 | 对比 |
| --- | --- |
| ![架构图](docs/screenshots/zh/architecture.png) | ![方案对比卡片](docs/screenshots/zh/compare.png) |

| 象限 | 时序 |
| --- | --- |
| ![2×2 优先级矩阵](docs/screenshots/zh/quadrant.png) | ![时序图](docs/screenshots/zh/sequence.png) |

</details>

## 🧩 可视化类型

每种类型都在运行时技能中有完整说明——你只需要用自然语言提问。

| 类型 | 展示内容 | 适用场景 |
| --- | --- | --- |
| `flow` | 节点、箭头和连线标签 | 流程、算法、3 步以上过程 |
| `architecture` | 分栏/分层与元素之间的连线 | 系统结构、组件和数据流 |
| `compare` | 2–3 个方案的优缺点卡片 | 方案选型 |
| `table` | 多列条件对照表 | 规格、功能矩阵、结构化对比 |
| `quadrant` | 2×2 优先级矩阵 | 影响/工作量、问题分诊、优先级 |
| `tree` | 从根节点展开的层级 | 组成、分类、拆解 |
| `sequence` | 参与者、生命线和按顺序的消息 | API 调用、服务交互 |
| `checklist` | 带状态和进度的步骤 | 计划、验收、评审 |
| `cards` | KPI 指标磁贴网格 | 一眼看清几个关键数字 |
| `hero` | 带进度条的单个大指标 | 截止时间、时间窗口、单一指标 |
| `bars` | 水平条形图 | 排名和数值比较 |
| `timeline` | 带日期和状态的步骤 | 阶段、历史、时间线 |
| `scorecard` | 指标 + 分布条 | 审计结果、测试、预算 |
| `gantt` | 数字刻度上的阶段 | 发布计划、工期、里程碑 |

各类型也支持实用的字段别名（例如 `todo` / `tasks` → `checklist`、`metrics` → `cards`、`roadmap` → `timeline`、`diagram` → `flow`），安全的原始 SVG 也可作为后备方案。

## 🚀 快速开始

需要 **DeepSeek Harness Desktop**（已在 **0.4.0-rc.2** 上测试）。无需单独安装 Node.js——SVG 工具包是随插件分发的纯 JavaScript 代码。

**从 npm 安装（推荐）：**

1. 在 DSH 中打开 **插件 → 添加插件**，粘贴包名：`dsh-visual-explainer`
2. 或运行命令：

```sh
dsh plugin --profile desktop add dsh-visual-explainer
```

包页面：[npmjs.com/package/dsh-visual-explainer](https://www.npmjs.com/package/dsh-visual-explainer)。DSH Web 请使用 `--profile web`。

`visual` 工具、提示词规则、`visual-explainer` 技能和客户端 CSS 会立即生效，无需重启。如果聊天中图片宽度没有变化，请刷新页面（F5）。

<details>
<summary><b>其他安装方式</b></summary>

**GitHub。** 在 DSH 中打开 **插件 → 添加插件**，粘贴仓库地址：`https://github.com/mortvyyded/dsh-visual-explainer`。

**Release ZIP。** 从 [Releases](https://github.com/mortvyyded/dsh-visual-explainer/releases/latest) 下载 `dsh-visual-explainer-0.4.6.zip` 并解压，然后在 DSH 中打开 **插件 → 添加插件**，粘贴解压后的文件夹路径（例如 `C:\Users\Name\Downloads\dsh-visual-explainer`）。

**本地克隆。** 执行 `git clone https://github.com/mortvyyded/dsh-visual-explainer`，然后在 DSH 中：**插件 → 添加插件** → 粘贴克隆目录路径。

修改插件代码后，在 Plugin Manager 中关闭再开启插件即可。

</details>

## ⚙️ 工作原理

插件会在 DSH 配置中注册四个部分：

- **`visual` 工具** — 接受 `spec`（JSON）或现成的 `svg`；按当前主题渲染 780 px 的 SVG，保存到 `~/.dsh/visuals/`，并返回一行 Markdown 图片，由模型插入回复。
- **提示词规则**（`dsh-visual-explainer:policy`，order 3200）— 告诉模型何时添加可视化，对配置中的所有预设和项目生效，包括子代理。
- **运行时技能 `visual-explainer`** — 14 种类型的完整字段参考与选择规则。
- **客户端部分（`client.js`）** — 一条范围很小的 CSS 规则：本插件保存的图片（文件名以 `-dsh-visual.svg` 结尾，或旧版位于 `/visuals/` 路径下的 `.svg` 卡片）几乎占满聊天栏宽（最大 780 px，不受 360 px 高度限制）。其他聊天图片不受影响。

工具调用示例：

```json
visual({ "spec": {
  "kind": "checklist",
  "title": "迁移计划",
  "items": [
    { "label": "审计", "detail": "已通过", "status": "done" },
    { "label": "新架构", "detail": "等待评审", "status": "active" }
  ],
  "progress": { "value": 0.5, "label": "2 个阶段中的 1 个" }
} })
```

完整规范参考：[`skills/visual-explainer/SKILL.zh.md`](skills/visual-explainer/SKILL.zh.md)，另有[英文](skills/visual-explainer/SKILL.md)和[俄文](skills/visual-explainer/SKILL.ru.md)版本。注册给模型的是英文版。

## 🎛 设置

开箱即用；以下参数均为可选。

| 参数 | 默认值 | 作用 |
| --- | --- | --- |
| 工具参数 `theme` | `auto` | 单次调用覆盖：`auto`、`dark` 或 `light`。 |
| `DSH_UI_THEME` / `DSH_THEME` | 配置主题 | 强制指定 `dark` 或 `light`；否则工具包读取当前配置 `cordis.patch.yml` 中的 `ui-theme.preference`（回退为深色）。 |
| `DSH_VISUALS_DIR` | `~/.dsh/visuals` | SVG 卡片保存目录；默认不删除旧文件。 |
| `DSH_VISUALS_MAX_FILES` | 未设置 | 可选保留上限：设为 `N > 0` 时，保存新卡片后会清理超出 N 个的最旧插件卡片（`*-dsh-visual.svg`）。其他 `.svg` 文件不受影响。 |

## 🌍 本地化

- **三份 README：** 英文（[README.md](README.md)）、俄文（[README.ru.md](README.ru.md)）、中文（本文件）。
- **插件界面：** 标题和描述通过 `locale/en.json`、`locale/ru.json`、`locale/zh.json` 本地化；DSH 显示与界面语言一致的版本。
- **卡片：** 工具包能正确测量和绘制拉丁字母、西里尔字母与 CJK 字符；卡片文字由模型使用用户的语言书写。
- **技能：** `SKILL.md`（英文，已注册）、`SKILL.ru.md`、`SKILL.zh.md`。

## 🔒 安全与限制

- 原始 SVG 会按严格白名单扫描：只允许基础图形、文本、defs、本地渐变和 marker；禁止脚本、事件处理程序、`foreignObject`、链接、`use`、`image`、`<style>`、动画、外部 URL、CSS、注释和 XML 声明；属性值中不得使用 `&...;` 字符引用。
- 结构化类型强制限制可读性（cards ≤ 8、checklist/timeline ≤ 12、bars/gantt ≤ 10、flow 2–12 个无环节点且 ≤ 20 条边、architecture 2–4 列 × ≤ 4 项、table 2–5 列 × ≤ 8 行、sequence 2–5 × ≤ 10 条消息、scorecard ≤ 4 指标 × ≤ 6 分段）。校验错误会给出元素索引和期望字段。
- 文件只写入可视化目录；默认保留全部文件（设置 `DSH_VISUALS_MAX_FILES` 后才会清理超出上限的最旧插件卡片）。
- 插件是全局的（配置级别）：对配置的所有预设和项目生效，包括子代理。
- 主动绘图是给模型的指令，而非强制拦截：回答较短或没有合适类型时，模型可能跳过 `visual`。
- 卡片配色对齐 DSH 0.4.0-rc.2 设计令牌，两套主题下保证文本 ≥ 4.5:1、状态文字在其背景上 ≥ 4.5:1、状态填充色对卡片 ≥ 3:1。强调边框和未填充的进度轨道属于装饰性元素，故意保持低对比度。已保存的 SVG 不会重新着色。
- 清单没有固定 DSH 版本：插件面向 0.3.x–0.4.x API，已在 0.4.0-rc.2 上测试；更早版本可能不兼容。

## 🛠 开发

无需构建步骤，也没有依赖——`lib/kit.js` 自包含。本地生成预览：

```bash
node bin/preview.mjs out dark zh   # 输出目录、主题：dark|light、语言：en|ru|zh
```

<details>
<summary><b>项目结构</b></summary>

```
index.js                 Host 插件：`visual` 工具、提示词规则、技能注册
client.js                客户端部分：聊天图片宽度规则
lib/kit.js               SVG 生成器：14 种类型、字段归一化、主题、安全
skills/visual-explainer/ 模型参考（EN、RU、ZH）
locale/                  插件标题和描述（en、ru、zh）
bin/preview.mjs          所有类型的本地预览构建
bin/samples-i18n.mjs     英文和中文示例规格
docs/screenshots/        示例卡片（en、ru、zh）
docs/banner.png          README 横幅
docs/social-preview.png  社交预览图
screenshots.json         dsh-market 卡片精选图库
icon.svg / icon-180.png  插件图标
cordis.patch.yml         将插件插入配置
CHANGELOG.md             版本历史
LICENSE                  MIT 许可证
```

</details>

## 📄 许可证

[MIT](LICENSE) © 2026 mortvyyded。许可证涵盖插件代码、技能和文档。

---

<p align="center">
  <sub>为 DeepSeek Harness 打造 · MIT · <a href="https://github.com/mortvyyded/dsh-visual-explainer/issues">报告问题</a> · <a href="https://github.com/mortvyyded/dsh-visual-explainer/releases">发布版本</a></sub>
</p>
