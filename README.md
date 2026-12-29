# dsh-visual-explainer

**English** · [Русский](README.ru.md) · [中文](README.zh.md)

Proactive visual explanations for **DeepSeek Harness**: the model itself inserts SVG cards into its replies — process flows, architecture, comparisons, checklists, metrics, timelines, matrices, hierarchies, interaction sequences, audit scorecards and project plans — whenever they make the explanation clearer. Everything runs locally and offline, with zero runtime dependencies. English, Russian and Chinese work out of the box, and the card theme (dark/light) follows the active DSH theme.

![Example: metric cards](docs/screenshots/en/cards.png)

| Checklist | Comparison |
| --- | --- |
| ![Example: checklist](docs/screenshots/en/checklist.png) | ![Example: comparison](docs/screenshots/en/compare.png) |

| Process flow | Architecture |
| --- | --- |
| ![Example: flow](docs/screenshots/en/flow.png) | ![Example: architecture](docs/screenshots/en/architecture.png) |

Six more kinds (0.4.0):

| Matrix / table | 2×2 priorities |
| --- | --- |
| ![Example: table](docs/screenshots/en/table.png) | ![Example: quadrant](docs/screenshots/en/quadrant.png) |

| Hierarchy | Interaction sequence |
| --- | --- |
| ![Example: tree](docs/screenshots/en/tree.png) | ![Example: sequence](docs/screenshots/en/sequence.png) |

| Scorecard | Project plan (Gantt) |
| --- | --- |
| ![Example: scorecard](docs/screenshots/en/scorecard.png) | ![Example: gantt](docs/screenshots/en/gantt.png) |

## Installation

Requires DeepSeek Harness Desktop (tested on **0.4.0-rc.1**). No separate Node.js install is needed.

### Option 1 — from GitHub (recommended)

1. In DSH open **Plugins → Add plugin**.
2. Paste the repository URL: `https://github.com/mortvyyded/dsh-visual-explainer`
3. Click **Install**. DSH supports installing plugins from Git repositories; the Plugin Manager can update it later.

### Option 2 — from a release ZIP

1. Download `dsh-visual-explainer-0.4.2.zip` from the repository's Releases page and extract it — you'll get a `dsh-visual-explainer` folder.
2. In DSH open **Plugins → Add plugin**.
3. Paste the **path to the extracted folder** (e.g. `C:\Users\Name\Downloads\dsh-visual-explainer`) and click **Install**.

### Option 3 — from a local clone

```bash
git clone https://github.com/mortvyyded/dsh-visual-explainer
```

Then in DSH: **Plugins → Add plugin** → paste the clone folder path → **Install**.

Once installed, **Visual explainer** (localized) appears in the plugin list; the `visual` tool, the system-prompt policy, the `visual-explainer` skill and the client part are active right away, without a restart.

### If the UI doesn't refresh

The client part (image width) is picked up by the page automatically, but sometimes an **F5** is needed. After changing the plugin's code, simply toggle the plugin off and on in the Plugin Manager.

## What's inside

- **`visual` tool** — accepts a `spec` (JSON) or a ready-made `svg`, renders a 780 px SVG in the dark or light DSH theme, saves it to `~/.dsh/visuals/`, and returns a Markdown line `![alt](<C:/.../file.svg>)` that the model inserts into its reply.
- **System-prompt policy** (`dsh-visual-explainer:policy`, order 3200) — active for every preset and project of the profile: proactively add one visual to explanations of processes (3+ steps), architecture, comparisons, statuses/progress, metrics, timelines, matrices, hierarchies, interactions, scorecards and plans, without asking permission.
- **Runtime skill `visual-explainer`** — the full reference for JSON specs of all kinds and rules for choosing the right form.
- **Client part (`client.js`)** — injects one narrow CSS rule: images from `~/.dsh/visuals/` are shown in chat at almost the full column width (up to 780 px, without the 360 px height cap) so text stays readable. Other chat images are untouched.

Kinds (14): `cards`, `checklist`, `hero`, `bars`, `timeline`, `flow`, `architecture`, `compare`, `table`, `quadrant`, `tree`, `sequence`, `scorecard`, `gantt` (+ arbitrary `svg` as a fallback).

