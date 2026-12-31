// SVG visual kit — self-contained, no dependencies.
// Renders structured JSON specs into clean 780px-wide SVG images
// (dark/light themes, Cyrillic-friendly system fonts).

const FONT = "'Segoe UI Variable Text','Segoe UI',Inter,'Helvetica Neue',Arial,'Microsoft YaHei','PingFang SC','Hiragino Sans GB','Noto Sans SC','Noto Sans CJK SC',sans-serif";

// Palette derived from DSH 0.4.0-rc.2 design-platform.css tokens
// (packages/client/ui-theme/src/styles/design-platform.css):
// surfaces, neutral text, borders and blue/violet hues are DSH tokens.
// Status text colors are mixed with label-primary (the same color-mix
// pattern DSH uses for tags) so every text pair reaches WCAG AA (4.5:1).
// Status solids are DSH primitives, darkened in light theme so icons and
// bars stay >= 3:1 against card and background.
export const THEMES = {
  dark: {
    bg: '#151517', card: '#212123', cardAlt: '#2c2c2e',
    border: '#3d3d3f', borderStrong: '#515153',
    text: '#f9fafb', strong: '#f9fafb', muted: '#cfd3d6', faint: '#adb2b8',
    track: '#353638', line: '#81858c', shadow: '#000000', shadowOpacity: 0.35,
    onSolid: '#151517',
    tones: {
      success: { fg: '#22c55e', bg: '#213b2c', border: '#216b3e', solid: '#22c55e' },
      warning: { fg: '#f59e0b', bg: '#43351f', border: '#805918', solid: '#f59e0b' },
      danger: { fg: '#f37a7a', bg: '#422a2c', border: '#7f3b3c', solid: '#f25a5a' },
      info: { fg: '#7aaaff', bg: '#2f3746', border: '#495f86', solid: '#7aaaff' },
      accent: { fg: '#af96fa', bg: '#363245', border: '#5d5184', solid: '#a78bfa' },
      neutral: { fg: '#cfd3d6', bg: '#333335', border: '#515153', solid: '#adb2b8' },
    },
  },
  light: {
    bg: '#ffffff', card: '#fafafa', cardAlt: '#f5f5f5',
    border: '#e6e6e6', borderStrong: '#d6d6d6',
    text: '#0f1115', strong: '#0f1115', muted: '#545557', faint: '#61666b',
    track: '#e1e5ee', line: '#81858c', shadow: '#000000', shadowOpacity: 0.10,
    onSolid: '#ffffff',
    tones: {
      success: { fg: '#186738', bg: '#e4f5ea', border: '#a4e5bc', solid: '#1ea14f' },
      warning: { fg: '#7d5510', bg: '#faf1e2', border: '#f8d59a', solid: '#b87608' },
      danger: { fg: '#c01313', bg: '#f9e3e3', border: '#f49e9e', solid: '#c01313' },
      info: { fg: '#3762bc', bg: '#e8edf8', border: '#b0c5f2', solid: '#3762bc' },
      accent: { fg: '#6632c2', bg: '#ede7f9', border: '#c8adf5', solid: '#6632c2' },
      neutral: { fg: '#545557', bg: '#f5f5f5', border: '#d6d6d6', solid: '#61666b' },
    },
  },
};

const TONE_ALIASES = {
  done: 'success', success: 'success', ok: 'success', green: 'success', good: 'success',
  warning: 'warning', warn: 'warning', amber: 'warning', yellow: 'warning', active: 'warning',
  danger: 'danger', error: 'danger', red: 'danger', fail: 'danger', failed: 'danger', bad: 'danger',
  info: 'info', blue: 'info', pending: 'neutral', neutral: 'neutral', gray: 'neutral', grey: 'neutral',
  muted: 'neutral', accent: 'accent', purple: 'accent', violet: 'accent',
};

export function normTone(name) {
  const key = String(name ?? '').toLowerCase();
  return Object.hasOwn(TONE_ALIASES, key) ? TONE_ALIASES[key] : 'neutral';
}

function normStatus(name) {
  const key = String(name ?? '').toLowerCase();
  if (['done', 'success', 'ok', 'complete', 'completed', 'passed', 'ready', 'green'].includes(key)) return 'done';
  if (['active', 'in-progress', 'progress', 'running', 'partial', 'warning', 'warn', 'amber'].includes(key)) return 'active';
  if (['error', 'failed', 'fail', 'blocked', 'danger', 'red'].includes(key)) return 'error';
  if (['skipped', 'skip', 'cancelled', 'canceled', 'retired'].includes(key)) return 'skipped';
  if (['info', 'blue'].includes(key)) return 'info';
  return 'pending';
}

const r = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const GRAPHEME_SEGMENTER = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

// Split into user-perceived characters so line breaking never cuts a
// surrogate pair, combining mark or ZWJ sequence in half.
function textUnits(str) {
  const s = String(str ?? '');
  return GRAPHEME_SEGMENTER ? Array.from(GRAPHEME_SEGMENTER.segment(s), (part) => part.segment) : Array.from(s);
}

function charW(ch, size, bold) {
  let w;
  if (ch === ' ') w = 0.3;
  else if ('.,:;!|\'’`'.includes(ch)) w = 0.27;
  else if ('ilI'.includes(ch)) w = 0.26;
  else if ('mwMWЖШЩЮ'.includes(ch)) w = 0.86;
  else if (/[\u2E80-\u303F\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7A3\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch)) w = 1;
  else if (/[A-ZА-ЯЁ0-9]/.test(ch)) w = 0.64;
  else if (/[a-zа-яё]/.test(ch)) w = 0.54;
  else if ('—–-+/()[]'.includes(ch)) w = 0.42;
  else w = 0.56;
  return w * size * (bold ? 1.06 : 1);
}

export function measureText(text, size = 14, weight = 400) {
  const bold = Number(weight) >= 600;
  let total = 0;
  for (const ch of String(text ?? '')) total += charW(ch, size, bold);
  return total;
}

export function wrapText(text, maxWidth, size = 14, weight = 400, maxLines = 3) {
  const src = String(text ?? '');
  const paragraphs = src.split(/\r?\n/);
  const lines = [];
  // Cumulative widths at every grapheme boundary of a word, so prefix checks
  // are O(1) and binary search can only cut between whole graphemes.
  const prefixWidths = (units) => {
    const out = new Float64Array(units.length + 1);
    let s = 0;
    for (let i = 0; i < units.length; i++) {
      s += measureText(units[i], size, weight);
      out[i + 1] = s;
    }
    return out;
  };
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let cur = '';
    const flush = () => { if (cur) { lines.push(cur); cur = ''; } };
    for (const word of words) {
      const units = textUnits(word);
      const prefix = prefixWidths(units);
      const len = units.length;
      let start = 0;
      // Break a single word that is wider than the line.
      while (prefix[len] - prefix[start] > maxWidth && len - start > 1) {
        let lo = start + 1, hi = len, best = start + 1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (prefix[mid] - prefix[start] <= maxWidth) { best = mid; lo = mid + 1; }
          else hi = mid - 1;
        }
        if (cur) flush();
        lines.push(units.slice(start, best).join(''));
        start = best;
      }
      const rest = units.slice(start).join('');
      const cand = cur ? cur + ' ' + rest : rest;
      if (!cur || measureText(cand, size, weight) <= maxWidth) cur = cand;
      else { flush(); cur = rest; }
    }
    flush();
  }
  if (!lines.length) return [''];
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    const lastUnits = textUnits(kept[maxLines - 1]);
    while (lastUnits.length > 1 && measureText(lastUnits.join('') + '…', size, weight) > maxWidth) lastUnits.pop();
    kept[maxLines - 1] = lastUnits.join('').trimEnd() + '…';
    return kept;
  }
  return lines;
}

function fitText(text, maxWidth, size = 12, weight = 400) {
  let s = String(text ?? '').trim();
  if (measureText(s, size, weight) <= maxWidth) return s;
  const units = textUnits(s);
  const prefix = new Float64Array(units.length + 1);
  let total = 0;
  for (let i = 0; i < units.length; i++) {
    total += measureText(units[i], size, weight);
    prefix[i + 1] = total;
  }
  const ellipsis = measureText('…', size, weight);
  let lo = 0, hi = units.length, best = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (prefix[mid] + ellipsis <= maxWidth) { best = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  if (best === 0) best = 1;
  return units.slice(0, best).join('').trimEnd() + '…';
}

function text(x, y, str, o = {}) {
  const { size = 14, fill = '#fff', weight = 400, anchor = 'start', opacity, ls } = o;
  return `<text x="${r(x)}" y="${r(y)}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${opacity != null ? ` opacity="${opacity}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''}>${esc(str)}</text>`;
}

function card(c, x, y, w, h, opts = {}) {
  const { fill = c.T.card, stroke = c.T.border, rx = 14, shadow = true } = opts;
  return `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1"${shadow ? ' filter="url(#cardShadow)"' : ''}/>`;
}

function defs(T) {
  const toneMarkers = Object.entries(T.tones)
    .map(([name, t]) => `<marker id="arrow-${name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${t.solid}"/></marker>`)
    .join('\n    ');
  return `<defs>
    <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="${T.shadow}" flood-opacity="${T.shadowOpacity}"/></filter>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${T.line}"/></marker>
    ${toneMarkers}
  </defs>`;
}

function checkPath(cx, cy, s) {
  return `M ${r(cx - 0.45 * s)} ${r(cy + 0.02 * s)} L ${r(cx - 0.1 * s)} ${r(cy + 0.36 * s)} L ${r(cx + 0.5 * s)} ${r(cy - 0.34 * s)}`;
}

function statusIcon(status, cx, cy, T, size = 9.5) {
  const k = normStatus(status);
  const t = k === 'done' ? T.tones.success : k === 'active' ? T.tones.warning : k === 'error' ? T.tones.danger : k === 'info' ? T.tones.info : T.tones.neutral;
  if (k === 'done') {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size}" fill="${t.solid}"/><path d="${checkPath(cx, cy, size * 0.95)}" fill="none" stroke="${T.onSolid}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (k === 'active' || k === 'info') {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size - 1}" fill="none" stroke="${t.solid}" stroke-width="2.2"/><circle cx="${r(cx)}" cy="${r(cy)}" r="2.8" fill="${t.solid}"/>`;
  }
  if (k === 'error') {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size}" fill="${t.solid}"/><path d="M ${r(cx - 3.4)} ${r(cy - 3.4)} L ${r(cx + 3.4)} ${r(cy + 3.4)} M ${r(cx + 3.4)} ${r(cy - 3.4)} L ${r(cx - 3.4)} ${r(cy + 3.4)}" stroke="${T.onSolid}" stroke-width="2" stroke-linecap="round"/>`;
  }
  if (k === 'skipped') {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size - 1}" fill="none" stroke="${T.faint}" stroke-width="1.8"/><path d="M ${r(cx - 3.2)} ${r(cy)} L ${r(cx + 3.2)} ${r(cy)}" stroke="${T.faint}" stroke-width="2" stroke-linecap="round"/>`;
  }
  return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size - 1.5}" fill="none" stroke="${T.muted}" stroke-width="1.8"/>`;
}

