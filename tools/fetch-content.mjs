// One-off content pull, run locally (not in CI, not deployed):
//   node tools/fetch-content.mjs <slugs.txt> <out-dir>
// For each IBA slug: ingredients / method / garnish from the IBA page (facts to rewrite, never copied as-is),
// plus the Wikipedia lead photo with its Commons author and licence. Writes <out-dir>/content.json and
// downloads free-licensed photos to <out-dir>/photos/<slug>.jpg (then resized to WebP by hand with cwebp).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [slugFile, out] = process.argv.slice(2);
const UA = { 'User-Agent': 'christmas-cocktails-content-script/1.0 (static party site)' };
const OK = /^(CC BY(-SA)? [\d.]+|CC0|Public domain)/i; // GFDL-only and "all rights reserved" are skipped
const text = s => s.replace(/<[^>]+>/g, '\n').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/&#8211;/g, '–').split('\n').map(l => l.trim()).filter(Boolean);
const get = async (url, as = 'text') => { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r[as](); };

function section(lines, from, to) {
  const i = lines.indexOf(from), j = lines.indexOf(to, i + 1);
  return i < 0 ? [] : lines.slice(i + 1, j < 0 ? i + 12 : j);
}

async function iba(slug) {
  const html = await get(`https://iba-world.com/iba-cocktail/${slug}/`);
  const name = text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || slug)[0];
  const lines = text(html.slice(html.indexOf('Ingredients')));
  lines.unshift('Ingredients');
  return { slug, name, ingredients: section(lines, 'Ingredients', 'Method'), method: section(lines, 'Method', 'Garnish'),
    garnish: section(lines, 'Garnish', 'MOST VIEWED COCKTAILS').slice(0, 3) };
}

async function photo(title) {
  const q = await get(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=${encodeURIComponent(title)}`, 'json');
  const page = Object.values(q.query.pages)[0];
  if (!page.pageimage) return null;
  const file = 'File:' + page.pageimage;
  const c = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=${encodeURIComponent(file)}`, 'json');
  const info = Object.values(c.query.pages)[0].imageinfo?.[0];
  if (!info) return null;
  const m = info.extmetadata, licence = m.LicenseShortName?.value || '';
  return { wiki: page.title, file, licence, ok: OK.test(licence), licenceUrl: m.LicenseUrl?.value || null,
    author: text(m.Artist?.value || 'unknown').join(' '), source: info.descriptionurl, thumb: info.thumburl };
}

mkdirSync(`${out}/photos`, { recursive: true });
const slugs = readFileSync(slugFile, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const results = [];
for (const slug of slugs) {
  const [s, wikiTitle] = slug.split('|');
  try {
    const r = s.startsWith('-') ? { slug: s.slice(1), name: wikiTitle } : await iba(s);
    r.photo = await photo(wikiTitle || r.name).catch(e => ({ error: e.message }));
    if (r.photo?.ok && r.photo.thumb) writeFileSync(`${out}/photos/${r.slug}.jpg`, Buffer.from(await get(r.photo.thumb, 'arrayBuffer')));
    results.push(r);
    console.log(r.slug, '|', r.ingredients?.length ?? '-', '|', r.photo?.licence ?? r.photo?.error ?? 'no photo');
  } catch (e) { console.log(s, 'FAILED', e.message); }
  await new Promise(ok => setTimeout(ok, 300)); // be polite to both sites
}
writeFileSync(`${out}/content.json`, JSON.stringify(results, null, 1));