Palette and contrast: card colors are built from DSH design tokens (`design-platform.css` of DSH 0.4.0-rc.1). In both themes every text pair meets WCAG AA (≥ 4.5:1) and icons/bars stay ≥ 3:1 (details in `lib/kit.js`).

## How to use

Just ask a question. For example:

- "Explain how a request travels from the browser to the server"
- "Compare PostgreSQL and MongoDB for a note-taking service with search"
- "Show the platform structure as a tree"
- "Who calls whom during order checkout?"
- "What are the audit results and how are the issues distributed?"
- "Plot the release plan by stages and weeks"
- "What's the release status? We have 3 tasks done, 2 in progress, 1 defect blocking acceptance"

If the reply is an explanation of a process, a comparison, a status or metrics rather than a short fact, the model adds a card on its own. Click an image to open it full-screen.

## How the model uses it

```json
visual({ "spec": {
  "kind": "checklist",
  "title": "Migration plan",
  "items": [
    { "label": "Audit", "detail": "Accepted", "status": "done" },
    { "label": "New schema", "detail": "Pending review", "status": "active" }
  ],
  "progress": { "value": 0.5, "label": "1 of 2 stages" }
} })
```

Examples of every kind: `skills/visual-explainer/SKILL.md` (English), `SKILL.ru.md` (Russian), `SKILL.zh.md` (Chinese). The plugin registers the English SKILL.md with the model; the other two are shipped as reference translations.

Previews are generated locally:

```bash
node bin/preview.mjs out dark en   # lang: ru | en | zh
```

## Settings (optional environment variables)

- `DSH_VISUALS_DIR` — where to save SVGs (default `~/.dsh/visuals`).
- `DSH_UI_THEME` / `DSH_THEME` — `dark` or `light` to force the card theme; otherwise the profile's `ui-theme.preference` from `cordis.patch.yml` is used (fallback: dark).
- The tool also accepts `theme: "auto" | "dark" | "light"` per call.

## Localization

- Three READMEs: English (this file), [Russian](README.ru.md), [Chinese](README.zh.md).
- Plugin title and description are localized via `locale/en.json`, `locale/ru.json`, `locale/zh.json`; DSH shows the one matching the interface language.
- The SVG kit renders all three scripts (Latin, Cyrillic, CJK) with proper text measurement and fonts. The model writes the card text in the user's language.
- Skills: `skills/visual-explainer/SKILL.md` (English, registered), `SKILL.ru.md` (Russian), `SKILL.zh.md` (Chinese).

## Security and limitations

- Ready-made SVG is validated: `<script>`, `on*` attributes, `<foreignObject>`, external links (`http(s)://`, `@import`) are rejected.
- Files are written only to the visuals directory; the oldest files beyond 300 are pruned.
- The plugin is global (profile level): it applies to all presets and projects of the profile, including sub-agents. The proactivity policy is a model instruction, not a hard handler: it asks the model to call `visual` for suitable explanations, but a model may skip the call for short replies or when no kind fits.
- Colors come from the DSH 0.4.0-rc.1 token palette; built-in palettes keep text ≥ 4.5:1 and graphics ≥ 3:1 in both themes. Already saved SVGs are not re-colored.
- The manifest does not pin a DSH version: the plugin targets the 0.3.x–0.4.x API and is tested on 0.4.0-rc.1; much older versions may be incompatible.

## Structure

```
index.js                 Host plugin: `visual` tool, prompt policy, skill registration
client.js                Client part: CSS image width
lib/kit.js               SVG generator: 14 kinds, field normalization, safety, themes
skills/visual-explainer/ Model skill reference (EN, RU, ZH)
locale/                  Plugin title and description (en, ru, zh)
bin/preview.mjs          Local preview builder for all kinds
bin/samples-i18n.mjs     English and Chinese sample specs
docs/screenshots/        Example cards (en, ru, zh)
icon.svg                 Plugin icon
cordis.patch.yml         Plugin insertion into the profile
CHANGELOG.md             Version history
LICENSE                  MIT license
```

## License

[MIT](LICENSE) © 2026 mortvyyded. The license covers the plugin code, skills, and documentation.