function pointIcon(mark, cx, cy, T) {
  const key = String(mark ?? '').toLowerCase();
  if (['plus', 'yes', 'ok', 'done', 'pro', 'success', 'true', 'good'].includes(key)) {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="7" fill="${T.tones.success.fg}"/><path d="${checkPath(cx, cy, 6)}" fill="none" stroke="${T.card}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (['minus', 'no', 'bad', 'con', 'danger', 'error', 'false', 'fail'].includes(key)) {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="7" fill="${T.tones.danger.fg}"/><path d="M ${r(cx - 3)} ${r(cy - 3)} L ${r(cx + 3)} ${r(cy + 3)} M ${r(cx + 3)} ${r(cy - 3)} L ${r(cx - 3)} ${r(cy + 3)}" stroke="${T.card}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  return `<circle cx="${r(cx)}" cy="${r(cy)}" r="3" fill="${T.muted}"/>`;
}

function badge(rightX, cy, str, toneName, T, size = 12) {
  const t = T.tones[normTone(toneName)];
  const w = Math.ceil(measureText(str, size, 600)) + 26;
  const h = 28;
  const x = rightX - w;
  const y = cy - h / 2;
  return {
    w,
    svg: `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${h}" rx="8" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>` +
      text(x + w / 2, cy + size * 0.36, str, { size, fill: t.fg, weight: 600, anchor: 'middle' }),
  };
}

function pill(c, x, y, str, T, size = 10.5, maxWidth = 0) {
  const txt = String(str ?? '');
  const lines = maxWidth && measureText(txt, size, 500) + 14 > maxWidth
    ? wrapText(txt, Math.max(20, maxWidth - 14), size, 500, 2)
    : [txt];
  const w = Math.max(...lines.map((l) => Math.ceil(measureText(l, size, 500)))) + 14;
  const lh = size + 2.5;
  const h = lines.length * lh + 7;
  c.add(`<rect x="${r(x - w / 2)}" y="${r(y - h / 2)}" width="${r(w)}" height="${h}" rx="6" fill="${T.bg}" stroke="${T.border}" stroke-width="1"/>`);
  let ly = y - ((lines.length - 1) * lh) / 2 + size * 0.34;
  for (const line of lines) {
    c.add(text(x, ly, line, { size, fill: T.muted, anchor: 'middle', weight: 500 }));
    ly += lh;
  }
}

class Canvas {
  constructor(spec, T, themeName) {
    this.spec = spec;
    this.T = T;
    this.themeName = themeName;
    this.W = 780;
    this.pad = 28;
    this.x0 = this.pad;
    this.cw = this.W - this.pad * 2;
    this.body = [];
    this.y = 26;
  }
  add(...parts) { this.body.push(...parts); }
}

function drawHeader(c) {
  const { spec, T } = c;
  c.y = 30;
  if (spec.title) {
    const lines = wrapText(spec.title, c.cw, 24, 700, 2);
    for (const line of lines) {
      c.add(text(c.x0, c.y + 24, line, { size: 24, weight: 700, fill: T.strong }));
      c.y += 31;
    }
  }
  if (spec.subtitle) {
    const lines = wrapText(spec.subtitle, c.cw, 13.5, 400, 2);
    c.y += spec.title ? 4 : 0;
    for (const line of lines) {
      c.add(text(c.x0, c.y + 16, line, { size: 13.5, fill: T.muted }));
      c.y += 20;
    }
  }
  c.y += spec.title || spec.subtitle ? 18 : 0;
}

function drawCaption(c) {
  const { spec, T } = c;
  const cap = spec.caption;
  if (!cap) return;
  const lines = wrapText(String(cap), c.cw, 12, 400, 3);
  c.y += 4;
  for (const line of lines) {
    c.add(text(c.x0, c.y + 12, line, { size: 12, fill: T.muted }));
    c.y += 17;
  }
}

/* ---------------- shared helpers for the extra kinds ---------------- */
function topRoundedRect(x, y, w, h, rx, fill) {
  const rr = Math.min(rx, w / 2, h / 2);
  return `<path d="M ${r(x + rr)} ${r(y)} H ${r(x + w - rr)} Q ${r(x + w)} ${r(y)} ${r(x + w)} ${r(y + rr)} V ${r(y + h)} H ${r(x)} V ${r(y + rr)} Q ${r(x)} ${r(y)} ${r(x + rr)} ${r(y)} Z" fill="${fill}"/>`;
}

function allocateWidths(natural, total, minW) {
  const n = natural.length;
  const floor = Math.min(minW, total / n);
  let widths = natural.map((w) => Math.max(floor, w));
  const sum = widths.reduce((a, b) => a + b, 0);
  if (sum <= total) {
    const weightSum = sum || 1;
    widths = widths.map((w) => w + ((total - sum) * w) / weightSum);
  } else {
    const excess = sum - total;
    const flexible = widths.reduce((a, w) => a + Math.max(0, w - floor), 0);
    widths = flexible > 0
      ? widths.map((w) => floor + (w - floor) * Math.max(0, (flexible - excess) / flexible))
      : widths.map(() => total / n);
  }
  const drift = total - widths.reduce((a, b) => a + b, 0);
  widths[n - 1] += drift;
  return widths;
}

function clampNum(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function fmtNum(n, decimals = 2) {
  const f = 10 ** decimals;
  const v = Math.round(Number(n) * f) / f;
  return String(Object.is(v, -0) ? 0 : v);
}

function niceStep(raw) {
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nf * pow;
}

function rotatedText(x, y, str, o = {}) {
  const { size = 11.5, fill = '#fff', weight = 600 } = o;
  return `<text x="${r(x)}" y="${r(y)}" transform="rotate(-90 ${r(x)} ${r(y)})" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="middle">${esc(str)}</text>`;
}

/* ---------------- cards: stat tiles ---------------- */
function drawCards(c) {
  const { spec, T } = c;
  const items = Array.isArray(spec.items) ? spec.items : [];
  if (!items.length) return;
  const n = items.length;
  let cols = Number(spec.columns) || (n === 1 ? 1 : n === 2 ? 2 : n === 3 || n === 6 ? 3 : 2);
  cols = Math.max(1, Math.min(4, Math.round(cols), n));
  const gap = 14;
  const cardW = (c.cw - gap * (cols - 1)) / cols;
  const pad = 18;
  const innerW = cardW - pad * 2;
  const rows = Math.ceil(n / cols);
  for (let row = 0; row < rows; row++) {
    const rowItems = [];
    for (let col = 0; col < cols; col++) {
      const it = items[row * cols + col];
      if (!it) continue;
      const label = wrapText(String(it.label ?? ''), innerW, 13, 500, 2);
      const rawV = String(it.value ?? '');
      const vsize = measureText(rawV, 32, 700) > innerW || rawV.length > 16 ? 25 : 32;
      const valueLines = wrapText(rawV, innerW, vsize, 700, 2);
      const hint = it.hint ? wrapText(String(it.hint), innerW, 12.5, 400, 2) : [];
      const h = pad + label.length * 17 + 8 + valueLines.length * (vsize * 1.18) + (hint.length ? 4 + hint.length * 16 + 2 : 0) + pad - 2;
      rowItems.push({ it, label, valueLines, hint, vsize, h });
    }
    const rowH = Math.max(...rowItems.map((x) => x.h), 0);
    let col = 0;
    for (const ri of rowItems) {
      const x = c.x0 + col * (cardW + gap);
      c.add(card(c, x, c.y, cardW, rowH, { rx: 12 }));
      let ty = c.y + pad;
      for (const line of ri.label) {
        c.add(text(x + pad, ty + 12, line, { size: 13, fill: T.muted, weight: 500 }));
        ty += 17;
      }
      ty += 8;
      const toneName = normTone(ri.it.tone);
      const vfill = ri.it.tone && toneName !== 'neutral' ? T.tones[toneName].fg : T.strong;
      for (const line of ri.valueLines) {
        c.add(text(x + pad, ty + ri.vsize * 0.86, line, { size: ri.vsize, fill: vfill, weight: 700 }));
        ty += ri.vsize * 1.18;
      }
      if (ri.hint.length) {
        ty += 4;
        for (const line of ri.hint) {
          c.add(text(x + pad, ty + 11, line, { size: 12.5, fill: T.muted }));
          ty += 16;
        }
      }
      col++;
    }
    c.y += rowH + gap;
  }
  c.y += 14 - gap;
  c.y += 16;
}

/* ---------------- checklist: status list ---------------- */
function drawChecklist(c) {
  const { spec, T } = c;
  const items = Array.isArray(spec.items) ? spec.items : [];
  if (!items.length) return;
  const padX = 22, padY = 18;
  const iconCX = c.x0 + padX + 10;
  const textX = c.x0 + padX + 34;
  const textW = c.cw - padX * 2 - 34;
  const rows = items.map((it) => {
    const label = wrapText(String(it.label ?? ''), textW, 15, 650, 3);
    const detail = it.detail ? wrapText(String(it.detail), textW, 13, 400, 2) : [];
    const h = label.length * 20 + (detail.length ? detail.length * 17 + 3 : 0) + 14;
    return { it, label, detail, h };
  });
  const progress = spec.progress || null;
  const footer = spec.footer || null;
  const pLines = progress && progress.label ? wrapText(String(progress.label), c.cw - padX * 2, 12.5, 400, 2) : [];
  const progH = progress ? 12 + 6 + (pLines.length ? 8 + pLines.length * 16 : 0) + 8 : 0;
  const footH = footer ? 50 : 0;
  const cardH = padY + rows.reduce((a, x) => a + x.h, 0) + progH + footH + 2;
  c.add(card(c, c.x0, c.y, c.cw, cardH));
  let y = c.y + padY;
  for (const row of rows) {
    c.add(statusIcon(row.it.status || 'pending', iconCX, y + 10, T));
    let ty = y;
    for (const line of row.label) {
      c.add(text(textX, ty + 14.5, line, { size: 15, fill: T.strong, weight: 650 }));
      ty += 20;
    }
    if (row.detail.length) {
      ty += 2;
      for (const line of row.detail) {
        c.add(text(textX, ty + 12.5, line, { size: 13, fill: T.muted }));
        ty += 17;
      }
    }
    y += row.h;
  }
  if (progress) {
    const pct = progress.value != null ? Math.max(0, Math.min(1, Number(progress.value))) : null;
    const barW = c.cw - padX * 2;
    const bx = c.x0 + padX;
    let py = y + 8;
    if (pct != null) {
      const toneName = normTone(progress.tone || 'success');
      c.add(`<rect x="${r(bx)}" y="${r(py)}" width="${r(barW)}" height="6" rx="3" fill="${T.track}"/>`);
      if (pct > 0) c.add(`<rect x="${r(bx)}" y="${r(py)}" width="${r(Math.max(6, barW * pct))}" height="6" rx="3" fill="${T.tones[toneName].solid}"/>`);
      py += 6;
    }
    if (pLines.length) {
      py += 8;
      for (const line of pLines) {
        c.add(text(bx, py + 12, line, { size: 12.5, fill: T.muted }));
        py += 16;
      }
    }
  }
  if (footer) {
    const fy = c.y + cardH - footH;
    c.add(`<line x1="${r(c.x0 + padX)}" y1="${r(fy)}" x2="${r(c.x0 + c.cw - padX)}" y2="${r(fy)}" stroke="${T.border}" stroke-width="1"/>`);
    const midY = fy + footH / 2;
    const badgeObj = footer.badge ? badge(c.x0 + c.cw - padX, midY, String(footer.badge), footer.tone || 'warning', T) : null;
    if (footer.left) {
      const avail = c.cw - padX * 2 - (badgeObj ? badgeObj.w + 14 : 0);
      const left = fitText(footer.left, Math.max(40, avail), 16, 700);
      c.add(text(c.x0 + padX, midY + 5.5, left, { size: 16, fill: T.strong, weight: 700 }));
    }
    if (badgeObj) c.add(badgeObj.svg);
  }
  c.y += cardH + 16;
}

/* ---------------- hero: big metric card ---------------- */
function drawHero(c) {
  const { spec, T } = c;
  const pad = 24;
  const innerW = c.cw - pad * 2;
  const heading = spec.heading ? wrapText(String(spec.heading), innerW, 16, 700, 2) : [];
  const value = String(spec.value ?? '');
  const vsize = measureText(value, 44, 700) > innerW || value.length > 14 ? 35 : 44;
  const valueLines = wrapText(value, innerW, vsize, 700, 2);
  const label = spec.label ? wrapText(String(spec.label), innerW, 13.5, 400, 2) : [];
  const progress = spec.progress != null && isFinite(Number(spec.progress)) ? Math.max(0, Math.min(1, Number(spec.progress))) : null;
  const halfW = Math.max(40, (innerW - 16) / 2);
  const left = spec.progressLeft ? fitText(spec.progressLeft, halfW, 12) : '';
  const right = spec.progressRight ? fitText(spec.progressRight, halfW, 12) : '';
  const footnote = spec.footnote ? wrapText(String(spec.footnote), innerW, 12.5, 400, 3) : [];
  const tones = normTone(spec.tone || 'success');
  const h = pad + heading.length * 22 + (heading.length ? 6 : 0) + valueLines.length * (vsize * 1.1) +
    (label.length ? label.length * 18 + 2 : 0) + (progress != null ? 26 : 0) + (left || right ? 22 : 0) +
    (footnote.length ? footnote.length * 17 + 6 : 0) + pad - 4;
  c.add(card(c, c.x0, c.y, c.cw, h));
  let ty = c.y + pad;
  for (const line of heading) {
    c.add(text(c.x0 + pad, ty + 16, line, { size: 16, fill: T.strong, weight: 700 }));
    ty += 22;
  }
  if (heading.length) ty += 6;
  for (const line of valueLines) {
    c.add(text(c.x0 + pad, ty + vsize * 0.86, line, { size: vsize, fill: T.strong, weight: 700 }));
    ty += vsize * 1.1;
  }
  if (label.length) {
    ty += 2;
    for (const line of label) {
      c.add(text(c.x0 + pad, ty + 13, line, { size: 13.5, fill: T.muted }));
      ty += 18;
    }
  }
  if (progress != null) {
    ty += 12;
    c.add(`<rect x="${r(c.x0 + pad)}" y="${r(ty)}" width="${r(innerW)}" height="7" rx="3.5" fill="${T.track}"/>`);
    if (progress > 0) c.add(`<rect x="${r(c.x0 + pad)}" y="${r(ty)}" width="${r(Math.max(7, innerW * progress))}" height="7" rx="3.5" fill="${T.tones[tones].solid}"/>`);
    ty += 22;
  }
  if (left || right) {
    if (left) c.add(text(c.x0 + pad, ty, left, { size: 12, fill: T.muted }));
    if (right) c.add(text(c.x0 + c.cw - pad, ty, right, { size: 12, fill: T.muted, anchor: 'end' }));
    ty += 20;
  }
  if (footnote.length) {
    ty += 2;
    for (const line of footnote) {
      c.add(text(c.x0 + pad, ty + 11, line, { size: 12.5, fill: T.muted }));
      ty += 17;
    }
  }
  c.y += h + 16;
}

/* ---------------- bars: horizontal bars ---------------- */
function drawBars(c) {
  const { spec, T } = c;
  const items = Array.isArray(spec.items) ? spec.items : [];
  if (!items.length) return;
  const max = Number(spec.max) > 0 ? Number(spec.max) : Math.max(1, ...items.map((i) => Number(i.value) || 0));
  const unit = spec.unit ? String(spec.unit) : '';
  const carded = spec.card === true;
  const pad = carded ? 22 : 0;
  const bx = c.x0 + pad;
  const bw = c.cw - pad * 2;
  const labelW = bw - 86;
  const rows = items.map((it) => {
    const label = wrapText(String(it.label ?? ''), labelW, 14, 600, 2);
    const hint = it.hint ? wrapText(String(it.hint), bw, 12, 400, 1) : [];
    const h = label.length * 20 + (hint.length ? 16 : 0) + 12 + 8 + 16;
    return { it, label, hint, h };
  });
  const contentH = rows.reduce((a, x) => a + x.h, 0) - 16;
  const cardH = contentH + pad * 2;
  if (carded) c.add(card(c, c.x0, c.y, c.cw, cardH, { rx: 12 }));
  let y = c.y + pad;
  for (const row of rows) {
    const firstY = y;
    let ty = y;
    for (const line of row.label) {
      c.add(text(bx, ty + 14, line, { size: 14, fill: T.strong, weight: 600 }));
      ty += 20;
    }
    const valueText = row.it.text || (row.it.value != null ? `${row.it.value}${unit}` : '');
    const vTone = normTone(row.it.tone);
    const vFill = row.it.tone && vTone !== 'neutral' ? T.tones[vTone].fg : T.strong;
    if (valueText) c.add(text(bx + bw, firstY + 14, valueText, { size: 14, fill: vFill, weight: 700, anchor: 'end' }));
    if (row.hint.length) {
      for (const line of row.hint) {
        c.add(text(bx, ty + 11, line, { size: 12, fill: T.muted }));
        ty += 16;
      }
    }
    ty += 10;
    const val = Number(row.it.value) || 0;
    const frac = Math.max(0, Math.min(1, max > 0 ? val / max : 0));
    c.add(`<rect x="${r(bx)}" y="${r(ty)}" width="${r(bw)}" height="8" rx="4" fill="${T.track}"/>`);
    if (frac > 0) {
      const barTone = vTone === 'neutral' ? 'info' : vTone;
      c.add(`<rect x="${r(bx)}" y="${r(ty)}" width="${r(Math.max(8, bw * frac))}" height="8" rx="4" fill="${T.tones[barTone].solid}"/>`);
    }
    ty += 8 + 16;
    y = ty;
  }
  c.y += cardH + 16;
}

/* ---------------- timeline: vertical events ---------------- */
function drawTimeline(c) {
  const { spec, T } = c;
  const items = Array.isArray(spec.items) ? spec.items : [];
  if (!items.length) return;
  const railX = c.x0 + 11;
  const textX = c.x0 + 36;
  const textW = c.cw - 36;
  const rows = items.map((it) => {
    const date = it.date ? wrapText(String(it.date), textW, 12, 500, 2) : [];
    const title = wrapText(String(it.title ?? ''), textW, 15, 650, 2);
    const detail = it.detail ? wrapText(String(it.detail), textW, 13, 400, 3) : [];
    const h = (date.length ? date.length * 15 + 2 : 0) + title.length * 20 + (detail.length ? detail.length * 17 + 2 : 0) + 16;
    return { it, date, title, detail, h };
  });
  const totalH = rows.reduce((a, x) => a + x.h, 0) - 16;
  const firstCy = c.y + 10;
  const lastCy = c.y + Math.max(10, totalH - 6);
  c.add(`<line x1="${r(railX)}" y1="${r(firstCy)}" x2="${r(railX)}" y2="${r(lastCy)}" stroke="${T.borderStrong}" stroke-width="2" stroke-linecap="round"/>`);
  let y = c.y;
  for (const row of rows) {
    const sName = normStatus(row.it.status || 'pending');
    const fill = sName === 'done' ? T.tones.success.solid : sName === 'active' ? T.tones.warning.solid : sName === 'error' ? T.tones.danger.solid : sName === 'info' ? T.tones.info.solid : T.borderStrong;
    c.add(`<circle cx="${r(railX)}" cy="${r(y + 10)}" r="5" fill="${fill}" stroke="${T.bg}" stroke-width="2"/>`);
    let ty = y;
    if (row.date.length) {
      for (const line of row.date) {
        c.add(text(textX, ty + 11, line, { size: 12, fill: T.muted, weight: 500 }));
        ty += 15;
      }
      ty += 2;
    }
    for (const line of row.title) {
      c.add(text(textX, ty + 14.5, line, { size: 15, fill: T.strong, weight: 650 }));
      ty += 20;
    }
    if (row.detail.length) {
      ty += 2;
      for (const line of row.detail) {
        c.add(text(textX, ty + 12.5, line, { size: 13, fill: T.muted }));
        ty += 17;
      }
    }
    y += row.h;
  }
  c.y += totalH + 16;
}

/* ---------------- flow: nodes and edges ---------------- */
function drawFlow(c) {
  const { spec, T } = c;
  const raw = Array.isArray(spec.nodes) ? spec.nodes : (Array.isArray(spec.items) ? spec.items : []);
  if (!raw.length) return;
  const nodes = raw.map((n, i) => {
    const obj = typeof n === 'string' ? { label: n } : n;
    return { id: String(obj.id ?? (i + 1)), label: String(obj.label ?? ''), detail: obj.detail ? String(obj.detail) : '', tone: obj.tone || null, status: obj.status || null };
  });
  const idOf = (ref) => {
    const s = String(ref);
    return nodes.find((n) => n.id === s) || nodes.find((n) => n.label === s) || nodes[Number(s) - 1] || null;
  };
  let edgesRaw = Array.isArray(spec.edges) ? spec.edges.slice() : [];
  if (!edgesRaw.length && nodes.length > 1) {
    for (let i = 0; i < nodes.length - 1; i++) edgesRaw.push({ from: nodes[i].id, to: nodes[i + 1].id });
  }
  const edges = [];
  for (const e of edgesRaw) {
    const a = idOf(e.from), b = idOf(e.to);
    if (a && b && a !== b) edges.push({ a, b, label: e.label ? String(e.label) : '' });
  }
  const level = new Map(nodes.map((n) => [n.id, 0]));
  for (let iter = 0; iter < nodes.length; iter++) {
    let changed = false;
    for (const e of edges) {
      const cand = Math.min(nodes.length - 1, (level.get(e.a.id) ?? 0) + 1);
      if (cand > (level.get(e.b.id) ?? 0)) { level.set(e.b.id, cand); changed = true; }
    }
    if (!changed) break;
  }
  const requestedDir = spec.direction === 'vertical' ? 'vertical' : (spec.direction === 'horizontal' ? 'horizontal' : (nodes.length > 4 ? 'vertical' : 'horizontal'));
  const nLevels = Math.max(...nodes.map((n) => level.get(n.id) ?? 0)) + 1;
  const gapX = nLevels <= 4 ? 64 : 44;
  const colW = (c.cw - gapX * (nLevels - 1)) / nLevels;
  // A long chain has no room for horizontal boxes: fall back to a vertical stack.
  const dir = requestedDir === 'horizontal' && colW < 96 ? 'vertical' : requestedDir;

  if (dir === 'horizontal') {
    const gapY = 14;
    for (const n of nodes) {
      n._label = wrapText(n.label, Math.max(20, colW - 26), 13.5, 600, 4);
      n._detail = n.detail ? wrapText(n.detail, Math.max(20, colW - 26), 12, 400, 3) : [];
      n._h = 14 + n._label.length * 18 + (n._detail.length ? n._detail.length * 16 + 4 : 0) + 14;
    }
    const byLevel = Array.from({ length: nLevels }, () => []);
    for (const n of nodes) byLevel[level.get(n.id) ?? 0].push(n);
    const colH = byLevel.map((list) => list.reduce((a, n) => a + n._h, 0) + Math.max(0, list.length - 1) * gapY);
    const maxColH = Math.max(...colH, 0);
    const top = c.y;
    const boxes = new Map();
    for (let l = 0; l < nLevels; l++) {
      const x = c.x0 + l * (colW + gapX);
      let y = top + (maxColH - colH[l]) / 2;
      for (const n of byLevel[l]) {
        boxes.set(n.id, { x, y, w: colW, h: n._h });
        y += n._h + gapY;
      }
    }
    for (const e of edges) {
      const A = boxes.get(e.a.id), B = boxes.get(e.b.id);
      if (!A || !B) continue;
      const sx = A.x + A.w, sy = A.y + A.h / 2;
      const tx = B.x, ty = B.y + B.h / 2;
      const dx = Math.max(18, (tx - sx) * 0.5);
      c.add(`<path d="M ${r(sx)} ${r(sy)} C ${r(sx + dx)} ${r(sy)}, ${r(tx - dx)} ${r(ty)}, ${r(tx)} ${r(ty)}" fill="none" stroke="${T.line}" stroke-width="1.6" marker-end="url(#arrow)"/>`);
      if (e.label) pill(c, sx + (tx - sx) / 2, (sy + ty) / 2 - 2, e.label, T, 10.5, gapX - 10);
    }
    for (const n of nodes) {
      const b = boxes.get(n.id);
      if (!b) continue;
      const t = T.tones[normTone(n.tone || n.status)];
      const stroke = n.tone || n.status ? t.border : T.borderStrong;
      c.add(card(c, b.x, b.y, b.w, b.h, { rx: 12, stroke, fill: T.card }));
      if (n.tone || n.status) c.add(`<rect x="${r(b.x)}" y="${r(b.y + 12)}" width="3" height="${r(b.h - 24)}" rx="1.5" fill="${t.solid}"/>`);
      let ty = b.y + 14;
      for (const line of n._label) {
        c.add(text(b.x + 14, ty + 13, line, { size: 13.5, fill: T.strong, weight: 600 }));
        ty += 18;
      }
      if (n._detail.length) {
        ty += 4;
        for (const line of n._detail) {
          c.add(text(b.x + 14, ty + 11, line, { size: 12, fill: T.muted }));
          ty += 16;
        }
      }
    }
    c.y = top + maxColH + 16;
  } else {
    const nodeW = Math.min(c.cw, 560);
    const x = c.x0 + (c.cw - nodeW) / 2;
    const gapV = 26;
    const boxes = new Map();
    let y = c.y;
    for (const n of nodes) {
      n._label = wrapText(n.label, nodeW - 32, 13.5, 600, 3);
      n._detail = n.detail ? wrapText(n.detail, nodeW - 32, 12, 400, 2) : [];
      n._h = 14 + n._label.length * 18 + (n._detail.length ? n._detail.length * 16 + 4 : 0) + 14;
      boxes.set(n.id, { x, y, w: nodeW, h: n._h });
      y += n._h + gapV;
    }
    for (const e of edges) {
      const A = boxes.get(e.a.id), B = boxes.get(e.b.id);
      if (!A || !B) continue;
      const sx = A.x + A.w / 2, sy = A.y + A.h;
      const tx = B.x + B.w / 2, ty = B.y;
      if (ty >= sy - 1) {
        c.add(`<path d="M ${r(sx)} ${r(sy)} L ${r(tx)} ${r(ty)}" fill="none" stroke="${T.line}" stroke-width="1.6" marker-end="url(#arrow)"/>`);
        if (e.label) pill(c, sx + (tx - sx) / 2 + 4, (sy + ty) / 2, e.label, T, 10.5, nodeW - 32);
      } else {
        const sideX = Math.min(c.x0 + c.cw - 4, Math.max(A.x + A.w, B.x + B.w) + 16);
        c.add(`<path d="M ${r(A.x + A.w)} ${r(A.y + A.h / 2)} C ${r(sideX + 14)} ${r(A.y + A.h / 2)}, ${r(sideX + 14)} ${r(B.y + B.h / 2)}, ${r(B.x + B.w)} ${r(B.y + B.h / 2)}" fill="none" stroke="${T.line}" stroke-width="1.5" marker-end="url(#arrow)"/>`);
        const sideMax = Math.max(80, Math.min(nodeW - 32, 2 * (c.x0 + c.cw - sideX)));
        const sideLabelX = Math.min(sideX, c.x0 + c.cw - sideMax / 2 - 4);
        if (e.label) pill(c, sideLabelX, (A.y + B.y) / 2, e.label, T, 10.5, sideMax);
      }
    }
    for (const n of nodes) {
      const b = boxes.get(n.id);
      const t = T.tones[normTone(n.tone || n.status)];
      const stroke = n.tone || n.status ? t.border : T.borderStrong;
      c.add(card(c, b.x, b.y, b.w, b.h, { rx: 12, stroke, fill: T.card }));
      if (n.tone || n.status) c.add(`<rect x="${r(b.x)}" y="${r(b.y + 12)}" width="3" height="${r(b.h - 24)}" rx="1.5" fill="${t.solid}"/>`);
      let ty = b.y + 14;
      for (const line of n._label) {
        c.add(text(b.x + 16, ty + 13, line, { size: 13.5, fill: T.strong, weight: 600 }));
        ty += 18;
      }
      if (n._detail.length) {
        ty += 4;
        for (const line of n._detail) {
          c.add(text(b.x + 16, ty + 11, line, { size: 12, fill: T.muted }));
          ty += 16;
        }
      }
    }
    c.y = y - gapV + 16;
  }
}

/* ---------------- architecture: columns with item cards + links ---------------- */
function drawArchitecture(c) {
  const { spec, T } = c;
  const columns = Array.isArray(spec.columns) ? spec.columns : [];
  if (!columns.length) return;
  const n = columns.length;
  const links = Array.isArray(spec.links) ? spec.links : [];
  let maxLabelW = 0;
  for (const l of links) {
    if (l && l.label) maxLabelW = Math.max(maxLabelW, measureText(String(l.label), 10.5, 500));
  }
  // Cross-column link labels sit in the gap between columns: widen the gap to
  // fit them (bounded so columns stay readable), and let long labels wrap.
  const maxGap = n > 1 ? Math.max(22, (c.cw - n * 110) / (n - 1)) : 22;
  const gap = Math.max(22, Math.min(120, maxGap, Math.ceil(maxLabelW) + 18));
  const colW = (c.cw - gap * (n - 1)) / n;
  const layout = columns.map((col, ci) => {
    const items = (Array.isArray(col.items) ? col.items : []).map((it, ii) => {
      const obj = typeof it === 'string' ? { label: it } : it;
      const id = String(obj.id ?? obj.label ?? `${ci}-${ii}`);
      const label = wrapText(String(obj.label ?? ''), colW - 48, 13, 600, 3);
      const detail = obj.detail ? wrapText(String(obj.detail), colW - 48, 11.5, 400, 2) : [];
      const status = obj.status || obj.tone || null;
      const h = 12 + label.length * 17 + (detail.length ? detail.length * 15 + 3 : 0) + 12;
      return { id, label, detail, status, h };
    });
    const headerLines = wrapText(String(col.title ?? ''), colW - 24, 12.5, 700, 2);
    const contentH = items.reduce((a, it) => a + it.h, 0) + Math.max(0, items.length - 1) * 8;
    const h = 16 + headerLines.length * 16 + 12 + contentH + 14;
    return { col, items, headerLines, h, x: c.x0 + ci * (colW + gap) };
  });
  const colH = Math.max(...layout.map((L) => L.h), 0);
  const all = [];
  for (const L of layout) {
    const t = T.tones[normTone(L.col.tone || 'neutral')];
    c.add(`<rect x="${r(L.x)}" y="${r(c.y)}" width="${r(colW)}" height="${r(colH)}" rx="14" fill="${T.card}" stroke="${T.border}" stroke-width="1" filter="url(#cardShadow)"/>`);
    let ty = c.y + 16;
    for (const line of L.headerLines) {
      c.add(text(L.x + 12, ty + 12, line, { size: 12.5, fill: L.col.tone ? t.fg : T.muted, weight: 700, ls: '0.02em' }));
      ty += 16;
    }
    ty += 12;
    L.itemBoxes = [];
    for (const it of L.items) {
      const box = { x: L.x + 12, y: ty, w: colW - 24, h: it.h };
      L.itemBoxes.push({ it, box });
      all.push({ id: it.id, label: it.label.join(' '), ...box });
      const st = T.tones[normTone(it.status)];
      const stroke = it.status ? st.border : T.borderStrong;
      c.add(`<rect x="${r(box.x)}" y="${r(box.y)}" width="${r(box.w)}" height="${r(box.h)}" rx="10" fill="${T.cardAlt}" stroke="${stroke}" stroke-width="1"/>`);
      let ly = box.y + 12;
      for (const line of it.label) {
        c.add(text(box.x + 12, ly + 12, line, { size: 13, fill: T.strong, weight: 600 }));
        ly += 17;
      }
      if (it.detail.length) {
        ly += 3;
        for (const line of it.detail) {
          c.add(text(box.x + 12, ly + 10, line, { size: 11.5, fill: T.muted }));
          ly += 15;
        }
      }
      ty += it.h + 8;
    }
  }
  const find = (ref) => {
    const s = String(ref);
    const low = s.toLowerCase();
    return all.find((x) => x.id === s) || all.find((x) => x.label === s) || all.find((x) => x.id.toLowerCase() === low) || null;
  };
  for (const l of links) {
    const A = find(l.from), B = find(l.to);
    if (!A || !B || A === B) continue;
    const sameCol = Math.abs(A.x - B.x) < 2;
    if (sameCol) {
      const cx = A.x + A.w / 2;
      const down = B.y >= A.y;
      const sy = down ? A.y + A.h : A.y;
      const ty = down ? B.y : B.y + B.h;
      c.add(`<path d="M ${r(cx)} ${r(sy)} L ${r(cx)} ${r(ty)}" fill="none" stroke="${T.line}" stroke-width="1.5" marker-end="url(#arrow)"/>`);
      if (l.label) pill(c, cx, (sy + ty) / 2, l.label, T, 10.5, A.w - 12);
    } else {
      const forward = B.x > A.x;
      const sx = forward ? A.x + A.w : A.x;
      const tx = forward ? B.x : B.x + B.w;
      const sy = A.y + A.h / 2, ty = B.y + B.h / 2;
      const laneX = forward ? A.x + A.w + 12 + gap / 2 : A.x - 12 - gap / 2;
      c.add(`<path d="M ${r(sx)} ${r(sy)} L ${r(laneX)} ${r(sy)} L ${r(laneX)} ${r(ty)} L ${r(tx)} ${r(ty)}" fill="none" stroke="${T.line}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#arrow)" opacity="0.9"/>`);
      if (l.label) pill(c, laneX, (sy + ty) / 2, l.label, T, 10.5, gap - 4);
    }
  }
  c.y += colH + 16;
}

/* ---------------- compare: option cards ---------------- */
function drawCompare(c) {
  const { spec, T } = c;
  const options = Array.isArray(spec.options) ? spec.options : [];
  if (!options.length) return;
  const n = options.length;
  let cols = Number(spec.columns) || (n <= 3 ? n : 2);
  cols = Math.max(1, Math.min(3, Math.round(cols), n));
  const gap = 14;
  const cardW = (c.cw - gap * (cols - 1)) / cols;
  const pad = 16;
  const innerW = cardW - pad * 2;
  const rows = Math.ceil(n / cols);
  for (let row = 0; row < rows; row++) {
    const rowOpts = [];
    for (let col = 0; col < cols; col++) {
      const opt = options[row * cols + col];
      if (!opt) continue;
      const titleLines = wrapText(String(opt.title ?? ''), innerW, 15.5, 700, 2);
      const sub = opt.subtitle ? wrapText(String(opt.subtitle), innerW, 12, 400, 2) : [];
      const points = (Array.isArray(opt.points) ? opt.points : []).map((p) => {
        const obj = typeof p === 'string' ? { text: p } : p;
        const mark = obj.mark || opt.mark || 'neutral';
        const lines = wrapText(String(obj.text ?? ''), innerW - 22, 13, 400, 4);
        return { mark, lines, h: lines.length * 18 + 8 };
      });
      const h = pad + titleLines.length * 20 + (sub.length ? sub.length * 16 + 2 : 0) + 8 + points.reduce((a, p) => a + p.h, 0) + pad - 8;
      rowOpts.push({ opt, titleLines, sub, points, h });
    }
    const rowH = Math.max(...rowOpts.map((o) => o.h), 0);
    let col = 0;
    for (const ro of rowOpts) {
      const x = c.x0 + col * (cardW + gap);
      const toneName = normTone(ro.opt.tone);
      const t = T.tones[toneName];
      c.add(card(c, x, c.y, cardW, rowH));
      if (ro.opt.tone && toneName !== 'neutral') c.add(`<rect x="${r(x + 16)}" y="${r(c.y)}" width="${r(cardW - 32)}" height="3" rx="1.5" fill="${t.solid}"/>`);
      let ty = c.y + pad;
      const titleFill = ro.opt.tone && toneName !== 'neutral' ? t.fg : T.strong;
      for (const line of ro.titleLines) {
        c.add(text(x + pad, ty + 15, line, { size: 15.5, fill: titleFill, weight: 700 }));
        ty += 20;
      }
      if (ro.sub.length) {
        ty += 2;
        for (const line of ro.sub) {
          c.add(text(x + pad, ty + 12, line, { size: 12, fill: T.muted }));
          ty += 16;
        }
      }
      ty += 8;
      for (const pt of ro.points) {
        c.add(pointIcon(pt.mark, x + pad + 7, ty + 8, T));
        for (const line of pt.lines) {
          c.add(text(x + pad + 22, ty + 12, line, { size: 13, fill: T.text }));
          ty += 18;
        }
        ty += 8;
      }
      col++;
    }
    c.y += rowH + gap;
  }
  c.y += 16 - gap;
  c.y += 16;
}

/* ---------------- table: data grid ---------------- */
function drawTable(c) {
  const { spec, T } = c;
  const cols = spec.columns || [];
  const rows = spec.rows || [];
  if (!cols.length || !rows.length) return;
  const padX = 12;
  const minW = cols.length >= 5 ? 80 : 92;
  const size = 13.5;
  const headSize = 12.5;
  const natural = cols.map((col, ci) => {
    let w = measureText(col.label, headSize, 700) + padX * 2;
    for (const row of rows) {
      const cell = row.cells[ci];
      let cw = 0;
      if (cell.text) cw += measureText(cell.text, size, ci === 0 ? 600 : 400);
      if (cell.mark) cw += cell.text ? 22 : 14;
      w = Math.max(w, cw + padX * 2);
    }
    return clampNum(Math.ceil(w), minW, 360);
  });
  const widths = allocateWidths(natural, c.cw, minW);
  const headerLayout = cols.map((col, ci) => ({
    lines: wrapText(col.label, Math.max(20, widths[ci] - padX * 2), headSize, 700, 2),
  }));
  const headH = 20 + Math.max(1, ...headerLayout.map((h) => h.lines.length)) * 16;
  const rowsLayout = rows.map((row) => {
    const cells = row.cells.map((cell, ci) => {
      const reserve = cell.mark ? (cell.text ? 22 : 10) : 0;
      const maxW = Math.max(20, widths[ci] - padX * 2 - reserve);
      const weight = ci === 0 ? 600 : 400;
      const lines = cell.text ? wrapText(cell.text, maxW, size, weight, 4) : [];
      return { cell, lines, weight, maxLineW: lines.reduce((a, l) => Math.max(a, measureText(l, size, weight)), 0) };
    });
    const maxLines = Math.max(1, ...cells.map((cl) => Math.max(cl.lines.length, cl.cell.mark ? 1 : 0)));
    return { cells, h: 24 + maxLines * 19 };
  });
  const tableH = headH + rowsLayout.reduce((a, row) => a + row.h, 0);
  c.add(card(c, c.x0, c.y, c.cw, tableH, { rx: 14 }));
  c.add(topRoundedRect(c.x0, c.y, c.cw, headH, 14, T.cardAlt));
  c.add(`<line x1="${r(c.x0)}" y1="${r(c.y + headH)}" x2="${r(c.x0 + c.cw)}" y2="${r(c.y + headH)}" stroke="${T.border}" stroke-width="1"/>`);
  let x = c.x0;
  cols.forEach((col, ci) => {
    const cx0 = x;
    const align = col.align;
    const tx = align === 'right' ? cx0 + widths[ci] - padX : align === 'center' ? cx0 + widths[ci] / 2 : cx0 + padX;
    const anchor = align === 'right' ? 'end' : align === 'center' ? 'middle' : 'start';
    const toneName = col.tone ? normTone(col.tone) : 'neutral';
    const fill = col.tone && toneName !== 'neutral' ? T.tones[toneName].fg : T.muted;
    let ty = c.y + 10;
    for (const line of headerLayout[ci].lines) {
      c.add(text(tx, ty + 12, line, { size: headSize, fill, weight: 700, anchor }));
      ty += 16;
    }
    x += widths[ci];
  });
  let rowY = c.y + headH;
  rowsLayout.forEach((row, ri) => {
    let cx0 = c.x0;
    row.cells.forEach((cl, ci) => {
      const align = cols[ci].align;
      const left = cx0 + padX;
      const right = cx0 + widths[ci] - padX;
      const center = cx0 + widths[ci] / 2;
      const cell = cl.cell;
      const toneName = cell.tone ? normTone(cell.tone) : 'neutral';
      const fill = cell.tone && toneName !== 'neutral' ? T.tones[toneName].fg : (ci === 0 ? T.strong : T.text);
      const iconY = rowY + 12 + 9.5;
      let tx;
      let anchor = 'start';
      if (cell.mark && cell.text) {
        if (align === 'center') {
          const groupW = 16 + cl.maxLineW;
          const gx = center - groupW / 2;
          c.add(pointIcon(cell.mark, gx + 7, iconY, T));
          tx = gx + 22;
        } else if (align === 'right') {
          c.add(pointIcon(cell.mark, right - cl.maxLineW - 15, iconY, T));
          tx = right;
          anchor = 'end';
        } else {
          c.add(pointIcon(cell.mark, left + 7, iconY, T));
          tx = left + 22;
        }
      } else if (cell.mark) {
        const ix = align === 'center' ? center : align === 'right' ? right - 7 : left + 7;
        c.add(pointIcon(cell.mark, ix, iconY, T));
        tx = ix;
      } else {
        tx = align === 'right' ? right : align === 'center' ? center : left;
        anchor = align === 'right' ? 'end' : align === 'center' ? 'middle' : 'start';
      }
      if (cell.text) {
        let ty = rowY + 12;
        for (const line of cl.lines) {
          c.add(text(tx, ty + 14, line, { size, fill, weight: cl.weight, anchor }));
          ty += 19;
        }
      }
      cx0 += widths[ci];
    });
    rowY += row.h;
    if (ri < rowsLayout.length - 1) {
      c.add(`<line x1="${r(c.x0 + padX)}" y1="${r(rowY)}" x2="${r(c.x0 + c.cw - padX)}" y2="${r(rowY)}" stroke="${T.border}" stroke-width="1" opacity="0.75"/>`);
    }
  });
  c.y += tableH + 16;
}

/* ---------------- quadrant: 2x2 decision matrix ---------------- */
function drawQuadrant(c) {
  const { spec, T } = c;
  const qs = spec.quadrants || [];
  if (qs.length !== 4) return;
  const xa = spec.xAxis || {};
  const ya = spec.yAxis || {};
  const hasX = Boolean(xa.left || xa.right);
  const hasY = Boolean(ya.top || ya.bottom);
  const leftPad = hasY ? 36 : 0;
  const gridX = c.x0 + leftPad;
  const gridW = c.cw - leftPad;
  const gap = 14;
  const colW = (gridW - gap) / 2;
  const cells = qs.map((q) => {
    const title = wrapText(q.title, colW - 32, 15.5, 700, 2);
    const detail = q.detail ? wrapText(q.detail, colW - 32, 12.5, 400, 2) : [];
    const points = (q.points || []).map((p) => wrapText(String(p), colW - 46, 12.5, 400, 2));
    const pointH = points.reduce((a, lines) => a + lines.length * 16 + 2, 0);
    const h = 14 + title.length * 20 + (detail.length ? detail.length * 17 + 4 : 0) + (points.length ? 6 + pointH : 0) + 14;
    return { q, title, detail, points, h };
  });
  const row1H = Math.max(cells[0].h, cells[1].h);
  const row2H = Math.max(cells[2].h, cells[3].h);
  const gridTop = c.y;
  const gridBottom = gridTop + row1H + gap + row2H;
  cells.forEach((cell, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = gridX + col * (colW + gap);
    const y = gridTop + (row === 0 ? 0 : row1H + gap);
    const h = row === 0 ? row1H : row2H;
    const toneName = cell.q.tone ? normTone(cell.q.tone) : 'neutral';
    const hasTone = Boolean(cell.q.tone) && toneName !== 'neutral';
    const t = T.tones[toneName];
    c.add(card(c, x, y, colW, h, { stroke: hasTone ? t.border : T.border }));
    if (hasTone) c.add(`<rect x="${r(x + 16)}" y="${r(y)}" width="${r(colW - 32)}" height="3" rx="1.5" fill="${t.solid}"/>`);
    let ty = y + 14;
    for (const line of cell.title) {
      c.add(text(x + 16, ty + 14, line, { size: 15.5, fill: hasTone ? t.fg : T.strong, weight: 700 }));
      ty += 20;
    }
    if (cell.detail.length) {
      ty += 4;
      for (const line of cell.detail) {
        c.add(text(x + 16, ty + 12, line, { size: 12.5, fill: T.muted }));
        ty += 17;
      }
    }
    if (cell.points.length) {
      ty += 6;
      for (const lines of cell.points) {
        c.add(`<circle cx="${r(x + 21)}" cy="${r(ty + 8)}" r="2.4" fill="${hasTone ? t.fg : T.muted}"/>`);
        for (const line of lines) {
          c.add(text(x + 32, ty + 11.5, line, { size: 12.5, fill: T.text }));
          ty += 16;
        }
        ty += 2;
      }
    }
  });
  let yAfter = gridBottom;
  if (hasX) {
    const axisY = gridBottom + 16;
    c.add(`<line x1="${r(gridX)}" y1="${r(axisY)}" x2="${r(gridX + gridW)}" y2="${r(axisY)}" stroke="${T.borderStrong}" stroke-width="1.4" marker-end="url(#arrow)"/>`);
    const maxW = Math.max(40, gridW / 2 - 12);
    const ly = axisY + 16;
    if (xa.left) c.add(text(gridX, ly, wrapText(xa.left, maxW, 11.5, 600, 1)[0], { size: 11.5, fill: T.muted, weight: 600 }));
    if (xa.right) c.add(text(gridX + gridW, ly, wrapText(xa.right, maxW, 11.5, 600, 1)[0], { size: 11.5, fill: T.muted, weight: 600, anchor: 'end' }));
    yAfter = ly + 4;
  }
  if (hasY) {
    const axisX = c.x0 + 18;
    c.add(`<line x1="${r(axisX)}" y1="${r(gridBottom)}" x2="${r(axisX)}" y2="${r(gridTop)}" stroke="${T.borderStrong}" stroke-width="1.4" marker-end="url(#arrow)"/>`);
    const lx = c.x0 + 10;
    if (ya.top) c.add(rotatedText(lx, gridTop + row1H / 2, wrapText(ya.top, Math.max(24, row1H - 12), 11.5, 600, 1)[0], { size: 11.5, fill: T.muted, weight: 600 }));
    if (ya.bottom) c.add(rotatedText(lx, gridTop + row1H + gap + row2H / 2, wrapText(ya.bottom, Math.max(24, row2H - 12), 11.5, 600, 1)[0], { size: 11.5, fill: T.muted, weight: 600 }));
  }
  c.y = yAfter + 16;
}

/* ---------------- tree: root -> branches -> leaves ---------------- */
function drawTree(c) {
  const { spec, T } = c;
  const root = spec.root;
  const branches = spec.branches || [];
  if (!root || !branches.length) return;
  const n = branches.length;
  const gapX = 14;
  const colW = (c.cw - gapX * (n - 1)) / n;
  const rootNatural = Math.max(measureText(root.label, 16.5, 700), root.detail ? measureText(root.detail, 12.5, 400) : 0);
  const rootW = clampNum(Math.ceil(rootNatural + 56), Math.min(220, c.cw), Math.min(440, c.cw));
  const rootLabel = wrapText(root.label, rootW - 40, 16.5, 700, 2);
  const rootDetail = root.detail ? wrapText(root.detail, rootW - 40, 12.5, 400, 2) : [];
  const rootH = 18 + rootLabel.length * 22 + (rootDetail.length ? 4 + rootDetail.length * 17 : 0) + 18;
  const rootX = c.x0 + (c.cw - rootW) / 2;
  const rootY = c.y;
  const branchLayout = branches.map((b, bi) => {
    const label = wrapText(b.label, colW - 28, 14.5, 700, 3);
    const detail = b.detail ? wrapText(b.detail, colW - 28, 12, 400, 2) : [];
    const bh = 14 + label.length * 20 + (detail.length ? 4 + detail.length * 16 : 0) + 14;
    const children = (b.children || []).map((leaf) => {
      const ll = wrapText(leaf.label, colW - 24, 12.5, 550, 2);
      const ld = leaf.detail ? wrapText(leaf.detail, colW - 24, 11.5, 400, 1) : [];
      const lh = 10 + ll.length * 17 + (ld.length ? 2 + ld.length * 15 : 0) + 10;
      return { leaf, ll, ld, lh };
    });
    return { b, label, detail, bh, children, x: c.x0 + bi * (colW + gapX) };
  });
  const branchRowH = Math.max(...branchLayout.map((L) => L.bh), 0);
  const rootBottom = rootY + rootH;
  const branchTop = rootBottom + 26;
  const busY = rootBottom + 13;
  const rootCX = rootX + rootW / 2;
  const centers = branchLayout.map((L) => L.x + colW / 2);
  let connector = `M ${r(rootCX)} ${r(rootBottom)} L ${r(rootCX)} ${r(busY)}`;
  if (centers.length > 1) connector += ` M ${r(centers[0])} ${r(busY)} L ${r(centers[centers.length - 1])} ${r(busY)}`;
  for (const cx of centers) connector += ` M ${r(cx)} ${r(busY)} L ${r(cx)} ${r(branchTop)}`;
  c.add(`<path d="${connector}" fill="none" stroke="${T.borderStrong}" stroke-width="1.6" stroke-linecap="round"/>`);
  c.add(card(c, rootX, rootY, rootW, rootH, { stroke: T.borderStrong, rx: 14 }));
  {
    const toneName = root.tone ? normTone(root.tone) : 'neutral';
    const hasTone = Boolean(root.tone) && toneName !== 'neutral';
    if (hasTone) {
      const t = T.tones[toneName];
      c.add(`<rect x="${r(rootX + 16)}" y="${r(rootY)}" width="${r(rootW - 32)}" height="3" rx="1.5" fill="${t.solid}"/>`);
    }
    let ty = rootY + 18;
    for (const line of rootLabel) {
      c.add(text(rootX + rootW / 2, ty + 16, line, { size: 16.5, fill: T.strong, weight: 700, anchor: 'middle' }));
      ty += 22;
    }
    if (rootDetail.length) {
      ty += 4;
      for (const line of rootDetail) {
        c.add(text(rootX + rootW / 2, ty + 12, line, { size: 12.5, fill: T.muted, anchor: 'middle' }));
        ty += 17;
      }
    }
  }
  let maxBottom = branchTop + branchRowH;
  for (const L of branchLayout) {
    const b = L.b;
    const bx = L.x;
    const by = branchTop;
    const toneName = b.tone ? normTone(b.tone) : 'neutral';
    const hasTone = Boolean(b.tone) && toneName !== 'neutral';
    const bt = T.tones[toneName];
    c.add(card(c, bx, by, colW, branchRowH, { stroke: hasTone ? bt.border : T.borderStrong, rx: 12 }));
    if (hasTone) c.add(`<rect x="${r(bx + 14)}" y="${r(by)}" width="${r(colW - 28)}" height="3" rx="1.5" fill="${bt.solid}"/>`);
    let ty = by + 14;
    for (const line of L.label) {
      c.add(text(bx + 14, ty + 14, line, { size: 14.5, fill: hasTone ? bt.fg : T.strong, weight: 700 }));
      ty += 20;
    }
    if (L.detail.length) {
      ty += 4;
      for (const line of L.detail) {
        c.add(text(bx + 14, ty + 12, line, { size: 12, fill: T.muted }));
        ty += 16;
      }
    }
    let y = by + branchRowH;
    const cx = bx + colW / 2;
    for (const ch of L.children) {
      c.add(`<line x1="${r(cx)}" y1="${r(y)}" x2="${r(cx)}" y2="${r(y + 10)}" stroke="${T.borderStrong}" stroke-width="1.5"/>`);
      y += 10;
      const leafToneName = ch.leaf.tone ? normTone(ch.leaf.tone) : 'neutral';
      const leafHasTone = Boolean(ch.leaf.tone) && leafToneName !== 'neutral';
      const lt = T.tones[leafToneName];
      c.add(`<rect x="${r(bx)}" y="${r(y)}" width="${r(colW)}" height="${r(ch.lh)}" rx="10" fill="${T.cardAlt}" stroke="${leafHasTone ? lt.border : T.border}" stroke-width="1"/>`);
      if (leafHasTone) c.add(`<rect x="${r(bx)}" y="${r(y + 12)}" width="3" height="${r(Math.max(4, ch.lh - 24))}" rx="1.5" fill="${lt.solid}"/>`);
      let ly = y + 10;
      for (const line of ch.ll) {
        c.add(text(bx + 12, ly + 12, line, { size: 12.5, fill: T.text, weight: 550 }));
        ly += 17;
      }
      if (ch.ld.length) {
        ly += 2;
        for (const line of ch.ld) {
          c.add(text(bx + 12, ly + 11.5, line, { size: 11.5, fill: T.muted }));
          ly += 15;
        }
      }
      const leafBottom = y + ch.lh;
      maxBottom = Math.max(maxBottom, leafBottom);
      y = leafBottom + 8;
    }
  }
  c.y = maxBottom + 16;
}

/* ---------------- sequence: participants and ordered messages ---------------- */
function drawSequence(c) {
  const { spec, T } = c;
  const ps = spec.participants || [];
  const msgs = spec.messages || [];
  if (ps.length < 2 || !msgs.length) return;
  const n = ps.length;
  const gap = 10;
  const boxW = (c.cw - gap * (n - 1)) / n;
  const headLayout = ps.map((p) => {
    const label = wrapText(p.label, Math.max(30, boxW - 20), 13.5, 650, 3);
    const detail = p.detail ? wrapText(p.detail, Math.max(30, boxW - 20), 11.5, 400, 1) : [];
    return { label, detail, h: 14 + label.length * 18 + (detail.length ? 2 + detail.length * 15 : 0) + 14 };
  });
  const headH = Math.max(...headLayout.map((h) => h.h), 0);
  const top = c.y;
  const centers = ps.map((_, i) => c.x0 + i * (boxW + gap) + boxW / 2);
  ps.forEach((p, i) => {
    const x = c.x0 + i * (boxW + gap);
    const toneName = p.tone ? normTone(p.tone) : 'neutral';
    const hasTone = Boolean(p.tone) && toneName !== 'neutral';
    const t = T.tones[toneName];
    c.add(`<rect x="${r(x)}" y="${r(top)}" width="${r(boxW)}" height="${r(headH)}" rx="10" fill="${T.card}" stroke="${hasTone ? t.border : T.borderStrong}" stroke-width="1" filter="url(#cardShadow)"/>`);
    if (hasTone) c.add(`<rect x="${r(x + 10)}" y="${r(top)}" width="${r(boxW - 20)}" height="3" rx="1.5" fill="${t.solid}"/>`);
    let ty = top + 14;
    for (const line of headLayout[i].label) {
      c.add(text(x + boxW / 2, ty + 13, line, { size: 13.5, fill: hasTone ? t.fg : T.strong, weight: 650, anchor: 'middle' }));
      ty += 18;
    }
    if (headLayout[i].detail.length) {
      ty += 2;
      for (const line of headLayout[i].detail) {
        c.add(text(x + boxW / 2, ty + 11.5, line, { size: 11.5, fill: T.muted, anchor: 'middle' }));
        ty += 15;
      }
    }
  });
  const headBottom = top + headH;
  let y = headBottom + 22;
  const rows = msgs.map((m) => {
    const self = m.fromIdx === m.toIdx;
    const sx = centers[m.fromIdx];
    const tx = centers[m.toIdx];
    const span = Math.abs(tx - sx);
    const maxLabelW = self ? Math.max(72, boxW - 12) : Math.max(60, Math.min(c.cw - 24, span - 8));
    const lines = wrapText(m.label, maxLabelW, 12.5, 500, 3);
    const detailLines = m.detail ? wrapText(m.detail, maxLabelW, 11.5, 400, 1) : [];
    const labelH = lines.length * 17 + detailLines.length * 15;
    const arrowY = y + labelH + 8;
    const rowBottom = self ? arrowY + 14 : arrowY;
    const row = { m, self, sx, tx, lines, detailLines, top: y, labelH, arrowY, rowBottom };
    y = rowBottom + (self ? 14 : 20);
    return row;
  });
  const lastBottom = rows.length ? rows[rows.length - 1].rowBottom : headBottom;
  const liftTop = headBottom + 6;
  const liftBottom = lastBottom + 18;
  ps.forEach((_, i) => {
    c.add(`<line x1="${r(centers[i])}" y1="${r(liftTop)}" x2="${r(centers[i])}" y2="${r(liftBottom)}" stroke="${T.borderStrong}" stroke-width="1.4" stroke-dasharray="3 5" opacity="0.75"/>`);
  });
  for (const row of rows) {
    const { m, self, sx, tx, lines, detailLines, top: rowTop, labelH, arrowY } = row;
    const toneName = m.tone ? normTone(m.tone) : 'neutral';
    const hasTone = Boolean(m.tone) && toneName !== 'neutral';
    const t = T.tones[toneName];
    const stroke = hasTone ? t.solid : T.line;
    const marker = hasTone ? `url(#arrow-${toneName})` : 'url(#arrow)';
    const dash = m.dashed ? ' stroke-dasharray="5 4"' : '';
    const midX = self ? sx : (sx + tx) / 2;
    const lineWidths = lines.map((l) => measureText(l, 12.5, 500));
    const detailWidths = detailLines.map((l) => measureText(l, 11.5, 400));
    const blockW = Math.max(0, ...lineWidths, ...detailWidths);
    const labelX = self ? sx : clampNum(midX, c.x0 + 8 + blockW / 2, c.x0 + c.cw - 8 - blockW / 2);
    if (blockW > 0) {
      c.add(`<rect x="${r(labelX - blockW / 2 - 4)}" y="${r(rowTop - 1)}" width="${r(blockW + 8)}" height="${r(labelH + 2)}" rx="4" fill="${T.bg}" opacity="0.94"/>`);
    }
    let ty = rowTop;
    for (const line of lines) {
      c.add(text(labelX, ty + 13, line, { size: 12.5, fill: T.strong, weight: 500, anchor: 'middle' }));
      ty += 17;
    }
    for (const line of detailLines) {
      c.add(text(labelX, ty + 11.5, line, { size: 11.5, fill: T.muted, anchor: 'middle' }));
      ty += 15;
    }
    if (self) {
      const dir = sx + 28 <= c.x0 + c.cw ? 1 : -1;
      const lx = sx + dir * 28;
      c.add(`<path d="M ${r(sx)} ${r(arrowY)} H ${r(lx)} V ${r(arrowY + 14)} H ${r(sx + dir * 2)}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"${dash} marker-end="${marker}"/>`);
    } else {
      c.add(`<line x1="${r(sx)}" y1="${r(arrowY)}" x2="${r(tx)}" y2="${r(arrowY)}" stroke="${stroke}" stroke-width="1.6"${dash} marker-end="${marker}"/>`);
    }
  }
  c.y = liftBottom + 14;
}

/* ---------------- scorecard: metrics + distribution + footer ---------------- */
function drawScorecard(c) {
  const { spec, T } = c;
  const items = spec.items || [];
  const segments = spec.segments || [];
  if (!items.length && !segments.length) return;
  const pad = 20;
  const innerX = c.x0 + pad;
  const innerW = c.cw - pad * 2;
  const footer = spec.footer || null;
  const metricColW = items.length ? innerW / items.length : innerW;
  let metricBlockH = 0;
  const metricLayout = items.map((it) => {
    const vsize = measureText(String(it.value), 30, 700) > metricColW - 24 || String(it.value).length > 12 ? 24 : 30;
    const w = Math.max(40, metricColW - 20);
    const label = wrapText(it.label, w, 12.5, 500, 2);
    const valueLines = wrapText(String(it.value), w, vsize, 700, 2);
    const hint = it.hint ? wrapText(it.hint, w, 12, 400, 2) : [];
    const h = label.length * 16 + 6 + valueLines.length * vsize * 1.15 + (hint.length ? 2 + hint.length * 15 : 0);
    metricBlockH = Math.max(metricBlockH, h);
    return { it, label, valueLines, hint, vsize, h };
  });
  let segBlockH = 0;
  let legend = null;
  let total = 0;
  const palette = ['info', 'accent', 'success', 'warning', 'danger', 'neutral'];
  if (segments.length) {
    total = segments.reduce((a, s) => a + s.value, 0);
    const entries = segments.map((s, i) => {
      const toneName = s.tone ? normTone(s.tone) : palette[i % palette.length];
      const display = s.text ? s.text : `${fmtNum(s.value)} · ${Math.round((s.value / total) * 100)}%`;
      const natural = 14 + measureText(s.label, 13, 500) + 12 + measureText(display, 12.5, 700);
      return { s, toneName, display, natural };
    });
    const colGap = 24;
    const useTwoCols = entries.length > 1 && entries.every((e) => e.natural <= (innerW - colGap) / 2);
    const cols = useTwoCols ? 2 : 1;
    const colW = (innerW - colGap * (cols - 1)) / cols;
    const rowsN = Math.ceil(entries.length / cols);
    legend = { entries, cols, colW, colGap, rows: rowsN, rowH: 26, h: rowsN * 26 };
    segBlockH = 12 + 10 + legend.h;
  }
  let yCursor = 0;
  const metricsTopRel = yCursor;
  if (metricBlockH) yCursor += metricBlockH;
  let sep1Rel = null;
  if (metricBlockH && segBlockH) {
    yCursor += 14;
    sep1Rel = yCursor;
    yCursor += 16;
  }
  const segTopRel = yCursor;
  if (segBlockH) yCursor += segBlockH;
  let sep2Rel = null;
  const footerH = footer ? 46 : 0;
  if (segBlockH && footer) {
    yCursor += 12;
    sep2Rel = yCursor;
    yCursor += 12;
  }
  const footerTopRel = yCursor;
  if (footer) yCursor += footerH;
  const cardH = pad + yCursor + pad;
  c.add(card(c, c.x0, c.y, c.cw, cardH));
  const contentTop = c.y + pad;
  if (metricLayout.length) {
    const top = contentTop + metricsTopRel;
    metricLayout.forEach((mt, i) => {
      const colX = innerX + i * metricColW;
      const toneName = mt.it.tone ? normTone(mt.it.tone) : 'neutral';
      const hasTone = Boolean(mt.it.tone) && toneName !== 'neutral';
      const t = T.tones[toneName];
      const tx = colX + (i === 0 ? 0 : 12);
      let ty = top;
      for (const line of mt.label) {
        c.add(text(tx, ty + 12, line, { size: 12.5, fill: T.muted, weight: 500 }));
        ty += 16;
      }
      ty += 6;
      const vfill = hasTone ? t.fg : T.strong;
      for (const line of mt.valueLines) {
        c.add(text(tx, ty + mt.vsize * 0.86, line, { size: mt.vsize, fill: vfill, weight: 700 }));
        ty += mt.vsize * 1.15;
      }
      if (mt.hint.length) {
        ty += 2;
        for (const line of mt.hint) {
          c.add(text(tx, ty + 11.5, line, { size: 12, fill: T.muted }));
          ty += 15;
        }
      }
      if (i > 0) c.add(`<line x1="${r(colX)}" y1="${r(top + 4)}" x2="${r(colX)}" y2="${r(top + metricBlockH - 4)}" stroke="${T.border}" stroke-width="1"/>`);
    });
  }
  if (sep1Rel != null) {
    const sy = contentTop + sep1Rel;
    c.add(`<line x1="${r(innerX)}" y1="${r(sy)}" x2="${r(innerX + innerW)}" y2="${r(sy)}" stroke="${T.border}" stroke-width="1"/>`);
  }
  if (legend) {
    const top = contentTop + segTopRel;
    const usable = innerW - 3 * Math.max(0, segments.length - 1);
    const raw = segments.map((s) => Math.max(0, usable * (s.value / total)));
    let widths = raw.map((w) => (w < 5 ? 5 : w));
    const sumW = widths.reduce((a, b) => a + b, 0);
    if (sumW > usable) {
      const flex = widths.reduce((a, w) => a + Math.max(0, w - 5), 0);
      widths = flex > 0 ? widths.map((w) => Math.max(5, w - ((sumW - usable) * Math.max(0, w - 5)) / flex)) : raw;
    }
    const drift = usable - widths.reduce((a, b) => a + b, 0);
    widths[widths.length - 1] += drift;
    let x = innerX;
    legend.entries.forEach((e, i) => {
      const t = T.tones[e.toneName];
      c.add(`<rect x="${r(x)}" y="${r(top)}" width="${r(Math.max(5, widths[i]))}" height="12" rx="4" fill="${t.solid}"/>`);
      x += widths[i] + 3;
    });
    const legendTop = top + 12 + 10;
    legend.entries.forEach((e, i) => {
      const col = legend.cols === 2 ? i % 2 : 0;
      const row = legend.cols === 2 ? Math.floor(i / 2) : i;
      const cx0 = innerX + col * (legend.colW + legend.colGap);
      const rowY = legendTop + row * legend.rowH;
      const t = T.tones[e.toneName];
      const valueW = measureText(e.display, 12.5, 700);
      const labelW = Math.max(20, legend.colW - 14 - valueW - 10);
      const label = wrapText(e.s.label, labelW, 13, 500, 1)[0];
      c.add(`<circle cx="${r(cx0 + 4)}" cy="${r(rowY + 10)}" r="4" fill="${t.solid}"/>`);
      c.add(text(cx0 + 14, rowY + 14, label, { size: 13, fill: T.text, weight: 500 }));
      c.add(text(cx0 + legend.colW, rowY + 14, e.display, { size: 12.5, fill: T.strong, weight: 700, anchor: 'end' }));
    });
  }
  if (sep2Rel != null) {
    const sy = contentTop + sep2Rel;
    c.add(`<line x1="${r(innerX)}" y1="${r(sy)}" x2="${r(innerX + innerW)}" y2="${r(sy)}" stroke="${T.border}" stroke-width="1"/>`);
  }
  if (footer) {
    const fy = contentTop + footerTopRel;
    const midY = fy + footerH / 2;
    const badgeObj = footer.badge ? badge(innerX + innerW, midY, String(footer.badge), footer.tone || 'warning', T) : null;
    if (footer.left) {
      const avail = innerW - (badgeObj ? badgeObj.w + 14 : 0);
      const left = wrapText(footer.left, Math.max(40, avail), 15.5, 700, 1)[0];
      c.add(text(innerX, midY + 5.5, left, { size: 15.5, fill: T.strong, weight: 700 }));
    }
    if (badgeObj) c.add(badgeObj.svg);
  }
  c.y += cardH + 16;
}

/* ---------------- gantt: start/end bars over a numeric axis ---------------- */
function drawGantt(c) {
  const { spec, T } = c;
  const items = spec.items || [];
  if (!items.length) return;
  const marker = spec.marker || null;
  const unit = spec.unit || '';
  const axisMin = spec.min;
  let axisMax = spec.max;
  const rawSpan = axisMax - axisMin;
  const step = niceStep(rawSpan / 6);
  if (!spec.maxExplicit) axisMax = Math.ceil((axisMax - 1e-9) / step) * step;
  const span = axisMax - axisMin;
  const ticks = [];
  const startTick = Math.ceil((axisMin - 1e-9) / step) * step;
  for (let t = startTick; t <= axisMax + step * 1e-6; t += step) ticks.push(Math.round(t * 1e6) / 1e6);
  if (!ticks.length) {
    ticks.push(axisMin);
    if (axisMax > axisMin) ticks.push(axisMax);
  }
  let maxLabelNatural = 0;
  for (const it of items) {
    maxLabelNatural = Math.max(maxLabelNatural, measureText(it.label, 13, 600));
    if (it.detail) maxLabelNatural = Math.max(maxLabelNatural, measureText(it.detail, 11.5, 400));
  }
  const labelW = clampNum(Math.ceil(maxLabelNatural), 96, 190);
  const chartX = c.x0 + labelW + 16;
  const chartW = c.x0 + c.cw - chartX;
  const xOf = (v) => chartX + ((v - axisMin) / span) * chartW;
  const rowsLayout = items.map((it) => {
    const label = wrapText(it.label, labelW, 13, 600, 2);
    const detail = it.detail ? wrapText(it.detail, labelW, 11.5, 400, 1) : [];
    const textH = label.length * 17 + (detail.length ? 2 + detail.length * 15 : 0);
    return { it, label, detail, textH, h: Math.max(34, textH + 14) };
  });
  const tickY = c.y + 13;
  let chartTop = c.y + 26;
  const hasMarkerLabel = Boolean(marker && marker.label);
  if (hasMarkerLabel) chartTop += 18;
  let rowY = chartTop + 8;
  for (const row of rowsLayout) {
    row.y = rowY;
    rowY += row.h;
  }
  const chartBottom = rowY + 8;
  c.add(`<line x1="${r(chartX)}" y1="${r(chartTop)}" x2="${r(chartX + chartW)}" y2="${r(chartTop)}" stroke="${T.border}" stroke-width="1"/>`);
  c.add(`<line x1="${r(chartX)}" y1="${r(chartBottom)}" x2="${r(chartX + chartW)}" y2="${r(chartBottom)}" stroke="${T.border}" stroke-width="1"/>`);
  ticks.forEach((t) => {
    const x = xOf(t);
    c.add(`<line x1="${r(x)}" y1="${r(chartTop)}" x2="${r(x)}" y2="${r(chartBottom)}" stroke="${T.border}" stroke-width="1" opacity="0.7"/>`);
    const label = `${fmtNum(t)}${unit ? ' ' + unit : ''}`;
    const w = measureText(label, 11.5, 500);
    let anchor = 'middle';
    let tx = x;
    if (x - w / 2 < c.x0) {
      anchor = 'start';
      tx = c.x0;
    } else if (x + w / 2 > c.x0 + c.cw) {
      anchor = 'end';
      tx = c.x0 + c.cw;
    }
    c.add(text(tx, tickY, label, { size: 11.5, fill: T.muted, weight: 500, anchor }));
  });
  for (const row of rowsLayout) {
    const it = row.it;
    const cy = row.y + row.h / 2;
    const x1 = xOf(it.start);
    const x2 = xOf(it.end);
    const toneName = it.tone ? normTone(it.tone) : 'info';
    const t = T.tones[toneName];
    if (it.end - it.start < 1e-9) {
      const cx = clampNum(x1, chartX + 7, chartX + chartW - 7);
      c.add(`<path d="M ${r(cx)} ${r(cy - 7)} L ${r(cx + 7)} ${r(cy)} L ${r(cx)} ${r(cy + 7)} L ${r(cx - 7)} ${r(cy)} Z" fill="${t.solid}"/>`);
    } else {
      const w = Math.max(6, x2 - x1);
      const dx = clampNum(x1, chartX, chartX + chartW - w);
      c.add(`<rect x="${r(dx)}" y="${r(cy - 9)}" width="${r(w)}" height="18" rx="5" fill="${t.solid}"/>`);
    }
    const blockTop = row.y + (row.h - row.textH) / 2;
    let ty = blockTop;
    for (const line of row.label) {
      c.add(text(c.x0, ty + 13, line, { size: 13, fill: T.strong, weight: 600 }));
      ty += 17;
    }
    if (row.detail.length) {
      ty += 2;
      for (const line of row.detail) {
        c.add(text(c.x0, ty + 11.5, line, { size: 11.5, fill: T.muted }));
        ty += 15;
      }
    }
  }
  if (marker) {
    const mx = xOf(marker.at);
    const mt = T.tones[normTone(marker.tone || 'warning')];
    c.add(`<line x1="${r(mx)}" y1="${r(chartTop - 4)}" x2="${r(mx)}" y2="${r(chartBottom + 4)}" stroke="${mt.solid}" stroke-width="1.5" stroke-dasharray="4 4"/>`);
    if (marker.label) {
      const w = measureText(marker.label, 11.5, 600);
      let anchor = 'start';
      let tx = mx + 6;
      if (tx + w > c.x0 + c.cw) {
        anchor = 'end';
        tx = Math.max(c.x0 + 4, mx - 6);
      }
      c.add(text(tx, c.y + 39, marker.label, { size: 11.5, fill: mt.fg, weight: 600, anchor }));
    }
  }
  c.y = chartBottom + 16;
}

const RENDERERS = {
  cards: drawCards,
  stats: drawCards,
  metrics: drawCards,
  kpis: drawCards,
  checklist: drawChecklist,
  todo: drawChecklist,
  tasks: drawChecklist,
  progress: drawChecklist,
  hero: drawHero,
  metric: drawHero,
  bars: drawBars,
  chart: drawBars,
  timeline: drawTimeline,
  steps: drawTimeline,
  roadmap: drawTimeline,
  schedule: drawTimeline,
  flow: drawFlow,
  diagram: drawFlow,
  process: drawFlow,
  pipeline: drawFlow,
  architecture: drawArchitecture,
  layers: drawArchitecture,
  stack: drawArchitecture,
  components: drawArchitecture,
  compare: drawCompare,
  comparison: drawCompare,
  versus: drawCompare,
  vs: drawCompare,
  table: drawTable,
  quadrant: drawQuadrant,
  tree: drawTree,
  hierarchy: drawTree,
  mindmap: drawTree,
  sequence: drawSequence,
  interaction: drawSequence,
  scorecard: drawScorecard,
  gantt: drawGantt,
};

/* ---------------- spec normalization: accept common aliases, reject empty content ---------------- */
// Models frequently use `title`/`text`/`done` instead of `label`/`status`.
// Normalize lazily-named fields, but never silently render an empty item:
// a clear validation error lets the model retry with the right field.
const KINDS = ['cards', 'checklist', 'hero', 'bars', 'timeline', 'flow', 'architecture', 'compare', 'table', 'quadrant', 'tree', 'sequence', 'scorecard', 'gantt'];

function firstOf(...vals) {
  for (const v of vals) {
    if (v === undefined || v === null) continue;
    if (typeof v === 'string' && !v.trim()) continue;
    return v;
  }
  return undefined;
}

function takeText(...vals) {
  for (const v of vals) {
    if (typeof v === 'string') {
      const s = v.trim();
      if (s) return s;
    } else if (typeof v === 'number' || typeof v === 'boolean') {
      return String(v);
    }
  }
  return '';
}

function takeList(obj, keys) {
  if (!obj || typeof obj !== 'object') return [];
  for (const k of keys) if (Array.isArray(obj[k])) return obj[k];
  return [];
}

function asObject(raw) {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : { text: raw };
}

function statusOf(it, fallback) {
  if (it && typeof it === 'object') {
    const s = firstOf(it.status, it.state, it.stage);
    if (s !== undefined) return s;
    for (const k of ['done', 'completed', 'checked', 'passed', 'finished', 'ok']) {
      if (typeof it[k] === 'boolean') return it[k] ? 'done' : (k === 'ok' ? 'error' : 'pending');
    }
  }
  return fallback;
}

function toneOf(it, fallback) {
  const t = it && typeof it === 'object' ? firstOf(it.tone, it.color, it.variant) : undefined;
  return t !== undefined ? t : fallback;
}

function parseNumber(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  if (typeof v === 'string') {
    const s = v.replace(/\s+/g, '').replace(',', '.').replace(/%$/, '');
    return s ? Number(s) : NaN;
  }
  return NaN;
}

function toFraction(v) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'string') {
    const raw = v.trim();
    const pct = raw.endsWith('%');
    const n = parseNumber(raw);
    if (!Number.isFinite(n)) return null;
    return Math.max(0, Math.min(1, pct ? n / 100 : (n > 1 ? n / 100 : n)));
  }
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(1, n > 1 ? n / 100 : n));
}

