// Christmas trees drifting down behind the page like snow: slow fall, a gentle sway, a slight rock (no spinning).
// Parallax: scrolling moves them at a fraction of the page's speed; bigger trees are "nearer" and move more.
import { icon } from './dom.js?v=dev';

const COLOURS = ['mint', 'lime', 'gum', 'lilac', 'sky'];
const rnd = (a, b) => a + Math.random() * (b - a);

// Where tree f is at time t (s) with the page scrolled by `scroll` px, on a W×H screen.
export function place(f, t, scroll, W, H) {
  const loop = H + 100; // leaves 50px below the bottom, comes back 50px above the top
  return {
    x: f.x * W + f.a * Math.sin(t * f.w + f.p),
    y: (((f.y * loop + f.v * t - scroll * f.k) % loop) + loop) % loop - 50,
    r: f.r * Math.sin(t * f.wr + f.p),
  };
}

export function trees(layer) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = innerWidth, H = innerHeight;
  const n = Math.round(Math.min(20, Math.max(8, (W * H) / 28000)));
  const all = Array.from({ length: n }, (_, i) => {
    const s = rnd(18, 44), near = (s - 18) / 26; // 0 = small and far, 1 = big and near
    const el = icon('tree', `ic tree c-${COLOURS[i % COLOURS.length]}`);
    el.style.width = el.style.height = `${s}px`;
    layer.append(el);
    return { el, x: Math.random(), y: Math.random(), v: 10 + near * 18, k: 0.15 + near * 0.35,
      a: rnd(8, 22), w: rnd(0.5, 1.2), p: rnd(0, 6.3), r: rnd(6, 12), wr: rnd(0.4, 0.9) };
  });
  const draw = t => {
    for (const f of all) {
      const { x, y, r } = place(f, t, scrollY, W, H);
      f.el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`;
    }
  };
  // iOS shrinks the toolbar while scrolling (height changes ~80px): ignore that, or every tree would jump.
  addEventListener('resize', () => {
    if (innerWidth === W && innerHeight <= H) return;
    W = innerWidth; H = Math.max(H, innerHeight);
    if (still) draw(0);
  });
  if (still) return draw(0); // "reduce motion" on the phone: they stand still
  const frame = ms => { draw(ms / 1000); requestAnimationFrame(frame); }; // pauses by itself when the tab is hidden
  requestAnimationFrame(frame);
}
