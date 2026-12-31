# Visual explainer — SVG cards in DSH chat

The `visual` tool turns a compact JSON spec into a neat 780px-wide SVG card, saves it to disk and returns a ready Markdown image line. DSH shows it right in the reply. Everything runs locally and offline, and any language works — English, Russian, Chinese and more.

## When to draw

Add one visual (at most two for different topics) when the reply explains:

| The reply is about... | Kind | Why |
|---|---|---|
| a process, algorithm, request flow, multi-step plan | `flow` (branching, links) or `timeline` (sequence) | the order and branches are visible |
| architecture, layers, components, data flow | `architecture` (columns/layers + links) or `flow` | shows what connects to what |
| comparing options, pros and cons, tradeoffs | `compare` | the differences are read at a glance |
| project status, readiness, migration, a checklist | `checklist` (+ progress and footer) | statuses and progress are clearer than text |
| metrics, KPI, benchmarks, before/after | `cards`, `bars` or `hero` | numbers and dynamics without tables |
| a timeline, phases, roadmap, incident chronology | `timeline` | dates and statuses along an axis |
| a criteria, feature or specification matrix | `table` | many cells stay readable |
| a 2×2 decision or prioritisation matrix | `quadrant` | options land in a clear quadrant |
| a hierarchy, breakdown, org or feature structure | `tree` | the root and branches are visible |
| interactions between participants in time order | `sequence` | who calls whom, and in what order |
| headline counts plus a distribution or total | `scorecard` | KPIs and shares in one card |
| a project schedule with durations, overlaps, milestones | `gantt` | bars on a shared axis |

Skip the visual for short factual answers, simple definitions, small talk, or when the user explicitly asked for no images. Don't ask permission — just add the diagram when it helps. The text and the diagram must match: never invent numbers or relations that aren't in the reply.

## How to call

```
visual({
  spec: { kind: "checklist", title: "...", items: [...] },
  theme: "auto",        // optional: auto | dark | light
  name: "plan"          // optional: ASCII file-name hint
})
```

The tool returns `markdown` like `![Title](<C:/.../visuals/checklist-xxxx.svg>)`. Copy this line into your reply **verbatim**, on its own line, right after the paragraph it illustrates. Do not change the path.

Alternative: ready-made SVG — `visual({ svg: "<svg ...>...</svg>" })`. Use it only when the built-in kinds can't express the idea. Raw SVG is scanned against a strict allowlist: only `svg`, `g`, `defs`, `title`, `desc`, basic shapes (`rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `path`), `text`/`tspan`, `linearGradient`/`radialGradient`/`stop`, `clipPath` and `marker`; only presentation attributes (no `style`, `class`, `href`, `on*`); no scripts, `foreignObject`, links, `use`, `image`, `<style>`, animation, external URLs, CSS, comments or XML declarations; attribute values may not contain character references (`&...;`). The SVG must be one complete `<svg xmlns="http://www.w3.org/2000/svg" viewBox="...">` element. Put your own `<title>`, `<desc>` and `aria-label` in raw SVG — they are allowed and recommended.

## Common fields

- `kind` — required: `cards`, `checklist`, `hero`, `bars`, `timeline`, `flow`, `architecture`, `compare`, `table`, `quadrant`, `tree`, `sequence`, `scorecard`, `gantt` (aliases: `metric` → hero, `chart` → bars, `steps`/`roadmap`/`schedule` → timeline, `diagram`/`process`/`pipeline` → flow, `layers`/`stack`/`components` → architecture, `comparison`/`vs`/`versus` → compare, `hierarchy`/`mindmap` → tree, `interaction` → sequence).
- `title` — large heading (up to 2 lines).
- `subtitle` — optional subheading.
- `caption` — footnote below the image (source, caveat).
- Tones: `success` (green), `warning` (yellow), `danger` (red), `info` (blue), `accent` (violet), `neutral` (gray). Every `tone` field is optional.
- Statuses: `done`, `active`, `pending`, `error`, `skipped`, `info`.
- Text: 2–6 words per label, no more than 6–7 items. Long lines wrap, but shorter is better.
- Readable limits enforced by the tool: cards ≤ 8; checklist and timeline ≤ 12; bars and gantt ≤ 10; flow 2–12 nodes and ≤ 20 edges, acyclic; architecture 2–4 columns × ≤ 4 items; table 2–5 columns × ≤ 8 rows; sequence 2–5 participants × ≤ 10 messages; scorecard ≤ 4 metrics × ≤ 6 segments; tree 1–4 branches × ≤ 6 children; quadrant exactly 4. `bars` values must be finite and ≥ 0. Split large material or move details to the text.

