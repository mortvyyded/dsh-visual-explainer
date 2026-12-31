// Host half of dsh-visual-explainer.
//
// Registers:
//   * the `visual` tool that renders structured JSON specs into local SVG files
//     and returns a Markdown image line for DSH chat;
//   * a system-prompt policy that tells the model to use visuals proactively;
//   * the runtime skill `visual-explainer` with the full spec reference.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderRaw, renderVisual, SUPPORTED_KINDS } from './lib/kit.js';

export const name = 'dsh-visual-explainer';
export const inject = ['tools', 'skills', 'systemPrompt'];

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_NAME = 'visual-explainer';
const VISUAL_MARKER = '-dsh-visual';
let callCount = 0;

function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
}

function visualsDir() {
  return process.env.DSH_VISUALS_DIR || path.join(dshHome(), 'visuals');
}

function readSkillContent() {
  try {
    return fs.readFileSync(path.join(HERE, 'skills', SKILL_NAME, 'SKILL.md'), 'utf8');
  } catch {
    return '# Visual explainer\n\nUse the `visual` tool with a structured JSON spec. Supported kinds: ' + SUPPORTED_KINDS.join(', ') + '.';
  }
}

function detectTheme() {
  const explicit = process.env.DSH_UI_THEME || process.env.DSH_THEME;
  if (explicit === 'light' || explicit === 'dark') return explicit;
  const profilesRoot = path.join(dshHome(), 'profiles');
  const candidates = [];
  const activeProfile = process.env.DSH_PROFILE;
  if (activeProfile) candidates.push(path.join(profilesRoot, activeProfile, 'cordis.patch.yml'));
  candidates.push(path.join(profilesRoot, 'desktop', 'cordis.patch.yml'));
  try {
    for (const p of fs.readdirSync(profilesRoot)) candidates.push(path.join(profilesRoot, p, 'cordis.patch.yml'));
  } catch { /* ignore */ }
  const seen = new Set();
  for (const file of candidates) {
    if (seen.has(file)) continue;
    seen.add(file);
    try {
      const text = fs.readFileSync(file, 'utf8');
      const theme = themePreferenceFromConfig(text);
      if (theme) return theme;
    } catch { /* ignore unreadable profile */ }
  }
  return 'dark';
}

// Read `preference: light|dark` only from the ui-theme entry's own YAML block.
// A plain distance-based regex can drift into a neighbouring plugin block.
function themePreferenceFromConfig(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*(?:-\s*)?(?:id\s*:\s*)?["']?ui-theme["']?\s*:?\s*(?:#.*)?$/.test(lines[i])) continue;
    const baseIndent = /^(\s*)/.exec(lines[i])[1].length;
    for (let j = i; j < lines.length; j++) {
      const line = lines[j];
      if (j > i) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const indent = /^(\s*)/.exec(line)[1].length;
        if (indent <= baseIndent) break;
      }
      const m = /\bpreference\s*:\s*["']?(light|dark)["']?\b/.exec(line);
      if (m) return m[1];
    }
  }
  return null;
}

function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

function altText(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/[[\]]/g, '')
    .trim()
    .slice(0, 300) || 'Visual';
}

const NAMED_ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'" };

