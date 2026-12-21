// Search drinks by name, ingredient, taste or description, in all three languages at once.
const LANGS = ['en', 'nl', 'fr'];
export const norm = s => (s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

// Weights: name 3, ingredient / taste / base 2, description 1. Every word has to hit something.
export function search(drinks, ingNames, q, labels = {}) {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return [];
  const all = (obj) => norm(LANGS.map(l => obj?.[l] ?? '').join(' '));
  const label = key => norm(LANGS.map(l => labels[l]?.[key] ?? '').join(' '));
  const hits = [];
  drinks.forEach((d, i) => {
    const fields = [
      [3, all(d.name)],
      [2, [...d.ingredients.map(x => all(ingNames[x.key]) + ' ' + x.key), ...d.taste.map(x => label('taste.' + x)),
        label('base.' + d.base), d.kind === 'mocktail' ? label('alcoholFree') : ''].join(' ')],
      [1, all(d.bio)],
    ];
    let score = 0;
    for (const w of words) {
      const best = Math.max(0, ...fields.filter(([, text]) => text.includes(w)).map(([weight]) => weight));
      if (!best) return;
      score += best;
    }
    hits.push({ d, score, i });
  });
  return hits.sort((a, b) => b.score - a.score || a.i - b.i).map(x => x.d);
}
