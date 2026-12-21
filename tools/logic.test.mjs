import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickLang, cups, pours, tokens, lines, tidy, setStrings, t, unit } from '../site/js/i18n.js';
import { load, swipe, unswipe, undo, secondChance, liked, passed, remaining } from '../site/js/store.js';
import { parse } from '../site/js/router.js';
import { place } from '../site/js/trees.js';

const J = { small: 25, big: 50 };
const W = { big: 'big cup', small: 'small cup', half: '½', spoon: 'bar spoon' };

test('cups: jigger wording', () => {
  assert.equal(cups(50, J, W), 'big cup (≈50 ml)');
  assert.equal(cups(25, J, W), 'small cup (≈25 ml)');
  assert.equal(cups(75, J, W), 'big cup + small cup (≈75 ml)');
  assert.equal(cups(15, J, W), '½ small cup (≈15 ml)');
  assert.equal(cups(60, J, W), 'big cup + ½ small cup (≈60 ml)');
  assert.equal(cups(100, J, W), '2× big cup (≈100 ml)');
  assert.equal(cups(120, J, W), '≈120 ml');
  assert.equal(cups(5, J, W), '1× bar spoon (≈5 ml)');
  assert.equal(cups(10, J, W), '2× bar spoon (≈10 ml)');
  assert.equal(cups(7.5, J, W), '2× bar spoon (≈10 ml)'); // ml shown matches the spoons
});

test('pours: which drawings an amount needs', () => {
  assert.deepEqual(pours(50, J), ['big']);
  assert.deepEqual(pours(60, J), ['big', 'half']);
  assert.deepEqual(pours(100, J), ['big', 'big']);
  assert.deepEqual(pours(25, J), ['small']);
  assert.deepEqual(pours(7.5, J), ['spoon', 'spoon']);
  assert.deepEqual(pours(150, J), []); // top-ups: no jigger
});

test('tokens splits steps into text and ml', () => {
  assert.deepEqual(tokens('Add {50}, then {7.5}.'), ['Add ', 50, ', then ', 7.5, '.']);
  assert.deepEqual(tokens('No tokens'), ['No tokens']);
});

test('lines: a line per sentence and per amount in a run', () => {
  assert.deepEqual(lines('Fill with ice. Add gin: {45}. No syrup? 2 bar spoons of sugar.'),
    ['Fill with ice.', 'Add gin: {45}.', 'No syrup? 2 bar spoons of sugar.']);
  assert.deepEqual(lines('Add gin: {45}, vodka: {15}, and Lillet: {7.5}.'), ['Add gin: {45}', 'vodka: {15}', 'and Lillet: {7.5}.']);
  assert.deepEqual(lines('Wait (≈45 ml). Then stir, gently.'), ['Wait (≈45 ml).', 'Then stir, gently.']);
});

test('tidy: amounts break only around + and before (≈ … ml)', () => {
  const nb = '\u00a0';
  assert.equal(tidy('grand côté + ½ petit côté (≈60 ml)'), `grand${nb}côté + ½${nb}petit${nb}côté (≈60${nb}ml)`);
  assert.equal(tidy('≈150 ml'), `≈150${nb}ml`);
});

test('pickLang', () => {
  assert.equal(pickLang(null, ['fr-BE']), 'fr');
  assert.equal(pickLang('nl', ['en']), 'nl');
  assert.equal(pickLang('de', ['de-DE']), 'en');
  assert.equal(pickLang(null, ['de', 'nl-BE']), 'nl');
});

test('t falls back to the key', () => {
  setStrings({ en: { like: 'Like' }, nl: { like: 'Leuk' } }, 'nl');
  assert.equal(t('like'), 'Leuk');
  assert.equal(t('nope'), 'nope');
});

test('swipe, undo, second chance', () => {
  let s = { swipes: [], lang: null };
  s = swipe(s, 'a', true); s = swipe(s, 'b', false); s = swipe(s, 'c', true);
  assert.deepEqual(liked(s), ['c', 'a']);
  assert.deepEqual(passed(s), ['b']);
  assert.deepEqual(liked(unswipe(s, 'c')), ['a']);
  s = undo(s);
  assert.deepEqual(liked(s), ['a']);
  s = secondChance(s);
  assert.deepEqual(passed(s), []);
  assert.deepEqual(liked(s), ['a']);
  const drinks = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(remaining(drinks, s).map(d => d.id), ['b', 'c']);
});

test('load survives junk in localStorage', () => {
  globalThis.localStorage = { getItem: () => '{bad', setItem() {} };
  assert.deepEqual(load(), { swipes: [], lang: null });
  globalThis.localStorage = { getItem: () => '{"swipes":"x"}', setItem() {} };
  assert.deepEqual(load(), { swipes: [], lang: null });
  delete globalThis.localStorage;
});

test('parse routes', () => {
  assert.deepEqual(parse(''), { view: 'deck' });
  assert.deepEqual(parse('#/'), { view: 'deck' });
  assert.deepEqual(parse('#/d/margarita'), { view: 'drink', id: 'margarita' });
  assert.deepEqual(parse('#/d/margarita/3'), { view: 'step', id: 'margarita', n: 3 });
  assert.deepEqual(parse('#/matches'), { view: 'matches' });
  assert.deepEqual(parse('#/all'), { view: 'all', q: '' });
  assert.deepEqual(parse('#/search/gin%20lime'), { view: 'all', q: 'gin lime' });
  assert.deepEqual(parse('#/zzz'), { view: 'deck' });
  assert.deepEqual(parse('#/search/100%'), { view: 'all', q: '100%' });
});

test('load drops swipes with a non-boolean like', () => {
  globalThis.localStorage = { getItem: () => '{"swipes":[{"id":"a","like":"false"},{"id":"b","like":false}],"lang":"fr"}', setItem() {} };
  assert.deepEqual(load(), { swipes: [{ id: 'b', like: false }], lang: 'fr' });
  delete globalThis.localStorage;
});

test('a unit with n = 1 is singular in every language', () => {
  const ui = JSON.parse(readFileSync(new URL('../site/data/ui.json', import.meta.url)));
  for (const lang of ['en', 'nl', 'fr']) {
    setStrings(ui, lang);
    for (const u of ['leaf', 'dash', 'slice', 'wedge', 'spoon']) {
      assert.ok(ui[lang][`unit.${u}.1`], `${lang} unit.${u}.1`);
      assert.equal(unit(u, 1), ui[lang][`unit.${u}.1`]);
      assert.equal(unit(u, 2), ui[lang]['unit.' + u].replace('{n}', 2));
    }
  }
});

test('background trees: scroll moves them slower than the page, and they loop top to bottom', () => {
  const f = { x: 0.5, y: 0.5, v: 20, k: 0.3, a: 10, w: 1, p: 0, r: 10, wr: 0.5 };
  const at = (t, scroll) => place(f, t, scroll, 390, 844);
  assert.equal(Math.round(at(0, 0).y - at(0, 100).y), 30); // page moves 100px, a k=0.3 tree moves 30px
  for (let t = 0; t < 300; t += 7) for (const scroll of [0, 450, 5000]) {
    const { y, r } = at(t, scroll);
    assert.ok(y >= -50 && y < 844 + 50, `y ${y}`);
    assert.ok(Math.abs(r) <= 10, 'rocks, never spins');
  }
});
