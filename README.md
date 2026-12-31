<p align="center">
  <img src="docs/banner.png" alt="dsh-visual-explainer — proactive SVG explanation cards for DeepSeek Harness" width="100%">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-visual-explainer"><img alt="npm version" src="https://img.shields.io/npm/v/dsh-visual-explainer?style=flat-square&amp;label=npm&amp;color=cb3837"></a>
  <a href="https://github.com/mortvyyded/dsh-visual-explainer/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/mortvyyded/dsh-visual-explainer?style=flat-square&amp;label=release&amp;color=4176e6"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/github/license/mortvyyded/dsh-visual-explainer?style=flat-square&amp;color=22c55e"></a>
  <img alt="Tested on DSH 0.4.0-rc.2" src="https://img.shields.io/badge/DSH-0.4.0--rc.2-4176e6?style=flat-square">
  <img alt="Zero runtime dependencies" src="https://img.shields.io/badge/runtime%20deps-0-22c55e?style=flat-square">
  <img alt="Docs in English, Russian and Chinese" src="https://img.shields.io/badge/docs-EN%20%C2%B7%20RU%20%C2%B7%20ZH-f59e0b?style=flat-square">
</p>

<p align="center">
  <b>English</b> · <a href="README.ru.md">Русский</a> · <a href="README.zh.md">中文</a>
</p>

**Proactive visual explanations for DeepSeek Harness.** Ask a question — if a picture makes the answer clearer, the model calls the `visual` tool and a clean SVG card appears right in its reply. Flows, architecture, comparison tables, 2×2 matrices, hierarchies, sequence diagrams, checklists, metrics, scorecards and Gantt plans — 14 visual kinds in total, rendered locally in the active DSH theme.

## ✨ Why dsh-visual-explainer

- **It draws on its own.** A profile-level prompt policy tells the model to add one visual to suitable explanations, in every preset and project of the profile, including sub-agents. No special command or per-project setup is needed; like any model instruction it can occasionally be skipped.
- **14 kinds, one tool.** Flow, architecture, compare, table, quadrant, tree, sequence, checklist, cards, hero, bars, timeline, scorecard and gantt — all from a single `visual` call, plus a raw `svg` fallback for custom ideas.
- **Native to DSH.** Card colors are aligned with DSH 0.4.0-rc.2 design tokens and follow the active dark/light theme. Text keeps WCAG AA contrast (≥ 4.5:1) and status fills stay ≥ 3:1 against cards in both themes.
- **Accessible by default.** Structured cards add `role="img"`, `aria-label`, `<title>` and `<desc>`; an optional `alt` controls the Markdown alt text. Over-long inputs are rejected with a clear error instead of producing a cramped card.
- **Readable, not cramped.** 780 px SVG cards span almost the full chat column and open full-screen on click. Latin, Cyrillic and CJK are measured and rendered properly.
- **Offline and safe.** Zero runtime dependencies and no network calls. Raw SVG is scanned against a strict allowlist (no scripts, styles, links, images, animation or event handlers); files go only to the visuals directory (`~/.dsh/visuals/` by default) and are kept there; set `DSH_VISUALS_MAX_FILES` to opt into pruning the oldest plugin cards beyond that limit.

## 🖼 Gallery

### Flow — the path of a request
![Request path from the browser to the server](docs/screenshots/en/flow.png)

### Table — comparing storage options
![PostgreSQL, MongoDB and SQLite compared in a table](docs/screenshots/en/table.png)

### Tree — platform structure
![Platform structure as a hierarchy](docs/screenshots/en/tree.png)

### Gantt — release plan
![Release plan by stages and weeks](docs/screenshots/en/gantt.png)

<details>
<summary><b>More previews — the other 10 kinds</b></summary>

| Cards | Hero |
| --- | --- |
| ![Metric cards](docs/screenshots/en/cards.png) | ![Hero metric card](docs/screenshots/en/hero.png) |

| Checklist | Scorecard |
| --- | --- |
| ![Checklist with progress](docs/screenshots/en/checklist.png) | ![Audit scorecard](docs/screenshots/en/scorecard.png) |

| Bars | Timeline |
| --- | --- |
| ![Horizontal bars](docs/screenshots/en/bars.png) | ![Vertical timeline](docs/screenshots/en/timeline.png) |

| Architecture | Compare |
| --- | --- |
| ![Architecture diagram](docs/screenshots/en/architecture.png) | ![Comparison cards](docs/screenshots/en/compare.png) |

