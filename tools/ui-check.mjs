// Layout check: serves site/, opens it in headless Chrome at two phone sizes, runs tools/ui-sweep.js over every
// screen in en/nl/fr and fails when anything is crooked. No packages: Node's http server + Chrome's DevTools
// protocol over the built-in WebSocket. Usage: `node tools/ui-check.mjs` (CHROME=/path/to/chrome to override).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdtempSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';

const SIZES = [[320, 640], [390, 844]];
const LIKES = { swipes: [{ id: 'mojito', like: true }, { id: 'bellini', like: true }, { id: 'negroni', like: true }], lang: 'en' };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png' };
const site = new URL('../site/', import.meta.url);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let chrome;
const stop = (code, msg) => { if (msg) console.error(msg); chrome?.kill(); process.exit(code); };
setTimeout(() => stop(2, 'ui-check timed out after 5 minutes'), 300_000).unref(); // never hang CI
process.on('unhandledRejection', e => stop(2, e?.stack ?? String(e)));

const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html');
    if (path.includes('..')) return res.writeHead(400).end();
    const body = await readFile(new URL('.' + path, site));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const home = `http://127.0.0.1:${server.address().port}/`;

const bin = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome',
  '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
if (!bin) stop(2, 'No Chrome found. Set CHROME=/path/to/chrome.');
chrome = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--hide-scrollbars',
  '--disable-ipc-flooding-protection', // else Chrome drops most of the sweep's ~2000 page changes per language
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'ui-check-'))}`, ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank']);
const browserWs = await new Promise((ok, fail) => {
  let log = '';
  chrome.stderr.on('data', d => { log += d; const m = log.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]); });
  chrome.on('exit', () => fail(new Error('Chrome quit:\n' + log)));
  chrome.on('error', fail);
});
const page = (await (await fetch(`http://${new URL(browserWs).host}/json/list`)).json()).find(t => t.type === 'page');

// Minimal DevTools protocol client: send(method, params) → result.
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, fail) => { ws.addEventListener('open', ok, { once: true }); ws.addEventListener('error', () => fail(new Error('No DevTools connection'))); });
ws.addEventListener('close', () => stop(2, 'Chrome closed the connection'));
let seq = 0; const waiting = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); });
const send = (method, params = {}) => new Promise((ok, fail) => {
  waiting.set(++seq, m => m.error ? fail(new Error(`${method}: ${m.error.message}`)) : ok(m.result));
  ws.send(JSON.stringify({ id: seq, method, params }));
});
const run = async expression => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const open = async () => {
  await send('Page.navigate', { url: home });
  for (let i = 0; i < 100; i++) { // wait until the deck is drawn and the fonts are in
    try { if (await run(`location.href.startsWith('${home}') && document.querySelector('#view')?.children.length > 0 && document.fonts.status === 'loaded'`)) return; }
    catch { /* page still swapping */ }
    await sleep(100);
  }
  throw new Error('The site did not load: ' + home);
};

let code = 0;
try {
  await open();
  await run(`localStorage.setItem('cc:v1', ${JSON.stringify(JSON.stringify(LIKES))})`); // Matches with tiles to check
  const sweep = await readFile(new URL('ui-sweep.js', import.meta.url), 'utf8');
  const all = [];
  for (const [width, height] of SIZES) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    await open();
    for (const f of await run(`(${sweep})()`)) all.push({ ...f, where: `${width}px ${f.where}` });
  }
  const groups = Map.groupBy(all, f => f.what);
  for (const [what, list] of groups) console.log(`✗ ${what}  (${list.length}×, e.g. ${list.slice(0, 3).map(f => f.where).join(' · ')})`);
  console.log(groups.size ? `\n${groups.size} kinds of layout problems. See .claude/skills/ui-check/SKILL.md for the usual fixes.` : 'Layout check: 0 findings.');
  code = groups.size ? 1 : 0;
} catch (e) { console.error(e.message); code = 2; }
server.close();
stop(code);