## Aliases and required text

The tool accepts common naming variants: `label` ↔ `text`/`title`/`name`, `detail` ↔ `description`/`hint`/`note`, `status` ↔ `state` or a boolean `done` (`true` → `done`, `false` → `pending`), `tone` ↔ `color`; lists — `items`/`nodes`/`steps`/`entries`; links — `links`/`edges`, `from`/`to` ↔ `source`/`target`; for `compare` you can use `pros` and `cons`. For `checklist`, progress can be a number (`0.72`) or `{ "value": 72 }`. For `table`, `columns` can be strings or `{ label, key }`, and `rows` can be arrays, `{ cells: [...] }` or objects keyed by column label/key. For `sequence`, `participants` may be strings and `from`/`to` accept a label or 1-based index. For `gantt`, `duration` works instead of `end`, and `marker` can be a bare number.

But every item must have text: if the model passes an object with no suitable text field (e.g. `{ "foo": 1 }`), the tool returns an error with the item number and the list of keys it received. Fix the keys using the schema below and call `visual` again — empty cards are never drawn.

Accessibility: structured kinds add `role="img"`, `aria-label`, `<title>` and `<desc>` (subtitle + visible text) automatically. Pass optional `alt` to override the Markdown alt text (max 300 chars). Raw SVG is kept as-is, so include its own `<title>`/`<desc>`/`aria-label`.

## Kinds

### checklist — a list of statuses with progress and footer

Fields: `items[] { label, detail?, status? }`, `progress? { value (0..1), label?, tone? }`, `footer? { left?, badge?, tone? }`.

Short form also works: `{ "text": "Item completed", "done": true }`.

```json
{
  "kind": "checklist",
  "title": "Migration plan",
  "items": [
    { "label": "Audit current services", "detail": "Accepted", "status": "done" },
    { "label": "Design new schema", "detail": "Provisionally accepted", "status": "active" },
    { "label": "Data transfer", "detail": "Deployed, pending review", "status": "pending" }
  ],
  "progress": { "value": 0.72, "label": "5 of 7 stages complete", "tone": "success" },
  "footer": { "left": "UX-01", "badge": "Awaiting acceptance", "tone": "warning" }
}
```

### hero — one large metric

Fields: `heading?`, `value` (string, large), `label?`, `progress?` (0..1), `progressLeft?`, `progressRight?`, `footnote?`, `tone?` (progress-bar color).

```json
{
  "kind": "hero",
  "heading": "MIGRATION-01 — production watch",
  "value": "59 h 39 min",
  "label": "Until the observation window ends",
  "progress": 0.4,
  "progressLeft": "Dec 23, 01:20",
  "progressRight": "Dec 26, 01:20",
  "footnote": "Moscow time. The timer expiring does not mean automatic acceptance."
}
```

### cards — metric tiles

Fields: `items[] { label, value, hint?, tone? }`, `columns?` (1..4, default 2 or 3).

```json
{
  "kind": "cards",
  "title": "Release readiness",
  "subtitle": "Summary of the latest run",
  "items": [
    { "label": "Automated tests", "value": "68/68", "hint": "All green", "tone": "success" },
    { "label": "Coverage", "value": "84%", "hint": "+6% this week", "tone": "info" },
    { "label": "Open defects", "value": "3", "hint": "1 blocking", "tone": "warning" }
  ]
}
```

### bars — horizontal bars