function missingText(where, raw, expected) {
  const keys = raw && typeof raw === 'object' ? Object.keys(raw).join(', ') : typeof raw;
  throw new Error(`${where}: no text found (expected field ${expected}); got keys: ${keys || 'none'}. Items must be text strings or objects with a text field.`);
}

function normalizeSpec(input, kind) {
  const spec = { ...input, kind };
  if (kind !== 'hero') spec.title = takeText(spec.title, spec.heading, spec.name);
  spec.subtitle = takeText(spec.subtitle, spec.description, spec.sub);
  spec.caption = takeText(spec.caption, spec.note, spec.source);

  if (kind === 'cards') {
    const raw = takeList(spec, ['items', 'cards', 'metrics', 'stats', 'kpis', 'tiles']);
    if (!raw.length) throw new Error('cards requires a non-empty `items` array: [{ label, value, hint?, tone? }]');
    if (raw.length > 8) throw new Error(`cards supports up to 8 items; got ${raw.length}. Use a table, scorecard, or split the dashboard.`);
    spec.items = raw.map((r0, i) => {
      const it = asObject(r0);
      const label = takeText(it.label, it.title, it.name, it.text, it.caption);
      if (!label) missingText(`cards.items[${i}]`, it, 'label/text/title');
      const value = takeText(it.value, it.metric, it.figure, it.number, it.valueText, it.amount, it.count);
      if (!value) missingText(`cards.items[${i}]`, it, 'value/metric/number');
      return { ...it, label, value, hint: takeText(it.hint, it.detail, it.description, it.desc, it.note, it.subtitle), tone: toneOf(it) };
    });
  }

  if (kind === 'checklist') {
    const raw = takeList(spec, ['items', 'steps', 'tasks', 'entries', 'list', 'checklist']);
    if (!raw.length) throw new Error('checklist requires a non-empty `items` array: [{ label, detail?, status? }]');
    if (raw.length > 12) throw new Error(`checklist supports up to 12 items; got ${raw.length}. Split the list or use a timeline for long plans.`);
    spec.items = raw.map((r0, i) => {
      const it = asObject(r0);
      const label = takeText(it.label, it.text, it.title, it.name, it.step, it.task, it.caption);
      if (!label) missingText(`checklist.items[${i}]`, it, 'label/text/title');
      return { ...it, label, detail: takeText(it.detail, it.description, it.desc, it.hint, it.note, it.subtitle), status: statusOf(it, 'pending') };
    });
    let prog = spec.progress;
    if (prog != null && typeof prog !== 'object') prog = { value: prog };
    if (prog && typeof prog === 'object') {
      const p = { ...prog };
      let v = firstOf(p.value, p.percent, p.fraction, p.progress, p.ratio);
      if (v === undefined && p.total != null && (p.done != null || p.completed != null)) {
        const d = Number(p.done ?? p.completed);
        const t = Number(p.total);
        if (Number.isFinite(d) && Number.isFinite(t) && t > 0) v = d / t;
      }
      p.value = toFraction(v);
      p.label = takeText(p.label, p.text, p.caption, p.description);
      spec.progress = p.value != null || p.label ? p : null;
    } else {
      spec.progress = null;
    }
    if (spec.footer != null) {
      const f = asObject(spec.footer);
      const footer = {
        left: takeText(f.left, f.label, f.text, f.title),
        badge: takeText(f.badge, f.status, f.right, f.badgeText),
        tone: toneOf(f, 'warning'),
      };
      spec.footer = footer.left || footer.badge ? footer : null;
    }
  }

  if (kind === 'hero') {
    spec.value = takeText(spec.value, spec.metric, spec.figure, spec.number, spec.valueText, spec.amount);
    if (!spec.value) throw new Error('hero requires a non-empty `value` (e.g. "85%" or "59 ч 39 мин")');
    spec.heading = takeText(spec.heading, spec.cardTitle, spec.name);
    spec.label = takeText(spec.label, spec.text, spec.description, spec.hint);
    spec.progress = toFraction(firstOf(spec.progress, spec.percent));
    spec.footnote = takeText(spec.footnote, spec.note, spec.comment);
    spec.progressLeft = takeText(spec.progressLeft, spec.left);
    spec.progressRight = takeText(spec.progressRight, spec.right);
    spec.tone = toneOf(spec, 'success');
  }

  if (kind === 'bars') {
    const raw = takeList(spec, ['items', 'bars', 'data', 'values', 'metrics', 'series']);
    if (!raw.length) throw new Error('bars requires a non-empty `items` array: [{ label, value, tone? }]');
    if (raw.length > 10) throw new Error(`bars supports up to 10 items; got ${raw.length}. Show the most important values or use a table.`);
    spec.items = raw.map((r0, i) => {
      const it = asObject(r0);
      const label = takeText(it.label, it.text, it.title, it.name, it.category, it.key);
      if (!label) missingText(`bars.items[${i}]`, it, 'label/text/title');
      let n = parseNumber(firstOf(it.value, it.amount, it.metric, it.count, it.number, it.score, it.val));
      if (!Number.isFinite(n) && it.text != null) {
        const byText = parseNumber(it.text);
        if (Number.isFinite(byText) && String(it.text).length <= 12) n = byText;
      }
      if (!Number.isFinite(n) || n < 0) throw new Error(`bars.items[${i}] ("${label}"): needs a non-negative numeric \`value\`; got ${JSON.stringify(it.value ?? null)}`);
      return { ...it, label, value: n, text: takeText(it.text, it.valueText, it.display) || undefined, hint: takeText(it.hint, it.detail, it.description, it.note), tone: toneOf(it) };
    });
  }

  if (kind === 'timeline') {
    const raw = takeList(spec, ['items', 'events', 'steps', 'milestones', 'entries', 'phases']);
    if (!raw.length) throw new Error('timeline requires a non-empty `items` array: [{ date?, title, detail?, status? }]');
    if (raw.length > 12) throw new Error(`timeline supports up to 12 items; got ${raw.length}. Group minor steps or use a table.`);
    spec.items = raw.map((r0, i) => {
      const it = asObject(r0);
      const title = takeText(it.title, it.label, it.text, it.name, it.event, it.topic, it.step);
      if (!title) missingText(`timeline.items[${i}]`, it, 'title/label/text');
      return { ...it, title, date: takeText(it.date, it.time, it.when, it.step, it.phase, it.code, it.period), detail: takeText(it.detail, it.description, it.desc, it.hint, it.note, it.body), status: statusOf(it, 'pending') };
    });
  }

  if (kind === 'flow') {
    const raw = takeList(spec, ['nodes', 'steps', 'items', 'stages', 'blocks']);
    if (raw.length < 2 || raw.length > 12) throw new Error(`flow requires 2–12 nodes; got ${raw.length}. Split large diagrams or use architecture for layers.`);
    const ids = new Set();
    spec.nodes = raw.map((r0, i) => {
      const it = asObject(r0);
      const label = takeText(it.label, it.text, it.title, it.name, it.step, it.caption);
      if (!label) missingText(`flow.nodes[${i}]`, it, 'label/text/title');
      let id = takeText(it.id, it.key) || String(i + 1);
      if (ids.has(id)) id = `${id}-${i + 1}`;
      ids.add(id);
      return { ...it, id, label, detail: takeText(it.detail, it.description, it.desc, it.hint, it.note, it.subtitle), tone: toneOf(it), status: statusOf(it) };
    });
    const resolve = (ref, where) => {
      if (ref === undefined || ref === null || ref === '') throw new Error(`flow: ${where} is missing`);
      const s = String(ref);
      const node = spec.nodes.find((n) => n.id === s) || spec.nodes.find((n) => n.label === s) || (/^\d+$/.test(s) ? spec.nodes[Number(s) - 1] : null);
      if (!node) throw new Error(`flow: ${where} references unknown node "${s}". Node ids: ${spec.nodes.map((n) => n.id).join(', ')}`);
      return node.id;
    };
    const edges = takeList(spec, ['edges', 'links', 'transitions', 'connections']);
    if (edges.length > 20) throw new Error(`flow supports up to 20 edges; got ${edges.length}.`);
    spec.edges = edges.map((r0, i) => {
      const e = asObject(r0);
      return {
        from: resolve(firstOf(e.from, e.source, e.a, e.start), `edges[${i}].from`),
        to: resolve(firstOf(e.to, e.target, e.b, e.end), `edges[${i}].to`),
        label: takeText(e.label, e.text, e.caption),
      };
    });
    const dir = takeText(spec.direction, spec.orientation, spec.layout).toLowerCase();
    spec.direction = dir === 'vertical' || dir === 'horizontal' ? dir : undefined;
    // Rendered flows are acyclic DAGs. A cycle silently corrupted the level
    // layout before; reject it with a readable path so the model can retry.
    const byId = new Map(spec.nodes.map((n) => [n.id, n]));
    const adj = new Map(spec.nodes.map((n) => [n.id, []]));
    for (const e of spec.edges) adj.get(e.from).push(e.to);
    const state = new Map();
    const stack = [];
    const walk = (id) => {
      state.set(id, 1);
      stack.push(id);
      for (const next of adj.get(id) || []) {
        if (state.get(next) === 1) {
          const start = stack.indexOf(next);
          const chain = [...stack.slice(start), next].map((x) => byId.get(x)?.label || x).join(' → ');
          throw new Error(`flow must be acyclic; cycle detected: ${chain}. Break the loop into stages or use \`timeline\` for repeating steps.`);
        }
        if (!state.get(next)) walk(next);
      }
      stack.pop();
      state.set(id, 2);
    };
    for (const n of spec.nodes) if (!state.get(n.id)) walk(n.id);
  }

  if (kind === 'architecture') {
    const rawCols = takeList(spec, ['columns', 'layers', 'groups', 'tiers', 'stages']);
    if (!rawCols.length) throw new Error('architecture requires a non-empty `columns` array: [{ title, items: [{ label, detail?, status? }] }]');
    if (rawCols.length < 2 || rawCols.length > 4) throw new Error(`architecture supports 2–4 columns; got ${rawCols.length}. Group related layers or split the diagram.`);
    const ids = new Map();
    spec.columns = rawCols.map((c0, ci) => {
      const col = asObject(c0);
      const title = takeText(col.title, col.label, col.name, col.heading, col.layer);
      if (!title) throw new Error(`architecture.columns[${ci}] needs a \`title\` (or label/name)`);
      const rawItems = takeList(col, ['items', 'nodes', 'cards', 'blocks', 'elements']);
      if (!rawItems.length) throw new Error(`architecture column "${title}" needs a non-empty \`items\` array`);
      if (rawItems.length > 4) throw new Error(`architecture column "${title}" supports up to 4 items; got ${rawItems.length}. Group related items or split the diagram.`);
      const items = rawItems.map((r0, ii) => {
        const it = asObject(r0);
        const label = takeText(it.label, it.text, it.title, it.name, it.value);
        if (!label) missingText(`architecture.columns[${ci}].items[${ii}]`, it, 'label/text/title');
        let id = takeText(it.id, it.key) || label;
        if (ids.has(id)) id = `${id}-${ci + 1}-${ii + 1}`;
        ids.set(id, label);
        const status = statusOf(it) ?? ((it.tone ?? it.color) ? normStatus(it.tone ?? it.color) : undefined);
        return { ...it, id, label, detail: takeText(it.detail, it.description, it.desc, it.hint, it.note, it.subtitle), status };
      });
      return { ...col, title, items, tone: toneOf(col) };
    });
    const resolve = (ref, where) => {
      if (ref === undefined || ref === null || ref === '') throw new Error(`architecture: ${where} is missing`);
      const s = String(ref);
      const low = s.toLowerCase();
      if (ids.has(s)) return s;
      for (const [id, label] of ids) if (id.toLowerCase() === low || label.toLowerCase() === low) return id;
      throw new Error(`architecture: ${where} references unknown item "${s}". Items: ${[...ids.keys()].join(', ')}`);
    };
    const links = takeList(spec, ['links', 'edges', 'connections', 'relations']);
    spec.links = links.map((r0, i) => {
      const l = asObject(r0);
      return {
        from: resolve(firstOf(l.from, l.source, l.a), `links[${i}].from`),
        to: resolve(firstOf(l.to, l.target, l.b), `links[${i}].to`),
        label: takeText(l.label, l.text, l.caption),
      };
    });
  }

  if (kind === 'compare') {
    const raw = takeList(spec, ['options', 'items', 'variants', 'columns', 'choices', 'compared']);
    if (!raw.length) throw new Error('compare requires a non-empty `options` array: [{ title, points: [...], tone? }]');
    const pointOf = (rawP, fallbackMark, where) => {
      const p = asObject(rawP);
      const text = takeText(p.text, p.label, p.title, p.name, p.description, p.value);
      if (!text) missingText(where, p, 'text/label');
      let mark = firstOf(p.mark, p.kind, p.type, p.icon, p.status, fallbackMark, 'neutral');
      if (mark === true) mark = 'plus';
      else if (mark === false) mark = 'minus';
      return { ...p, text, mark };
    };
    spec.options = raw.map((o0, i) => {
      const o = asObject(o0);
      const title = takeText(o.title, o.label, o.name, o.text, o.heading);
      if (!title) missingText(`compare.options[${i}]`, o, 'title/label/name');
      const baseMark = firstOf(o.mark, o.defaultMark);
      const pts = [];
      takeList(o, ['points', 'items', 'bullets', 'features']).forEach((p, pi) => pts.push(pointOf(p, baseMark, `compare.options[${i}].points[${pi}]`)));
      takeList(o, ['pros', 'advantages', 'pluses', 'plus']).forEach((p, pi) => pts.push(pointOf(p, 'plus', `compare.options[${i}].pros[${pi}]`)));
      takeList(o, ['cons', 'disadvantages', 'minuses', 'minus']).forEach((p, pi) => pts.push(pointOf(p, 'minus', `compare.options[${i}].cons[${pi}]`)));
      return { ...o, title, subtitle: takeText(o.subtitle, o.description, o.desc, o.hint, o.caption), points: pts, tone: toneOf(o), mark: baseMark };
    });
  }

  if (kind === 'table') {
    const rawCols = takeList(spec, ['columns', 'headers', 'head', 'fields']);
    if (!rawCols.length) throw new Error('table requires a non-empty `columns` array: ["Column A", "Column B"]');
    if (rawCols.length < 2 || rawCols.length > 5) throw new Error(`table supports 2–5 columns; got ${rawCols.length}. Split wide tables or transpose rows and columns.`);
    const cols = rawCols.map((c0, ci) => {
      const col = typeof c0 === 'string' || typeof c0 === 'number' ? { label: String(c0) } : asObject(c0);
      const label = takeText(col.label, col.title, col.text, col.name, col.header, col.key);
      if (!label) missingText(`table.columns[${ci}]`, col, 'label/title/text');
      return { ...col, key: takeText(col.key, col.id), label };
    });
    const rawRows = takeList(spec, ['rows', 'data', 'records', 'entries']);
    if (!rawRows.length) throw new Error('table requires a non-empty `rows` array of cells: [["Value", "Yes", "No"]]');
    if (rawRows.length > 8) throw new Error(`table supports up to 8 rows; got ${rawRows.length}. Split the table or group the rows.`);
    spec.rows = rawRows.map((r0, ri) => {
      let rawCells;
      if (Array.isArray(r0)) rawCells = r0;
      else if (r0 && typeof r0 === 'object') {
        const arr = takeList(r0, ['cells', 'values', 'data', 'row']);
        if (arr.length) rawCells = arr;
        else {
          rawCells = cols.map((col, ci) => {
            if (col.key && r0[col.key] !== undefined) return r0[col.key];
            if (r0[col.label] !== undefined) return r0[col.label];
            if (ci === 0) {
              const v = firstOf(r0.label, r0.name, r0.title, r0.text);
              if (v !== undefined) return v;
            }
            return undefined;
          });
          if (rawCells.some((v) => v === undefined)) {
            throw new Error(`table.rows[${ri}]: missing cells for columns [${cols.map((c) => c.label).join(', ')}]. Pass an array of cells or an object keyed by column labels/keys.`);
          }
        }
      } else {
        throw new Error(`table.rows[${ri}] must be an array of cells or an object with cells`);
      }
      if (rawCells.length < cols.length) {
        throw new Error(`table.rows[${ri}] has ${rawCells.length} cells but table has ${cols.length} columns`);
      }
      const cells = cols.map((col, ci) => {
        const raw = rawCells[ci];
        let obj;
        if (typeof raw === 'boolean') obj = { mark: raw ? 'plus' : 'minus' };
        else if (typeof raw === 'number') obj = { text: String(raw) };
        else if (raw && typeof raw === 'object' && !Array.isArray(raw)) obj = raw;
        else obj = { text: raw };
        const text = takeText(obj.text, obj.label, obj.value, obj.title, obj.name, obj.caption);
        let mark = firstOf(obj.mark, obj.icon, obj.status);
        if (mark === true) mark = 'plus';
        else if (mark === false) mark = 'minus';
        if (!text && mark === undefined) missingText(`table.rows[${ri}].cells[${ci}]`, obj, 'text/label/value');
        return { text, mark: mark != null ? String(mark) : '', tone: toneOf(obj) };
      });
      return { ...r0, cells };
    });
    spec.columns = cols.map((col, ci) => {
      let align = String(col.align || '').toLowerCase();
      if (!['left', 'center', 'right'].includes(align)) {
        const hasText = spec.rows.some((r) => r.cells[ci].text);
        const hasMarkOnly = spec.rows.some((r) => !r.cells[ci].text && r.cells[ci].mark);
        const allNumeric = hasText && spec.rows.every((r) => !r.cells[ci].text || /^[-+−]?\d[\d\s.,%/]*$/.test(r.cells[ci].text));
        align = allNumeric ? 'right' : (hasMarkOnly && !hasText ? 'center' : 'left');
      }
      return { ...col, align };
    });
  }

  if (kind === 'quadrant') {
    const rawQ = firstOf(spec.quadrants, spec.quadrant, spec.cells);
    let list;
    if (Array.isArray(rawQ)) list = rawQ;
    else if (rawQ && typeof rawQ === 'object') {
      const pick = (...keys) => {
        for (const k of keys) if (rawQ[k] !== undefined) return rawQ[k];
        return undefined;
      };
      list = [pick('topLeft', 'tl', 'q1'), pick('topRight', 'tr', 'q2'), pick('bottomLeft', 'bl', 'q3'), pick('bottomRight', 'br', 'q4')];
    } else {
      throw new Error('quadrant requires `quadrants`: an array of 4 objects in order [top-left, top-right, bottom-left, bottom-right]');
    }
    if (list.length !== 4) throw new Error(`quadrant requires exactly 4 quadrants (top-left, top-right, bottom-left, bottom-right); got ${list.length}`);
    spec.quadrants = list.map((q0, i) => {
      const q = asObject(q0);
      const title = takeText(q.title, q.label, q.text, q.name, q.heading);
      if (!title) throw new Error(`quadrant.quadrants[${i}] needs a \`title\` (e.g. "Quick wins")`);
      const points = takeList(q, ['points', 'items', 'bullets', 'entries']).map((p0, pi) => {
        const p = asObject(p0);
        const t = takeText(p.text, p.label, p.title, p.name, p.description, p.value);
        if (!t) missingText(`quadrant.quadrants[${i}].points[${pi}]`, p, 'text/label');
        return t;
      });
      return { ...q, title, detail: takeText(q.detail, q.description, q.desc, q.hint, q.note), points, tone: toneOf(q) };
    });
    const axis = (raw, lowKeys, highKeys) => {
      if (raw == null) return { low: '', high: '' };
      if (Array.isArray(raw)) return { low: takeText(raw[0]), high: takeText(raw[1]) };
      if (typeof raw === 'string') return { low: '', high: raw.trim() };
      const o = asObject(raw);
      return { low: takeText(...lowKeys.map((k) => o[k])), high: takeText(...highKeys.map((k) => o[k])) };
    };
    const xa = axis(firstOf(spec.xAxis, spec.x), ['left', 'start', 'low', 'from', 'min'], ['right', 'end', 'high', 'to', 'max']);
    const ya = axis(firstOf(spec.yAxis, spec.y), ['bottom', 'low', 'start', 'from', 'min'], ['top', 'high', 'end', 'to', 'max']);
    spec.xAxis = { left: xa.low, right: xa.high };
    spec.yAxis = { top: ya.high, bottom: ya.low };
  }

  if (kind === 'tree') {
    const rootRaw = firstOf(spec.root, spec.tree);
    if (rootRaw == null) throw new Error('tree requires `root`: a string or { label, detail? }');
    const rootObj = asObject(rootRaw);
    const rootLabel = takeText(rootObj.label, rootObj.text, rootObj.title, rootObj.name);
    if (!rootLabel) missingText('tree.root', rootObj, 'label/text/title');
    let rawBranches = takeList(spec, ['branches', 'children', 'nodes', 'items']);
    if (!rawBranches.length) rawBranches = takeList(rootObj, ['branches', 'children', 'nodes', 'items']);
    if (!rawBranches.length) throw new Error('tree requires a non-empty `branches` array (or `children` on root)');
    if (rawBranches.length > 4) {
      throw new Error(`tree supports 1–4 branches; got ${rawBranches.length}. Group some branches or use architecture/flow.`);
    }
    spec.root = {
      ...rootObj,
      label: rootLabel,
      detail: takeText(rootObj.detail, rootObj.description, rootObj.desc, rootObj.hint, rootObj.note, rootObj.subtitle),
      tone: toneOf(rootObj),
    };
    spec.branches = rawBranches.map((b0, bi) => {
      const b = typeof b0 === 'string' || typeof b0 === 'number' ? { label: String(b0) } : asObject(b0);
      const label = takeText(b.label, b.text, b.title, b.name, b.heading);
      if (!label) missingText(`tree.branches[${bi}]`, b, 'label/text/title');
      const rawLeaves = takeList(b, ['children', 'items', 'nodes', 'leaves', 'sub']);
      if (rawLeaves.length > 6) throw new Error(`tree.branches[${bi}] ("${label}") supports up to 6 children; got ${rawLeaves.length}`);
      const children = rawLeaves.map((l0, li) => {
        const leaf = typeof l0 === 'string' || typeof l0 === 'number' ? { label: String(l0) } : asObject(l0);
        const llabel = takeText(leaf.label, leaf.text, leaf.title, leaf.name, leaf.value);
        if (!llabel) missingText(`tree.branches[${bi}].children[${li}]`, leaf, 'label/text/title');
        let detail = takeText(leaf.detail, leaf.description, leaf.desc, leaf.hint, leaf.note, leaf.subtitle);
        const deeper = takeList(leaf, ['children', 'items', 'nodes']);
        if (deeper.length) {
          const extra = deeper.map((d0) => {
            const d = asObject(d0);
            return takeText(d.label, d.text, d.title, d.name);
          }).filter(Boolean).join(' · ');
          if (extra) detail = detail ? `${detail}; ${extra}` : extra;
        }
        return { ...leaf, label: llabel, detail };
      });
      return { ...b, label, detail: takeText(b.detail, b.description, b.desc, b.hint, b.note, b.subtitle), tone: toneOf(b), children };
    });
  }

  if (kind === 'sequence') {
    const rawP = takeList(spec, ['participants', 'actors', 'parties', 'roles', 'people', 'nodes']);
    if (rawP.length < 2) throw new Error('sequence requires a `participants` array with 2–5 entries: [{ id?, label }]');
    if (rawP.length > 5) throw new Error(`sequence supports 2–5 participants; got ${rawP.length}`);
    const seenIds = new Set();
    spec.participants = rawP.map((p0, i) => {
      const p = typeof p0 === 'string' || typeof p0 === 'number' ? { label: String(p0) } : asObject(p0);
      const label = takeText(p.label, p.name, p.text, p.title, p.actor, p.role, p.id);
      if (!label) missingText(`sequence.participants[${i}]`, p, 'label/name');
      let id = takeText(p.id, p.key) || String(i + 1);
      if (seenIds.has(id)) id = `${id}-${i + 1}`;
      seenIds.add(id);
      return { ...p, id, label, detail: takeText(p.detail, p.description, p.desc, p.note, p.subtitle), tone: toneOf(p) };
    });
    const rawMsgs = takeList(spec, ['messages', 'steps', 'events', 'calls', 'interactions', 'exchanges']);
    if (!rawMsgs.length) throw new Error('sequence requires a non-empty `messages` array: [{ from, to, label, dashed? }]');
    if (rawMsgs.length > 10) throw new Error(`sequence supports up to 10 messages; got ${rawMsgs.length}. Split the interaction or move details to the text.`);
    const find = (ref, where) => {
      if (ref == null || ref === '') throw new Error(`sequence: ${where} is missing`);
      const s = String(ref);
      const low = s.toLowerCase();
      let idx = spec.participants.findIndex((p) => p.id === s);
      if (idx < 0) idx = spec.participants.findIndex((p) => p.label === s);
      if (idx < 0) idx = spec.participants.findIndex((p) => p.label.toLowerCase() === low || p.id.toLowerCase() === low);
      if (idx < 0 && /^\d+$/.test(s)) idx = Number(s) - 1;
      if (idx < 0 || idx >= spec.participants.length) {
        throw new Error(`sequence: ${where} references unknown participant "${s}". Participants: ${spec.participants.map((p) => p.id).join(', ')}`);
      }
      return idx;
    };
    spec.messages = rawMsgs.map((m0, i) => {
      const m = asObject(m0);
      const label = takeText(m.label, m.text, m.title, m.name, m.action, m.description);
      if (!label) missingText(`sequence.messages[${i}]`, m, 'label/text');
      const style = takeText(m.style, m.type, m.stroke, m.line).toLowerCase();
      const dashed = typeof m.dashed === 'boolean' ? m.dashed
        : (typeof m.return === 'boolean' ? m.return : ['dashed', 'dash', 'dotted', 'reply', 'response', 'return'].includes(style));
      const fromIdx = find(firstOf(m.from, m.source, m.a, m.sender), `messages[${i}].from`);
      const toIdx = find(firstOf(m.to, m.target, m.b, m.receiver), `messages[${i}].to`);
      return { ...m, fromIdx, toIdx, label, detail: takeText(m.detail, m.hint, m.note), dashed, tone: toneOf(m) };
    });
  }

  if (kind === 'scorecard') {
    const rawItems = takeList(spec, ['items', 'cards', 'metrics', 'stats', 'kpis', 'tiles']);
    if (rawItems.length > 4) {
      throw new Error(`scorecard supports up to 4 top metrics; got ${rawItems.length}. Use cards for larger dashboards.`);
    }
    spec.items = rawItems.map((r0, i) => {
      const it = asObject(r0);
      const label = takeText(it.label, it.title, it.name, it.text, it.caption);
      if (!label) missingText(`scorecard.items[${i}]`, it, 'label/text/title');
      const value = takeText(it.value, it.metric, it.figure, it.number, it.valueText, it.amount, it.count);
      if (!value) missingText(`scorecard.items[${i}]`, it, 'value/metric/number');
      return {
        ...it,
        label,
        value,
        hint: takeText(it.hint, it.detail, it.description, it.desc, it.note, it.subtitle),
        tone: toneOf(it),
      };
    });
    const rawSegs = takeList(spec, ['segments', 'distribution', 'breakdown', 'parts', 'shares']);
    if (rawSegs.length > 6) throw new Error(`scorecard supports up to 6 segments; got ${rawSegs.length}. Group small segments into "Other".`);
    spec.segments = rawSegs.map((r0, i) => {
      const it = asObject(r0);
      const labelPrimary = takeText(it.label, it.title, it.name, it.category, it.key);
      const label = labelPrimary || takeText(it.text);
      if (!label) missingText(`scorecard.segments[${i}]`, it, 'label/title');
      const val = parseNumber(firstOf(it.value, it.count, it.amount, it.number, it.percent, it.share, it.val));
      if (!Number.isFinite(val)) {
        throw new Error(`scorecard.segments[${i}] ("${label}"): needs a numeric \`value\`; got ${JSON.stringify(it.value ?? null)}`);
      }
      if (val < 0) throw new Error(`scorecard.segments[${i}] ("${label}"): value must be >= 0`);
      return { ...it, label, value: val, text: takeText(it.valueText, it.display, labelPrimary ? it.text : ''), tone: toneOf(it) };
    });
    if (!spec.items.length && !spec.segments.length) {
      throw new Error('scorecard requires `items` (top metrics) and/or `segments` (distribution parts); both are empty');
    }
    const total = spec.segments.reduce((a, s) => a + s.value, 0);
    if (spec.segments.length && !(total > 0)) throw new Error('scorecard.segments must sum to a positive number');
    let footer = null;
    if (spec.footer != null) {
      const f = typeof spec.footer === 'object' ? spec.footer : { left: String(spec.footer) };
      footer = {
        ...f,
        left: takeText(f.left, f.label, f.text),
        badge: takeText(f.badge, f.status, f.right),
        tone: toneOf(f, 'warning'),
      };
      if (!footer.left && !footer.badge) footer = null;
    }
    spec.footer = footer;
  }

  if (kind === 'gantt') {
    const raw = takeList(spec, ['items', 'tasks', 'bars', 'entries', 'phases', 'steps']);
    if (!raw.length) throw new Error('gantt requires a non-empty `items` array: [{ label, start, end (or duration), detail?, tone? }]');
    if (raw.length > 10) throw new Error(`gantt supports up to 10 items; got ${raw.length}. Show the key stages or use timeline.`);
    const num = (v, where) => {
      const n = parseNumber(v);
      if (!Number.isFinite(n)) throw new Error(`gantt: ${where} must be a number; got ${JSON.stringify(v ?? null)}`);
      return n;
    };
    spec.items = raw.map((r0, i) => {
      const it = asObject(r0);
      const label = takeText(it.label, it.text, it.title, it.name, it.task, it.step);
      if (!label) missingText(`gantt.items[${i}]`, it, 'label/text/title');
      const startRaw = firstOf(it.start, it.from, it.begin, it.at);
      if (startRaw == null) throw new Error(`gantt.items[${i}] ("${label}") needs a numeric \`start\``);
      const start = num(startRaw, `items[${i}].start`);
      let endRaw = firstOf(it.end, it.to, it.finish, it.until, it.stop);
      if (endRaw == null) {
        const durRaw = firstOf(it.duration, it.length, it.span);
        if (durRaw == null) throw new Error(`gantt.items[${i}] ("${label}") needs \`end\` or \`duration\``);
        let dur = NaN;
        if (typeof durRaw === 'number') dur = durRaw;
        else {
          const m = String(durRaw).replace(',', '.').match(/-?\d+(?:\.\d+)?/);
          if (m) dur = Number(m[0]);
        }
        if (!Number.isFinite(dur)) throw new Error(`gantt.items[${i}].duration must be a number; got ${JSON.stringify(durRaw)}`);
        endRaw = start + dur;
      }
      const end = num(endRaw, `items[${i}].end`);
      if (end < start - 1e-9) throw new Error(`gantt.items[${i}] ("${label}"): end (${end}) must be >= start (${start})`);
      return {
        ...it,
        label,
        start,
        end: Math.max(start, end),
        detail: takeText(it.detail, it.description, it.desc, it.hint, it.note, it.subtitle),
        tone: toneOf(it),
      };
    });
    let marker = null;
    if (spec.marker != null) {
      const m0 = typeof spec.marker === 'object' ? asObject(spec.marker) : { at: spec.marker };
      const atRaw = firstOf(m0.at, m0.value, m0.position, m0.x);
      if (atRaw == null) throw new Error('gantt.marker needs a numeric `at`');
      marker = { at: num(atRaw, 'marker.at'), label: takeText(m0.label, m0.text, m0.caption), tone: toneOf(m0, 'warning') };
    }
    spec.marker = marker;
    const minRaw = firstOf(spec.min, spec.axisMin, spec.start, spec.from);
    const maxRaw = firstOf(spec.max, spec.axisMax, spec.end, spec.to);
    const explicitMin = minRaw != null ? num(minRaw, 'min') : null;
    const explicitMax = maxRaw != null ? num(maxRaw, 'max') : null;
    const dataMin = Math.min(...spec.items.map((it) => it.start), ...(marker ? [marker.at] : []));
    const dataMax = Math.max(...spec.items.map((it) => it.end), ...(marker ? [marker.at] : []));
    const min = explicitMin != null ? explicitMin : (dataMin < dataMax ? dataMin : Math.min(0, dataMin));
    const max = explicitMax != null ? explicitMax : dataMax;
    if (explicitMin != null && dataMin < min - 1e-9) {
      throw new Error(`gantt: item/marker starts at ${dataMin}, below axis min ${min}; lower \`min\` or remove it`);
    }
    if (explicitMax != null && dataMax > max + 1e-9) {
      throw new Error(`gantt: item/marker ends at ${dataMax}, above axis max ${max}; raise \`max\` or remove it`);
    }
    if (!(max > min)) throw new Error(`gantt: axis range must be positive; got min=${min}, max=${max}`);
    spec.min = min;
    spec.max = max;
    spec.maxExplicit = explicitMax != null;
    spec.unit = takeText(spec.unit, spec.units, spec.axisUnit, spec.unitLabel);
  }

  // `footnote` is the footer caption for every kind except hero, where it is
  // rendered inside the card and the outer caption stays `caption`.
  if (kind !== 'hero' && !spec.caption) spec.caption = takeText(spec.footnote);

  return spec;
}

