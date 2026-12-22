// d2/kg_shots.mjs — korea_germany_2018_1 frames as PNG: node d2/mj_shots.mjs <outDir> name=t name=t …  (+ sheet.png if more than one; SHEET=<name>, COLS=<n>)
//   scale<i>=<t> (i = 1 AU, 2 US, 3 EU) → scale_<i>.png: the frame + honest-scale marks, numbers printed and saved to scale_<i>.json
//   tiles → tools/cloud/tiles_space_moon_jump_1.txt (every satellite tile of the clip, for the cloud)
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
await p.goto(pathToFileURL(resolve('d2/kg.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const files = [];
for (const it of items) {
  const [name, ts] = it.split('=');
  if (name === 'tiles') { const list = await p.evaluate('window.tiles()'); writeFileSync('tools/cloud/tiles_space_moon_jump_1.txt', list.join('\n') + '\n'); console.log(`tiles: ${list.length} → tools/cloud/tiles_space_moon_jump_1.txt`); continue; }
  if (name === 'faces' || name.startsWith('faces_')) { const only = name.split('_')[1]; const url = await p.evaluate((ts, only) => window.faceSheet(ts, only), ts.split(',').map(Number), only); writeFileSync(join(dir, only ? 'pupils_' + only + '.png' : 'faces_sheet.png'), Buffer.from(url.split(',')[1], 'base64')); console.log('faces_sheet →', join(dir, 'faces_sheet.png')); continue; }
  if (name === 'geo') { for (const t of ts.split(',').map(Number)) console.log(JSON.stringify(await p.evaluate(t => window.geo(t), t))); continue; }
  const sm = /^scale(\d)$/.exec(name);
  if (sm) { const i = +sm[1] - 1, { url, info } = await p.evaluate((i, t) => window.scaleShot(i, t), i, +ts); const f = join(dir, `scale_${i + 1}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
    writeFileSync(join(dir, `scale_${i + 1}.json`), JSON.stringify(info, null, 1)); console.log(f, JSON.stringify(info)); continue; }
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