Fields: `items[] { label, value (number), text?, hint?, tone? }`, `max?` (number), `unit?` (suffix for the number when `text` is absent), `card?` (true — wrap in a card).

```json
{
  "kind": "bars",
  "title": "Program results",
  "items": [
    { "label": "Gunsmith", "value": 49, "tone": "info" },
    { "label": "PUBLISH-04", "value": 66, "tone": "info" },
    { "label": "v0.1.1", "value": 70, "tone": "success" }
  ]
}
```

### timeline — a vertical sequence of events

Fields: `items[] { date?, title, detail?, status? }`.

```json
{
  "kind": "timeline",
  "title": "How a request flows",
  "items": [
    { "date": "Step 1", "title": "User sends a message", "detail": "Text and attachments enter the session", "status": "done" },
    { "date": "Step 2", "title": "Model plans the reply", "detail": "Decides whether a diagram helps", "status": "done" },
    { "date": "Step 3", "title": "Call the visual tool", "detail": "The SVG kit builds the card", "status": "active" },
    { "date": "Step 4", "title": "Image appears in chat", "status": "pending" }
  ]
}
```

### flow — nodes and arrows

Fields: `nodes[] { id?, label, detail?, tone? }` (`tone` works like `status`), `edges[] { from, to, label? }` (`id`, node label, or 1-based index), `direction?`: `horizontal` | `vertical`. Without `edges`, nodes are connected in sequence. By default: up to 4 nodes go horizontally, more go vertically. For wide diagrams (architectures) use `architecture`.

```json
{
  "kind": "flow",
  "title": "Hypothesis check",
  "nodes": [
    { "id": "1", "label": "Idea", "tone": "info" },
    { "id": "2", "label": "Prototype", "tone": "accent" },
    { "id": "3", "label": "Metrics", "tone": "warning" },
    { "id": "4", "label": "Release", "tone": "success" }
  ],
  "edges": [
    { "from": "1", "to": "2" },
    { "from": "2", "to": "3", "label": "2 weeks" },
    { "from": "3", "to": "4", "label": "if growth" }
  ]
}
```

### architecture — layer columns and links

Fields: `columns[] { title, tone?, items[] { id?, label, detail?, status? } }`, `links[] { from, to, label? }` (item id or label). 2–4 columns, 1–4 items each. Arrows are drawn between columns (orthogonally through the gap) or vertically inside a column.

```json
{
  "kind": "architecture",
  "title": "Visual generation architecture",
  "columns": [
    { "title": "MODEL", "items": [{ "id": "spec", "label": "JSON spec", "detail": "kind, data, labels", "status": "info" }] },
    { "title": "DSH PLUGIN", "items": [
      { "id": "tool", "label": "visual tool", "detail": "validation and theme selection", "status": "info" },
      { "id": "kit", "label": "SVG kit", "detail": "14 visual kinds", "status": "success" },
      { "id": "store", "label": "Storage", "detail": "~/.dsh/visuals/*.svg", "status": "success" }
    ] },
    { "title": "CHAT", "items": [{ "id": "md", "label": "Markdown image", "detail": "![...](<file.svg>)", "status": "success" }] }
  ],
  "links": [
    { "from": "spec", "to": "tool" },
    { "from": "tool", "to": "kit" },
    { "from": "kit", "to": "store" },
    { "from": "store", "to": "md" }
  ]
}
```

### compare — compare options

Fields: `options[] { title, subtitle?, tone?, mark?, points[] }`, `columns?` (1..3). A point is a string or `{ text, mark }`, where `mark` is `plus` (check), `minus` (cross), otherwise a dot. `mark` can also be set at the option level.

```json
{
  "kind": "compare",
  "title": "Comparing the options",
  "options": [
    {
      "title": "SVG kit",
      "subtitle": "Local, zero dependencies",
      "tone": "success",
      "points": [
        { "mark": "plus", "text": "Works offline" },
        { "mark": "plus", "text": "Any language out of the box" },
        { "mark": "minus", "text": "Needs a tool call" }
      ]
    },
    {
      "title": "Mermaid plugin",
      "subtitle": "Built in, but diagrams only",
      "points": [
        { "mark": "plus", "text": "Zero code" },
        { "mark": "minus", "text": "No cards or metrics" }
      ]
    }
  ]
}
```