export const SUPPORTED_KINDS = KINDS;

// Raw SVG is a fallback for custom ideas. It is validated against a strict
// allowlist (no scripts, event handlers, foreignObject, links, <use>/<image>,
// <style>, animations, external URLs or CSS). This keeps raw mode offline and
// prevents the regex-bypass classes found in the 0.4.2 audit.
const RAW_SVG_TAGS = new Set([
  'svg', 'g', 'defs', 'title', 'desc', 'rect', 'circle', 'ellipse', 'line',
  'polyline', 'polygon', 'path', 'text', 'tspan', 'linearGradient',
  'radialGradient', 'stop', 'clipPath', 'marker',
]);
const RAW_SVG_ATTRS = new Set([
  'xmlns', 'width', 'height', 'viewBox', 'role', 'id', 'fill', 'fill-opacity',
  'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray',
  'stroke-dashoffset', 'stroke-opacity', 'opacity', 'x', 'y', 'x1', 'y1', 'x2',
  'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'dx', 'dy', 'd', 'points', 'font-family',
  'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline',
  'letter-spacing', 'transform', 'offset', 'stop-color', 'stop-opacity',
  'preserveAspectRatio', 'clip-path', 'clipPathUnits', 'marker-start', 'marker-mid',
  'marker-end', 'markerWidth', 'markerHeight', 'refX', 'refY', 'orient',
  'markerUnits', 'aria-label', 'aria-hidden', 'focusable', 'vector-effect',
  'paint-order',
]);

