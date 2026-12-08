// tools/arena/shots.mjs — key frames of an arena round as PNG (+ sheet.png):
//   node tools/arena/shots.mjs <round.json> <outDir> <w> name=t name=t …     (w 1920 = full size)
//   node tools/arena/shots.mjs <round.json> <outDir> <w> --sheet              (all 16 balls, art check)
//   node tools/arena/shots.mjs <round.json> <outDir> <w> --time t             (draw time of one frame, ms)
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [roundFile, dir, w = '1920', ...items] = process.argv.slice(2);
const cfg = JSON.parse(readFileSync(roundFile, 'utf8')), pos = JSON.parse(readFileSync(join(cfg.outDir, 'positions.json'), 'utf8'));
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve(cfg.page || 'tools/arena/arena.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
await p.evaluate((c, q) => window.setData(c, q), cfg, pos);
const files = [];
if (items[0] === '--sheet') { const url = await p.evaluate(x => window.sheet(x), +w); const f = join(dir, 'balls_sheet.png'); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f); }
else if (items[0] === '--time') { const ms = await p.evaluate((t, x) => window.timeDraw(t, x, 8), +items[1], +w); console.log(`draw ms at t=${items[1]} w=${w}:`, ms.map(v => v.toFixed(0)).join(' ')); }
else if (items[0] === '--bench') {   // N frames through window.frame (draw + RGBA readback + transfer to Node), no video written
  const n = +(items[1] || 30), t0 = +(items[2] || 20), s = performance.now(); let bytes = 0;
  for (let i = 0; i < n; i++) { const d = await p.evaluate((T, x) => window.frame(T, x), t0 + i / 30, +w); bytes += d.length; }
  const ms = (performance.now() - s) / n; console.log(`bench w=${w}: ${ms.toFixed(0)} ms/frame over ${n} frames (draw + readback + transfer)`);
}
else for (const it of items) {
  const [name, ts] = it.includes('=') ? it.split('=') : [`t${it}`, it];
  const { url, ms } = await p.evaluate(o => window.shot(o), { t: +ts, w: +w });
  const f = join(dir, `${name}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); files.push(f); console.log(`${f} t=${ts} ${Math.round(ms)} ms`);
}
await b.close();
if (files.length > 1) {
  const cols = Math.min(files.length, 3), rows = Math.ceil(files.length / cols), args = ['-y', '-loglevel', 'error']; files.forEach(f => args.push('-i', f));
  const pad = cols * rows - files.length; for (let i = 0; i < pad; i++) args.push('-f', 'lavfi', '-i', 'color=black:s=640x360');
  const n = cols * rows, sc = Array.from({ length: n }, (_, i) => `[${i}]scale=640:360[s${i}]`).join(';');
  const rowsF = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => `[s${r * cols + k}]`).join('') + `hstack=inputs=${cols}[r${r}]`).join(';');
  args.push('-filter_complex', `${sc};${rowsF};` + (rows > 1 ? Array.from({ length: rows }, (_, r) => `[r${r}]`).join('') + `vstack=inputs=${rows}` : '[r0]null'), '-frames:v', '1', join(dir, 'sheet.png'));
  execFileSync('ffmpeg', args); console.log('sheet →', join(dir, 'sheet.png'));
}
