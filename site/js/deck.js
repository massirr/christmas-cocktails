// The swipe deck: a fanned stack, drag or buttons or arrow keys, undo, and the end-of-deck screen.
import { h, icon, glass, reduced, onKeys } from './dom.js?v=dev';
import { t, getLang } from './i18n.js?v=dev';

export const chips = d => h('ul', { class: 'chips' },
  h('li', {}, t('strength.' + d.strength)), ...d.taste.map(x => h('li', {}, t('taste.' + x))));

function card(d, i) {
  const lang = getLang();
  return h('article', { class: `card c-${d.colour} n${i}`, 'data-id': d.id, 'aria-hidden': i ? 'true' : null },
    h('span', { class: 'stamp yes' }, t('like')),
    h('span', { class: 'stamp no' }, t('pass')),
    h('div', { class: 'art' }, glass(d)),
    chips(d),
    h('h2', { class: 'name' }, d.name[lang]),
    h('p', { class: 'bio' }, d.bio[lang]));
}

// on: { swipe(id, like), undo(), open(id), secondChance(), canUndo, anyPassed }
export function renderDeck(root, left, on) {
  if (!left.length) {
    document.onkeydown = null;
    return root.append(h('section', { class: 'end' },
      h('div', { class: 'art' }, icon('sparkle', 'glass')),
      h('h1', {}, t('endTitle')),
      on.anyPassed && h('p', {}, t('endText')),
      on.anyPassed && h('button', { class: 'cta', onclick: on.secondChance }, t('secondChance')),
      h('a', { class: 'cta alt', href: '#/matches' }, t('toMatches')),
      on.canUndo && h('button', { class: 'link', onclick: on.undo }, icon('undo'), t('undo'))));
  }
  const top3 = left.slice(0, 3);
  const stack = h('div', { class: 'stack' }, ...top3.map(card).reverse());
  const top = stack.lastElementChild;
  let busy = false;

  const fly = like => {
    if (busy) return;
    busy = true;
    top.classList.add('fly');
    top.style.transform = `translateX(${like ? 150 : -150}%) rotate(${like ? 24 : -24}deg)`;
    top.style.opacity = reduced() ? '0' : '';
    setTimeout(() => on.swipe(top3[0].id, like), reduced() ? 120 : 260);
  };

  drag(top, fly, () => on.open(top3[0].id));
  top.tabIndex = 0;
  top.setAttribute('role', 'button');
  top.setAttribute('aria-label', top3[0].name[getLang()]);

  // Each round button carries its word underneath, so nobody has to guess what the X does.
  const btn = (cls, name, label, fn, disabled) => h('div', { class: 'act' },
    h('button', { class: `btn ${cls}`, id: 'b-' + label, onclick: fn, disabled }, icon(name)),
    h('label', { for: 'b-' + label }, t(label)));
  root.append(stack,
    h('div', { class: 'actions' },
      btn('small', 'undo', 'undo', () => !busy && on.undo(), !on.canUndo),
      btn('', 'x', 'pass', () => fly(false)),
      btn('like', 'heart', 'like', () => fly(true))),
    h('p', { class: 'hint' }, t('hint')));

  onKeys(e => {
    if (e.key === 'ArrowRight') fly(true);
    else if (e.key === 'ArrowLeft') fly(false);
    else if (e.key === 'Enter' && e.target === top) on.open(top3[0].id);
    else if ((e.metaKey || e.ctrlKey) && e.key === 'z' && on.canUndo && !busy) on.undo();
  });
}

// Pointer drag (touch and mouse share one code path). Past a third of the card width = a swipe.
function drag(el, fly, tap) {
  let x0, y0, dx = 0, dy = 0, down = false;
  el.addEventListener('pointerdown', e => {
    down = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0;
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
  });
  el.addEventListener('pointermove', e => {
    if (!down) return;
    dx = e.clientX - x0; dy = e.clientY - y0;
    el.style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 18}deg)`;
    el.style.setProperty('--yes', Math.max(0, Math.min(1, dx / 100)));
    el.style.setProperty('--no', Math.max(0, Math.min(1, -dx / 100)));
  });
  const reset = () => {
    down = false;
    el.classList.remove('dragging');
    el.style.transform = '';
    el.style.setProperty('--yes', 0);
    el.style.setProperty('--no', 0);
  };
  el.addEventListener('pointerup', () => {
    if (!down) return;
    if (Math.abs(dx) > el.offsetWidth / 3) { down = false; el.classList.remove('dragging'); return fly(dx > 0); }
    const isTap = Math.abs(dx) < 6 && Math.abs(dy) < 6;
    reset();
    if (isTap) tap();
  });
  el.addEventListener('pointercancel', reset);
}
