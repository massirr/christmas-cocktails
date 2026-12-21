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
// Over 100 ml just the amount. Up to 10 ml the bar spoon (≈5 ml) is more honest than "a sliver of a cup".
export function cups(ml, jigger, w) {
  const about = ` (≈${ml} ml)`;
  if (ml > 100) return `≈${ml} ml`; // top-ups: nobody pours 150 ml with a jigger
  if (ml <= 10) { const n = Math.max(1, Math.round(ml / 5)); return `${n}× ${w.spoon} (≈${n * 5} ml)`; } // shown ml = what the spoons hold
  let best;
  for (let b = 0; b <= 4; b++) for (let s = 0; s <= 1; s++) for (let h = 0; h <= 1; h++) {
    if (!b && !s && !h) continue;
    const diff = Math.abs(b * jigger.big + s * jigger.small + h * jigger.small / 2 - ml);
    const pours = b + s + h;
    if (!best || diff < best.diff || (diff === best.diff && pours < best.pours)) best = { b, s, h, diff, pours };
  }
  const parts = [];
  if (best.b) parts.push(best.b > 1 ? `${best.b}× ${w.big}` : w.big);
  if (best.s) parts.push(w.small);
  if (best.h) parts.push(`${w.half} ${w.small}`);
  return parts.join(' + ') + about;
}

export const fill = (text, jigger, w) => text.replace(/\{(\d+(?:\.\d+)?)\}/g, (_, n) => cups(Number(n), jigger, w));
