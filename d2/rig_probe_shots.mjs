// d2/rig_probe_shots.mjs — ball_rig_probe_1 stills: node d2/rig_probe_shots.mjs <outDir> name=t … | faces | volume | tiles | frames=<a>:<b>[:<fps>] (every frame, own sheet)
//   COLS / SHEET env for the sheet of name=t items; frames= writes <outDir>/frames_<a>_<b>.png (each frame cropped round the ball, time printed)
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir, ...items] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/rig_probe.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const save = (f, url) => writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
const sheet = (files, out, cols, w, h) => { const rows = Math.ceil(files.length / cols), args = ['-y', '-loglevel', 'error']; files.forEach(f => args.push('-i', f));
  const pad = cols * rows - files.length; for (let i = 0; i < pad; i++) args.push('-f', 'lavfi', '-i', `color=black:s=${w}x${h}`);
  const n = cols * rows, sc = Array.from({ length: n }, (_, i) => `[${i}]scale=${w}:${h}[s${i}]`).join(';');
  const rowsF = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => `[s${r * cols + k}]`).join('') + `hstack=inputs=${cols}[r${r}]`).join(';');
  args.push('-filter_complex', `${sc};${rowsF};` + (rows > 1 ? Array.from({ length: rows }, (_, r) => `[r${r}]`).join('') + `vstack=inputs=${rows}` : '[r0]null'), '-frames:v', '1', out);
  execFileSync('ffmpeg', args); };
const files = [];
for (const it of items) {
  const [name, ts] = it.split('=');
  if (name === 'tiles') { const list = await p.evaluate('window.tiles()'); writeFileSync('tools/cloud/tiles_ball_rig_probe_1.txt', list.join('\n') + '\n'); console.log(`tiles: ${list.length}`); continue; }
  if (name === 'volume') { const v = await p.evaluate('window.volume()'); writeFileSync(join(dir, 'volume.json'), JSON.stringify(v, null, 1)); console.log('volume', JSON.stringify(v)); continue; }
  if (name === 'faces') { const url = await p.evaluate(() => window.faces([['angry', .1], ['surprise', 0], ['smirk', 0], ['laugh', .05], ['fear', 0]])); save(join(dir, 'faces_sheet.png'), url); console.log('faces →', join(dir, 'faces_sheet.png')); continue; }
  if (name === 'frames') {   // every frame of a stretch, cropped round the ball, time stamped
    const [a, bb, fps = 60] = ts.split(':').map(Number), tmp = join(dir, `_f_${a}`); mkdirSync(tmp, { recursive: true }); const fs = [];
    for (let i = Math.round(a * fps); i <= Math.round(bb * fps); i++) {
      const T = i / fps, { url } = await p.evaluate(o => window.shot(o), { t: T }), bx = await p.evaluate(t => { const cam = PROBE.camAt(t), { b } = PROBE.ballAt(t, cam); return [b.x, b.y - b.air, b.r]; }, T);
      const raw = join(tmp, `r${i}.png`), f = join(tmp, `f${i}.png`); save(raw, url);
      const s = Math.round(bx[2] * 3.2), x0 = Math.round(Math.max(0, Math.min(1080 - s, bx[0] - s / 2))), y0 = Math.round(Math.max(0, Math.min(1920 - s, bx[1] - bx[2] - s / 2 - bx[2] * .2)));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-vf', `crop=${s}:${s}:${x0}:${y0},scale=300:300,drawtext=fontfile=C\\\\:/Windows/Fonts/arialbd.ttf:text='${T.toFixed(3)}':x=8:y=8:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6`, f]);
      fs.push(f); }
    const out = join(dir, `frames_${a}_${bb}.png`); sheet(fs, out, 8, 300, 300); rmSync(tmp, { recursive: true }); console.log('frames →', out); continue; }
  const { url, ms } = await p.evaluate(o => window.shot(o), { t: +ts });
  const f = join(dir, `${name}.png`); save(f, url); files.push(f); console.log(`${f} t=${ts} ${Math.round(ms)} ms`);
}
await b.close();
if (files.length > 1) { const cols = Math.min(files.length, +(process.env.COLS || 6)); sheet(files, join(dir, process.env.SHEET || 'sheet.png'), cols, 360, 640); console.log('sheet →', join(dir, process.env.SHEET || 'sheet.png')); }
