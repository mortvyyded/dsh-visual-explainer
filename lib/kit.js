// SVG visual kit — self-contained, no dependencies.
// Renders structured JSON specs into clean 780px-wide SVG images
// (dark/light themes, Cyrillic-friendly system fonts).

const FONT = "'Segoe UI Variable Text','Segoe UI',Inter,'Helvetica Neue',Arial,'Microsoft YaHei','PingFang SC','Hiragino Sans GB','Noto Sans SC','Noto Sans CJK SC',sans-serif";

export const THEMES = {
  dark: {
    bg: '#161616', card: '#262626', cardAlt: '#2f2f2f', border: '#3a3a3a', borderStrong: '#555555',
    text: '#f5f5f5', strong: '#ffffff', muted: '#a3a3a3', faint: '#7a7a7a',
    track: '#3d3d3d', line: '#6b6b6b', shadow: '#000000', shadowOpacity: 0.35,
    tones: {
      success: { fg: '#4ade80', bg: '#1f3b2a', border: '#2e6b47', solid: '#22c55e' },
      warning: { fg: '#fbbf24', bg: '#3b2f1a', border: '#8a5a1f', solid: '#f59e0b' },
      danger: { fg: '#f87171', bg: '#3b2020', border: '#8a3434', solid: '#ef4444' },
      info: { fg: '#60a5fa', bg: '#1e2f45', border: '#2f5a8a', solid: '#3b82f6' },
      accent: { fg: '#a78bfa', bg: '#2d2745', border: '#5a4a8a', solid: '#8b5cf6' },
      neutral: { fg: '#d4d4d4', bg: '#333333', border: '#4a4a4a', solid: '#9ca3af' },
    },
  },
  light: {
    bg: '#f7f7f8', card: '#ffffff', cardAlt: '#fafafa', border: '#e5e7eb', borderStrong: '#d1d5db',
    text: '#1f2328', strong: '#0b0d0e', muted: '#6b7280', faint: '#9ca3af',
    track: '#e5e7eb', line: '#9ca3af', shadow: '#000000', shadowOpacity: 0.10,
    tones: {
      success: { fg: '#15803d', bg: '#dcfce7', border: '#86efac', solid: '#16a34a' },
      warning: { fg: '#b45309', bg: '#fef3c7', border: '#fcd34d', solid: '#d97706' },
      danger: { fg: '#b91c1c', bg: '#fee2e2', border: '#fca5a5', solid: '#dc2626' },
      info: { fg: '#1d4ed8', bg: '#dbeafe', border: '#93c5fd', solid: '#2563eb' },
      accent: { fg: '#6d28d9', bg: '#ede9fe', border: '#c4b5fd', solid: '#7c3aed' },
      neutral: { fg: '#374151', bg: '#f3f4f6', border: '#d1d5db', solid: '#6b7280' },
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
  return TONE_ALIASES[key] || 'neutral';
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
  const bold = Number(weight) >= 600;
  const src = String(text ?? '');
  const paragraphs = src.split(/\r?\n/);
  const lines = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let cur = '';
    const flush = () => { if (cur) { lines.push(cur); cur = ''; } };
    for (let word of words) {
      // Break a single word that is wider than the line.
      while (measureText(word, size, bold) > maxWidth && word.length > 1) {
        let cut = word.length;
        while (cut > 1 && measureText(word.slice(0, cut), size, bold) > maxWidth) cut--;
        if (cur) flush();
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      const cand = cur ? cur + ' ' + word : word;
      if (!cur || measureText(cand, size, bold) <= maxWidth) cur = cand;
      else { flush(); cur = word; }
    }
    flush();
  }
  if (!lines.length) return [''];
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && measureText(last + '…', size, bold) > maxWidth) last = last.slice(0, -1).trimEnd();
    kept[maxLines - 1] = last + '…';
    return kept;
  }
  return lines;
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
  return `<defs>
    <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="${T.shadow}" flood-opacity="${T.shadowOpacity}"/></filter>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${T.line}"/></marker>
  </defs>`;
}

function checkPath(cx, cy, s) {
  return `M ${r(cx - 0.45 * s)} ${r(cy + 0.02 * s)} L ${r(cx - 0.1 * s)} ${r(cy + 0.36 * s)} L ${r(cx + 0.5 * s)} ${r(cy - 0.34 * s)}`;
}

