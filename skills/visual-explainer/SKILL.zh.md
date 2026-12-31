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
| 标准、特性或规格矩阵 | `table` | 大量单元格依然清晰可读 |
| 2×2 决策或优先级矩阵 | `quadrant` | 方案落入明确的象限 |
| 层级、拆解、组织或功能结构 | `tree` | 根节点与分支一目了然 |
| 参与者按时间顺序的交互 | `sequence` | 谁在何时调用谁 |
| 关键计数加分布或总计 | `scorecard` | KPI 与占比集中在一张卡片 |
| 带工期、重叠与里程碑的项目计划 | `gantt` | 同一时间轴上的条形 |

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

备选方案：直接提供 SVG —— `visual({ svg: "<svg ...>...</svg>" })`。仅在内置类型无法表达想法时使用。原始 SVG 会按严格白名单扫描：仅允许 `svg`、`g`、`defs`、`title`、`desc`、基础图形（`rect`、`circle`、`ellipse`、`line`、`polyline`、`polygon`、`path`）、`text`/`tspan`、`linearGradient`/`radialGradient`/`stop`、`clipPath`、`marker`；仅允许表现属性（禁止 `style`、`class`、`href`、`on*`）；禁止脚本、`foreignObject`、链接、`use`、`image`、`<style>`、动画、外部 URL、CSS、注释和 XML 声明；属性值中不得出现字符引用（`&...;`）。SVG 必须是完整的单个 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="...">`。请在原始 SVG 中自行加入 `<title>`、`<desc>` 和 `aria-label`，这些属性允许且推荐。

## 通用字段

- `kind` — 必填：`cards`、`checklist`、`hero`、`bars`、`timeline`、`flow`、`architecture`、`compare`、`table`、`quadrant`、`tree`、`sequence`、`scorecard`、`gantt`（别名：`metric` → hero，`chart` → bars，`steps`/`roadmap`/`schedule` → timeline，`diagram`/`process`/`pipeline` → flow，`layers`/`stack`/`components` → architecture，`comparison`/`vs`/`versus` → compare，`hierarchy`/`mindmap` → tree，`interaction` → sequence）。
- `title` — 大标题（最多 2 行）。
- `subtitle` — 可选副标题。
- `caption` — 图片下方的脚注（来源、说明）。
- 色调：`success`（绿）、`warning`（黄）、`danger`（红）、`info`（蓝）、`accent`（紫）、`neutral`（灰）。所有 `tone` 字段都是可选的。
- 状态：`done`、`active`、`pending`、`error`、`skipped`、`info`。
- 文字：每个标签 2–6 个词，不超过 6–7 项。长行会换行，但越短越好。
- 工具强制执行的可读性上限：cards ≤ 8；checklist 和 timeline ≤ 12；bars 和 gantt ≤ 10；flow 2–12 个节点且 ≤ 20 条边，不能有环；architecture 2–4 列 × 每列 ≤ 4 项；table 2–5 列 × ≤ 8 行；sequence 2–5 个参与者 × ≤ 10 条消息；scorecard ≤ 4 个指标 × ≤ 6 个分段；tree 1–4 个分支 × 每个 ≤ 6 个子项；quadrant 必须正好 4 个。`bars` 的值必须为有限数字且 ≥ 0。内容多时拆分或把细节放进正文。

## 别名与必需的文本

工具接受常见的字段别名：`label` ↔ `text`/`title`/`name`，`detail` ↔ `description`/`hint`/`note`，`status` ↔ `state` 或布尔值 `done`（`true` → `done`，`false` → `pending`），`tone` ↔ `color`；列表 — `items`/`nodes`/`steps`/`entries`；连线 — `links`/`edges`，`from`/`to` ↔ `source`/`target`；`compare` 可以使用 `pros` 和 `cons`。`checklist` 的进度可以是数字（`0.72`）或 `{ "value": 72 }`。对 `table`，`columns` 可以是字符串或 `{ label, key }`，`rows` 可以是数组、`{ cells: [...] }` 或按列标签/键取值的对象。对 `sequence`，`participants` 可以是字符串，`from`/`to` 支持标签或从 1 开始的索引。对 `gantt`，可用 `duration` 代替 `end`，`marker` 可以直接是数字。

但每一项都必须有文本：如果模型传入的对象没有合适的文本字段（例如 `{ "foo": 1 }`），工具会报错，指出元素序号和收到的键名。按下面的模式修正键名后再次调用 `visual` —— 空白卡片不会被画出来。

无障碍：结构化类型会自动添加 `role="img"`、`aria-label`、`<title>` 和 `<desc>`（副标题 + 可见文本）。可用可选参数 `alt` 覆盖 Markdown 图片说明（最多 300 字符）。原始 SVG 按原样保存，请自行包含 `<title>`/`<desc>`/`aria-label`。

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
      { "id": "kit", "label": "SVG 工具包", "detail": "14 种可视化", "status": "success" },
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

### table — 标准或特性矩阵

字段：`columns[]` — 字符串或 `{ label, key?, align?: "left" | "center" | "right", tone? }`；`rows[]` — 单元格数组、`{ cells: [...] }`，或按列标签/键取值的对象。单元格可以是字符串、数字、布尔值（true → 加号，false → 减号），或 `{ text?, label?, value?, mark?: "plus" | "minus", tone? }`。第一列加粗，数值列右对齐，仅图标列居中。建议 3–5 列、最多 8 行；长单元格自动换行。

```json
{
  "kind": "table",
  "title": "存储方案对比",
  "columns": ["标准", "PostgreSQL", "MongoDB"],
  "rows": [
    ["事务", { "text": "是", "mark": "plus", "tone": "success" }, { "text": "是", "mark": "plus", "tone": "success" }],
    ["全文搜索", { "text": "内置 GIN", "tone": "success" }, { "text": "自有排序器", "tone": "warning" }],
    ["水平扩展", { "text": "较难", "mark": "minus", "tone": "warning" }, "开箱即用"],
    ["运维复杂度", "中等", { "text": "较高", "tone": "warning" }]
  ],
  "caption": "PostgreSQL 是默认选择；MongoDB 更适合文档模型。"
}
```

### quadrant — 2×2 决策矩阵

字段：`quadrants[]` — 恰好 4 项，按左上、右上、左下、右下顺序（或使用 `topLeft`/`topRight`/`bottomLeft`/`bottomRight` 对象），每项 `{ title, detail?, points?: string[], tone? }`；`xAxis?` — `{ left, right }`；`yAxis?` — `{ top, bottom }`。`points` 是简短字符串数组。

```json
{
  "kind": "quadrant",
  "title": "优先级矩阵",
  "subtitle": "下个迭代做什么",
  "xAxis": { "left": "投入少", "right": "投入多" },
  "yAxis": { "top": "收益高", "bottom": "收益低" },
  "quadrants": [
    { "title": "速赢", "detail": "立即做", "tone": "success", "points": ["缓存响应头", "修复 N+1"] },
    { "title": "大项目", "detail": "规划", "tone": "info", "points": ["数据库分片"] },
    { "title": "补充项", "detail": "有余力再做", "tone": "neutral", "points": ["自动格式化"] },
    { "title": "陷阱", "detail": "放弃", "tone": "danger", "points": ["手工部署", "自研队列"] }
  ]
}
```

### tree — 层级或拆解结构

字段：`root` — 字符串或 `{ label, detail?, tone? }`；`branches[]` — 1–4 项，每项为字符串或 `{ label, detail?, tone?, children? }`；每个分支最多 6 个子项，每项为字符串或 `{ label, detail?, children? }`。更深层级会合并进叶子的 `detail`（用 `·` 连接）。根节点在上，分支从左到右排列。

```json
{
  "kind": "tree",
  "title": "平台结构",
  "root": { "label": "平台", "detail": "统一入口", "tone": "info" },
  "branches": [
    { "label": "客户端", "tone": "info", "children": ["Web 应用", { "label": "移动端", "detail": "iOS / Android" }, "公共 API"] },
    { "label": "服务", "tone": "success", "children": ["认证", { "label": "订单", "detail": "状态" }, "支付", "通知"] },
    { "label": "数据", "tone": "warning", "children": ["PostgreSQL", "Redis", "S3"] }
  ]
}
```

### sequence — 参与者与按序消息

字段：`participants[]` — 2–5 个字符串或 `{ id?, label, detail?, tone? }`；`messages[]` — `{ from, to, label, detail?, dashed? }`，按时间顺序。`from`/`to` 支持 `id`、标签或从 1 开始的索引；`from === to` 画自消息；`dashed: true`（或 `style: "reply"`）画返回箭头。消息控制在约 10 条以内，标签要短。

```json
{
  "kind": "sequence",
  "title": "下单流程",
  "participants": [
    { "id": "user", "label": "客户端", "tone": "info" },
    { "id": "api", "label": "API 网关", "tone": "success" },
    { "id": "order", "label": "订单服务" },
    { "id": "pay", "label": "支付网关", "tone": "warning" }
  ],
  "messages": [
    { "from": "user", "to": "api", "label": "POST /orders", "detail": "商品与地址" },
    { "from": "api", "to": "order", "label": "创建订单" },
    { "from": "order", "to": "api", "label": "订单草稿", "dashed": true },
    { "from": "api", "to": "pay", "label": "请求支付" },
    { "from": "pay", "to": "api", "label": "已确认", "dashed": true },
    { "from": "api", "to": "user", "label": "201 Created", "dashed": true }
  ]
}
```

### scorecard — 关键指标与分布

字段：`items[]` — 最多 4 个 `{ label, value, hint?, tone? }`；`segments[]` — `{ label, value (数字), tone?, text? }`，绘制为比例条和图例（数值与百分比）；`footer?` — `{ left?, badge?, tone? }` 或字符串。至少提供 `items` 或 `segments` 之一。适合审计结果、测试汇总、预算或时间分布。

```json
{
  "kind": "scorecard",
  "title": "审计结果",
  "subtitle": "独立评审",
  "items": [
    { "label": "严重", "value": "1", "hint": "P0", "tone": "danger" },
    { "label": "重要", "value": "5", "hint": "P1", "tone": "warning" },
    { "label": "一般", "value": "6", "hint": "P2", "tone": "info" },
    { "label": "改进", "value": "1", "hint": "P3", "tone": "neutral" }
  ],
  "segments": [
    { "label": "严重", "value": 1, "tone": "danger" },
    { "label": "重要", "value": 5, "tone": "warning" },
    { "label": "一般", "value": 6, "tone": "info" },
    { "label": "改进", "value": 1, "tone": "neutral" }
  ],
  "footer": { "left": "检查：239 / 241", "badge": "通过率 99.17%", "tone": "success" },
  "caption": "高通过率不能抵消未覆盖场景中的缺陷。"
}
```

### gantt — 带工期的计划图

字段：`items[]` — `{ label, start, end? | duration?, detail?, tone? }`；`start`/`end`/`duration` 是同一单位的数字（`start === end` 画里程碑）；`unit?` — 轴后缀，如 `"周"` 或 `"天"`；`min?`/`max?` — 可选轴边界；`marker?` — 数字或 `{ at, label?, tone? }`。不解析日期：请把日期换算成天/周数字，或用 `timeline` 表示日期与状态。

```json
{
  "kind": "gantt",
  "title": "1.5 版本计划",
  "subtitle": "从开始算起的周数",
  "unit": "周",
  "items": [
    { "label": "审计与需求", "start": 0, "end": 2, "detail": "2 周", "tone": "info" },
    { "label": "架构", "start": 1.5, "end": 4, "tone": "info" },
    { "label": "核心开发", "start": 3.5, "end": 9, "tone": "success" },
    { "label": "集成", "start": 8, "end": 11, "tone": "warning" },
    { "label": "验收", "start": 13, "end": 14, "tone": "success" }
  ],
  "marker": { "at": 12.5, "label": "代码冻结", "tone": "danger" },
  "caption": "日期为估算值；验收前 1.5 周代码冻结。"
}
```

## 操作顺序

1. 确定图示的核心想法，从表格中选择类型。
2. 按示例拼出 `spec`；文字用用户的语言，简短，只依据回复中的事实。
3. 调用 `visual({ spec })`（必要时加上 `theme` 或 `svg`）。
4. 把返回的 `markdown` 单独一行插入到对应段落之后。
5. 确认图中的标签与正文不矛盾。

如果工具返回校验错误——修正规格（最常见的原因是 `kind` 拼写错误或缺少必填字段）后再调用一次。
