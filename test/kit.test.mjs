import test from 'node:test';
import assert from 'node:assert/strict';
import { measureText, normTone, renderRaw, renderVisual, validateRawSvg, wrapText, THEMES } from '../lib/kit.js';

const checklist = (items = [{ label: 'One', status: 'done' }]) => ({ kind: 'checklist', title: 'Plan', items });

test('bars render numeric value labels when text is absent', () => {
  const { svg } = renderVisual({
    kind: 'bars',
    title: 'Scores',
    unit: ' ms',
    items: [{ label: 'Alpha', value: 42 }, { label: 'Beta', value: 7 }],
  });
  assert.match(svg, /<text[^>]*>7 ms<\/text>/);
  assert.match(svg, /<text[^>]*>42 ms<\/text>/);
});

test('bars reject negative and non-numeric values', () => {
  assert.throws(() => renderVisual({ kind: 'bars', items: [{ label: 'A', value: -1 }] }), /non-negative/);
  assert.throws(() => renderVisual({ kind: 'bars', items: [{ label: 'A', value: 'abc' }] }), /numeric/);
  assert.throws(() => renderVisual({ kind: 'bars', items: [{ label: 'A', value: Infinity }] }), /numeric/);
  assert.doesNotThrow(() => renderVisual({ kind: 'bars', items: [{ label: 'A', value: '0' }] }));
});

test('flow rejects cycles with a readable path and accepts a DAG', () => {
  assert.throws(() => renderVisual({
    kind: 'flow',
    nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }],
    edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'a' }],
  }), /cycle detected: A → B → C → A/);
  assert.throws(() => renderVisual({ kind: 'flow', nodes: [{ label: 'Only' }] }), /2–12 nodes/);
  const ok = renderVisual({
    kind: 'flow',
    nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
    edges: [{ from: 'a', to: 'b', label: 'next' }],
  });
  assert.match(ok.svg, /aria-label="flow"/);
  assert.match(ok.svg, />next</);
});

test('bold text wraps inside the requested width', () => {
  for (const text of ['A'.repeat(240), 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'Ж'.repeat(80)]) {
    const lines = wrapText(text, 220, 15, 700, 3);
    assert.equal(lines.length, 3);
    for (const line of lines) assert.ok(measureText(line, 15, 700) <= 220, `${line.length} chars overflow: ${measureText(line, 15, 700)}`);
  }
  assert.ok(measureText('A', 14, 700) > measureText('A', 14, 400));
});

test('long unbroken text wraps quickly without overflowing the width', () => {
  const started = performance.now();
  const lines = wrapText('a'.repeat(20000), 500, 13.5, 600, 4);
  const elapsed = performance.now() - started;
  assert.equal(lines.length, 4);
  assert.ok(elapsed < 5000, `wrapText took ${elapsed.toFixed(0)}ms for 20000 chars`);
  for (const line of lines.slice(0, 3)) assert.ok(measureText(line, 13.5, 600) <= 500);
  assert.ok(measureText(lines[3], 13.5, 600) <= 500);
});

test('tone names never resolve to Object.prototype members', () => {
  for (const key of ['constructor', '__proto__', 'toString', 'valueOf', 'hasOwnProperty', 'prototype']) {
    assert.equal(typeof normTone(key), 'string');
    assert.equal(normTone(key), 'neutral', key);
  }
  assert.equal(normTone('Success'), 'success');
  const specs = [
    { kind: 'hero', value: '42', tone: 'constructor', progress: 0.5 },
    {
      kind: 'checklist',
      items: [{ label: 'One', status: 'done' }],
      progress: { value: 0.5, tone: 'constructor' },
      footer: { left: 'a', tone: '__proto__' },
    },
    { kind: 'cards', items: [{ label: 'A', value: '1', tone: 'constructor' }] },
    { kind: 'bars', items: [{ label: 'A', value: 1, tone: '__proto__' }] },
    {
      kind: 'flow',
      nodes: [{ id: 'a', label: 'A', tone: 'constructor' }, { id: 'b', label: 'B' }],
      edges: [{ from: 'a', to: 'b' }],
    },
    {
      kind: 'architecture',
      columns: [
        { title: 'A', tone: 'constructor', items: [{ label: 'x' }] },
        { title: 'B', items: [{ label: 'y' }] },
      ],
    },
    { kind: 'scorecard', segments: [{ label: 'A', value: 1, tone: 'constructor' }] },
    { kind: 'gantt', items: [{ label: 'A', start: 0, end: 1, tone: '__proto__' }] },
  ];
  for (const spec of specs) {
    assert.doesNotThrow(() => renderVisual(spec), spec.kind);
  }
});

