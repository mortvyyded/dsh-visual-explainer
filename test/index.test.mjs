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

test('client CSS matches marker cards and legacy SVG cards under /visuals/', () => {
  const css = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  assert.match(css, /img\[src\*="-dsh-visual\.svg"\]/);
  assert.match(css, /img\[src\*="\/visuals\/"\]\[src\$="\.svg"\]/);
  assert.doesNotMatch(css, /img\[src\*="visuals"\]/);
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
    const base = Date.now() / 1000 - 100;
    for (let i = 0; i < 5; i++) {
      const f = path.join(dir, `old-${i}-dsh-visual.svg`);
      fs.writeFileSync(f, '<svg xmlns="http://www.w3.org/2000/svg"/>');
      fs.utimesSync(f, base + i * 10, base + i * 10);
    }
    const userFile = path.join(dir, 'user.svg');
    fs.writeFileSync(userFile, '<svg xmlns="http://www.w3.org/2000/svg"/>');
    fs.utimesSync(userFile, base - 999, base - 999);
    process.env.DSH_VISUALS_DIR = dir;
    process.env.DSH_VISUALS_MAX_FILES = '2';
    const result = await loadTool().execute({ spec: { kind: 'hero', value: '42' }, theme: 'dark' });
    const files = svgFiles(dir);
    assert.equal(files.length, 3, files.join(', '));
    assert.ok(files.includes(path.basename(result.path)));
    assert.ok(files.includes('old-4-dsh-visual.svg'), 'the newest old plugin card must be kept');
    assert.ok(files.includes('user.svg'), 'non-plugin SVG files must never be pruned');
    for (let i = 0; i < 4; i++) assert.ok(!files.includes(`old-${i}-dsh-visual.svg`), `old-${i}-dsh-visual.svg should be pruned`);
  } finally {
    if (saved.dir === undefined) delete process.env.DSH_VISUALS_DIR; else process.env.DSH_VISUALS_DIR = saved.dir;
    if (saved.max === undefined) delete process.env.DSH_VISUALS_MAX_FILES; else process.env.DSH_VISUALS_MAX_FILES = saved.max;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('theme detection reads preference only from the ui-theme block', async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-home-'));
  const profileDir = path.join(home, 'profiles', 'desktop');
  fs.mkdirSync(profileDir, { recursive: true });
  const configFile = path.join(profileDir, 'cordis.patch.yml');
  const envNames = ['DSH_HOME', 'DSH_VISUALS_DIR', 'DSH_UI_THEME', 'DSH_THEME', 'DSH_PROFILE'];
  const saved = Object.fromEntries(envNames.map((name) => [name, process.env[name]]));
  try {
    process.env.DSH_HOME = home;
    process.env.DSH_VISUALS_DIR = path.join(home, 'visuals');
    delete process.env.DSH_UI_THEME;
    delete process.env.DSH_THEME;
    delete process.env.DSH_PROFILE;
    fs.writeFileSync(configFile, [
      '- id: notifications',
      '  name: "@deepseek-ai/dsh-client-ui-notifications"',
      '  config:',
      '    preference: light',
      '- id: ui-theme',
      '  name: "@deepseek-ai/dsh-client-ui-theme"',
      '  config:',
      '    preference: dark',
      '',
    ].join('\n'));
    const tool = loadTool();
    const dark = await tool.execute({ spec: { kind: 'hero', value: '1' } });
    assert.equal(dark.theme, 'dark');
    fs.writeFileSync(configFile, [
      '- id: notifications',
      '  config:',
      '    preference: dark',
      '- id: ui-theme',
      '  config:',
      '    preference: light',
      '',
    ].join('\n'));
    const light = await tool.execute({ spec: { kind: 'hero', value: '1' } });
    assert.equal(light.theme, 'light');
  } finally {
    for (const name of envNames) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test('raw SVG title entities decode once and raw cards keep their real size', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-visual-'));
  const saved = { dir: process.env.DSH_VISUALS_DIR };
  try {
    process.env.DSH_VISUALS_DIR = dir;
    const result = await loadTool().execute({
      svg: '  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><title>A &amp;lt; B</title><rect width="1" height="1"/></svg>  ',
      theme: 'dark',
    });
    assert.strictEqual(result.markdown, `![A &lt; B](<${result.path.replace(/\\/g, '/')}>)`);
    assert.equal(result.width, 40);
    assert.equal(result.height, 20);
    assert.equal(fs.readFileSync(result.path, 'utf8').startsWith('<svg'), true);
  } finally {
    if (saved.dir === undefined) delete process.env.DSH_VISUALS_DIR; else process.env.DSH_VISUALS_DIR = saved.dir;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