// Decode character references in one pass, so `&amp;lt;` becomes the literal
// text `&lt;` instead of being decoded a second time into `<`.
function decodeEntitiesOnce(value) {
  return String(value ?? '').replace(/&(?:amp|lt|gt|quot|#39|apos);/g, (token) => NAMED_ENTITIES[token] ?? token);
}

// Retention is opt-in: by default every saved card stays on disk so old
// Markdown links in conversations keep working. Set DSH_VISUALS_MAX_FILES to a
// positive integer to keep at most that many plugin cards in the visuals dir.
function maxFiles() {
  const raw = process.env.DSH_VISUALS_MAX_FILES;
  if (raw == null || raw === '' || raw === '0') return 0;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

function pruneOld(dir, keepPath) {
  const limit = maxFiles();
  if (!limit) return;
  try {
    const files = fs.readdirSync(dir)
      .filter((f) => f.endsWith(`${VISUAL_MARKER}.svg`))
      .map((f) => {
        const p = path.join(dir, f);
        try { return { p, mtime: fs.statSync(p).mtimeMs }; } catch { return null; }
      })
      .filter(Boolean)
      .sort((a, b) => b.mtime - a.mtime);
    const keep = keepPath ? path.resolve(keepPath) : '';
    const keepIsListed = files.some((f) => path.resolve(f.p) === keep);
    const keepAmong = Math.max(0, limit - (keepIsListed ? 1 : 0));
    const others = files.filter((f) => path.resolve(f.p) !== keep);
    const toDelete = keepIsListed ? others.slice(keepAmong) : files.slice(limit);
    for (const stale of toDelete) {
      try { fs.unlinkSync(stale.p); } catch { /* ignore */ }
    }
  } catch { /* ignore */ }
}

const PROMPT_TEXT = [
  '## Visual explanations (always available — required for these answer shapes)',
  '',
  'You have the `visual` tool. It turns a small structured JSON spec into a clean 780px SVG card, saves it locally, and returns a Markdown image line. DSH renders that line as an image directly inside the chat reply, so the user sees the diagram without opening a file.',
  '',
  'MANDATORY: before composing the final answer, call `visual` once whenever the reply will contain ANY of the shapes below — even if the user did not ask for a picture and even if you already wrote a text or Markdown-table version:',
  '1. A process, algorithm, pipeline, request flow, decision, or multi-step plan with 3+ steps → `flow` (branches or named links) or `timeline` (plain sequence).',
  '2. An architecture, layers, components, or data flow with 2+ interacting parts → `architecture` or `flow`.',
  '3. A comparison of 2+ options, approaches, or trade-offs, or a list of pros and cons → `compare` (pros/cons columns) or `table` (criteria × options). A Markdown table alone does NOT satisfy this.',
  '4. A status, readiness, migration, checklist, plan progress, or a list of done/remaining items with 3+ entries → `checklist`. A plain bullet list alone does NOT satisfy this.',
  '5. Metrics, KPIs, benchmarks, before/after results, or 2+ comparable numbers → `cards` (headline numbers), `bars` (comparing values), `hero` (one headline metric), or `scorecard` (headline counts plus a distribution or total).',
  '6. A timeline, phases, roadmap, incident chronology → `timeline`; a project schedule with durations and overlaps → `gantt` (numeric start/end or duration in one unit).',
  '7. A 2×2 decision or prioritisation matrix (impact/effort, urgency/importance, keep/change) → `quadrant`.',
  '8. A hierarchy, breakdown, org or feature structure with a root and branches → `tree`.',
  '9. Interactions between services, components, or people in time order (request sequence, API calls, message exchange) → `sequence`.',
  '10. A structured matrix of criteria, features, or specifications with 3+ columns or 3+ rows → `table`.',
  '',
  'Rules:',
  '- Do not ask permission and do not describe a diagram in words instead of creating it. Call `visual` first, then write the answer around it.',
  '- Write all labels, titles, and captions in the user\'s language. Keep them short (2–6 words per node, 5–7 items max).',
  '- One visual per answer is the norm, at most two for clearly separate topics. Keep it only when it matches one of the triggers above; skip short factual replies, simple definitions, chit-chat, and requests without images.',
  '- Never invent data, numbers, or relationships that are not in your answer. The visual must agree with the text.',
  '- Every list item needs text: `label` (or `text`), optional `detail` (or `description`), plus `status` (`done`/`active`/`pending`/`error`) or boolean `done` for checklists/timelines. The tool rejects items without text — fix the spec and retry.',
  '- Use exact field names from the `visual-explainer` skill; e.g. `gantt` needs numeric `start`/`end` (or `duration`) in one unit — convert dates to day or week numbers, or use `timeline` instead. `table` needs `columns` and `rows`; `quadrant` needs exactly 4 quadrants.',
  '- Respect the size limits so a card stays readable: cards ≤ 8; checklist and timeline ≤ 12; bars and gantt ≤ 10; flow 2–12 acyclic nodes (no loops); architecture 2–4 columns with ≤ 4 items each; table 2–5 columns × ≤ 8 rows; sequence ≤ 5 participants and ≤ 10 messages. Split large material or move details to the text.',
  '- Call `visual` with the `spec` argument (a JSON object with `kind`). The tool returns `markdown`; copy that exact line into your final reply on its own line, right after the paragraph it illustrates. Do not alter the path or drop the image after calling the tool.',
  '- The tool picks the active DSH theme automatically. Load the `visual-explainer` skill when you need the detailed spec for a kind, and fix the spec and retry if the tool reports a validation error.',
].join('\n');

function buildTool() {
  return {
    name: 'visual',
    description: 'Proactive visual explainer for DSH chat. Call this BEFORE writing the final answer whenever the reply explains a process/algorithm/plan (3+ steps), architecture or data flow, a comparison of 2+ options or pros/cons, project status/checklist/progress, metrics/benchmarks/numbers, a timeline or schedule, a decision matrix, hierarchy, table, or service interaction — even when the user did not ask for an image. It returns a Markdown image line that renders inline in chat. Supported kinds: ' + SUPPORTED_KINDS.join(', ') + '. Provide `spec` with a `kind` and data, or a complete safe `svg` string as a fallback (strict allowlist: basic shapes, text, defs, markers and gradients only).',
    parameters: {
      type: 'object',
      properties: {
        spec: {
          type: 'object',
          description: 'Visual specification. Required field: kind (' + SUPPORTED_KINDS.map((k) => `"${k}"`).join(' | ') + ' | "raw"). Other fields depend on the kind — see the visual-explainer skill. Title/subtitle/caption are optional.',
          additionalProperties: true,
        },
        svg: {
          type: 'string',
          description: 'Optional complete inline SVG fallback. Use only when the built-in kinds cannot express the idea. Only basic SVG shapes, text, defs, markers and local gradients are allowed; scripts, styles, links, images, animation, event handlers and remote URLs are rejected.',
        },
        alt: {
          type: 'string',
          description: 'Optional Markdown alt text for the image. Defaults to the spec title, the raw SVG <title>, or the kind name.',
        },
        theme: {
          type: 'string',
          enum: ['auto', 'dark', 'light'],
          description: 'Color theme. Default "auto" follows the active DSH UI theme.',
        },
        name: {
          type: 'string',
          description: 'Optional short ASCII file-name hint (a-z, 0-9, dashes).',
        },
      },
      required: [],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          path: { type: 'string' },
          markdown: { type: 'string' },
          kind: { type: 'string' },
          width: { type: 'number' },
          height: { type: 'number' },
          theme: { type: 'string' },
        },
        required: ['path', 'markdown', 'kind', 'width', 'height', 'theme'],
        additionalProperties: false,
      },
      render(_args, value) {
        const v = value && typeof value === 'object' ? value : {};
        const size = v.width > 0 && v.height > 0 ? `, ${v.width}x${v.height}` : '';
        return [{
          type: 'text',
          text: `Visual ready (${v.kind}, ${v.theme} theme${size}).\nPaste this Markdown line into your reply on its own line:\n${v.markdown}`,
        }];
      },
    },
    execute: async (args = {}) => {
      const themeArg = args.theme === 'dark' || args.theme === 'light' ? args.theme : detectTheme();
      const hasSpec = args.spec && typeof args.spec === 'object' && !Array.isArray(args.spec);
      const hasSvg = typeof args.svg === 'string' && args.svg.trim().length > 0;
      if (!hasSpec && !hasSvg) {
        throw new Error('Pass `spec` (a JSON object with at least a `kind` field) or a complete `svg` string. Supported kinds: ' + SUPPORTED_KINDS.join(', ') + '.');
      }
      let result;
      if (hasSpec) {
        if (JSON.stringify(args.spec).length > 200000) throw new Error('spec is too large (limit 200000 chars)');
        result = renderVisual(args.spec, { theme: themeArg });
      } else {
        result = renderRaw(args.svg, { theme: themeArg });
      }
      const dir = visualsDir();
      fs.mkdirSync(dir, { recursive: true });
      const base = slugify(args.name) || slugify(result.kind) || 'visual';
      const stamp = Date.now().toString(36) + (callCount++ % 36).toString(36);
      const file = path.join(dir, `${base}-${stamp}${VISUAL_MARKER}.svg`);
      fs.writeFileSync(file, result.svg, 'utf8');
      const posix = file.replace(/\\/g, '/');
      const specTitle = args.spec && typeof args.spec === 'object' ? (args.spec.title || args.spec.heading) : '';
      let rawTitle = '';
      if (result.kind === 'raw') {
        const tm = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(result.svg);
        rawTitle = tm ? decodeEntitiesOnce(tm[1].replace(/<[^>]*>/g, ' ')).trim() : '';
      }
      const alt = altText(args.alt || specTitle || rawTitle || args.name || (result.kind === 'raw' ? 'Custom SVG' : result.kind));
      const markdown = `![${alt}](<${posix}>)`;
      pruneOld(dir, file);
      return {
        path: file,
        markdown,
        kind: result.kind,
        width: result.width,
        height: result.height,
        theme: result.theme,
      };
    },
  };
}

export function apply(ctx) {
  ctx.effect(() => {
    const disposers = [];
    let disposed = false;
    const guard = (register, what) => {
      try {
        const d = register();
        if (typeof d === 'function') disposers.push(d);
      } catch (err) {
        ctx.logger ? ctx.logger.warn(`dsh-visual-explainer: failed to register ${what}: ${err && err.message ? err.message : err}`) : console.warn('dsh-visual-explainer:', what, err);
      }
    };
    guard(() => ctx.tools.register(buildTool()), 'tool');
    guard(() => ctx.systemPrompt.section({ name: 'dsh-visual-explainer:policy', order: 3200, text: PROMPT_TEXT }), 'prompt');
    guard(() => ctx.skills.register({
      name: SKILL_NAME,
      description: 'Schema and examples for the `visual` tool: build inline SVG explanation cards (process flows, architecture, comparisons, checklists, metrics, timelines, matrices, hierarchies, interaction sequences, scorecards, project plans) for DSH chat replies.',
      whenToUse: 'When calling the `visual` tool and you need the exact JSON spec for a kind, or when the user asks how to make charts/diagrams in DSH.',
      content: readSkillContent(),
      source: 'custom',
      provider: 'dsh-visual-explainer',
    }), 'skill');
    return () => {
      if (disposed) return;
      disposed = true;
      for (const dispose of disposers) {
        try { dispose(); } catch { /* ignore */ }
      }
    };
  }, 'dsh-visual-explainer: registration');
}

export default { name, inject, apply };
