# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/).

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
