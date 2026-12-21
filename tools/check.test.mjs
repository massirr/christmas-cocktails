// Refuses broken drink data and oversized code files. Runs in CI (`node --test`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../site/', import.meta.url);
const json = f => JSON.parse(readFileSync(new URL('data/' + f, root)));
const drinks = json('drinks.json'), ingredients = json('ingredients.json'), ui = json('ui.json');
const LANGS = ['en', 'nl', 'fr'];
const COLOURS = ['mint', 'peach', 'gum', 'lemon', 'sky', 'lilac', 'lime', 'orange', 'coffee', 'berry'];
const GLASSES = ['martini', 'coupe', 'wine', 'flute', 'snifter', 'highball', 'rocks', 'mug'];
const BASES = ['gin', 'rum', 'vodka', 'tequila', 'whisky', 'brandy', 'wine', 'other', 'mocktail'];
const TOOLS = ['shaker', 'jigger', 'spoon', 'muddler'];

function* files(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = new URL(e.name + (e.isDirectory() ? '/' : ''), dir);
    if (e.isDirectory()) yield* files(p); else yield p;
  }
}

test('code files stay ≤ 200 lines', () => {
  for (const f of files(root)) {
    if (!/\.(js|css|html)$/.test(f.pathname)) continue;
    const n = readFileSync(f, 'utf8').split('\n').length - 1;
    assert.ok(n <= 200, `${f.pathname.split('/site/')[1]} has ${n} lines`);
  }
});

test('ui strings exist in every language', () => {
  for (const k of Object.keys(ui.en)) for (const l of LANGS) assert.ok(ui[l][k], `ui.${l}.${k} missing`);
});

test('every ingredient has 3 names', () => {
  for (const [k, v] of Object.entries(ingredients)) for (const l of LANGS) assert.ok(v[l], `ingredient ${k}.${l} missing`);
});

test('ids are unique slugs', () => {
  const ids = drinks.map(d => d.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
});

for (const d of drinks) test(`drink ${d.id}`, () => {
  assert.ok(['cocktail', 'mocktail'].includes(d.kind), 'kind');
  assert.ok(BASES.includes(d.base), `base ${d.base}`);
  assert.ok(COLOURS.includes(d.colour), `colour ${d.colour}`);
  assert.ok(GLASSES.includes(d.glass), `glass ${d.glass}`);
  assert.ok([0, 1, 2, 3].includes(d.strength), 'strength 0-3');
  assert.equal(d.kind === 'mocktail', d.strength === 0, 'mocktail ⇔ strength 0');
  for (const x of d.taste) assert.ok(ui.en['taste.' + x], `taste ${x}`);
  for (const x of d.tools) assert.ok(TOOLS.includes(x), `tool ${x}`);
  assert.ok(d.iba === null || /^[a-z0-9-]+$/.test(d.iba), 'iba slug');
  for (const i of d.ingredients) {
    assert.ok(ingredients[i.key], `ingredient ${i.key} not in ingredients.json`);
    assert.ok(i.ml === undefined || typeof i.ml === 'number', `${i.key} ml`);
    assert.ok(i.unit === undefined || ui.en['unit.' + i.unit], `${i.key} unit ${i.unit}`);
  }
  for (const l of LANGS) {
    assert.ok(d.name?.[l] && d.bio?.[l], `name/bio ${l}`);
    assert.ok(d.steps?.[l]?.length >= 2, `steps ${l}`);
    assert.equal(d.steps[l].length, d.steps.en.length, `step count ${l} differs from en`);
    for (const s of d.steps[l]) for (const m of s.matchAll(/\{([^}]*)\}/g)) assert.match(m[1], /^\d+(\.\d+)?$/, `token {${m[1]}} in ${l}`);
  }
  if (d.photo) {
    for (const k of ['author', 'licence', 'licenceUrl', 'source']) assert.ok(d.photo[k], `photo.${k}`);
    for (const w of [480, 960]) assert.ok(existsSync(new URL(`img/drinks/${d.id}-${w}.webp`, root)), `img ${d.id}-${w}.webp`);
  }
});

test('mocktails are spread through the deck (never more than 7 cocktails in a row)', () => {
  const runs = drinks.map(d => d.kind === 'mocktail' ? '|' : '.').join('').split('|');
  assert.ok(Math.max(...runs.map(r => r.length)) <= 7, runs.join('|'));
});

test('no two drinks share a photo', () => {
  const src = drinks.filter(d => d.photo).map(d => d.photo.source);
  assert.equal(new Set(src).size, src.length);
});

test('every code, style and sprite URL carries the deploy stamp ?v=dev', () => {
  const html = readFileSync('site/index.html', 'utf8');
  for (const m of html.matchAll(/(?:href|src)="((?:css|js)\/[^"]+)"/g)) assert.ok(m[1].endsWith('?v=dev'), m[1]);
  for (const m of html.matchAll(/img\/icons\.svg[^#"]*/g)) assert.equal(m[0], 'img/icons.svg?v=dev', 'index.html sprite');
  for (const f of readdirSync('site/js')) {
    const src = readFileSync(`site/js/${f}`, 'utf8');
    for (const m of src.matchAll(/from '(\.[^']+)'/g)) assert.ok(m[1].endsWith('?v=dev'), `${f}: ${m[1]}`);
    for (const m of src.matchAll(/img\/icons\.svg[^#'`]*/g)) assert.equal(m[0], 'img/icons.svg?v=dev', f);
  }
});

test('every page module parses (main.js and menu.js touch the page on load, so only their syntax is checked)', async () => {
  for (const f of readdirSync(new URL('../site/js/', import.meta.url))) {
    const url = new URL(`../site/js/${f}`, import.meta.url);
    if (['main.js', 'menu.js'].includes(f)) new Function(readFileSync(url, 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '').replace(/\bawait\b/g, ''));
    else await import(url);
  }
});