### table — a criteria or feature matrix

Fields: `columns[]` — strings or `{ label, key?, align?: "left" | "center" | "right", tone? }`; `rows[]` — arrays of cells, `{ cells: [...] }`, or objects keyed by column label/key. A cell is a string, number, boolean (true → plus, false → minus), or `{ text?, label?, value?, mark?: "plus" | "minus", tone? }`. The first column is bold, numeric columns align right, mark-only columns center. Keep it to 3–5 columns and up to 8 rows; long cells wrap.

```json
{
  "kind": "table",
  "title": "Storage options",
  "columns": ["Criterion", "PostgreSQL", "MongoDB"],
  "rows": [
    ["Transactions", { "text": "Yes", "mark": "plus", "tone": "success" }, { "text": "Yes", "mark": "plus", "tone": "success" }],
    ["Full-text search", { "text": "Built-in, GIN", "tone": "success" }, { "text": "Own ranker", "tone": "warning" }],
    ["Scaling", { "text": "Harder", "mark": "minus", "tone": "warning" }, "Built in"],
    ["Operations", "Medium", { "text": "High", "tone": "warning" }]
  ],
  "caption": "PostgreSQL is the default choice; MongoDB fits a document model."
}
```

### quadrant — a 2×2 decision matrix

Fields: `quadrants[]` — exactly 4 items in the order top-left, top-right, bottom-left, bottom-right (or an object with `topLeft`/`topRight`/`bottomLeft`/`bottomRight`), each `{ title, detail?, points?: string[], tone? }`; `xAxis?` — `{ left, right }`; `yAxis?` — `{ top, bottom }`. `points` are short bullet strings.

```json
{
  "kind": "quadrant",
  "title": "Priorities",
  "subtitle": "What to do next sprint",
  "xAxis": { "left": "Low effort", "right": "High effort" },
  "yAxis": { "top": "High impact", "bottom": "Low impact" },
  "quadrants": [
    { "title": "Quick wins", "detail": "Do now", "tone": "success", "points": ["Header cache", "Fix N+1"] },
    { "title": "Big projects", "detail": "Plan", "tone": "info", "points": ["DB sharding"] },
    { "title": "Fill-ins", "detail": "If time permits", "tone": "neutral", "points": ["Auto-formatting"] },
    { "title": "Traps", "detail": "Drop", "tone": "danger", "points": ["Manual deploy", "Home-made queue"] }
  ]
}
```

### tree — a hierarchy or breakdown

Fields: `root` — a string or `{ label, detail?, tone? }`; `branches[]` — 1–4 items, each a string or `{ label, detail?, tone?, children? }`; up to 6 children per branch, each a string or `{ label, detail?, children? }`. Deeper levels are flattened into the leaf's `detail` (joined with `·`). The root sits on top and branches flow left to right.

```json
{
  "kind": "tree",
  "title": "Platform structure",
  "root": { "label": "Platform", "detail": "Single entry point", "tone": "info" },
  "branches": [
    { "label": "Clients", "tone": "info", "children": ["Web app", { "label": "Mobile", "detail": "iOS / Android" }, "Public API"] },
    { "label": "Services", "tone": "success", "children": ["Auth", { "label": "Orders", "detail": "Statuses" }, "Payments", "Notifications"] },
    { "label": "Data", "tone": "warning", "children": ["PostgreSQL", "Redis", "S3"] }
  ]
}
```

### sequence — participants and ordered messages

Fields: `participants[]` — 2–5 strings or `{ id?, label, detail?, tone? }`; `messages[]` — `{ from, to, label, detail?, dashed? }` in time order. `from`/`to` accept an `id`, a label, or a 1-based index; `from === to` draws a self-message; `dashed: true` (or `style: "reply"`) draws a return arrow. Keep messages short and at most ~10.

