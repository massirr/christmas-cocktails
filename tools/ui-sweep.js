// Runs inside the page (tools/ui-check.mjs sends it to Chrome). Visits every screen in every language and returns
// layout findings as { what, where } objects. One expression on purpose: Chrome evaluates it as-is.
async () => {
  const found = [];
  const tick = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  // Change page and wait for that exact page's hashchange: the site draws in its own listener, registered first.
  // (Just waiting a frame measured stale pages: hashchange events can arrive several pages late.)
  const go = hash => new Promise((ok, fail) => {
    const done = e => { if (new URL(e.newURL).hash === hash) { removeEventListener('hashchange', done); tick().then(ok); } };
    addEventListener('hashchange', done);
    setTimeout(() => fail(new Error('page never drew: ' + hash)), 3000);
    location.hash = hash;
  });
  const W = document.documentElement.clientWidth;

  // Where each sprite symbol really draws, in its own viewBox units (measured once from the sprite file).
  const sprite = new DOMParser().parseFromString(await (await fetch(document.querySelector('use').getAttribute('href').split('#')[0])).text(), 'image/svg+xml');
  const art = {};
  for (const s of sprite.querySelectorAll('symbol')) {
    const box = s.getAttribute('viewBox').split(/\s+/).map(Number);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', box.join(' '));
    svg.style.cssText = 'position:absolute;width:256px;height:256px;left:-999px';
    const g = document.createElementNS(svg.namespaceURI, 'g');
    g.append(...[...s.children].map(c => document.importNode(c, true)));
    svg.append(g); document.body.append(svg);
    art[s.id] = { box, bb: g.getBBox() };
    svg.remove();
  }

  const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const framed = el => { // the nearest box you can see around an element: a border or a filled background
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (parseFloat(cs.borderTopWidth) > 0 || cs.backgroundColor !== 'rgba(0, 0, 0, 0)') return p;
    }
  };
  const inside = (a, b, pad = 1) => a.left >= b.left - pad && a.right <= b.right + pad && a.top >= b.top - pad && a.bottom <= b.bottom + pad;

  function check(where, root) {
    const add = what => found.push({ what, where });
    // 1. Icons: drawn in the middle of their box, level with the icons beside them, and inside their frame.
    const drawn = [];
    for (const svg of root.querySelectorAll('svg')) {
      const id = svg.querySelector('use')?.getAttribute('href')?.split('#')[1];
      if (!id || !art[id] || !visible(svg) || svg.closest('.card[aria-hidden="true"], .trees')) continue;
      const r = svg.getBoundingClientRect(), { box: [vx, vy, vw, vh], bb } = art[id];
      const k = Math.min(r.width / vw, r.height / vh);
      const cx = r.left + (r.width - vw * k) / 2 + (bb.x + bb.width / 2 - vx) * k;
      const cy = r.top + (r.height - vh * k) / 2 + (bb.y + bb.height / 2 - vy) * k;
      const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      if (Math.abs(dy) > Math.max(1, r.height * .02)) add(`${id} drawn ${Math.round(Math.abs(dy))}px ${dy < 0 ? 'above' : 'below'} the middle of its box`);
      if (Math.abs(dx) > Math.max(1, r.width * .02)) add(`${id} drawn ${Math.round(Math.abs(dx))}px ${dx < 0 ? 'left' : 'right'} of the middle of its box`);
      drawn.push({ id, svg, r, cy });
      const f = framed(svg);
      if (f && !inside(r, f.getBoundingClientRect())) add(`${id} sticks out of its .${f.className.split(' ')[0] || f.tagName}`);
    }
    for (const a of drawn) for (const b of drawn) { // side by side = same size, same row, same group (chips, cups, pours)
      if (a.svg === b.svg || a.r.left >= b.r.left || a.svg.parentElement.parentElement !== b.svg.parentElement.parentElement) continue;
      if (Math.abs(a.r.height - b.r.height) <= 1 && a.r.top < b.r.bottom && b.r.top < a.r.bottom && Math.abs(a.cy - b.cy) > 1)
        add(`${a.id} and ${b.id} side by side are ${Math.round(Math.abs(a.cy - b.cy))}px out of level`);
    }
    // 2. Words split across two lines (a break at a hyphen or slash is fine).
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (!n.parentElement || !visible(n.parentElement) || n.parentElement.closest('.card[aria-hidden="true"], .trees, .sr')) continue;
      for (const m of n.textContent.matchAll(/[^\s\-/–]{2,}/gu)) {
        const range = document.createRange(); range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        const lines = new Set([...range.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top)));
        if (lines.size > 1) add(`"${m[0]}" is split across two lines`);
      }
    }
    // 3. Anything past the screen edge, and buttons or links cut by a box that hides overflow.
    for (const el of root.querySelectorAll('*')) {
      if (!visible(el) || el.closest('.card[aria-hidden="true"], .trees, .sr, svg')) continue;
      const r = el.getBoundingClientRect();
      const name = `${el.tagName.toLowerCase()}${el.classList[0] ? '.' + el.classList[0] : ''} "${el.textContent.trim().slice(0, 24)}"`;
      if (r.right > W + 1 || r.left < -1) add(`${name} goes past the screen edge`);
      if (!el.matches('a, button, .cta, .btn')) continue;
      const shadow = getComputedStyle(el).boxShadow === 'none' ? 0 : 5;
      const need = { left: r.left, top: r.top, right: r.right + shadow, bottom: r.bottom + shadow };
      for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
        const cs = getComputedStyle(p), pr = p.getBoundingClientRect();
        const cutX = cs.overflowX !== 'visible' && (need.left < pr.left - 1 || need.right > pr.right + 1);
        const cutY = cs.overflowY !== 'visible' && (need.top < pr.top - 1 || need.bottom > pr.bottom + 1);
        if (cutX || cutY) { add(`${name} is cut off by .${p.classList[0] || p.tagName}`); break; }
      }
    }
  }

  // 4. Three or more round icon buttons in a row are evenly spaced (a long label must not push one aside).
  const mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
  function spacing(where, root) {
    for (const row of root.querySelectorAll('*')) {
      const btns = [...row.children].map(c => c.matches('button') ? c : c.querySelector(':scope > button'))
        .filter(b => b && visible(b) && !b.textContent.trim() && b.querySelector('svg'))
        .filter((b, _, all) => Math.abs(mid(b) - mid(all[0])) < 2); // same row: centres level (sizes may differ)
      if (btns.length < 3) continue;
      const xs = btns.map(b => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; });
      const gaps = xs.slice(1).map((x, i) => Math.round(x - xs[i]));
      if (Math.max(...gaps) - Math.min(...gaps) > 2) found.push({ what: `icon buttons in a row are unevenly spaced (${gaps.join(' / ')}px apart)`, where });
    }
  }

  const drinks = await (await fetch('data/drinks.json')).json();
  const pages = ['#/', '#/matches', '#/all', '#/bar', ...drinks.flatMap(d =>
    [`#/d/${d.id}`, ...Array.from({ length: d.steps.en.length + 1 }, (_, i) => `#/d/${d.id}/${i + 1}`)])];
  for (const lang of ['en', 'nl', 'fr']) {
    document.querySelector(`[data-lang="${lang}"]`).click();
    for (const hash of pages) {
      await go(hash);
      scrollTo(0, 0); check(`${lang} ${hash}`, document.querySelector('.app')); spacing(`${lang} ${hash}`, document.querySelector('.app'));
    }
    document.querySelector('.burger').click(); await tick();
    check(`${lang} menu`, document.getElementById('menu'));
    document.querySelector('.burger').click();
  }
  return found;
}
