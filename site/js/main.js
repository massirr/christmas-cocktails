// Entry point: loads the data, keeps the guest's state, and draws the screen the URL asks for.
import { pickLang, setStrings, t, getLang } from './i18n.js?v=dev';
import { load, save, swipe, unswipe, undo, secondChance, liked, passed, remaining } from './store.js?v=dev';
import { parse } from './router.js?v=dev';
import { renderDeck } from './deck.js?v=dev';
import { renderProfile } from './profile.js?v=dev';
import { renderStep } from './recipe.js?v=dev';
import { renderMatches, renderAll } from './lists.js?v=dev';
import { renderBar } from './bar.js?v=dev';
import './menu.js?v=dev';
import { trees } from './trees.js?v=dev';

// no-cache: always ask the server whether the drinks changed (it answers 304 when they didn't).
const get = f => fetch(`data/${f}.json`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
const data = await Promise.all(['drinks', 'ui', 'ingredients', 'settings'].map(get)).catch(() => null);
if (!data) {
  document.getElementById('view').textContent = "Couldn't load the drinks. Reload the page. · Laden mislukt, herlaad de pagina. · Chargement raté, recharge la page.";
  throw new Error('data failed to load');
}
const [drinks, ui, ingredients, settings] = data;
const byId = Object.fromEntries(drinks.map(d => [d.id, d]));
const view = document.getElementById('view');
trees(document.querySelector('.trees'));
const langButtons = document.querySelectorAll('[data-lang]');

let state = load();
state.swipes = state.swipes.filter(x => byId[x.id]); // drinks removed from the deck since the last visit
const set = s => { state = s; save(state); render(); };

function setLang(l) {
  state = { ...state, lang: l };
  save(state);
  setStrings(ui, l);
  document.documentElement.lang = l;
  for (const b of langButtons) b.setAttribute('aria-pressed', String(b.dataset.lang === l));
  document.querySelector('.langs').setAttribute('aria-label', t('language'));
  document.title = t('title');
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  render();
}

// Shared with every screen module.
const ctx = {
  drinks, byId, ingredients, settings, ui,
  likedIds: () => liked(state),
  setList: hash => { lastList = hash; },
  get state() { return state; },
  ingName: key => ingredients[key]?.[getLang()] ?? key,
  isLiked: id => state.swipes.some(x => x.id === id && x.like),
  toggleLike: id => {
    set(ctx.isLiked(id) ? unswipe(state, id) : swipe(state, id, true));
    view.querySelector('[aria-pressed], .step.done .cta')?.focus(); // keep keyboard focus after the redraw
  },
  backTo: () => lastList,
  prev: () => prevHash,
};
let lastList = '#/'; // where "close" on a profile goes: the deck, Matches or All (with its search)
let prevHash = '#/', curHash = location.hash; // where "back" on the bar set goes: the screen that linked to it

function render() {
  const r = parse(location.hash);
  const d = r.id && byId[r.id];
  const tab = ['deck', 'matches', 'all', 'bar'].includes(r.view) ? r.view : null; // drink and step pages aren't in the menu
  for (const a of document.querySelectorAll('[data-tab]')) a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  for (const b of document.querySelectorAll('.count')) b.textContent = liked(state).length || '';
  view.replaceChildren();
  document.onkeydown = null;
  view.className = 'view-' + r.view;
  if (r.id && !d) return void (location.hash = '#/'); // a shared link to a drink that no longer exists
  if (r.view === 'drink') return renderProfile(view, d, ctx);
  if (r.view === 'step') return renderStep(view, d, r.n, ctx);
  if (r.view === 'bar') return renderBar(view, ctx);
  lastList = location.hash || '#/';
  if (r.view === 'matches') return renderMatches(view, ctx);
  if (r.view === 'all') return renderAll(view, r.q, ctx);
  renderDeck(view, remaining(drinks, state), {
    swipe: (id, like) => set(swipe(state, id, like)),
    undo: () => set(undo(state)),
    secondChance: () => set(secondChance(state)),
    open: id => { location.hash = `#/d/${id}`; },
    canUndo: state.swipes.length > 0,
    anyPassed: passed(state).length > 0,
  });
}

for (const b of langButtons) b.addEventListener('click', () => setLang(b.dataset.lang));
addEventListener('hashchange', () => {
  if (location.hash !== curHash) { prevHash = curHash.startsWith('#/bar') ? prevHash : curHash || '#/'; curHash = location.hash; }
  render(); scrollTo(0, 0); view.focus({ preventScroll: true });
});
setLang(pickLang(state.lang, navigator.languages?.length ? navigator.languages : [navigator.language || 'en']));
