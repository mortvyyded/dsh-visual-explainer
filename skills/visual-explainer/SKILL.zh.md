# Visual explainer — DSH 聊天中的 SVG 卡片

`visual` 工具把紧凑的 JSON 规格转换成一张 780px 宽的精致 SVG 卡片，保存到磁盘，并返回一行可直接使用的 Markdown 图片。DSH 会把它直接显示在回复中。全部在本地离线运行，中英文和俄文都开箱可用。

## 何时画图

当回复在解释以下内容时，添加一个可视化（不同主题最多两个）：

| 回复内容 | 类型 | 原因 |
|---|---|---|
| 过程、算法、请求流程、多步骤计划 | `flow`（分支、连线）或 `timeline`（顺序） | 顺序和分支一目了然 |
| 架构、分层、组件、数据流 | `architecture`（列/层 + 连线）或 `flow` | 看清谁连着谁 |
| 方案对比、优缺点、权衡 | `compare` | 差异一眼可见 |
| 项目状态、就绪度、迁移、清单 | `checklist`（+ 进度和页脚） | 状态和进度比文字更直观 |
| 指标、KPI、基准测试、之前/之后 | `cards`、`bars` 或 `hero` | 不用表格也能看数字和趋势 |
| 时间线、阶段、路线图、事故时间线 | `timeline` | 日期和状态沿轴排列 |

简短的事实性回答、简单定义、闲聊，或用户明确要求不要图片时，不要画图。不要征求许可——有帮助时直接加上图示。图示和文字必须一致：不要编造回复中没有的数字或关系。

## 调用方式

```
visual({
  spec: { kind: "checklist", title: "...", items: [...] },
  theme: "auto",        // 可选：auto | dark | light
  name: "plan"          // 可选：ASCII 文件名提示
})
```

工具返回 `markdown`，形如 `![标题](<C:/.../visuals/checklist-xxxx.svg>)`。把这行**原样**复制到你的回复中，单独占一行，放在它所说明的段落之后。不要改动路径。

