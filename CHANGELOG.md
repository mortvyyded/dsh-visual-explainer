# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/). Every version is described in English, Russian and Chinese.

Все значимые изменения проекта описаны в этом файле. Формат основан на [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), проект следует [Semantic Versioning 2.0.0](https://semver.org/). Каждая версия описана на английском, русском и китайском языках.

本项目所有重要变更都记录在此文件中。格式基于 [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)，版本号遵循 [Semantic Versioning 2.0.0](https://semver.org/)。每个版本均提供英文、俄文和中文说明。

## [0.4.6] — 2026-12-31

### English

#### Changed

- Tests now cover grapheme-safe wrapping/truncation, checklist footer and architecture/flow label bounds, gantt axis auto-fit, raw SVG trimming and dimensions, single-pass title entities, theme block scoping, oldest-card pruning and non-plugin SVG preservation; wrapping tolerances and timing thresholds were relaxed.
- README (EN/RU/ZH) retention and client-CSS notes updated; version bumped to 0.4.6.
- After updating, refresh the DSH window (F5) to apply the client CSS change.

#### Fixed

- `wrapText` and `fitText` now break and truncate on grapheme-cluster boundaries, so surrogate pairs, combining marks and ZWJ sequences are never split in half.
- Raw SVG card alt text decodes character references in one pass: a title such as `A &amp;lt; B` keeps the literal text `&lt;` instead of being decoded twice into `<`.
- Checklist footer text is truncated to the width left by its badge, so long labels no longer run under the badge.
- The legacy client CSS selector now matches only SVG files under a `/visuals/` path; unrelated images inside a `visuals` directory are no longer widened by this plugin.
- `DSH_VISUALS_MAX_FILES` pruning now removes only plugin cards (`*-dsh-visual.svg`) and never deletes other SVG files from the visuals directory.
- Raw SVG output is stored trimmed and reports its real `width`/`height` from the root attributes or `viewBox`; the tool message no longer prints `0x0` when the size is unknown.
- Architecture link labels between columns are no longer squeezed into a 22 px gap: the gap widens for labeled links (bounded to keep columns readable) and long labels wrap inside it.
- Vertical flow link labels now wrap and stay inside the card content width.
- Theme auto-detection reads `preference` only from the `ui-theme` YAML block, instead of matching a preference that belongs to a neighbouring plugin.
- A gantt chart without an explicit `min` now starts at the earliest item or marker when the schedule spans a range; a lone milestone keeps the zero-based axis.

### Русский

#### Изменено

- Тесты теперь покрывают графемно-безопасные перенос и усечение, границы подписей в checklist, architecture и flow, автоподгонку оси gantt, обрезку и размеры raw SVG, однократное декодирование сущностей в заголовке, привязку темы к блоку `ui-theme`, очистку самых старых карточек и сохранение посторонних SVG; допуски переноса и пороги времени ослаблены.
- Заметки о хранении карточек и клиентском CSS в README (EN/RU/ZH) обновлены; версия поднята до 0.4.6.
- После обновления обновите окно DSH (F5), чтобы применить изменение клиентского CSS.

#### Исправлено

- `wrapText` и `fitText` теперь переносят и обрезают текст по границам графемных кластеров, поэтому суррогатные пары, комбинируемые символы и ZWJ-последовательности больше не разрываются пополам.
- Alt-текст карточки raw SVG декодирует сущности за один проход: заголовок вроде `A &amp;lt; B` сохраняет буквальный текст `&lt;`, а не превращается повторным декодированием в `<`.
- Текст футера checklist обрезается по ширине, оставшейся от бейджа, поэтому длинные подписи больше не заезжают под него.
- Устаревший селектор клиентского CSS теперь совпадает только с SVG-файлами по пути `/visuals/`; посторонние изображения в каталоге `visuals` больше не растягиваются этим плагином.
- Очистка по `DSH_VISUALS_MAX_FILES` теперь удаляет только карточки плагина (`*-dsh-visual.svg`) и никогда не затрагивает другие SVG-файлы каталога визуалов.
- Вывод raw SVG сохраняется обрезанным по краям и сообщает реальные `width`/`height` из корневых атрибутов или `viewBox`; сообщение инструмента больше не печатает `0x0`, когда размер неизвестен.
- Подписи связей между колонками architecture больше не втискиваются в зазор 22 px: для подписанных связей зазор расширяется (с ограничением, чтобы колонки оставались читаемыми), а длинные подписи переносятся внутри него.
- Подписи связей в вертикальном flow теперь переносятся и остаются в пределах ширины контента карточки.
- Автоопределение темы читает `preference` только из YAML-блока `ui-theme`, а не из `preference`, принадлежащего соседнему плагину.
- Диаграмма gantt без явного `min` теперь стартует от самого раннего элемента или маркера, если расписание занимает диапазон; одиночная веха сохраняет шкалу от нуля.

### 中文

#### 变更

- 测试现在覆盖字素安全换行/截断、checklist 页脚以及 architecture/flow 标签边界、gantt 坐标轴自动适配、原始 SVG 去空白与尺寸、标题实体单次解码、主题块作用域、最旧卡片清理和非插件 SVG 保留；放宽了换行容差和耗时阈值。
- README（EN/RU/ZH）中关于保留策略和客户端 CSS 的说明已更新；版本号提升至 0.4.6。
- 更新后请刷新 DSH 窗口（F5）以应用客户端 CSS 的改动。

#### 修复

- `wrapText` 和 `fitText` 现在按字素簇边界换行和截断，因此代理对、组合字符和 ZWJ 序列不会再被拆成两半。
- 原始 SVG 卡片的替代文本只解码一次字符引用：像 `A &amp;lt; B` 这样的标题会保留字面文本 `&lt;`，而不会被二次解码成 `<`。
- checklist 页脚文本按徽章剩余的宽度截断，长标签不会再压到徽章下面。
- 旧版客户端 CSS 选择器现在只匹配 `/visuals/` 路径下的 SVG 文件；`visuals` 目录中无关的图片不再被此插件加宽。
- 按 `DSH_VISUALS_MAX_FILES` 清理时现在只删除插件卡片（`*-dsh-visual.svg`），绝不会删除可视化目录中的其他 SVG 文件。
- 原始 SVG 输出保存时会去掉首尾空白，并报告根元素属性或 `viewBox` 中的真实 `width`/`height`；尺寸未知时工具消息不再打印 `0x0`。
- architecture 中列间的连线标签不再挤在 22 px 的间隙里：有标签的连线会加宽间隙（有上限，保证列可读），长标签在间隙内换行。
- 垂直 flow 的连线标签现在会换行，并保持在卡片内容宽度内。
- 主题自动检测只从 `ui-theme` 的 YAML 块读取 `preference`，不再误用相邻插件的 `preference`。
- 未显式指定 `min` 的 gantt 图在时间表覆盖一个范围时，现在从最早的项目或标记开始；单个里程碑仍保持从零开始的坐标轴。

## [0.4.5] — 2026-12-31

### English

#### Changed

- After updating, refresh the DSH window (F5); a full restart is needed for the host side to start adding the new `-dsh-visual.svg` marker to fresh cards.

#### Fixed

- Client CSS now matches both the new `-dsh-visual.svg` file-name marker and the legacy `visuals` path fragment, so cards saved by older versions and cards written by a not-yet-restarted host keep rendering at full chat width.

### Русский

#### Изменено

- После обновления обновите окно DSH (F5); полный перезапуск нужен, чтобы хост-сторона начала добавлять новый маркер `-dsh-visual.svg` к новым карточкам.

#### Исправлено

- Клиентский CSS теперь совпадает и с новым маркером имени файла `-dsh-visual.svg`, и со старым фрагментом пути `visuals`, поэтому карточки, сохранённые старыми версиями, а также хост-процессом, который ещё не перезапущен, продолжают отображаться во всю ширину чата.

### 中文

#### 变更

- 更新后请刷新 DSH 窗口（F5）；需要完整重启后，宿主端才会开始为新卡片添加新的 `-dsh-visual.svg` 标记。

#### 修复

- 客户端 CSS 现在同时匹配新的 `-dsh-visual.svg` 文件名标记和旧版 `visuals` 路径片段，因此旧版本保存的卡片以及尚未重启的宿主进程写入的卡片仍能以整个聊天宽度显示。

## [0.4.4] — 2026-12-31

### English

#### Changed

- Saved cards are kept indefinitely by default so Markdown links in earlier chat messages keep working; set `DSH_VISUALS_MAX_FILES` to a positive integer to opt into pruning the oldest `.svg` files beyond that limit.
- Added regression tests for tone alias safety, long-word wrapping, long horizontal flows, and card marker/retention (`test/index.test.mjs`).

#### Fixed

- `normTone` now resolves only own keys of the tone table: tone names such as `constructor`, `__proto__`, `toString` or `valueOf` are treated as `neutral` instead of leaking `Object.prototype` members into a render-time `TypeError`.
- `wrapText` computes cumulative character widths and finds forced line breaks with binary search, so very long unbroken text wraps in milliseconds instead of seconds.
- Long `flow` chains in `horizontal` direction fall back to the vertical stack when a column would be narrower than 96 px, keeping labels readable instead of one letter per line.
- The flow size-limit test now targets the 20-edge limit with explicit node ids, and the cycle branch is covered by its own assertion.
- The client CSS selector is scoped by the `-dsh-visual.svg` file-name marker emitted by the host, so card sizing works with any `DSH_VISUALS_DIR` and no longer matches unrelated images whose URL contains "visuals".

### Русский

#### Изменено

- Сохранённые карточки по умолчанию хранятся бессрочно, чтобы старые Markdown-ссылки в чатах продолжали работать; задайте `DSH_VISUALS_MAX_FILES` положительным целым, чтобы включить очистку самых старых `.svg` сверх лимита.
- Добавлены регрессионные тесты для безопасности псевдонимов тонов, переноса длинных слов, длинных горизонтальных flow, маркера карточек и retention (`test/index.test.mjs`).

#### Исправлено

- `normTone` теперь разрешает только собственные ключи таблицы тонов: имена вроде `constructor`, `__proto__`, `toString` или `valueOf` дают `neutral`, а не утекающие члены `Object.prototype`, приводящие к `TypeError` при рендере.
- `wrapText` вычисляет накопленные ширины символов и находит вынужденные переносы бинарным поиском, поэтому очень длинный текст без пробелов переносится за миллисекунды, а не за секунды.
- Длинные цепочки `flow` в горизонтальном направлении переключаются на вертикальную раскладку, когда колонка получается уже 96 px, — подписи остаются читаемыми, а не по букве в строке.
- Тест лимита flow теперь проверяет именно лимит в 20 рёбер с явными id узлов, а ветка обнаружения циклов покрыта отдельной проверкой.
- Селектор клиентского CSS ограничен маркером имени файла `-dsh-visual.svg`, который добавляет хост, поэтому размер карточек работает при любом `DSH_VISUALS_DIR` и больше не совпадает с посторонними изображениями, в URL которых есть «visuals».

### 中文

#### 变更

- 已保存的卡片默认永久保留，以保证旧聊天消息中的 Markdown 链接继续有效；设置正整数 `DSH_VISUALS_MAX_FILES` 可启用超出上限时清理最旧 `.svg` 的功能。
- 新增回归测试，覆盖色调别名安全、长单词换行、长水平 flow、卡片标记与保留策略（`test/index.test.mjs`）。

#### 修复

- `normTone` 现在只解析色调表的自有键：`constructor`、`__proto__`、`toString` 或 `valueOf` 等名称会返回 `neutral`，而不是泄漏 `Object.prototype` 成员并在渲染时引发 `TypeError`。
- `wrapText` 使用累积宽度和二分查找定位强制换行，因此超长无空格文本能在毫秒级完成换行，而不是数秒。
- 水平方向的 `flow` 长链在列宽小于 96 px 时会退回垂直堆叠，标签保持可读，不会一行只有一个字母。
- flow 大小限制测试现在使用显式节点 id 验证 20 条边的限制，环检测分支由单独的断言覆盖。
- 客户端 CSS 选择器以宿主生成的 `-dsh-visual.svg` 文件名标记为范围，因此任意 `DSH_VISUALS_DIR` 下卡片尺寸都生效，且不再匹配 URL 中含 "visuals" 的无关图片。

## [0.4.3] — 2026-12-31

### English

#### Added

- Enforced readable limits: cards ≤ 8; checklist and timeline ≤ 12; bars and gantt ≤ 10; flow 2–12 nodes and ≤ 20 edges; architecture 2–4 columns × ≤ 4 items; table 2–5 columns × ≤ 8 rows; sequence 2–5 participants × ≤ 10 messages; scorecard ≤ 4 metrics × ≤ 6 segments; tree 1–4 branches × ≤ 6 children.
- Accessibility metadata on structured kinds: `role="img"`, `aria-label`, `<title>` and `<desc>` (subtitle + visible text). New optional `alt` tool argument overrides Markdown alt text (max 300 chars).
- Unit test suite `test/kit.test.mjs` (node:test) covering bars values and validation, flow cycles, bold wrapping, size limits, accessibility, footer objects, raw SVG allowlist and theme contrast; `npm test` runs it.

#### Changed

- Documentation (README in EN/RU/ZH, SKILL in EN/RU/ZH, CHANGELOG) updated for limits, accessibility, strict raw SVG allowlist and tested DSH 0.4.0-rc.2; badges now include npm.
- Client CSS selector simplified to `img[src*="visuals"]`; wide cards no longer hit the 640×360 cap.
- Palette verified against DSH 0.4.0-rc.2 theme tokens; docs screenshots regenerated.

#### Fixed

- `bars` now shows numeric value labels again when items only provide `value` (the default empty `text` no longer masks it), and requires finite non-negative values.
- `flow` validates that the graph is acyclic; a cycle now fails with the cycle path (for example `A → B → C → A`) instead of producing a broken far-right column of nodes.
- Bold text is measured with its actual weight during wrapping, so long words and values stay inside cards and table cells.
- Checklist and scorecard footers accept object badges without rendering `[object Object]`; non-primitive text fields are ignored by `takeText`.
- `hero` progress labels are truncated inside half the card width, so long dates and captions no longer spill outside the card.
- Raw SVG validation was replaced by a strict allowlist scanner: scripts, event handlers, `foreignObject`, links, `use`, `image`, `<style>`, animation, external URLs/CSS, comments, XML declarations, multiple roots, malformed tags and entity-encoded attribute values are rejected. Only basic shapes, text, defs, local gradients/markers and presentation attributes are accepted.
- Light-theme `warning` status fill is darkened to keep ≥ 3:1 contrast on cards (including cardAlt); neutral/tone text pairs were rechecked against §1.4.3.

### Русский

#### Добавлено

- Введены читаемые лимиты: cards ≤ 8; checklist и timeline ≤ 12; bars и gantt ≤ 10; flow 2–12 узлов и ≤ 20 связей; architecture 2–4 колонки × ≤ 4 элемента; table 2–5 колонок × ≤ 8 строк; sequence 2–5 участников × ≤ 10 сообщений; scorecard ≤ 4 метрики × ≤ 6 сегментов; tree 1–4 ветви × ≤ 6 дочерних элементов.
- Метаданные доступности для структурированных видов: `role="img"`, `aria-label`, `<title>` и `<desc>` (подзаголовок + видимый текст). Новый необязательный аргумент инструмента `alt` переопределяет alt-текст Markdown (до 300 символов).
- Набор юнит-тестов `test/kit.test.mjs` (node:test), покрывающий значения и валидацию bars, циклы flow, перенос жирного текста, лимиты размеров, доступность, объектные футеры, белый список raw SVG и контраст темы; `npm test` запускает его.

#### Изменено

- Документация (README на EN/RU/ZH, SKILL на EN/RU/ZH, CHANGELOG) обновлена под лимиты, доступность, строгий белый список raw SVG и проверку на DSH 0.4.0-rc.2; в бейджи добавлен npm.
- Селектор клиентского CSS упрощён до `img[src*="visuals"]`; широкие карточки больше не упираются в ограничение 640×360.
- Палитра сверена с токенами темы DSH 0.4.0-rc.2; скриншоты документации перегенерированы.

#### Исправлено

- `bars` снова показывает числовые подписи значений, когда элементы задают только `value` (пустой по умолчанию `text` больше их не маскирует), и требует конечные неотрицательные значения.
- `flow` проверяет ацикличность графа; цикл теперь приводит к ошибке с путём цикла (например, `A → B → C → A`) вместо сломанной колонки узлов справа.
- Жирный текст измеряется с реальным начертанием при переносе, поэтому длинные слова и значения остаются внутри карточек и ячеек таблиц.
- Футеры checklist и scorecard принимают объектные бейджи без вывода `[object Object]`; непримитивные текстовые поля игнорируются в `takeText`.
- Подписи прогресса `hero` усекаются до половины ширины карточки, поэтому длинные даты и подписи больше не выходят за её пределы.
- Валидация raw SVG заменена строгим сканером по белому списку: скрипты, обработчики событий, `foreignObject`, ссылки, `use`, `image`, `<style>`, анимация, внешние URL/CSS, комментарии, XML-декларации, несколько корней, некорректные теги и закодированные сущностями значения атрибутов отклоняются. Принимаются только базовые фигуры, текст, defs, локальные градиенты/маркеры и атрибуты представления.
- Светлая заливка статуса `warning` затемнена для контраста ≥ 3:1 на карточках (включая cardAlt); пары «нейтральный текст/тон» перепроверены по §1.4.3.

### 中文

#### 新增

- 强制执行可读性限制：cards ≤ 8；checklist 和 timeline ≤ 12；bars 和 gantt ≤ 10；flow 2–12 个节点且 ≤ 20 条边；architecture 2–4 列 × 每列 ≤ 4 项；table 2–5 列 × ≤ 8 行；sequence 2–5 个参与者 × ≤ 10 条消息；scorecard ≤ 4 个指标 × ≤ 6 个分段；tree 1–4 个分支 × 每个 ≤ 6 个子项。
- 结构化类型的无障碍元数据：`role="img"`、`aria-label`、`<title>` 和 `<desc>`（副标题 + 可见文本）。新增可选工具参数 `alt` 覆盖 Markdown 替代文本（最多 300 个字符）。
- 单元测试套件 `test/kit.test.mjs`（node:test），覆盖 bars 值与校验、flow 环、粗体换行、尺寸限制、无障碍、页脚对象、raw SVG 白名单和主题对比度；由 `npm test` 运行。

#### 变更

- 文档（英文/俄文/中文 README 和 SKILL、CHANGELOG）更新了限制、无障碍、raw SVG 严格白名单以及经测试的 DSH 0.4.0-rc.2；徽章中加入 npm。
- 客户端 CSS 选择器简化为 `img[src*="visuals"]`；宽卡片不再受 640×360 上限约束。
- 调色板已对照 DSH 0.4.0-rc.2 主题 token 验证；文档截图已重新生成。

#### 修复

- 当条目仅提供 `value` 时，`bars` 重新显示数值标签（默认空 `text` 不再遮蔽它），并要求值为有限非负数。
- `flow` 校验图是否无环；出现环时会以可读路径（例如 `A → B → C → A`）报错，而不是生成断掉的右侧节点列。
- 换行时使用真实字重测量粗体文本，因此长单词和数值不会超出卡片和表格单元格。
- checklist 和 scorecard 页脚支持对象徽章，不再渲染 `[object Object]`；`takeText` 会忽略非原始类型的文本字段。
- `hero` 进度标签会截断到卡片宽度的一半以内，长日期和说明不再溢出卡片。
- raw SVG 校验改为严格白名单扫描器：拒绝脚本、事件处理器、`foreignObject`、链接、`use`、`image`、`<style>`、动画、外部 URL/CSS、注释、XML 声明、多个根元素、畸形标签以及实体编码的属性值。只接受基础图形、文本、defs、本地渐变/标记和表现属性。
- 浅色主题下 `warning` 状态填充加深，在卡片（含 cardAlt）上保持 ≥ 3:1 对比度；中性色/色调文本组合已按 §1.4.3 重新检查。

## [0.4.2] — 2026-12-29

### English

#### Added

- `screenshots.json` with eight showcase screenshots and a 180×180 PNG icon (`icon-180.png`) for the dsh-market listing.

#### Changed

- Package is ready for public distribution: the npm package name is now `dsh-visual-explainer` (was `@local/dsh-visual-explainer`), `private` is removed; the bundle patch, client module id and internal comments use the public name.
- Plugin detail pages now point to the package READMEs via `meta.detail` in the English, Russian and Chinese locale files.
- Release assets now include an npm-pack tarball (`dsh-visual-explainer-0.4.2.tgz`) alongside the ZIP, and README release references were updated.

### Русский

#### Добавлено

- `screenshots.json` с восемью showcase-скриншотами и PNG-иконка 180×180 (`icon-180.png`) для листинга dsh-market.

#### Изменено

- Пакет готов к публичному распространению: имя npm-пакета теперь `dsh-visual-explainer` (было `@local/dsh-visual-explainer`), поле `private` удалено; patch бандла, id клиентского модуля и внутренние комментарии используют публичное имя.
- Страницы деталей плагина теперь ведут на README пакета через `meta.detail` в файлах локалей на английском, русском и китайском.
- Ассеты релиза теперь включают npm-pack tarball (`dsh-visual-explainer-0.4.2.tgz`) вместе с ZIP, ссылки на релиз в README обновлены.

### 中文

#### 新增

- 新增 `screenshots.json`（八张展示截图）和 180×180 PNG 图标（`icon-180.png`），用于 dsh-market 列表。

#### 变更

- 软件包已准备好公开发布：npm 包名改为 `dsh-visual-explainer`（原为 `@local/dsh-visual-explainer`），移除了 `private`；bundle patch、客户端模块 id 和内部注释都使用公开名称。
- 插件详情页现在通过英文、俄文和中文 locale 文件中的 `meta.detail` 指向软件包 README。
- 发布资源现在除 ZIP 外还包含 npm pack 压缩包（`dsh-visual-explainer-0.4.2.tgz`），README 中的发布引用已更新。

## [0.4.1] — 2026-12-28

### English

#### Changed

- Docs screenshots regenerated with the DSH palette (en/ru/zh); READMEs updated for DSH 0.4.0-rc.1, contrast guarantees and release 0.4.1.

#### Fixed

- SVG palette now follows DSH design tokens (`design-platform.css` of DSH 0.4.0-rc.1) in both themes: backgrounds, cards, borders, neutral text, tracks, connectors and blue/violet accents are DSH tokens; status text colors are accessible mixes with `label-primary`.
- Contrast: every text pair (neutral text and tone labels on cards and tone-tinted badges) meets WCAG AA ≥ 4.5:1; check/cross glyphs use a theme-aware `onSolid` color and status solids are darkened in light theme to stay ≥ 3:1.
- Verified compatibility with DSH 0.4.0-rc.1 (tool, prompt policy, skill, client CSS selectors and `design-platform.css` matches the installed app).

### Русский

#### Изменено

- Скриншоты документации перегенерированы с палитрой DSH (en/ru/zh); README обновлены под DSH 0.4.0-rc.1, гарантии контраста и релиз 0.4.1.

#### Исправлено

- Палитра SVG теперь следует дизайн-токенам DSH (`design-platform.css` из DSH 0.4.0-rc.1) в обеих темах: фоны, карточки, рамки, нейтральный текст, дорожки, соединители и синие/фиолетовые акценты — токены DSH; цвета текста статусов — доступные смеси с `label-primary`.
- Контраст: каждая пара текста (нейтральный текст и тон-подписи на карточках и тонированных бейджах) соответствует WCAG AA ≥ 4.5:1; глифы галочки/крестика используют зависящий от темы `onSolid`, а сплошные заливки статусов затемнены в светлой теме для ≥ 3:1.
- Проверена совместимость с DSH 0.4.0-rc.1 (инструмент, prompt-политика, skill, селекторы клиентского CSS и совпадение `design-platform.css` с установленным приложением).

### 中文

#### 变更

- 使用 DSH 调色板重新生成文档截图（英/俄/中）；README 更新了 DSH 0.4.0-rc.1、对比度保证和 0.4.1 发布信息。

#### 修复

- SVG 调色板现在在明暗两种主题下都遵循 DSH 设计 token（DSH 0.4.0-rc.1 的 `design-platform.css`）：背景、卡片、边框、中性文本、轨道、连接线以及蓝色/紫色强调色均使用 DSH token；状态文本颜色是结合 `label-primary` 的可访问混合色。
- 对比度：所有文本组合（卡片上的中性文本和色调标签、带色调背景的徽章）均满足 WCAG AA ≥ 4.5:1；勾/叉图标使用随主题变化的 `onSolid` 颜色，浅色主题下状态实色已加深以保持 ≥ 3:1。
- 已验证与 DSH 0.4.0-rc.1 的兼容性（工具、提示策略、skill、客户端 CSS 选择器，以及 `design-platform.css` 与已安装应用一致）。

## [0.4.0] — 2026-12-26

### English

#### Added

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

#### Changed

- Layout rules for the new kinds: first table column emphasized, numeric columns right-aligned, mark-only columns centered; long text wraps.
- `footnote` is accepted as an outer caption for all kinds except `hero` (where it stays inside the card).
- README (en/ru/zh) documents 14 kinds and the new release ZIP; version bumped to 0.4.0.

### Русский

#### Добавлено

- Шесть новых видов визуализаций в `lib/kit.js` (всего 14):
  - `table` — матрица строк × столбцов с тонами и отметками ✓/✗, переносом ячеек и псевдонимами объектных строк.
  - `quadrant` — матрица решений 2×2 с необязательными подписями осей.
  - `tree` — иерархия «корень → ветви → листья» (глубокие уровни сплющиваются в детали листа).
  - `sequence` — участники и упорядоченные сообщения с пунктирными ответами и сообщениями себе.
  - `scorecard` — до четырёх ключевых метрик плюс пропорциональная полоса сегментов с легендой.
  - `gantt` — этапы проекта на числовой оси с вехами и необязательными линиями маркеров.
- Разделы справочника skill с описанием полей и JSON-примерами для всех шести видов в `SKILL.md`, `SKILL.ru.md` и `SKILL.zh.md`.
- Локализованные примеры превью для всех шести видов (ru/en/zh) и соответствующие скриншоты в `docs/screenshots/{en,ru,zh}/`.
- Триггеры prompt-политики и описания инструмента/spec, покрывающие новые паттерны объяснений; описания локалей обновлены.

#### Изменено

- Правила раскладки для новых видов: первый столбец таблицы выделен, числовые столбцы выровнены по правому краю, столбцы только с отметками — по центру; длинный текст переносится.
- `footnote` принимается как внешняя подпись для всех видов, кроме `hero` (там она остаётся внутри карточки).
- README (en/ru/zh) документирует 14 видов и новый релизный ZIP; версия поднята до 0.4.0.

### 中文

#### 新增

- `lib/kit.js` 新增六种可视化类型（共 14 种）：
  - `table` — 行 × 列矩阵，支持色调和 ✓/✗ 标记、单元格换行以及对象行别名。
  - `quadrant` — 2×2 决策矩阵，可选坐标轴标签。
  - `tree` — 根 → 分支 → 叶子的层级结构（更深的层级合并到叶子详情中）。
  - `sequence` — 参与者与有序消息，支持虚线回复和自发消息。
  - `scorecard` — 最多四个关键指标，加上带图例的比例分段条。
  - `gantt` — 数值轴上的项目阶段，支持里程碑和可选的标记线。
- `SKILL.md`、`SKILL.ru.md` 和 `SKILL.zh.md` 中为全部六种类型添加了字段说明和 JSON 示例。
- 为全部六种类型提供本地化预览示例（ru/en/zh）以及 `docs/screenshots/{en,ru,zh}/` 中对应的截图。
- 提示策略触发条件和工具/spec 描述覆盖了新的解释模式；locale 描述已更新。

#### 变更

- 新类型的布局规则：表格首列强调显示、数值列右对齐、仅标记列居中；长文本自动换行。
- 除 `hero` 外（`hero` 中仍保留在卡片内），所有类型都接受 `footnote` 作为外部说明。
- README（en/ru/zh）记录了 14 种类型和新的发布 ZIP；版本号提升至 0.4.0。

## [0.3.1] — 2026-12-23

### English

#### Added

- MIT license (`LICENSE`, Copyright (c) 2026 mortvyyded).
- This changelog.

#### Changed

- README license sections and package metadata (`license`, version 0.3.1).

### Русский

#### Добавлено

- Лицензия MIT (`LICENSE`, Copyright (c) 2026 mortvyyded).
- Этот changelog.

#### Изменено

- Разделы о лицензии в README и метаданные пакета (`license`, версия 0.3.1).

### 中文

#### 新增

- MIT 许可证（`LICENSE`，Copyright (c) 2026 mortvyyded）。
- 本变更日志。

#### 变更

- README 中的许可证部分和包元数据（`license`、版本 0.3.1）。

## [0.3.0] — 2026-12-23

### English

First public release. Earlier versions existed only as local builds and were not published or tagged.

#### Added

- Three READMEs — English (`README.md`), Russian (`README.ru.md`), Chinese (`README.zh.md`) — with language switcher and localized screenshots in `docs/screenshots/{en,ru,zh}/`.
- Plugin title/description localization for en/ru/zh (`locale/zh.json` added).
- Skill reference in three languages: `SKILL.md` (English, registered with the model), `SKILL.ru.md`, `SKILL.zh.md`.
- English and Chinese preview samples in `bin/samples-i18n.mjs`; `bin/preview.mjs` accepts a language argument (`ru | en | zh`).
- Public GitHub repository and release ZIP (`dsh-visual-explainer-0.3.0.zip`).

#### Changed

- Tool result text and Markdown alt fallback are now language-neutral English.
- `package.json`: version 0.3.0, keywords, repository/homepage/bugs links, preview script.

#### Fixed

- CJK rendering in the SVG kit: Chinese font stack (`Microsoft YaHei`, `PingFang SC`, `Noto Sans SC`, `Noto Sans CJK SC`) and full-width glyph measurement in `lib/kit.js`.

### Русский

Первый публичный релиз. Более ранние версии существовали только как локальные сборки и не публиковались и не тегировались.

#### Добавлено

- Три README — английский (`README.md`), русский (`README.ru.md`), китайский (`README.zh.md`) — с переключателем языков и локализованными скриншотами в `docs/screenshots/{en,ru,zh}/`.
- Локализация названия и описания плагина для en/ru/zh (добавлен `locale/zh.json`).
- Справочник skill на трёх языках: `SKILL.md` (английский, регистрируется у модели), `SKILL.ru.md`, `SKILL.zh.md`.
- Английские и китайские примеры превью в `bin/samples-i18n.mjs`; `bin/preview.mjs` принимает аргумент языка (`ru | en | zh`).
- Публичный GitHub-репозиторий и релизный ZIP (`dsh-visual-explainer-0.3.0.zip`).

#### Изменено

- Текст результата инструмента и запасной alt-текст Markdown теперь на английском без привязки к языку.
- `package.json`: версия 0.3.0, ключевые слова, ссылки repository/homepage/bugs, скрипт preview.

#### Исправлено

- Отрисовка CJK в SVG-ките: стек шрифтов для китайского (`Microsoft YaHei`, `PingFang SC`, `Noto Sans SC`, `Noto Sans CJK SC`) и измерение полноширинных глифов в `lib/kit.js`.

### 中文

首个公开发布版本。更早的版本仅作为本地构建存在，未发布也未打标签。

#### 新增

- 三份 README——英语（`README.md`）、俄语（`README.ru.md`）、中文（`README.zh.md`）——带语言切换器和 `docs/screenshots/{en,ru,zh}/` 中的本地化截图。
- 插件标题和描述的 en/ru/zh 本地化（新增 `locale/zh.json`）。
- 三语 skill 参考：`SKILL.md`（英语，注册给模型）、`SKILL.ru.md`、`SKILL.zh.md`。
- `bin/samples-i18n.mjs` 中的英语和中文预览示例；`bin/preview.mjs` 支持语言参数（`ru | en | zh`）。
- 公开 GitHub 仓库和发布 ZIP（`dsh-visual-explainer-0.3.0.zip`）。

#### 变更

- 工具结果文本和 Markdown 的替代文本回退现在使用与语言无关的英语。
- `package.json`：版本 0.3.0、关键词、repository/homepage/bugs 链接、预览脚本。

#### 修复

- SVG 套件中的 CJK 渲染：中文字体栈（`Microsoft YaHei`、`PingFang SC`、`Noto Sans SC`、`Noto Sans CJK SC`）以及 `lib/kit.js` 中的全角字形测量。

## [0.2.0] — 2026-12-23

*Local build — not published separately · Локальная сборка — не публиковалась отдельно · 本地构建，未单独发布。*

### English

#### Added

- Client part (`client.js`): a narrow CSS rule that shows visuals from `~/.dsh/visuals/` at up to 780 px wide without the default 360 px height cap; other chat images are untouched.
- README with screenshots, plugin localization (en/ru), local previews, and a ZIP package for local installation.

### Русский

#### Добавлено

- Клиентская часть (`client.js`): узкое CSS-правило, показывающее визуалы из `~/.dsh/visuals/` шириной до 780 px без стандартного ограничения высоты 360 px; остальные изображения чата не затрагиваются.
- README со скриншотами, локализация плагина (en/ru), локальные превью и ZIP-пакет для локальной установки.

### 中文

#### 新增

- 客户端部分（`client.js`）：一条范围很窄的 CSS 规则，将 `~/.dsh/visuals/` 中的可视化图显示为最宽 780 px，且不受默认 360 px 高度限制；其他聊天图片不受影响。
- 带截图的 README、插件本地化（en/ru）、本地预览，以及用于本地安装的 ZIP 包。

## [0.1.0] — 2026-12-23

*Local build — not published separately · Локальная сборка — не публиковалась отдельно · 本地构建，未单独发布。*

### English

#### Added

- Initial plugin: `visual` tool, SVG kit with 8 kinds (`cards`, `checklist`, `hero`, `bars`, `timeline`, `flow`, `architecture`, `compare`) plus a safe raw-`svg` fallback, field normalization and validation, dark/light themes, and output to `~/.dsh/visuals/`.
- Profile-wide system-prompt policy (`dsh-visual-explainer:policy`) and runtime skill `visual-explainer`.
- Local preview script and initial README.

### Русский

#### Добавлено

- Начальный плагин: инструмент `visual`, SVG-кит с 8 видами (`cards`, `checklist`, `hero`, `bars`, `timeline`, `flow`, `architecture`, `compare`) плюс безопасный запасной raw-`svg`, нормализация и валидация полей, тёмная/светлая темы и вывод в `~/.dsh/visuals/`.
- Профильная системная prompt-политика (`dsh-visual-explainer:policy`) и runtime-skill `visual-explainer`.
- Локальный скрипт превью и начальный README.

### 中文

#### 新增

- 初始插件：`visual` 工具、含 8 种类型的 SVG 套件（`cards`、`checklist`、`hero`、`bars`、`timeline`、`flow`、`architecture`、`compare`）以及安全的 raw-`svg` 回退、字段规范化与校验、明暗主题，输出到 `~/.dsh/visuals/`。
- 配置文件级系统提示策略（`dsh-visual-explainer:policy`）和运行时 skill `visual-explainer`。
- 本地预览脚本和初始 README。