test('long horizontal flow chains fall back to a vertical stack', () => {
  const nodes = Array.from({ length: 12 }, (_, i) => ({ id: 'n' + i, label: 'Step ' + i }));
  const edges = nodes.slice(1).map((n, i) => ({ from: 'n' + i, to: n.id }));
  const { svg } = renderVisual({ kind: 'flow', direction: 'horizontal', nodes, edges });
  assert.ok(svg.includes('>Step 0<'));
  assert.ok(svg.includes('>Step 11<'));
  const widths = [...svg.matchAll(/<rect x="[^"]+" y="[^"]+" width="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.equal(widths.length, 12);
  for (const w of widths) assert.ok(w >= 96, `flow node is too narrow: ${w}`);
  const short = renderVisual({ kind: 'flow', direction: 'horizontal', nodes: nodes.slice(0, 4), edges: edges.slice(0, 3) });
  const shortWidths = [...short.svg.matchAll(/<rect x="[^"]+" y="[^"]+" width="([^"]+)"/g)].map((m) => Number(m[1]));
  assert.equal(shortWidths.length, 4);
  for (const w of shortWidths) {
    assert.ok(w >= 96 && w < 560, `short horizontal flow node has unexpected width: ${w}`);
    assert.ok(Math.abs(w - shortWidths[0]) < 0.01, 'nodes in one horizontal flow must share a width');
  }
});

test('size limits reject unreadable layouts', () => {
  const items = (n) => Array.from({ length: n }, (_, i) => ({ label: `Item ${i + 1}` }));
  assert.throws(() => renderVisual({ kind: 'cards', items: items(8).map((x) => ({ ...x, value: '1' })).concat({ label: 'X', value: '2' }) }), /up to 8 items/);
  assert.throws(() => renderVisual(checklist(items(13))), /up to 12 items/);
  assert.throws(() => renderVisual({ kind: 'bars', items: items(11).map((x) => ({ ...x, value: 1 })) }), /up to 10 items/);
  assert.throws(() => renderVisual({ kind: 'timeline', items: items(13) }), /up to 12 items/);
  assert.throws(() => renderVisual({ kind: 'flow', nodes: items(13) }), /2–12 nodes/);
  assert.throws(() => renderVisual({
    kind: 'flow',
    nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
    edges: Array.from({ length: 21 }, () => ({ from: 'a', to: 'b' })),
  }), /up to 20 edges/);
  assert.throws(() => renderVisual({
    kind: 'flow',
    nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
    edges: [...Array.from({ length: 19 }, () => ({ from: 'a', to: 'b' })), { from: 'b', to: 'a' }],
  }), /acyclic/);
  assert.throws(() => renderVisual({ kind: 'architecture', columns: items(5).map((x) => ({ title: x.label, items: [{ label: 'a' }] })) }), /2–4 columns/);
  assert.throws(() => renderVisual({ kind: 'architecture', columns: [{ title: 'A', items: items(5) }, { title: 'B', items: [{ label: 'b' }] }] }), /up to 4 items/);
  assert.throws(() => renderVisual({ kind: 'table', title: 'T', columns: items(6).map((x) => x.label), rows: [items(6).map((x) => x.label)] }), /2–5 columns/);
  assert.throws(() => renderVisual({ kind: 'table', title: 'T', columns: ['A', 'B'], rows: Array.from({ length: 9 }, () => ['a', 'b']) }), /up to 8 rows/);
  assert.throws(() => renderVisual({
    kind: 'sequence',
    participants: ['A', 'B'],
    messages: Array.from({ length: 11 }, () => ({ from: 'A', to: 'B', label: 'msg' })),
  }), /up to 10 messages/);
  assert.throws(() => renderVisual({
    kind: 'scorecard',
    segments: Array.from({ length: 7 }, (_, i) => ({ label: `S${i}`, value: 1 })),
  }), /up to 6 segments/);
  assert.throws(() => renderVisual({ kind: 'gantt', items: items(11).map((x, i) => ({ ...x, start: i, end: i + 1 })) }), /up to 10 items/);
});

test('structured visuals carry an accessible title, description and full alt label', () => {
  const { svg } = renderVisual({
    kind: 'checklist',
    title: 'Plan <&>',
    subtitle: 'A & B',
    items: [{ label: 'First <step>', detail: 'detail', status: 'done' }, { label: 'Second', status: 'pending' }],
  });
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="Plan &lt;&amp;&gt;"/);
  assert.match(svg, /<title>Plan &lt;&amp;&gt;<\/title>/);
  assert.match(svg, /<desc>A &amp; B — /);
  assert.match(svg, /First &lt;step&gt;/);
  assert.doesNotMatch(svg, /<script/i);
});

test('object badges are ignored instead of rendering [object Object]', () => {
  const { svg } = renderVisual({
    kind: 'checklist',
    title: 'Footer',
    items: [{ label: 'One', status: 'done' }],
    footer: { left: 'UX-01', badge: { text: 'bad' }, right: 'Ready' },
  });
  assert.doesNotMatch(svg, /\[object Object\]/);
  assert.match(svg, />Ready</);
});

test('hero progress labels are truncated inside half the card width', () => {
  const left = 'Очень длинная дата слева '.repeat(20);
  const right = 'Another extremely long date on the right '.repeat(12);
  const { svg } = renderVisual({
    kind: 'hero',
    title: 'T',
    value: '1',
    progress: 0.5,
    progressLeft: left,
    progressRight: right,
  });
  assert.ok(!svg.includes(left));
  assert.ok(!svg.includes(right));
  const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  const truncated = texts.filter((t) => t.endsWith('…'));
  assert.equal(truncated.length, 2, truncated.join(' | '));
  assert.ok(truncated.some((t) => t.startsWith('Очень')));
  assert.ok(truncated.some((t) => t.startsWith('Another')));
  const halfW = Math.max(40, ((780 - 28 * 2) - 24 * 2 - 16) / 2);
  for (const line of truncated) {
    assert.ok(measureText(line, 12) <= halfW, `progress label overflows half width: ${measureText(line, 12)} > ${halfW}`);
  }
});

test('wrapping and truncation never split surrogate pairs', () => {
  const emoji = '😀';
  for (const lines of [
    wrapText(emoji.repeat(6), 14, 14, 400, 3),
    wrapText(emoji.repeat(6), 3, 14, 400, 2),
    wrapText(emoji.repeat(6), 400, 14, 400, 1),
  ]) {
    for (const line of lines) {
      assert.ok(!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(line), `lone high surrogate in ${JSON.stringify(line)}`);
      assert.ok(!/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(line), `lone low surrogate in ${JSON.stringify(line)}`);
    }
  }
  const { svg } = renderVisual({
    kind: 'hero',
    title: 'E',
    value: '1',
    progress: 0.5,
    progressLeft: emoji.repeat(100),
    progressRight: emoji.repeat(100),
  });
  for (const m of svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) {
    assert.ok(!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(m[1]), 'hero text has lone high surrogate');
    assert.ok(!/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(m[1]), 'hero text has lone low surrogate');
  }
});

test('checklist footer text is truncated before the badge', () => {
  const long = 'Ш'.repeat(80);
  const { svg } = renderVisual({
    kind: 'checklist',
    items: [{ label: 'One', status: 'done' }],
    footer: { left: long, badge: 'WARN', tone: 'warning' },
  });
  const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  const leftLine = texts.find((t) => t.startsWith('Ш'));
  assert.ok(leftLine && leftLine.endsWith('…'), 'footer left line must end with an ellipsis');
  const padX = 22;
  const badgeW = Math.ceil(measureText('WARN', 12, 600)) + 26;
  const avail = (780 - 28 * 2) - padX * 2 - (badgeW + 14);
  assert.ok(measureText(leftLine, 16, 700) <= avail, `footer text overlaps badge: ${measureText(leftLine, 16, 700)} > ${avail}`);
});

test('architecture link labels stay between columns', () => {
  const { svg } = renderVisual({
    kind: 'architecture',
    title: 'A',
    columns: [
      { title: 'Front', items: [{ id: 'a', label: 'API' }] },
      { title: 'Back', items: [{ id: 'b', label: 'DB' }] },
    ],
    links: [{ from: 'a', to: 'b', label: 'использует' }],
  });
  const cols = [...svg.matchAll(/<rect x="([^"]+)" y="[^"]+" width="([^"]+)" height="[^"]+" rx="14"/g)]
    .map((m) => ({ x: Number(m[1]), w: Number(m[2]) }))
    .sort((a, b) => a.x - b.x);
  const pills = [...svg.matchAll(/<rect x="([^"]+)" y="[^"]+" width="([^"]+)" height="[^"]+" rx="6"/g)]
    .map((m) => ({ x: Number(m[1]), w: Number(m[2]) }));
  assert.equal(cols.length, 2);
  assert.equal(pills.length, 1);
  const gapStart = cols[0].x + cols[0].w;
  const gapEnd = cols[1].x;
  assert.ok(pills[0].x >= gapStart - 0.05, `label starts inside left column: ${pills[0].x} < ${gapStart}`);
  assert.ok(pills[0].x + pills[0].w <= gapEnd + 0.05, `label overlaps right column: ${pills[0].x + pills[0].w} > ${gapEnd}`);
});

