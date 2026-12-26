// Matches (liked drinks) and All drinks (grouped by base, with search and the IBA fallback).
import { h, icon, glass } from './dom.js?v=dev';
import { t, getLang } from './i18n.js?v=dev';
import { search } from './search.js?v=dev';

const BASES = ['gin', 'rum', 'vodka', 'tequila', 'whisky', 'brandy', 'wine', 'other', 'mocktail'];

const tile = (d, passed) => h('a', { class: `tile c-${d.colour}${passed ? ' passed' : ''}`, href: `#/d/${d.id}` },
  glass(d), h('span', { class: 'tname' }, d.name[getLang()]),
  passed && h('span', { class: 'sr' }, ` (${t('passedNote')})`));

// After a removal, focus goes to the × that took its place (or the one before, or the empty page's button).
const unlike = (e, id, ctx) => {
  const i = [...document.querySelectorAll('.unlike')].indexOf(e.currentTarget);
  ctx.toggleLike(id);
  const left = document.querySelectorAll('.unlike');
  (left[i] ?? left[i - 1] ?? document.querySelector('.empty .cta'))?.focus();
};

const grid = (drinks, isPassed = () => false, ctx) => h('div', { class: 'grid' }, drinks.map(d => ctx
  ? h('div', { class: 'keep' }, tile(d), h('button', { class: 'unlike', title: t('unlike').replace('{name}', d.name[getLang()]),
      'aria-label': t('unlike').replace('{name}', d.name[getLang()]), onclick: e => unlike(e, d.id, ctx) }, icon('x')))
  : tile(d, isPassed(d.id))));

export function renderMatches(root, ctx) {
  const mine = ctx.likedIds().map(id => ctx.byId[id]).filter(Boolean);
  root.append(h('section', { class: 'list' },
    h('h1', {}, t('matches')),
    mine.length ? grid(mine, undefined, ctx) : h('div', { class: 'empty' },
      icon('heart', 'glass'), h('p', {}, t('matchesEmpty')), h('a', { class: 'cta', href: '#/' }, t('deck')))));
}

export function renderAll(root, q, ctx) {
  const results = h('div', { class: 'results', 'aria-live': 'polite' });
  const isPassed = id => ctx.state.swipes.some(x => x.id === id && !x.like);
  const iba = query => h('a', { class: 'cta alt iba', href: `https://iba-world.com/?s=${encodeURIComponent(query)}`, target: '_blank', rel: 'noopener' },
    icon('out'), ' ', t('ibaMore'));

  const show = query => {
    const found = search(ctx.drinks, ctx.ingredients, query, ctx.ui);
    if (!query.trim()) {
      results.replaceChildren(...BASES.map(b => {
        const group = ctx.drinks.filter(d => d.base === b);
        return group.length && h('section', { class: 'group' }, h('h2', {}, t('base.' + b)), grid(group, isPassed));
      }).filter(Boolean));
    } else {
      results.replaceChildren(found.length ? grid(found, isPassed) : h('p', { class: 'none' }, t('notFound')),
        found.length <= 3 && iba(query.trim()));
    }
  };

  const input = h('input', { id: 'q', type: 'search', value: q, placeholder: t('searchPlaceholder'), autocomplete: 'off', enterkeyhint: 'search',
    oninput: () => {
      const hash = input.value.trim() ? `#/search/${encodeURIComponent(input.value.trim())}` : '#/all';
      history.replaceState(null, '', hash); // update the link without redrawing the page or losing focus
      ctx.setList(hash);
      show(input.value);
    } });
  root.append(h('section', { class: 'list' },
    h('h1', {}, t('all')),
    h('label', { class: 'search', for: 'q' }, icon('search'), h('span', { class: 'sr' }, t('searchLabel')), input),
    h('p', { class: 'searchhint', 'aria-hidden': 'true' }, t('searchLabel')),
    h('p', { class: 'searchhint', 'aria-hidden': 'true' }, t('fadedHint')), // screen readers hear passedNote on each tile
    results));
  show(q);
}
