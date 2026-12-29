# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/).

## [0.4.2] — 2026-12-29

### Changed

- Package is ready for public distribution: the npm package name is now `dsh-visual-explainer` (was `@local/dsh-visual-explainer`), `private` is removed; the bundle patch, client module id and internal comments use the public name.
- Plugin detail pages now point to the package READMEs via `meta.detail` in the English, Russian and Chinese locale files.
- Release assets now include an npm-pack tarball (`dsh-visual-explainer-0.4.2.tgz`) alongside the ZIP, and README release references were updated.

### Added

- `screenshots.json` with eight showcase screenshots and a 180×180 PNG icon (`icon-180.png`) for the dsh-market listing.

## [0.4.1] — 2026-12-28

### Fixed

- SVG palette now follows DSH design tokens (`design-platform.css` of DSH 0.4.0-rc.1) in both themes: backgrounds, cards, borders, neutral text, tracks, connectors and blue/violet accents are DSH tokens; status text colors are accessible mixes with `label-primary`.
- Contrast: every text pair (neutral text and tone labels on cards and tone-tinted badges) meets WCAG AA ≥ 4.5:1; check/cross glyphs use a theme-aware `onSolid` color and status solids are darkened in light theme to stay ≥ 3:1.
- Verified compatibility with DSH 0.4.0-rc.1 (tool, prompt policy, skill, client CSS selectors and `design-platform.css` matches the installed app).

### Changed

- Docs screenshots regenerated with the DSH palette (en/ru/zh); READMEs updated for DSH 0.4.0-rc.1, contrast guarantees and release 0.4.1.

## [0.4.0] — 2026-12-26

### Added

- Six new visual kinds in `lib/kit.js` (14 total):
  - `table` — rows × columns matrix with tones and ✓/✗ marks, wrapping cells and object-row aliases.
  - `quadrant` — 2×2 decision matrix with optional axis labels.
  - `tree` — root → branches → leaves hierarchy (deeper levels flattened into leaf details).
  - `sequence` — participants and ordered messages with dashed replies and self-messages.
  - `scorecard` — up to four key metrics plus a proportional segment bar with legend.
  - `gantt` — project stages on a numeric axis with milestones and optional marker lines.
- Skill reference sections with field descriptions and JSON examples for all six kinds in `SKILL.md`, `SKILL.ru.md` and `SKILL.zh.md`.
- Localized preview samples for all six kinds (ru/en/zh) and matching screenshots in `docs/screenshots/{en,ru,zh}/`.
- Prompt-policy triggers and tool/spec descriptions covering the new explanation patterns; locale descriptions updated.

### Changed

- Layout rules for the new kinds: first table column emphasized, numeric columns right-aligned, mark-only columns centered; long text wraps.
- `footnote` is accepted as an outer caption for all kinds except `hero` (where it stays inside the card).
- README (en/ru/zh) documents 14 kinds and the new release ZIP; version bumped to 0.4.0.

## [0.3.1] — 2026-12-23

### Added

- MIT license (`LICENSE`, Copyright (c) 2026 mortvyyded).
- This changelog.

### Changed

- README license sections and package metadata (`license`, version 0.3.1).

## [0.3.0] — 2026-12-23

First public release. Earlier versions existed only as local builds and were not published or tagged.

### Added

- Three READMEs — English (`README.md`), Russian (`README.ru.md`), Chinese (`README.zh.md`) — with language switcher and localized screenshots in `docs/screenshots/{en,ru,zh}/`.
- Plugin title/description localization for en/ru/zh (`locale/zh.json` added).
- Skill reference in three languages: `SKILL.md` (English, registered with the model), `SKILL.ru.md`, `SKILL.zh.md`.
- English and Chinese preview samples in `bin/samples-i18n.mjs`; `bin/preview.mjs` accepts a language argument (`ru | en | zh`).
- Public GitHub repository and release ZIP (`dsh-visual-explainer-0.3.0.zip`).

### Changed

- Tool result text and Markdown alt fallback are now language-neutral English.
- `package.json`: version 0.3.0, keywords, repository/homepage/bugs links, preview script.

### Fixed

- CJK rendering in the SVG kit: Chinese font stack (`Microsoft YaHei`, `PingFang SC`, `Noto Sans SC`, `Noto Sans CJK SC`) and full-width glyph measurement in `lib/kit.js`.

## [0.2.0] — 2026-12-23 (local build, not published separately)

### Added

- Client part (`client.js`): a narrow CSS rule that shows visuals from `~/.dsh/visuals/` at up to 780 px wide without the default 360 px height cap; other chat images are untouched.
- README with screenshots, plugin localization (en/ru), local previews, and a ZIP package for local installation.

## [0.1.0] — 2026-12-23 (local build, not published separately)

### Added

- Initial plugin: `visual` tool, SVG kit with 8 kinds (`cards`, `checklist`, `hero`, `bars`, `timeline`, `flow`, `architecture`, `compare`) plus a safe raw-`svg` fallback, field normalization and validation, dark/light themes, and output to `~/.dsh/visuals/`.
- Profile-wide system-prompt policy (`dsh-visual-explainer:policy`) and runtime skill `visual-explainer`.
- Local preview script and initial README.
