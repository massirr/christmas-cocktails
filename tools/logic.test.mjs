import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickLang, cups, fill, setStrings, t } from '../site/js/i18n.js';
import { load, swipe, unswipe, undo, secondChance, liked, passed, remaining } from '../site/js/store.js';
import { parse } from '../site/js/router.js';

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

test('fill replaces {ml} tokens', () => {
  assert.equal(fill('Add {50}.', J, W), 'Add big cup (≈50 ml).');
  assert.equal(fill('No tokens', J, W), 'No tokens');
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
