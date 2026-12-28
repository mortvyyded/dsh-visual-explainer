# dsh-visual-explainer

[English](README.md) · [Русский](README.ru.md) · **中文**

为 **DeepSeek Harness** 提供主动式可视化解释：当图示能让解释更清晰时，模型会在回复中自行插入 SVG 卡片——流程图、架构图、对比、清单、指标、时间线、矩阵、层级结构、交互时序、审计评分卡和项目计划。全部本地离线运行，零运行时依赖。英文、俄文和中文开箱可用，卡片主题（深色/浅色）自动跟随当前 DSH 主题。

![示例：指标卡片](docs/screenshots/zh/cards.png)

| 清单 | 对比 |
| --- | --- |
| ![示例：清单](docs/screenshots/zh/checklist.png) | ![示例：对比](docs/screenshots/zh/compare.png) |

| 流程 | 架构 |
| --- | --- |
| ![示例：流程图](docs/screenshots/zh/flow.png) | ![示例：架构图](docs/screenshots/zh/architecture.png) |

0.4.0 新增六种类型：

| 矩阵表格 | 2×2 优先级 |
| --- | --- |
| ![示例：表格](docs/screenshots/zh/table.png) | ![示例：象限](docs/screenshots/zh/quadrant.png) |

| 层级结构 | 交互时序 |
| --- | --- |
| ![示例：树](docs/screenshots/zh/tree.png) | ![示例：时序图](docs/screenshots/zh/sequence.png) |

| 评分卡 | 项目计划（甘特图） |
| --- | --- |
| ![示例：评分卡](docs/screenshots/zh/scorecard.png) | ![示例：甘特图](docs/screenshots/zh/gantt.png) |

## 安装

需要 DeepSeek Harness Desktop（已在 **0.4.0-rc.1** 上测试）。无需单独安装 Node.js。

### 方式一 — 从 GitHub 安装（推荐）

1. 在 DSH 中打开 **插件 → 添加插件**。
2. 粘贴仓库地址：`https://github.com/mortvyyded/dsh-visual-explainer`
3. 点击 **安装**。DSH 支持从 Git 仓库安装插件；之后可在 Plugin Manager 中更新。

### 方式二 — 从 Release ZIP 安装

1. 从仓库 Releases 页面下载 `dsh-visual-explainer-0.4.1.zip` 并解压——得到 `dsh-visual-explainer` 文件夹。
2. 在 DSH 中打开 **插件 → 添加插件**。
3. 粘贴**解压后的文件夹路径**（例如 `C:\Users\Name\Downloads\dsh-visual-explainer`），点击 **安装**。

### 方式三 — 从本地克隆安装

```bash
git clone https://github.com/mortvyyded/dsh-visual-explainer
```

然后在 DSH 中：**插件 → 添加插件** → 粘贴克隆出的文件夹路径 → **安装**。

安装后，插件列表中会出现 **「可视化解释」**；`visual` 工具、系统提示词规则、`visual-explainer` 技能和客户端部分会立即生效，无需重启。

### 如果界面没有刷新

客户端部分（图片宽度）通常会被页面自动加载，但有时需要按 **F5**。修改插件代码后，在 Plugin Manager 中关闭再开启插件即可。

## 包含什么

- **`visual` 工具** — 接受 `spec`（JSON）或现成的 `svg`，按 DSH 深色或浅色主题渲染 780 px 的 SVG，保存到 `~/.dsh/visuals/`，并返回一行 Markdown `![alt](<C:/.../file.svg>)`，由模型插入回复。
- **系统提示词规则**（`dsh-visual-explainer:policy`，order 3200）— 对整个配置的所有预设和项目生效：在解释流程（3 步以上）、架构、对比、状态/进度、指标、时间线、矩阵、层级结构、交互时序、评分卡和计划时，主动添加一个可视化，无需征求许可。
- **运行时技能 `visual-explainer`** — 所有类型的 JSON 规格与选择规则完整参考。
- **客户端部分（`client.js`）** — 注入一条窄范围 CSS 规则：来自 `~/.dsh/visuals/` 的图片在聊天中几乎占满栏宽（最大 780 px，不受 360 px 高度限制），保证文字清晰可读。其他聊天图片不受影响。

