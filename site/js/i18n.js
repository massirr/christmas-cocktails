// Language choice, UI strings, and the jigger wording for {ml} tokens in recipe steps.
export const LANGS = ['en', 'nl', 'fr'];
let ui = {}, lang = 'en';

export function pickLang(saved, navLangs) {
  if (LANGS.includes(saved)) return saved;
  const hit = navLangs.map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS.includes(l));
  return hit || 'en';
}

export function setStrings(strings, l) { ui = strings; lang = l; }
export const getLang = () => lang;
export const t = key => ui[lang]?.[key] ?? ui.en?.[key] ?? key;
export const words = () => ({ big: t('cup.big'), small: t('cup.small'), half: t('cup.half'), spoon: t('cup.spoon') });

// Closest mix of big cups, one small cup and half a small cup; ties go to fewer pours.
// Over 100 ml no jigger (top-ups). Up to 10 ml bar spoons (≈5 ml) are more honest than "a sliver of a cup".
// Returns one entry per pour: 'big' | 'small' | 'half' | 'spoon'. Drives both the words and the drawings.
export function pours(ml, jigger) {
  if (ml > 100) return [];
  if (ml <= 10) return Array(Math.max(1, Math.round(ml / 5))).fill('spoon');
  let best;
  for (let b = 0; b <= 4; b++) for (let s = 0; s <= 1; s++) for (let h = 0; h <= 1; h++) {
    if (!b && !s && !h) continue;
    const diff = Math.abs(b * jigger.big + s * jigger.small + h * jigger.small / 2 - ml);
    const n = b + s + h;
    if (!best || diff < best.diff || (diff === best.diff && n < best.n)) best = { b, s, h, diff, n };
  }
  return [...Array(best.b).fill('big'), ...Array(best.s).fill('small'), ...Array(best.h).fill('half')];
}

export function cups(ml, jigger, w) {
  const p = pours(ml, jigger), count = k => p.filter(x => x === k).length;
  if (!p.length) return `≈${ml} ml`;
  if (p[0] === 'spoon') return `${p.length}× ${w.spoon} (≈${p.length * 5} ml)`; // shown ml = what the spoons hold
  const parts = [];
  if (count('big')) parts.push(count('big') > 1 ? `${count('big')}× ${w.big}` : w.big);
  if (count('small')) parts.push(w.small);
  if (count('half')) parts.push(`${w.half} ${w.small}`);
  return parts.join(' + ') + ` (≈${ml} ml)`;
}

// 'Add {50}.' → ['Add ', 50, '.']: text and ml alternate, so screens can draw each amount.
export const tokens = text => text.split(/\{(\d+(?:\.\d+)?)\}/).map((x, i) => i % 2 ? Number(x) : x);

// A step as short lines: one per sentence (after . or !, not after ?, because "No syrup? 2 bar spoons of sugar."
// belongs together), and a new line after each amount in a run like "gin: {45}, vodka: {15}, and Lillet: {7.5}".
export const lines = text => text.split(/(?<=[.!])\s+(?=[\p{Lu}\d{])/u).flatMap(s => s.split(/(?<=\}),\s+/));

// Keep "petit côté" and "(≈45 ml)" whole: only the spaces around "+" and before "(" may wrap.
export const tidy = s => s.split(' + ').map(p => p.split(' (').map(x => x.replaceAll(' ', '\u00a0')).join(' (')).join(' + ');

// "{n} slices" with n = 1 reads "1 slices"; a ".1" string holds the singular when the language needs one.
export const unit = (u, n) => (n === 1 && ui[lang]?.[`unit.${u}.1`]) || t('unit.' + u).replace('{n}', n ?? '');