| Quadrant | Sequence |
| --- | --- |
| ![2×2 priority matrix](docs/screenshots/en/quadrant.png) | ![Sequence diagram](docs/screenshots/en/sequence.png) |

</details>

## 🧩 Visual kinds

Every kind is described to the model in the runtime skill; you just ask in natural language.

| Kind | What it shows | Pick it for |
| --- | --- | --- |
| `flow` | Nodes, arrows and edge labels | Processes, algorithms, 3+ steps |
| `architecture` | Columns/layers with links between items | System structure, components and data flow |
| `compare` | 2–3 option cards with pros and cons | Choosing between alternatives |
| `table` | Multi-column criteria table | Specs, feature matrices, structured comparison |
| `quadrant` | 2×2 priority matrix | Impact/effort, triage, priorities |
| `tree` | Hierarchy from a root | Composition, taxonomy, decomposition |
| `sequence` | Actors, lifelines and ordered messages | API calls, service interactions |
| `checklist` | Steps with statuses and progress | Plans, acceptance, reviews |
| `cards` | Grid of KPI tiles | A few key numbers at a glance |
| `hero` | One big metric with progress | Deadlines, time windows, a single metric |
| `bars` | Horizontal bars | Ranking and comparing values |
| `timeline` | Steps with dates and statuses | Stages, history, chronology |
| `scorecard` | Metrics plus a distribution bar | Audit results, tests, budget |
| `gantt` | Stages on a numeric scale | Release plans, durations, milestones |

Kinds accept practical aliases (for example `todo` / `tasks` → `checklist`, `metrics` → `cards`, `roadmap` → `timeline`, `diagram` → `flow`), and a safe raw SVG fallback is available for custom ideas.

## 🚀 Quick start

Requires **DeepSeek Harness Desktop** (tested on **0.4.0-rc.2**). No separate Node.js install is needed — the SVG kit is plain JavaScript shipped inside the plugin.

**Install from npm (recommended):**

1. In DSH open **Plugins → Add plugin** and paste the package name: `dsh-visual-explainer`
2. Or run the CLI command:

```sh
dsh plugin --profile desktop add dsh-visual-explainer
```

