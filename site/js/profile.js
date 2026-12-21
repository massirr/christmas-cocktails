// A drink's profile: photo (or line glass), what's in it in cups, tools, and the way into the recipe.
import { h, icon, glass, onKeys } from './dom.js?v=dev';
import { t, getLang, cups, words, unit } from './i18n.js?v=dev';
import { chips } from './deck.js?v=dev';
import { pourArt, TOOL_ART } from './bar.js?v=dev';

export function amount(i, jigger) {
  if (i.ml) return cups(i.ml, jigger, words()); // the column keeps it whole when there's room, wraps between words when not
  if (i.unit) return unit(i.unit, i.n);
  return '';
}

// Two sizes; the browser picks by screen width and pixel density. Fixed ratio = nothing jumps while loading.
export function photo(d) {
  if (!d.photo) return h('div', { class: `hero c-${d.colour}` }, glass(d));
  const p = d.photo, src = w => `img/drinks/${d.id}-${w}.webp`;
  return h('figure', { class: 'hero photo' },
    h('img', { src: src(480), srcset: `${src(480)} 480w, ${src(960)} 960w`, sizes: '(min-width: 560px) 480px, 100vw',
      alt: d.name[getLang()], width: 480, height: 360, loading: 'lazy', decoding: 'async' }),
    // The licences need the credit; behind ⓘ it stays one tap away without covering the photo.
    h('details', { class: 'credit' }, h('summary', { 'aria-label': t('photoCredit'), title: t('photoCredit') }, 'i'), h('p', {}, `${t('photo')}: `, h('a', { href: p.source, target: '_blank', rel: 'noopener' }, p.author || 'Wikimedia Commons'),
      ', ', p.licenceUrl ? h('a', { href: p.licenceUrl, target: '_blank', rel: 'noopener' }, p.licence) : p.licence, ` (${t('cropped')})`)));
}

export function renderProfile(root, d, ctx) {
  const lang = getLang(), isLiked = ctx.isLiked(d.id);
  root.append(h('article', { class: `profile c-${d.colour}` },
    h('div', { class: 'bar' },
      h('a', { class: 'btn small', href: ctx.backTo(), 'aria-label': t('close'), title: t('close') }, icon('x')),
      h('button', { class: `btn small${isLiked ? ' like' : ''}`, 'aria-label': t('like'), 'aria-pressed': String(isLiked),
        onclick: () => ctx.toggleLike(d.id) }, icon('heart'))),
    photo(d),
    h('div', { class: 'body' },
      chips(d),
      h('h1', {}, d.name[lang]),
      h('p', { class: 'bio' }, d.bio[lang]),
      h('h2', {}, t('ingredients')),
      h('ul', { class: 'ings' }, d.ingredients.map(i => h('li', {},
        i.ml ? pourArt(i.ml, ctx.settings.jigger) : h('span', { class: 'pours' }),
        h('span', { class: 'amt' }, ...amount(i, ctx.settings.jigger).split(/ (?=\(≈)/).map((x, k) => k ? h('small', {}, x) : x)),
        h('span', {}, ctx.ingName(i.key), i.garnish && h('em', {}, ` (${t('garnish')})`))))),
      h('div', { class: 'toolshead' }, h('h2', {}, t('tools')), h('a', { class: 'link', href: '#/bar' }, t('bar.what'))),
      h('ul', { class: 'chips tools' },
        h('li', {}, icon('g-' + d.glass, 'ic pour'), t('glass.' + d.glass)),
        d.tools.map(x => h('li', {}, icon(TOOL_ART[x], 'ic pour'), t('tool.' + x)))),
      h('a', { class: 'cta', href: `#/d/${d.id}/1` }, t('letsMake')),
      d.iba && h('a', { class: 'link', href: `https://iba-world.com/iba-cocktail/${d.iba}/`, target: '_blank', rel: 'noopener' },
        icon('out'), t('ibaLink')))));
  onKeys(e => { if (e.key === 'Escape') location.hash = ctx.backTo(); });
}
