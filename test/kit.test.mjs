import test from 'node:test';
import assert from 'node:assert/strict';
import { measureText, renderRaw, renderVisual, validateRawSvg, wrapText, THEMES } from '../lib/kit.js';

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
    for (const line of lines) assert.ok(measureText(line, 15, 700) <= 220.5, `${line.length} chars overflow: ${measureText(line, 15, 700)}`);
  }
  assert.ok(measureText('A', 14, 700) > measureText('A', 14, 400));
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
    nodes: items(2),
    edges: Array.from({ length: 21 }, (_, i) => ({ from: i % 2 ? '2' : '1', to: i % 2 ? '2' : '1' })),
  }), /up to 20 edges|acyclic/);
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
  assert.ok(svg.includes('…'));
});

test('raw SVG allowlist accepts safe shapes, text, defs and local paint servers', () => {
  const good = `  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
    <rect x="1" y="2" width="50" height="50" rx="4" fill="url(#g)" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <text x="5" y="10" font-size="12" text-anchor="start">Hi &amp; bye</text>
  </svg>  `;
  assert.equal(validateRawSvg(good), good.trim());
  assert.equal(renderRaw(good).kind, 'raw');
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