类型（14 种）：`cards`、`checklist`、`hero`、`bars`、`timeline`、`flow`、`architecture`、`compare`、`table`、`quadrant`、`tree`、`sequence`、`scorecard`、`gantt`（以及作为后备的任意 `svg`）。

配色与对比度：卡片颜色基于 DSH 0.4.0-rc.1 的设计令牌（`design-platform.css`）。两套主题下所有文本组合均满足 WCAG AA（≥ 4.5:1），图标和条形图 ≥ 3:1（详见 `lib/kit.js`）。

## 使用方法

直接提问即可。例如：

- 「解释一下请求从浏览器到服务器的过程」
- 「为带搜索的笔记服务比较 PostgreSQL 和 MongoDB」
- 「用树形结构展示平台组成」
- 「下单过程中谁调用谁？」
- 「审计结果如何，问题是怎么分布的？」
- 「按阶段和周数展示发布计划」
- 「发布状态如何？计划：3 个任务完成，2 个进行中，1 个缺陷阻塞验收」

如果回复不是简短说明，而是流程解释、对比、状态或指标，模型会自己加上卡片。点击图片可全屏查看。

## 模型调用示例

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

各类型示例：`skills/visual-explainer/SKILL.zh.md`（中文）、`SKILL.md`（英文）、`SKILL.ru.md`（俄文）。注册给模型的是英文 `SKILL.md`，另外两个是随附的参考译文。

本地生成预览：

```bash
node bin/preview.mjs out dark zh   # lang: ru | en | zh
```

## 设置（可选环境变量）

- `DSH_VISUALS_DIR` — SVG 保存目录（默认 `~/.dsh/visuals`）。
- `DSH_UI_THEME` / `DSH_THEME` — `dark` 或 `light`，强制指定卡片主题；否则读取配置中 `cordis.patch.yml` 的 `ui-theme.preference`（回退为深色）。
- 工具每次调用也接受 `theme: "auto" | "dark" | "light"`。

## 本地化

- 三份 README：英文（[README.md](README.md)）、俄文（[README.ru.md](README.ru.md)）、中文（本文件）。
- 插件标题和描述通过 `locale/en.json`、`locale/ru.json`、`locale/zh.json` 本地化；DSH 会根据界面语言显示对应版本。
- SVG 工具包能正确测量和绘制拉丁字母、西里尔字母与 CJK 字符。卡片文字由模型使用用户的语言书写。
- 技能文件：`skills/visual-explainer/SKILL.md`（英文，已注册）、`SKILL.ru.md`（俄文）、`SKILL.zh.md`（中文）。

## 安全与限制

- 现成 SVG 会经过校验：禁止 `<script>`、`on*` 属性、`<foreignObject>`、外部链接（`http(s)://`、`@import`）。
- 文件只写入可视化目录；超过 300 个的旧文件会被清理。
- 插件是全局的（配置级别）：对配置的所有预设和项目生效，包括子代理。主动绘图规则是给模型的指令，而不是硬性处理器：它会要求模型在合适的解释中调用 `visual`，但模型可能因回答较短或没有合适类型而跳过调用。
- 颜色取自 DSH 0.4.0-rc.1 令牌调色板；内置调色板在两套主题下保证文本 ≥ 4.5:1、图形 ≥ 3:1。已保存的 SVG 不会重新着色。
- 清单未固定 DSH 版本：插件面向 0.3.x–0.4.x API，已在 0.4.0-rc.1 上测试；更老的版本可能不兼容。

## 目录结构

```
index.js                 Host 插件：`visual` 工具、提示词规则、技能注册
client.js                客户端部分：CSS 图片宽度
lib/kit.js               SVG 生成器：14 种类型、字段归一化、安全、主题
skills/visual-explainer/ 模型技能参考（EN、RU、ZH）
locale/                  插件标题和描述（en、ru、zh）
bin/preview.mjs          所有类型的本地预览构建
bin/samples-i18n.mjs     英文和中文示例规格
docs/screenshots/        示例卡片（en、ru、zh）
icon.svg                 插件图标
cordis.patch.yml         将插件插入配置
CHANGELOG.md             版本历史
LICENSE                  MIT 许可证
```

## 许可证

[MIT](LICENSE) © 2026 mortvyyded。许可证涵盖插件代码、技能和文档。
