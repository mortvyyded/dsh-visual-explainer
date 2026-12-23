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

Alternative: ready-made SVG — `visual({ svg: "<svg ...>...</svg>" })`. Use it only when the built-in kinds can't express the idea. `<script>`, `on*` attributes, `<foreignObject>`, external links (`http(s)://`) and `@import` are forbidden. The SVG must contain a complete `<svg xmlns="http://www.w3.org/2000/svg" viewBox="...">`.

## Common fields

- `kind` — required: `cards`, `checklist`, `hero`, `bars`, `timeline`, `flow`, `architecture`, `compare` (aliases: `metric` → hero, `chart` → bars, `steps` → timeline, `diagram` → flow, `layers` → architecture).
- `title` — large heading (up to 2 lines).
- `subtitle` — optional subheading.
- `caption` — footnote below the image (source, caveat).
- Tones: `success` (green), `warning` (yellow), `danger` (red), `info` (blue), `accent` (violet), `neutral` (gray). Every `tone` field is optional.
- Statuses: `done`, `active`, `pending`, `error`, `skipped`, `info`.
- Text: 2–6 words per label, no more than 6–7 items. Long lines wrap, but shorter is better.

## Aliases and required text

The tool accepts common naming variants: `label` ↔ `text`/`title`/`name`, `detail` ↔ `description`/`hint`/`note`, `status` ↔ `state` or a boolean `done` (`true` → `done`, `false` → `pending`), `tone` ↔ `color`; lists — `items`/`nodes`/`steps`/`entries`; links — `links`/`edges`, `from`/`to` ↔ `source`/`target`; for `compare` you can use `pros` and `cons`. For `checklist`, progress can be a number (`0.72`) or `{ "value": 72 }`.

But every item must have text: if the model passes an object with no suitable text field (e.g. `{ "foo": 1 }`), the tool returns an error with the item number and the list of keys it received. Fix the keys using the schema below and call `visual` again — empty cards are never drawn.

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
      { "id": "kit", "label": "SVG kit", "detail": "8 visual kinds", "status": "success" },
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

## Steps

1. Decide on the idea of the diagram and pick a kind from the table.
2. Build `spec` following the example; write the text in the user's language, short and grounded only in the reply's facts.
3. Call `visual({ spec })` (add `theme` or `svg` if needed).
4. Insert the returned `markdown` into the reply on its own line after the relevant paragraph.
5. Make sure the diagram labels and the text don't contradict each other.

If the tool returns a validation error, fix the spec (most often a typo in `kind` or a missing required field) and call it again.
