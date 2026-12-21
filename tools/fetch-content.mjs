// One-off content pull, run locally (not in CI, not deployed). Two modes:
//   node tools/fetch-content.mjs recipes <slugs.txt> <out-dir>   → <out-dir>/content.json
//     IBA page per slug: ingredients / method / garnish. Facts to rewrite in our own words, never copied as-is.
//   node tools/fetch-content.mjs photos <map.txt> <out-dir>      → <out-dir>/photos.json + photos/<id>.jpg
//     map lines are "<id>|<Wikipedia title>". Lead photo + Commons author/licence; only free licences downloaded.
// Resize afterwards: cwebp -q 72 -resize 480 0 x.jpg -o site/img/drinks/<id>-480.webp (and 960).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [mode, list, out] = process.argv.slice(2);
const UA = { 'User-Agent': 'christmas-cocktails-content-script/1.0 (static party site; one-off run)' };
const FREE = /^(CC BY(-SA)? [\d.]+|CC0|Public domain)$/i; // GFDL-only and "all rights reserved" are skipped
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const text = s => s.replace(/<[^>]+>/g, '\n').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, "'")
  .replace(/&nbsp;/g, ' ').replace(/&#8211;/g, '–').split('\n').map(l => l.trim()).filter(Boolean);
async function get(url, as = 'text') {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.status === 429) { await sleep(5000 * (i + 1)); continue; } // rate limited: back off and retry
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r[as]();
  }
  throw new Error(`still rate limited: ${url}`);
}
const lines = f => readFileSync(f, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const section = (l, from, to) => { const i = l.indexOf(from), j = l.indexOf(to, i + 1); return i < 0 ? [] : l.slice(i + 1, j < 0 ? i + 12 : j); };

async function recipes() {
  const results = [];
  for (const slug of lines(list)) {
    try {
      const l = text((await get(`https://iba-world.com/iba-cocktail/${slug}/`)).split('Ingredients').slice(1).join('Ingredients'));
      l.unshift('Ingredients');
      results.push({ slug, ingredients: section(l, 'Ingredients', 'Method').filter(x => x !== 'Ingredients'),
        method: section(l, 'Method', 'Garnish'), garnish: section(l, 'Garnish', 'MOST VIEWED COCKTAILS').slice(0, 3) });
    } catch (e) { console.log(slug, 'FAILED', e.message); }
    await sleep(300);
  }
  writeFileSync(`${out}/content.json`, JSON.stringify(results, null, 1));
}

async function photos() {
  const map = lines(list).map(l => l.split('|'));
  const api = (host, q) => get(`https://${host}/w/api.php?action=query&format=json&formatversion=2&${q}`, 'json');
  const lead = {}; // Wikipedia title → File:...
  for (let i = 0; i < map.length; i += 50) {
    const titles = map.slice(i, i + 50).map(m => m[1]).join('|');
    const r = await api('en.wikipedia.org', `redirects=1&prop=pageimages&piprop=name&titles=${encodeURIComponent(titles)}`);
    const back = Object.fromEntries([...(r.query.normalized || []), ...(r.query.redirects || [])].map(x => [x.to, x.from]));
    for (const p of r.query.pages) if (p.pageimage) { let t = p.title; while (back[t]) t = back[t]; lead[t] = 'File:' + p.pageimage; }
  }
  const files = [...new Set(Object.values(lead))], info = {};
  for (let i = 0; i < files.length; i += 50) {
    const r = await api('commons.wikimedia.org', `prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=${encodeURIComponent(files.slice(i, i + 50).join('|'))}`);
    for (const p of r.query.pages) if (p.imageinfo) info[p.title.replace(/_/g, ' ')] = p.imageinfo[0];
  }
  mkdirSync(`${out}/photos`, { recursive: true });
  const result = {};
  for (const [id, title] of map) {
    const ii = info[(lead[title] || '').replace(/_/g, ' ')];
    if (!ii) { console.log(id, 'no photo'); continue; }
    const m = ii.extmetadata, licence = m.LicenseShortName?.value || '';
    const p = { file: lead[title], licence, licenceUrl: m.LicenseUrl?.value || null, author: text(m.Artist?.value || '').join(' '),
      source: ii.descriptionurl, free: FREE.test(licence) };
    result[id] = p;
    console.log(id, '|', licence, '|', p.author);
    if (p.free) { writeFileSync(`${out}/photos/${id}.jpg`, Buffer.from(await get(ii.thumburl, 'arrayBuffer'))); await sleep(1500); }
  }
  writeFileSync(`${out}/photos.json`, JSON.stringify(result, null, 1));
}

await (mode === 'recipes' ? recipes() : photos());
