// One step per screen. Step total+1 is the "Cheers" screen. Arrow keys move between steps.
import { h, icon, glass, onKeys } from './dom.js';
import { t, getLang } from './i18n.js';
import { stepText } from './bar.js';

export function renderStep(root, d, n, ctx) {
  const lang = getLang(), steps = d.steps[lang], total = steps.length;
  n = Math.min(n, total + 1);
  const url = k => k < 1 ? `#/d/${d.id}` : `#/d/${d.id}/${k}`;
  const head = h('div', { class: 'stephead' },
    h('a', { class: 'link', href: `#/d/${d.id}` }, icon('back'), d.name[lang]),
    n <= total && h('span', { class: 'count' }, t('step').replace('{n}', n).replace('{total}', total)));

  if (n > total) {
    root.append(head, h('section', { class: `step done c-${d.colour}` },
      h('div', { class: 'art' }, glass(d)),
      h('h1', {}, t('cheers')),
      h('p', {}, t('cheersText')),
      !ctx.isLiked(d.id) && h('button', { class: 'cta', onclick: () => ctx.toggleLike(d.id) }, icon('heart'), ' ', t('like')),
      h('a', { class: 'cta alt', href: '#/' }, t('toDeck'))));
  } else {
    root.append(head,
      h('section', { class: `step c-${d.colour}`, 'aria-live': 'polite' },
        h('p', { class: 'num' }, String(n)),
        h('p', { class: 'text' }, stepText(steps[n - 1], ctx.settings.jigger)),
        h('a', { class: 'link', href: '#/bar' }, icon('j-small', 'ic pour'), t('bar.what'))),
      h('ol', { class: 'dots', 'aria-hidden': 'true' }, steps.map((_, i) => h('li', { class: i < n ? 'on' : '' }))),
      h('div', { class: 'stepnav' },
        h('a', { class: 'cta alt', href: url(n - 1) }, t('back')),
        h('a', { class: 'cta', href: url(n + 1) }, n === total ? t('cheers') : t('next'))));
  }
  onKeys(e => {
    if (e.key === 'ArrowRight' && n <= total) location.hash = url(n + 1);
    else if (e.key === 'ArrowLeft') location.hash = url(n - 1);
    else if (e.key === 'Escape') location.hash = `#/d/${d.id}`;
  });
}
