import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { apply } from '../index.js';

function loadTool() {
  let tool;
  apply({
    effect: (fn) => fn(),
    tools: { register: (t) => { tool = t; return () => {}; } },
    systemPrompt: { section: () => () => {} },
    skills: { register: () => () => {} },
  });
  return tool;
}

const svgFiles = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.svg'));

test('client CSS matches both marker-scoped and legacy card paths', () => {
  const css = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  assert.match(css, /img\[src\*="-dsh-visual\.svg"\]/);
  assert.match(css, /img\[src\*="visuals"\]/);
});

test('saved cards carry the visual marker and are kept by default', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-visual-'));
  const saved = { dir: process.env.DSH_VISUALS_DIR, max: process.env.DSH_VISUALS_MAX_FILES };
  try {
    for (let i = 0; i < 305; i++) {
      const f = path.join(dir, `old-${String(i).padStart(3, '0')}.svg`);
      fs.writeFileSync(f, '<svg xmlns="http://www.w3.org/2000/svg"/>');
    }
    process.env.DSH_VISUALS_DIR = dir;
    delete process.env.DSH_VISUALS_MAX_FILES;
    const result = await loadTool().execute({ spec: { kind: 'hero', value: '42' }, theme: 'dark' });
    assert.ok(result.path.endsWith('-dsh-visual.svg'), result.path);
    assert.ok(result.markdown.includes(result.path.replace(/\\/g, '/')));
    assert.equal(svgFiles(dir).length, 306, 'default retention must not delete existing cards');
    const old = [...svgFiles(dir)].filter((f) => f.startsWith('old-'));
    assert.equal(old.length, 305);
  } finally {
    if (saved.dir === undefined) delete process.env.DSH_VISUALS_DIR; else process.env.DSH_VISUALS_DIR = saved.dir;
    if (saved.max === undefined) delete process.env.DSH_VISUALS_MAX_FILES; else process.env.DSH_VISUALS_MAX_FILES = saved.max;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('DSH_VISUALS_MAX_FILES opts into pruning and keeps the new card', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-visual-'));
  const saved = { dir: process.env.DSH_VISUALS_DIR, max: process.env.DSH_VISUALS_MAX_FILES };
  try {
    for (let i = 0; i < 5; i++) {
      fs.writeFileSync(path.join(dir, `old-${i}.svg`), '<svg xmlns="http://www.w3.org/2000/svg"/>');
    }
    process.env.DSH_VISUALS_DIR = dir;
    process.env.DSH_VISUALS_MAX_FILES = '2';
    const result = await loadTool().execute({ spec: { kind: 'hero', value: '42' }, theme: 'dark' });
    const files = svgFiles(dir);
    assert.equal(files.length, 2, files.join(', '));
    assert.ok(files.includes(path.basename(result.path)));
  } finally {
    if (saved.dir === undefined) delete process.env.DSH_VISUALS_DIR; else process.env.DSH_VISUALS_DIR = saved.dir;
    if (saved.max === undefined) delete process.env.DSH_VISUALS_MAX_FILES; else process.env.DSH_VISUALS_MAX_FILES = saved.max;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
