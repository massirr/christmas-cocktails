// What a guest did, kept on their own phone (localStorage). State: { swipes: [{id, like}], lang }.
const KEY = 'cc:v1';
const fresh = () => ({ swipes: [], lang: null });

export function load() {
  try {
    const s = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? 'null');
    if (!s || !Array.isArray(s.swipes)) return fresh();
    return { swipes: s.swipes.filter(x => x && typeof x.id === 'string' && typeof x.like === 'boolean'), lang: typeof s.lang === 'string' ? s.lang : null };
  } catch { return fresh(); }
}

export function save(s) {
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: just don't remember */ }
}

export const swipe = (s, id, like) => ({ ...s, swipes: [...s.swipes.filter(x => x.id !== id), { id, like }] });
export const unswipe = (s, id) => ({ ...s, swipes: s.swipes.filter(x => x.id !== id) });
export const undo = s => ({ ...s, swipes: s.swipes.slice(0, -1) });
export const secondChance = s => ({ ...s, swipes: s.swipes.filter(x => x.like) });
export const liked = s => s.swipes.filter(x => x.like).map(x => x.id).reverse();
export const passed = s => s.swipes.filter(x => !x.like).map(x => x.id);
export const remaining = (drinks, s) => drinks.filter(d => !s.swipes.some(x => x.id === d.id));
