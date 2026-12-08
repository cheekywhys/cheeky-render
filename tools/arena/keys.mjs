// tools/arena/keys.mjs — posed key frames / sheets / thumbnails of a long video page (no physics data needed):
//   node tools/arena/keys.mjs <page.html> <outDir> <scale> [name …]      (no names = every key frame + thumbnails + sheet32; scale 1 = full size)
// Writes <name>.png and sheet_keys.png (key frames 3 across), sheet_thumbs.png.
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [page, dir, scale = '1', ...want] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 600)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve(page)).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const { keys, thumbs } = await p.evaluate('window.names()');
const list = want.length ? want : [...keys, ...thumbs, 'sheet32'];
const done = { keys: [], thumbs: [] };
for (const n of list) {
  const t0 = Date.now(); let url;
  try { url = await p.evaluate((x, s) => window.render(x, s), n, +scale); } catch (e) { console.log(n, 'ERROR', e.message.slice(0, 400)); continue; }
  const f = join(dir, `${n}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f, Date.now() - t0, 'ms');
  if (keys.includes(n)) done.keys.push(f); if (thumbs.includes(n)) done.thumbs.push(f);
}
await b.close();
function grid(files, out, cols, w, h) {
  if (files.length < 2) return; const rows = Math.ceil(files.length / cols), args = ['-y', '-loglevel', 'error']; files.forEach(f => args.push('-i', f));
  for (let i = files.length; i < cols * rows; i++) args.push('-f', 'lavfi', '-i', `color=black:s=${w}x${h}`);
  const n = cols * rows, sc = Array.from({ length: n }, (_, i) => `[${i}]scale=${w}:${h}[s${i}]`).join(';');
  const rowsF = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => `[s${r * cols + k}]`).join('') + `hstack=inputs=${cols}[r${r}]`).join(';');
  args.push('-filter_complex', `${sc};${rowsF};` + (rows > 1 ? Array.from({ length: rows }, (_, r) => `[r${r}]`).join('') + `vstack=inputs=${rows}` : '[r0]null'), '-frames:v', '1', out);
  execFileSync('ffmpeg', args); console.log('sheet →', out);
}
grid(done.keys, join(dir, 'sheet_keys.png'), 3, 640, 360);
grid(done.thumbs, join(dir, 'sheet_thumbs.png'), 3, 640, 360);