test('vertical flow link labels stay inside the content width', () => {
  const long = 'очень длинная подпись связи между шагами '.repeat(8).trim();
  const { svg } = renderVisual({
    kind: 'flow',
    direction: 'vertical',
    nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }],
    edges: [{ from: 'a', to: 'b', label: long }, { from: 'b', to: 'c', label: long }],
  });
  const pills = [...svg.matchAll(/<rect x="([^"]+)" y="[^"]+" width="([^"]+)" height="[^"]+" rx="6"/g)]
    .map((m) => ({ x: Number(m[1]), w: Number(m[2]) }));
  assert.equal(pills.length, 2);
  for (const p of pills) {
    assert.ok(p.w <= 560 - 32, `vertical flow label is too wide: ${p.w}`);
    assert.ok(p.x >= 28 - 0.05 && p.x + p.w <= 752 + 0.05, `vertical flow label leaves content box: ${p.x}..${p.x + p.w}`);
  }
});

test('gantt auto-fits the axis to the data when min is not set', () => {
  const { svg } = renderVisual({ kind: 'gantt', items: [{ label: 'Phase', start: 40, end: 50 }] });
  const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  assert.ok(texts.includes('40'));
  assert.ok(texts.includes('50'));
  assert.ok(!texts.includes('0'));
  const bar = /<rect x="[^"]+" y="[^"]+" width="([^"]+)" height="18" rx="5"/.exec(svg);
  assert.ok(bar && Number(bar[1]) > 500, 'bar should span the auto-fitted chart');
});

