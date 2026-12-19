// d2/moon_shots.mjs — space_moon_australia_1 frames as PNG: node d2/moon_shots.mjs <outDir> name=t name=t …  (+ sheet.png if more than one)
//   scale=<t> → the honest-scale sheet (frame + Steep Point / Cape Byron / Moon diameter marks, px numbers printed and saved to scale.json)
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir, ...items] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/moon.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const files = [];
for (const it of items) {
  const [name, ts] = it.split('=');
  if (name === 'tiles') { const list = await p.evaluate('window.tiles()'); writeFileSync('tools/cloud/tiles_space_moon_australia_1.txt', list.join('\n') + '\n'); console.log(`tiles: ${list.length} → tools/cloud/tiles_space_moon_australia_1.txt`); continue; }
  if (name === 'scale') { const { url, info } = await p.evaluate(t => window.scaleShot(t), +ts); const f = join(dir, 'scale_check.png'); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
    writeFileSync(join(dir, 'scale.json'), JSON.stringify(info, null, 1)); console.log(f, JSON.stringify(info)); continue; }
  const { url, ms } = await p.evaluate(o => window.shot(o), { t: +ts });
  const f = join(dir, `${name}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); files.push(f); console.log(`${f} t=${ts} ${Math.round(ms)} ms`);
}
await b.close();
if (files.length > 1) {
  const cols = Math.min(files.length, +(process.env.COLS || 6)), rows = Math.ceil(files.length / cols), args = ['-y', '-loglevel', 'error']; files.forEach(f => args.push('-i', f));
  const pad = cols * rows - files.length; for (let i = 0; i < pad; i++) args.push('-f', 'lavfi', '-i', 'color=black:s=360x640');
  const n = cols * rows, sc = Array.from({ length: n }, (_, i) => `[${i}]scale=360:640[s${i}]`).join(';');
  const rowsF = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => `[s${r * cols + k}]`).join('') + `hstack=inputs=${cols}[r${r}]`).join(';');
  args.push('-filter_complex', `${sc};${rowsF};` + (rows > 1 ? Array.from({ length: rows }, (_, r) => `[r${r}]`).join('') + `vstack=inputs=${rows}` : '[r0]null'), '-frames:v', '1', join(dir, process.env.SHEET || 'sheet.png'));
  execFileSync('ffmpeg', args); console.log('sheet →', join(dir, process.env.SHEET || 'sheet.png'));
}