function statusIcon(status, cx, cy, T, size = 9.5) {
  const k = normStatus(status);
  const t = k === 'done' ? T.tones.success : k === 'active' ? T.tones.warning : k === 'error' ? T.tones.danger : k === 'info' ? T.tones.info : T.tones.neutral;
  if (k === 'done') {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size}" fill="${t.solid}"/><path d="${checkPath(cx, cy, size * 0.95)}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (k === 'active' || k === 'info') {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size - 1}" fill="none" stroke="${t.solid}" stroke-width="2.2"/><circle cx="${r(cx)}" cy="${r(cy)}" r="2.8" fill="${t.solid}"/>`;
  }
  if (k === 'error') {
    return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${size}" fill="${t.solid}"/><path d="M ${r(cx - 3.4)} ${r(cy - 3.4)} L ${r(cx + 3.4)} ${r(cy + 3.4)} M ${r(cx + 3.4)} ${r(cy - 3.4)} L ${r(cx - 3.4)} ${r(cy + 3.4)}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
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
    if (footer.left) c.add(text(c.x0 + padX, midY + 5.5, String(footer.left), { size: 16, fill: T.strong, weight: 700 }));
    if (footer.badge) c.add(badge(c.x0 + c.cw - padX, midY, String(footer.badge), footer.tone || 'warning', T).svg);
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
  const left = spec.progressLeft ? String(spec.progressLeft) : '';
  const right = spec.progressRight ? String(spec.progressRight) : '';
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
    const valueText = row.it.text != null ? String(row.it.text) : (row.it.value != null ? `${row.it.value}${unit}` : '');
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
  const dir = spec.direction === 'vertical' ? 'vertical' : (spec.direction === 'horizontal' ? 'horizontal' : (nodes.length > 4 ? 'vertical' : 'horizontal'));

  if (dir === 'horizontal') {
    const nLevels = Math.max(...nodes.map((n) => level.get(n.id) ?? 0)) + 1;
    const gapX = nLevels <= 4 ? 64 : 44, gapY = 14;
    const colW = (c.cw - gapX * (nLevels - 1)) / nLevels;
    for (const n of nodes) {
      n._label = wrapText(n.label, colW - 26, 13.5, 600, 4);
      n._detail = n.detail ? wrapText(n.detail, colW - 26, 12, 400, 3) : [];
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
        if (e.label) pill(c, sx + (tx - sx) / 2 + 4, (sy + ty) / 2, e.label, T);
      } else {
        const sideX = Math.min(c.x0 + c.cw - 4, Math.max(A.x + A.w, B.x + B.w) + 16);
        c.add(`<path d="M ${r(A.x + A.w)} ${r(A.y + A.h / 2)} C ${r(sideX + 14)} ${r(A.y + A.h / 2)}, ${r(sideX + 14)} ${r(B.y + B.h / 2)}, ${r(B.x + B.w)} ${r(B.y + B.h / 2)}" fill="none" stroke="${T.line}" stroke-width="1.5" marker-end="url(#arrow)"/>`);
        if (e.label) pill(c, sideX, (A.y + B.y) / 2, e.label, T);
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
  const gap = 22;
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
  const links = Array.isArray(spec.links) ? spec.links : [];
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
      const laneX = forward ? A.x + A.w + gap / 2 : A.x - gap / 2;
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
  sequence: drawFlow,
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
};

/* ---------------- spec normalization: accept common aliases, reject empty content ---------------- */
// Models frequently use `title`/`text`/`done` instead of `label`/`status`.
// Normalize lazily-named fields, but never silently render an empty item:
// a clear validation error lets the model retry with the right field.
const KINDS = ['cards', 'checklist', 'hero', 'bars', 'timeline', 'flow', 'architecture', 'compare'];

function firstOf(...vals) {
  for (const v of vals) {
    if (v === undefined || v === null) continue;
    if (typeof v === 'string' && !v.trim()) continue;
    return v;
  }
  return undefined;
}

function takeText(...vals) {
  const v = firstOf(...vals);
  return v === undefined ? '' : String(v).trim();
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
    if (spec.footer != null && typeof spec.footer !== 'object') spec.footer = { left: String(spec.footer) };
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
    spec.items = raw.map((r0, i) => {
      const it = asObject(r0);
      const label = takeText(it.label, it.text, it.title, it.name, it.category, it.key);
      if (!label) missingText(`bars.items[${i}]`, it, 'label/text/title');
      let n = parseNumber(firstOf(it.value, it.amount, it.metric, it.count, it.number, it.score, it.val));
      if (!Number.isFinite(n) && it.text != null) {
        const byText = parseNumber(it.text);
        if (Number.isFinite(byText) && String(it.text).length <= 12) n = byText;
      }
      if (!Number.isFinite(n)) throw new Error(`bars.items[${i}] ("${label}"): needs a numeric \`value\`; got ${JSON.stringify(it.value ?? null)}`);
      return { ...it, label, value: n, text: takeText(it.text, it.valueText, it.display), hint: takeText(it.hint, it.detail, it.description, it.note), tone: toneOf(it) };
    });
  }

  if (kind === 'timeline') {
    const raw = takeList(spec, ['items', 'events', 'steps', 'milestones', 'entries', 'phases']);
    if (!raw.length) throw new Error('timeline requires a non-empty `items` array: [{ date?, title, detail?, status? }]');
    spec.items = raw.map((r0, i) => {
      const it = asObject(r0);
      const title = takeText(it.title, it.label, it.text, it.name, it.event, it.topic, it.step);
      if (!title) missingText(`timeline.items[${i}]`, it, 'title/label/text');
      return { ...it, title, date: takeText(it.date, it.time, it.when, it.step, it.phase, it.code, it.period), detail: takeText(it.detail, it.description, it.desc, it.hint, it.note, it.body), status: statusOf(it, 'pending') };
    });
  }

  if (kind === 'flow') {
    const raw = takeList(spec, ['nodes', 'steps', 'items', 'stages', 'blocks']);
    if (!raw.length) throw new Error('flow requires a non-empty `nodes` array: [{ id?, label, detail?, tone? }]');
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
  }

  if (kind === 'architecture') {
    const rawCols = takeList(spec, ['columns', 'layers', 'groups', 'tiers', 'stages']);
    if (!rawCols.length) throw new Error('architecture requires a non-empty `columns` array: [{ title, items: [{ label, detail?, status? }] }]');
    const ids = new Map();
    spec.columns = rawCols.map((c0, ci) => {
      const col = asObject(c0);
      const title = takeText(col.title, col.label, col.name, col.heading, col.layer);
      if (!title) throw new Error(`architecture.columns[${ci}] needs a \`title\` (or label/name)`);
      const rawItems = takeList(col, ['items', 'nodes', 'cards', 'blocks', 'elements']);
      if (!rawItems.length) throw new Error(`architecture column "${title}" needs a non-empty \`items\` array`);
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

  return spec;
}

export const SUPPORTED_KINDS = KINDS;

export function validateRawSvg(svg) {
  if (typeof svg !== 'string' || !/<svg[\s>]/i.test(svg)) throw new Error('svg must contain a full <svg> element');
  if (svg.length > 300000) throw new Error('svg is too large (limit 300000 chars)');
  if (/<script\b/i.test(svg)) throw new Error('svg must not contain scripts');
  if (/\son[a-z]+\s*=/i.test(svg)) throw new Error('svg must not contain event handler attributes');
  if (/<foreignObject\b/i.test(svg)) throw new Error('svg must not contain foreignObject');
  if (/\b(?:xlink:)?href\s*=\s*["']\s*(?:https?:)?\/\//i.test(svg)) throw new Error('svg must not reference remote resources');
  if (/<style\b[^>]*>[\s\S]*?@import\b/i.test(svg)) throw new Error('svg must not import remote styles');
  return svg;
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
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">${defs(T)}<rect width="${W}" height="${H}" fill="${T.bg}"/>${c.body.join('')}</svg>`;
  return { svg, width: W, height: H, kind, theme };
}

export function renderRaw(svg, opts = {}) {
  validateRawSvg(svg);
  return { svg, width: 0, height: 0, kind: 'raw', theme: opts.theme === 'light' ? 'light' : 'dark' };
}
