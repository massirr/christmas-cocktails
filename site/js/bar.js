// The bar set made visible: a drawing per pour next to every amount, and the "Your bar set" page.
import { h, icon, onKeys } from './dom.js?v=dev';
import { t, cups, pours, tokens, lines, tidy, words } from './i18n.js?v=dev';

const ART = { big: 'j-big', small: 'j-small', half: 'j-half', spoon: 't-spoon' };
export const TOOL_ART = { jigger: 'j-big', spoon: 't-spoon', shaker: 't-shaker', muddler: 't-muddler' };

// The jigger drawings for one amount (none for top-ups); the words next to them carry the meaning.
export const pourArt = (ml, jigger) => h('span', { class: 'pours' }, pours(ml, jigger).map(k => icon(ART[k], `ic pour ${k === 'spoon' ? 'wide' : 'tall'}`)));

// A recipe step as a short list; each {ml} becomes a chip: jigger drawing + "small cup (≈25 ml)".
export const stepList = (text, jigger) => h('ul', { class: 'lines' }, lines(text).map(line => h('li', {},
  tokens(line.replace(/\}\.$/, '}')).map(x => typeof x === 'string' ? x
    : amountChip(pourArt(x, jigger), tidy(cups(x, jigger, words())))))));

// One white tag that never tears across lines: drawings on the left, words on the right (wrapping inside if needed).
const amountChip = (art, text) => h('span', { class: 'amount' }, art, h('span', {}, text));

function tool(art, title, text) {
  return h('section', { class: 'tool' },
    h('div', { class: 'art' }, art),
    h('div', {}, h('h2', {}, title), h('p', {}, text)));
}

const sized = (kind, label, ml) => h('figure', {}, icon(ART[kind], 'ic big'), h('figcaption', {}, label, h('small', {}, `≈${ml} ml`)));

export function renderBar(root, ctx) {
  const j = ctx.settings.jigger, w = words();
  root.append(h('article', { class: 'barset' },
    h('div', { class: 'stephead' }, h('a', { class: 'link', href: ctx.prev() }, icon('back'), t('back'))),
    h('h1', {}, t('bar.title')),
    h('p', { class: 'intro' }, t('bar.intro')),
    tool(h('div', { class: 'sizes' }, sized('big', w.big, j.big), sized('small', w.small, j.small),
      sized('half', `${w.half} ${w.small}`, j.small / 2)), t('tool.jigger'), t('bar.jigger')),
    tool(icon('t-spoon', 'ic big'), t('tool.spoon'), t('bar.spoon')),
    tool(icon('t-shaker', 'ic big'), t('tool.shaker'), t('bar.shaker')),
    tool(icon('t-muddler', 'ic big'), t('tool.muddler'), t('bar.muddler'))));
  onKeys(e => { if (e.key === 'Escape') location.hash = ctx.prev(); });
}
