// Tiny DOM helpers: build elements without innerHTML, so drink text can never become markup.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(k => k != null && k !== false));
  return el;
}

const NS = 'http://www.w3.org/2000/svg';
const SPRITE = 'img/icons.svg?v=dev'; // ?v=dev becomes the commit id at deploy, so phones never mix old and new files
export function icon(name, cls = 'ic') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `${SPRITE}#i-${name}`);
  svg.append(use);
  return svg;
}

export const glass = d => icon('g-' + d.glass, 'glass');
// One keyboard handler per screen; typing in a field or using the language menu never triggers it.
export const onKeys = fn => { document.onkeydown = e => { if (!e.target.closest?.('input, select, textarea')) fn(e); }; };
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