Package page: [npmjs.com/package/dsh-visual-explainer](https://www.npmjs.com/package/dsh-visual-explainer). For DSH Web use `--profile web`.

The `visual` tool, prompt policy, `visual-explainer` skill and client CSS become active right away, without a restart. If the chat image width doesn't update, refresh the page (F5).

<details>
<summary><b>Other installation options</b></summary>

**GitHub.** In DSH open **Plugins → Add plugin** and paste the repository URL: `https://github.com/mortvyyded/dsh-visual-explainer`.

**Release ZIP.** Download `dsh-visual-explainer-0.4.6.zip` from [Releases](https://github.com/mortvyyded/dsh-visual-explainer/releases/latest), extract it, then in DSH go to **Plugins → Add plugin** and paste the path to the extracted folder (for example `C:\Users\Name\Downloads\dsh-visual-explainer`).

**Local clone.** Run `git clone https://github.com/mortvyyded/dsh-visual-explainer`, then in DSH go to **Plugins → Add plugin** and paste the clone folder path.

After changing the plugin's code, simply toggle the plugin off and on in the Plugin Manager.

</details>

## ⚙️ How it works

The plugin registers four pieces in your DSH profile:

- **`visual` tool** — accepts `spec` (JSON) or a ready `svg`; renders a 780 px SVG in the active theme, saves it to `~/.dsh/visuals/`, and returns a Markdown image line that the model puts into its reply.
- **Prompt policy** (`dsh-visual-explainer:policy`, order 3200) — tells the model when to add a visual, for every preset and project of the profile, including sub-agents.
- **Runtime skill `visual-explainer`** — the complete field reference for all 14 kinds and how to choose between them.
- **Client part (`client.js`)** — one narrow CSS rule: images saved by this plugin (file names ending in `-dsh-visual.svg`, or legacy SVG cards under a `/visuals/` path) use almost the full chat column width (up to 780 px, no 360 px height cap). Other chat images are untouched.

Example of a tool call:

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

The full spec reference for the model is in [`skills/visual-explainer/SKILL.md`](skills/visual-explainer/SKILL.md), with [Russian](skills/visual-explainer/SKILL.ru.md) and [Chinese](skills/visual-explainer/SKILL.zh.md) translations shipped as well. The English version is the one registered with the model.

## 🎛 Settings

Everything works out of the box; these knobs are optional.

| Name | Default | What it does |
| --- | --- | --- |
| `theme` tool argument | `auto` | Per-call override: `auto`, `dark` or `light`. |
| `DSH_UI_THEME` / `DSH_THEME` | profile theme | Forces `dark` or `light`; otherwise the kit reads `ui-theme.preference` from the active profile's `cordis.patch.yml` (fallback: dark). |
| `DSH_VISUALS_DIR` | `~/.dsh/visuals` | Where SVG cards are saved. Files are kept indefinitely by default. |
| `DSH_VISUALS_MAX_FILES` | unset | Optional retention limit: with `N > 0`, the oldest plugin cards (`*-dsh-visual.svg`) beyond N are pruned when a new card is saved. Other `.svg` files are never touched. |

## 🌍 Localization

- **Three READMEs:** English (this file), [Russian](README.ru.md), [Chinese](README.zh.md).
- **Plugin UI:** title and description are localized through `locale/en.json`, `locale/ru.json` and `locale/zh.json`; DSH shows the one matching its interface language.
- **Cards:** the kit measures and renders Latin, Cyrillic and CJK correctly; the model writes card text in the user's language.
- **Skills:** `SKILL.md` (English, registered), `SKILL.ru.md`, `SKILL.zh.md`.

## 🔒 Security and limitations

- Raw SVG input is scanned strict-allowlist style: only basic shapes, text, defs, local gradients and markers are accepted; scripts, event handlers, `foreignObject`, links, `use`, `image`, `<style>`, animation, external URLs, CSS, comments and XML declarations are rejected, and attribute values may not use `&...;` character references.
- Structured kinds enforce readable limits (cards ≤ 8, checklist/timeline ≤ 12, bars/gantt ≤ 10, flow 2–12 acyclic nodes and ≤ 20 edges, architecture 2–4 × ≤ 4, table 2–5 × ≤ 8 rows, sequence 2–5 × ≤ 10 messages, scorecard ≤ 4 metrics × ≤ 6 segments). Validation errors include the item index and the expected field.
- Files are written only to the visuals directory; by default they are kept indefinitely (set `DSH_VISUALS_MAX_FILES` to prune the oldest plugin cards beyond a limit).
- The plugin is profile-global: it applies to all presets and projects of the profile, including sub-agents.
- Proactivity is a model instruction, not a hard interceptor: a model may skip `visual` for short replies or when no kind fits.
- Card palettes are aligned with DSH 0.4.0-rc.2 design tokens and keep text ≥ 4.5:1, tone text ≥ 4.5:1 on its badge background, and status fills ≥ 3:1 against cards in both themes. Accent borders and unfilled bar tracks are decorative and intentionally low-contrast. Existing SVGs are not recolored.
- The manifest does not pin a DSH version: the plugin targets the 0.3.x–0.4.x API and is tested on 0.4.0-rc.2; much older versions may be incompatible.

## 🛠 Development

No build step and no dependencies — `lib/kit.js` is self-contained. Generate previews locally:

```bash
node bin/preview.mjs out dark en   # output dir, theme: dark|light, language: en|ru|zh
node --test                        # unit tests: validation, limits, raw SVG allowlist, contrast
```

<details>
<summary><b>Project structure</b></summary>

```
index.js                 Host plugin: `visual` tool, prompt policy, skill registration
client.js                Client part: chat image width rule
lib/kit.js               SVG generator: 14 kinds, field normalization, themes, safety
skills/visual-explainer/ Model reference (EN, RU, ZH)
locale/                  Plugin title and description (en, ru, zh)
bin/preview.mjs          Local preview builder for every kind
bin/samples-i18n.mjs     English and Chinese sample specs
docs/screenshots/        Example cards (en, ru, zh)
docs/banner.png          README banner
docs/social-preview.png  Social preview card
screenshots.json         Curated gallery for the dsh-market listing
icon.svg / icon-180.png  Plugin icon
cordis.patch.yml         Plugin insertion into the profile
CHANGELOG.md             Version history
LICENSE                  MIT license
```

</details>

## 📄 License

[MIT](LICENSE) © 2026 mortvyyded. Covers the plugin code, skills and documentation.

---

<p align="center">
  <sub>Made for DeepSeek Harness · MIT · <a href="https://github.com/mortvyyded/dsh-visual-explainer/issues">Report an issue</a> · <a href="https://github.com/mortvyyded/dsh-visual-explainer/releases">Releases</a></sub>
</p>