function checkSvgAttrValue(name, value) {
  const text = String(value);
  if (text.length > 4000) throw new Error(`svg: value of "${name}" is too long`);
  // The browser decodes character references in attributes (for example
  // "&#x75;rl(...)" becomes "url(...)"), which would bypass the checks below.
  // Raw mode is an escape hatch for hand-written SVG, so attribute values must
  // use literal characters instead of entities.
  if (text.includes('&')) throw new Error(`svg: character references are not allowed in the "${name}" attribute value`);
  if (/(?:javascript|vbscript|data)\s*:/i.test(text)) throw new Error(`svg: script or data URLs are not allowed in "${name}"`);
  if (/@import|expression\s*\(/i.test(text)) throw new Error(`svg: active content is not allowed in "${name}"`);
  for (const m of text.matchAll(/url\s*\(([^)]*)\)/gi)) {
    const target = m[1].trim().replace(/^["']|["']$/g, '');
    if (!/^#[-A-Za-z0-9_.:]+$/.test(target)) throw new Error(`svg: only local url(#id) references are allowed in "${name}"`);
  }
}

export function validateRawSvg(svg) {
  if (typeof svg !== 'string') throw new Error('svg must be a string');
  const src = svg.trim();
  if (!src) throw new Error('svg must contain a full <svg> element');
  if (src.length > 300000) throw new Error('svg is too large (limit 300000 chars)');
  if (!src.startsWith('<svg')) throw new Error('svg must contain a full <svg> element');
  let i = 0;
  let roots = 0;
  const open = [];
  while (i < src.length) {
    if (src[i] !== '<') {
      if (!open.length) {
        if (src.slice(i).trim()) throw new Error('svg: only one <svg> root is allowed');
        break;
      }
      const next = src.indexOf('<', i);
      i = next < 0 ? src.length : next;
      continue;
    }
    if (src.startsWith('<!--', i) || src.startsWith('<!', i) || src.startsWith('<?', i)) {
      throw new Error('svg must not contain XML declarations, comments, CDATA or doctypes');
    }
    let j = i + 1;
    let closing = false;
    if (src[j] === '/') { closing = true; j += 1; }
    const m = /^[A-Za-z][A-Za-z0-9:-]*/.exec(src.slice(j));
    if (!m) throw new Error(`svg: malformed tag near "${src.slice(i, i + 24).replace(/\s+/g, ' ')}"`);
    const tag = m[0];
    j += tag.length;
    if (!RAW_SVG_TAGS.has(tag)) throw new Error(`svg: <${tag}> is not allowed; use only basic SVG shapes, text, defs and local gradients`);
    if (closing && src[j] !== '>') {
      while (j < src.length && /\s/.test(src[j])) j++;
      if (src[j] !== '>') throw new Error(`svg: malformed closing tag </${tag}>`);
    }
    let selfClosing = false;
    if (!closing) {
      while (true) {
        while (j < src.length && /\s/.test(src[j])) j++;
        if (j >= src.length) throw new Error(`svg: unterminated <${tag}> tag`);
        if (src[j] === '>') { j += 1; break; }
        if (src[j] === '/' && src[j + 1] === '>') { selfClosing = true; j += 2; break; }
        const am = /^[A-Za-z_:][A-Za-z0-9_:.-]*/.exec(src.slice(j));
        if (!am) throw new Error(`svg: invalid attribute syntax in <${tag}>`);
        const name = am[0];
        j += name.length;
        if (!RAW_SVG_ATTRS.has(name)) throw new Error(`svg: attribute "${name}" is not allowed`);
        while (j < src.length && /\s/.test(src[j])) j++;
        if (src[j] !== '=') throw new Error(`svg: attribute "${name}" must have a quoted value`);
        j += 1;
        while (j < src.length && /\s/.test(src[j])) j++;
        const q = src[j];
        if (q !== '"' && q !== "'") throw new Error(`svg: attribute "${name}" must have a quoted value`);
        const end = src.indexOf(q, j + 1);
        if (end < 0) throw new Error(`svg: unterminated value for attribute "${name}"`);
        checkSvgAttrValue(name, src.slice(j + 1, end));
        j = end + 1;
      }
    } else {
      j += 1;
    }
    if (closing) {
      if (open.pop() !== tag) throw new Error(`svg: mismatched closing tag </${tag}>`);
    } else {
      if (!open.length) {
        roots += 1;
        if (roots > 1 || tag !== 'svg') throw new Error('svg: only one <svg> root is allowed');
      }
      if (!selfClosing) open.push(tag);
    }
    i = j;
  }
  if (open.length) throw new Error(`svg: unclosed <${open[open.length - 1]}> tag`);
  if (roots !== 1) throw new Error('svg must contain a single <svg> root element');
  return src;
}

function plainTextFromSvg(markup) {
  const parts = [];
  for (const m of markup.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)) {
    const t = m[1].replace(/<[^>]*>/g, ' ')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim();
    if (t && !parts.includes(t)) parts.push(t);
  }
  return parts.join(' · ');
}

export function renderVisual(spec, opts = {}) {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) throw new Error('spec must be an object');
  const theme = opts.theme === 'light' ? 'light' : 'dark';
  const T = THEMES[theme];
  const rawKind = String(spec.kind || '').toLowerCase();
  const fn = RENDERERS[rawKind];
  if (!fn) throw new Error(`unknown visual kind "${rawKind}". Supported: ${KINDS.join(', ')}`);
  const kind = KINDS.find((k) => RENDERERS[k] === fn) || rawKind;
  const normalized = normalizeSpec(spec, kind);
  const c = new Canvas(normalized, T, theme);
  drawHeader(c);
  RENDERERS[kind](c);
  drawCaption(c);
  const H = Math.max(80, Math.ceil(c.y + 6));
  const W = c.W;
  const body = c.body.join('');
  const titleText = takeText(normalized.title, normalized.heading) || kind;
  const summary = plainTextFromSvg(body).slice(0, 4000);
  const descText = [normalized.subtitle, summary].filter(Boolean).join(' — ').slice(0, 4000);
  const a11y = `<title>${esc(titleText)}</title>${descText ? `<desc>${esc(descText)}</desc>` : ''}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titleText)}">${a11y}${defs(T)}<rect width="${W}" height="${H}" fill="${T.bg}"/>${body}</svg>`;
  return { svg, width: W, height: H, kind, theme };
}

export function renderRaw(svg, opts = {}) {
  const clean = validateRawSvg(svg);
  const tag = /^<svg\b[^>]*>/i.exec(clean)?.[0] || '';
  const attr = (name) => {
    const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(tag);
    return m ? (m[1] ?? m[2]) : '';
  };
  const parseLen = (raw) => {
    if (/%/.test(raw)) return 0;
    const v = parseFloat(raw);
    return Number.isFinite(v) && v > 0 ? v : 0;
  };
  let width = parseLen(attr('width'));
  let height = parseLen(attr('height'));
  if (!width || !height) {
    const parts = attr('viewBox').trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every(Number.isFinite)) {
      if (!width && parts[2] > 0) width = parts[2];
      if (!height && parts[3] > 0) height = parts[3];
    }
  }
  return { svg: clean, width, height, kind: 'raw', theme: opts.theme === 'light' ? 'light' : 'dark' };
}
