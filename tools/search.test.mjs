import { test } from 'node:test';
import assert from 'node:assert/strict';
import { norm, search } from '../site/js/search.js';

const L = (en, nl = en, fr = en) => ({ en, nl, fr });
const drinks = [
  { id: 'fizz', kind: 'cocktail', base: 'gin', taste: ['sour'], name: L('Gin Fizz'), bio: L('Lemony and light.'), ingredients: [{ key: 'gin' }, { key: 'lemon' }] },
  { id: 'lime', kind: 'cocktail', base: 'rum', taste: ['sweet'], name: L('Lime Thing'), bio: L('For gin lovers.'), ingredients: [{ key: 'rum' }, { key: 'lime' }] },
  { id: 'both', kind: 'cocktail', base: 'gin', taste: ['fresh'], name: L('Gimlet'), bio: L('Sharp.'), ingredients: [{ key: 'gin' }, { key: 'lime' }] },
  { id: 'brulee', kind: 'mocktail', base: 'mocktail', taste: ['creamy'], name: L('Crème Brûlée Shake'), bio: L('Dessert.'), ingredients: [] },
];
const ing = { gin: L('gin'), lemon: L('lemon', 'citroen', 'citron'), rum: L('rum'), lime: L('lime', 'limoen', 'citron vert') };
const labels = { en: { 'taste.sweet': 'sweet', 'taste.sour': 'sour', 'base.gin': 'Gin' }, nl: { 'taste.sweet': 'zoet' }, fr: { 'taste.sweet': 'sucré' } };
const ids = q => search(drinks, ing, q, labels).map(d => d.id);

test('norm strips accents, case and extra spaces', () => {
  assert.equal(norm('  Crème   Brûlée '), 'creme brulee');
});

test('every word must match', () => {
  assert.deepEqual(ids('gin lemon'), ['fizz']);
});

test('name hits outrank ingredient and bio hits', () => {
  assert.deepEqual(ids('gin'), ['fizz', 'both', 'lime']);
});

test('accents, languages and tastes', () => {
  assert.deepEqual(ids('creme'), ['brulee']);
  assert.deepEqual(ids('limoen'), ['lime', 'both']);
  assert.deepEqual(ids('SUCRE'), ['lime']);
});

test('nothing found or empty query', () => {
  assert.deepEqual(ids('zzz'), []);
  assert.deepEqual(ids('   '), []);
});