test('raw SVG allowlist accepts safe shapes, text, defs and local paint servers', () => {
  const good = `  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
    <rect x="1" y="2" width="50" height="50" rx="4" fill="url(#g)" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <text x="5" y="10" font-size="12" text-anchor="start">Hi &amp; bye</text>
  </svg>  `;
  assert.equal(validateRawSvg(good), good.trim());
  assert.equal(renderRaw(good).kind, 'raw');
  assert.equal(renderRaw(good).svg, good.trim());
  assert.equal(renderRaw(good).width, 100);
  assert.equal(renderRaw(good).height, 100);
  const viewBoxOnly = renderRaw('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 44"><rect width="1" height="1"/></svg>');
  assert.equal(viewBoxOnly.width, 120);
  assert.equal(viewBoxOnly.height, 44);
  assert.doesNotThrow(() => validateRawSvg('<svg xmlns="http://www.w3.org/2000/svg"/>'));
  // Character references in text content are inert: the browser renders them as characters, not markup.
  assert.doesNotThrow(() => validateRawSvg('<svg xmlns="http://www.w3.org/2000/svg"><text>&#60;script&#62;</text></svg>'));
});

test('raw SVG rejects scripts, handlers, links, styles, animation and external URLs', () => {
  const bad = [
    '<svg><script>alert(1)</script></svg>',
    '<svg onload="alert(1)"></svg>',
    '<svg><foreignObject><div>x</div></foreignObject></svg>',
    '<svg><a href="javascript:alert(1)"><text>x</text></a></svg>',
    '<svg><a href="https://example.com"><text>x</text></a></svg>',
    '<svg><use href="//example.com/x.svg#a"/></svg>',
    '<svg><image href="https://example.com/x.png"/></svg>',
    '<svg><link rel="stylesheet" href="https://example.com/x.css"/></svg>',
    '<svg><style>@import url(https://example.com/x.css);</style></svg>',
    '<svg><rect style="background:url(https://example.com/x)"/></svg>',
    '<svg><rect fill="url(https://example.com/x.svg#a)"/></svg>',
    '<svg><rect fill="javascript:alert(1)"/></svg>',
    '<svg><rect fill="&#x75;rl(https://example.com/x.svg#a)"/></svg>',
    '<svg><rect fill="&#x6a;avascript:alert(1)"/></svg>',
    '<svg><set attributeName="fill" to="url(https://example.com/x)"/></svg>',
    '<svg><animate attributeName="href" to="javascript:alert(1)"/></svg>',
    '<svg><rect x="1" width="2" height="2" onclick="alert(1)"/></svg>',
    '<svg><rect x="1" width="2" height="2"/></svg>trailing',
    '<!-- comment --><svg></svg>',
    '<svg></svg><svg></svg>',
    '<svg><g><rect width="1" height="1"/></svg>',
    '<svg><text>A < B</text></svg>',
    '<svg><rect width="1" height="1"',
    '<svg><script /></svg>',
    '<svg><ScRiPt></ScRiPt></svg>',
  ];
  for (const svg of bad) {
    assert.throws(() => validateRawSvg(svg), Error, svg.slice(0, 80));
  }
});

test('theme status solids keep 3:1 against cards (including cardAlt)', () => {
  const hex = (h) => h.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = (h) => { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  for (const [themeName, T] of Object.entries(THEMES)) {
    for (const bg of ['bg', 'card', 'cardAlt']) {
      for (const [tone, t] of Object.entries(T.tones)) {
        assert.ok(ratio(t.solid, T[bg]) >= 3, `${themeName} ${tone}.solid on ${bg}: ${ratio(t.solid, T[bg]).toFixed(2)}`);
        assert.ok(ratio(t.fg, t.bg) >= 4.5, `${themeName} ${tone}.fg on tone bg: ${ratio(t.fg, t.bg).toFixed(2)}`);
      }
    }
    for (const fg of [T.text, T.muted, T.faint]) {
      for (const bg of ['bg', 'card', 'cardAlt']) {
        assert.ok(ratio(fg, T[bg]) >= 4.5, `${themeName} ${fg} on ${bg}: ${ratio(fg, T[bg]).toFixed(2)}`);
      }
    }
  }
});
