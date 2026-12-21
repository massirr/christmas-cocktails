// Hash routes, so the phone's back button and shared links work without a server.
export function parse(hash) {
  const [, a, b, c] = (hash || '').replace(/^#/, '').split('/');
  if (a === 'd' && b) return c ? { view: 'step', id: b, n: Math.max(1, parseInt(c, 10) || 1) } : { view: 'drink', id: b };
  if (a === 'matches') return { view: 'matches' };
  if (a === 'bar') return { view: 'bar' };
  if (a === 'all') return { view: 'all', q: '' };
  if (a === 'search') { let q = b || ''; try { q = decodeURIComponent(q); } catch { /* stray % in a typed link */ } return { view: 'all', q }; }
  return { view: 'deck' };
}

export const go = hash => { location.hash = hash; };