备选方案：直接提供 SVG —— `visual({ svg: "<svg ...>...</svg>" })`。仅在内置类型无法表达想法时使用。禁止 `<script>`、`on*` 属性、`<foreignObject>`、外部链接（`http(s)://`）和 `@import`。SVG 必须包含完整的 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="...">`。

## 通用字段

- `kind` — 必填：`cards`、`checklist`、`hero`、`bars`、`timeline`、`flow`、`architecture`、`compare`（别名：`metric` → hero，`chart` → bars，`steps` → timeline，`diagram` → flow，`layers` → architecture）。
- `title` — 大标题（最多 2 行）。
- `subtitle` — 可选副标题。
- `caption` — 图片下方的脚注（来源、说明）。
- 色调：`success`（绿）、`warning`（黄）、`danger`（红）、`info`（蓝）、`accent`（紫）、`neutral`（灰）。所有 `tone` 字段都是可选的。
- 状态：`done`、`active`、`pending`、`error`、`skipped`、`info`。
- 文字：每个标签 2–6 个词，不超过 6–7 项。长行会换行，但越短越好。

## 别名与必需的文本

工具接受常见的字段别名：`label` ↔ `text`/`title`/`name`，`detail` ↔ `description`/`hint`/`note`，`status` ↔ `state` 或布尔值 `done`（`true` → `done`，`false` → `pending`），`tone` ↔ `color`；列表 — `items`/`nodes`/`steps`/`entries`；连线 — `links`/`edges`，`from`/`to` ↔ `source`/`target`；`compare` 可以使用 `pros` 和 `cons`。`checklist` 的进度可以是数字（`0.72`）或 `{ "value": 72 }`。

但每一项都必须有文本：如果模型传入的对象没有合适的文本字段（例如 `{ "foo": 1 }`），工具会报错，指出元素序号和收到的键名。按下面的模式修正键名后再次调用 `visual` —— 空白卡片不会被画出来。

## 类型

### checklist — 带进度和页脚的状态列表

字段：`items[] { label, detail?, status? }`、`progress? { value (0..1), label?, tone? }`、`footer? { left?, badge?, tone? }`。

简写也可以：`{ "text": "已完成", "done": true }`。

```json
{
  "kind": "checklist",
  "title": "迁移计划",
  "items": [
    { "label": "审计现有服务", "detail": "已通过", "status": "done" },
    { "label": "设计新架构", "detail": "初步通过", "status": "active" },
    { "label": "数据迁移", "detail": "已部署，待评审", "status": "pending" }
  ],
  "progress": { "value": 0.72, "label": "已完成 5/7 个阶段", "tone": "success" },
  "footer": { "left": "UX-01", "badge": "等待验收", "tone": "warning" }
}
```

### hero — 一个大号指标

字段：`heading?`、`value`（字符串，大号显示）、`label?`、`progress?`（0..1）、`progressLeft?`、`progressRight?`、`footnote?`、`tone?`（进度条颜色）。

```json
{
  "kind": "hero",
  "heading": "MIGRATION-01 — 运行观察",
  "value": "59 小时 39 分",
  "label": "距观察窗口结束",
  "progress": 0.4,
  "progressLeft": "12月23日 01:20",
  "progressRight": "12月26日 01:20",
  "footnote": "莫斯科时间。计时结束并不代表自动验收成功。"
}
```

### cards — 指标卡片

字段：`items[] { label, value, hint?, tone? }`、`columns?`（1..4，默认 2 或 3）。

```json
{
  "kind": "cards",
  "title": "发布就绪",
  "subtitle": "最近一次运行概览",
  "items": [
    { "label": "自动化测试", "value": "68/68", "hint": "全部通过", "tone": "success" },
    { "label": "覆盖率", "value": "84%", "hint": "本周 +6%", "tone": "info" },
    { "label": "未解决缺陷", "value": "3", "hint": "1 个阻塞", "tone": "warning" }
  ]
}
```

### bars — 水平条形图

字段：`items[] { label, value (数字), text?, hint?, tone? }`、`max?`（数字）、`unit?`（没有 `text` 时数字的后缀）、`card?`（true —— 包进卡片）。

```json
{
  "kind": "bars",
  "title": "项目结果",
  "items": [
    { "label": "Gunsmith", "value": 49, "tone": "info" },
    { "label": "PUBLISH-04", "value": 66, "tone": "info" },
    { "label": "v0.1.1", "value": 70, "tone": "success" }
  ]
}
```

### timeline — 纵向事件时间线

字段：`items[] { date?, title, detail?, status? }`。

```json
{
  "kind": "timeline",
  "title": "请求的处理流程",
  "items": [
    { "date": "第 1 步", "title": "用户发送消息", "detail": "文本和附件进入会话", "status": "done" },
    { "date": "第 2 步", "title": "模型规划回复", "detail": "判断是否需要图示", "status": "done" },
    { "date": "第 3 步", "title": "调用 visual 工具", "detail": "SVG 工具包生成图片", "status": "active" },
    { "date": "第 4 步", "title": "图片显示在聊天中", "status": "pending" }
  ]
}
```

### flow — 节点与箭头

字段：`nodes[] { id?, label, detail?, tone? }`（`tone` 与 `status` 等效）、`edges[] { from, to, label? }`（`id`、节点标签或从 1 开始的序号）、`direction?`：`horizontal` | `vertical`。省略 `edges` 时节点按顺序相连。默认：不超过 4 个节点时水平排列，更多则垂直排列。较宽的图（架构）请使用 `architecture`。

```json
{
  "kind": "flow",
  "title": "验证假设",
  "nodes": [
    { "id": "1", "label": "想法", "tone": "info" },
    { "id": "2", "label": "原型", "tone": "accent" },
    { "id": "3", "label": "指标", "tone": "warning" },
    { "id": "4", "label": "发布", "tone": "success" }
  ],
  "edges": [
    { "from": "1", "to": "2" },
    { "from": "2", "to": "3", "label": "2 周" },
    { "from": "3", "to": "4", "label": "若增长" }
  ]
}
```

### architecture — 分层列与连线

字段：`columns[] { title, tone?, items[] { id?, label, detail?, status? } }`、`links[] { from, to, label? }`（元素 id 或标签）。2–4 列，每列 1–4 个元素。箭头画在列之间（正交穿过间隙）或列内垂直方向。

```json
{
  "kind": "architecture",
  "title": "可视化生成架构",
  "columns": [
    { "title": "模型", "items": [{ "id": "spec", "label": "JSON 规格", "detail": "类型、数据、标签", "status": "info" }] },
    { "title": "DSH 插件", "items": [
      { "id": "tool", "label": "visual 工具", "detail": "校验与主题选择", "status": "info" },
      { "id": "kit", "label": "SVG 工具包", "detail": "8 种可视化", "status": "success" },
      { "id": "store", "label": "存储", "detail": "~/.dsh/visuals/*.svg", "status": "success" }
    ] },
    { "title": "聊天", "items": [{ "id": "md", "label": "Markdown 图片", "detail": "![...](<file.svg>)", "status": "success" }] }
  ],
  "links": [
    { "from": "spec", "to": "tool" },
    { "from": "tool", "to": "kit" },
    { "from": "kit", "to": "store" },
    { "from": "store", "to": "md" }
  ]
}
```

### compare — 方案对比

字段：`options[] { title, subtitle?, tone?, mark?, points[] }`、`columns?`（1..3）。每一项是字符串或 `{ text, mark }`，`mark` 为 `plus`（对勾）、`minus`（叉），否则为圆点。`mark` 也可以在选项级别指定。

```json
{
  "kind": "compare",
  "title": "方案对比",
  "options": [
    {
      "title": "SVG 工具包",
      "subtitle": "本地运行，零依赖",
      "tone": "success",
      "points": [
        { "mark": "plus", "text": "离线可用" },
        { "mark": "plus", "text": "原生支持中英俄文" },
        { "mark": "minus", "text": "需要工具调用" }
      ]
    },
    {
      "title": "Mermaid 插件",
      "subtitle": "开箱即用，仅支持图表",
      "points": [
        { "mark": "plus", "text": "零代码" },
        { "mark": "minus", "text": "不支持卡片和指标" }
      ]
    }
  ]
}
```

## 操作顺序

1. 确定图示的核心想法，从表格中选择类型。
2. 按示例拼出 `spec`；文字用用户的语言，简短，只依据回复中的事实。
3. 调用 `visual({ spec })`（必要时加上 `theme` 或 `svg`）。
4. 把返回的 `markdown` 单独一行插入到对应段落之后。
5. 确认图中的标签与正文不矛盾。

如果工具返回校验错误——修正规格（最常见的原因是 `kind` 拼写错误或缺少必填字段）后再调用一次。