```json
{
  "kind": "sequence",
  "title": "Order checkout",
  "participants": [
    { "id": "user", "label": "Client", "tone": "info" },
    { "id": "api", "label": "API gateway", "tone": "success" },
    { "id": "order", "label": "Order service" },
    { "id": "pay", "label": "Payment gateway", "tone": "warning" }
  ],
  "messages": [
    { "from": "user", "to": "api", "label": "POST /orders", "detail": "item and address" },
    { "from": "api", "to": "order", "label": "Create order" },
    { "from": "order", "to": "api", "label": "Order draft", "dashed": true },
    { "from": "api", "to": "pay", "label": "Request payment" },
    { "from": "pay", "to": "api", "label": "Confirmed", "dashed": true },
    { "from": "api", "to": "user", "label": "201 Created", "dashed": true }
  ]
}
```

### scorecard — headline metrics and distribution

Fields: `items[]` — up to 4 `{ label, value, hint?, tone? }`; `segments[]` — `{ label, value (number), tone?, text? }`, drawn as a proportional bar with a legend (value and percent); `footer?` — `{ left?, badge?, tone? }` or a string. Provide at least one of `items` / `segments`. Use for audit results, test totals, budget or time breakdowns.

```json
{
  "kind": "scorecard",
  "title": "Audit results",
  "subtitle": "Independent review",
  "items": [
    { "label": "Critical", "value": "1", "hint": "P0", "tone": "danger" },
    { "label": "Major", "value": "5", "hint": "P1", "tone": "warning" },
    { "label": "Minor", "value": "6", "hint": "P2", "tone": "info" },
    { "label": "Improvements", "value": "1", "hint": "P3", "tone": "neutral" }
  ],
  "segments": [
    { "label": "Critical", "value": 1, "tone": "danger" },
    { "label": "Major", "value": 5, "tone": "warning" },
    { "label": "Minor", "value": 6, "tone": "info" },
    { "label": "Improvements", "value": 1, "tone": "neutral" }
  ],
  "footer": { "left": "Checks: 239 / 241", "badge": "Pass rate 99.17%", "tone": "success" },
  "caption": "A high pass rate does not cancel defects in uncovered scenarios."
}
```

### gantt — a schedule with durations

Fields: `items[]` — `{ label, start, end? | duration?, detail?, tone? }`; `start`/`end`/`duration` are numbers in one unit (`start === end` draws a milestone); `unit?` — axis suffix such as `"wk"` or `"days"`; `min?`/`max?` — optional axis bounds; `marker?` — a number or `{ at, label?, tone? }`. Dates are not parsed: convert them to day/week numbers, or use `timeline` for dates and statuses without durations.

```json
{
  "kind": "gantt",
  "title": "Release 1.5 plan",
  "subtitle": "Weeks from the start",
  "unit": "wk",
  "items": [
    { "label": "Audit and requirements", "start": 0, "end": 2, "detail": "2 weeks", "tone": "info" },
    { "label": "Architecture", "start": 1.5, "end": 4, "tone": "info" },
    { "label": "Core development", "start": 3.5, "end": 9, "tone": "success" },
    { "label": "Integration", "start": 8, "end": 11, "tone": "warning" },
    { "label": "Acceptance", "start": 13, "end": 14, "tone": "success" }
  ],
  "marker": { "at": 12.5, "label": "Code freeze", "tone": "danger" },
  "caption": "Dates are indicative; code freezes 1.5 weeks before acceptance."
}
```

## Steps

1. Decide on the idea of the diagram and pick a kind from the table.
2. Build `spec` following the example; write the text in the user's language, short and grounded only in the reply's facts.
3. Call `visual({ spec })` (add `theme` or `svg` if needed).
4. Insert the returned `markdown` into the reply on its own line after the relevant paragraph.
5. Make sure the diagram labels and the text don't contradict each other.

If the tool returns a validation error, fix the spec (most often a typo in `kind` or a missing required field) and call it again.
