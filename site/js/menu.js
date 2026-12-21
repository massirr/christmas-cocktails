// The ☰ menu: one button opens a card over the page; a choice, Esc or a tap outside closes it.
const button = document.querySelector('.burger');
const menu = document.getElementById('menu');

const toggle = open => {
  menu.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
};

button.addEventListener('click', () => toggle(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a, [data-lang]')) toggle(false); });
addEventListener('hashchange', () => toggle(false));
// Capture: while the menu is open, Esc closes it and arrows stay in it, before the page behind uses them.
addEventListener('keydown', e => {
  if (menu.hidden || !/^(Escape|Arrow)/.test(e.key)) return;
  e.stopImmediatePropagation();
  if (e.key === 'Escape') { toggle(false); button.focus(); }
}, true);
addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.top')) toggle(false); });
