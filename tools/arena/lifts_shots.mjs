// tools/arena/lifts_shots.mjs — stills of long_lifts_probe (tools/arena/lifts_probe.html), no video:
//   node tools/arena/lifts_shots.mjs <positions.json> <outDir> <width> <t>[:caption] …
//     → <outDir>/k_<t>.png (full size), <outDir>/review_pack.png (sheet, 3 across, caption under each),
//       <outDir>/faces_sheet.png (faces of the 5 players + 3 more from the card: each in up to 3 moments with different mouths), faces.json
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const [posPath, dir, W, ...shots] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const pos = JSON.parse(readFileSync(posPath, 'utf8'));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/lifts_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const dur = await p.evaluate(q => window.setData(q), pos); console.log('video duration', dur.toFixed(2), 's');
const files = [], caps = [], faces = [];
for (const s of shots) { const [ts, ...cp] = s.split(':'), t = +ts; const r = await p.evaluate(o => window.shot(o), { t, w: +W });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cp.join(':')}`);
  r.faces.forEach(q => faces.push({ ...q, file: f, t })); console.log(f, r.ms.toFixed(0), 'ms'); }
await b.close();
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
// review_pack.png: 3 across, 640×360 tiles, caption strip under each
const TW = 640, TH = 360, CH = 40, cols = 3, rows = Math.ceil(files.length / cols), args = ['-y', '-v', 'error'];
files.forEach(f => args.push('-i', f));
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\u2019").replace(/:/g, '\\:').replace(/,/g, '\\,');
let fc = files.map((f, i) => `[${i}]scale=${TW}:${TH},pad=${TW}:${TH + CH}:0:0:color=0x1A0A10,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(caps[i])}':x=10:y=${TH + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';');
const pad = cols * rows - files.length; for (let i = 0; i < pad; i++) fc += `;color=0x1A0A10:s=${TW}x${TH + CH}:d=1[e${i}]`;
const all = [...files.map((_, i) => `[s${i}]`), ...Array.from({ length: pad }, (_, i) => `[e${i}]`)];
const rl = []; for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; const outLbl = rows > 1 ? '[o]' : '[r0]';
args.push('-filter_complex', fc, '-map', outLbl, '-frames:v', '1', join(dir, 'review_pack.png')); spawnSync('ffmpeg', args, { stdio: 'inherit' }); console.log('sheet →', join(dir, 'review_pack.png'));
// faces_sheet.png: per country up to 3 moments with different mouths (largest on screen), tile 200 px
const WANT = ['MX', 'SE', 'KE', 'PT', 'KR', 'JP', 'NP', 'BR'], tiles = [];
for (const id of WANT) { const mine = faces.filter(q => q.id === id && q.x - q.r * 1.6 > 0 && q.y - q.r * 1.7 > 0 && q.x + q.r * 1.6 < +W && q.y + q.r * 1.5 < +W * 9 / 16).sort((a, b) => b.r - a.r), seen = new Set(), pick = [];
  for (const q of mine) { if (seen.has(q.mouth)) continue; seen.add(q.mouth); pick.push(q); if (pick.length === 3) break; }
  for (const q of pick) tiles.push({ id, ...q }); }
const tdir = join(dir, 'faces'); mkdirSync(tdir, { recursive: true }); const tf = [];
tiles.forEach((q, i) => { const S = Math.round(q.r * 3.4), x = Math.round(q.x - S / 2), y = Math.round(q.y - S * .55), f = join(tdir, `f${i}.png`);
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', q.file, '-vf', `crop=${S}:${S}:${Math.max(0, x)}:${Math.max(0, y)},scale=200:200,pad=200:232:0:0:color=0x1A0A10,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${q.id} ${q.t.toFixed(1)} ${q.mouth}`)}':x=6:y=206:fontsize=15:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); });
if (tf.length) { const n = tf.length, c2 = 6, r2 = Math.ceil(n / c2), a2 = ['-y', '-v', 'error']; tf.forEach(f => a2.push('-i', f)); let g = '', ps = c2 * r2 - n;
  for (let i = 0; i < ps; i++) g += `color=0x1A0A10:s=200x232:d=1[z${i}];`; const L = [...tf.map((_, i) => `[${i}]`), ...Array.from({ length: ps }, (_, i) => `[z${i}]`)], rr = [];
  for (let r = 0; r < r2; r++) { g += `${L.slice(r * c2, r * c2 + c2).join('')}hstack=${c2}[q${r}];`; rr.push(`[q${r}]`); }
  g += r2 > 1 ? `${rr.join('')}vstack=${r2}[o]` : ''; const ol = r2 > 1 ? '[o]' : '[q0]'; if (r2 === 1) g = g.replace(/;$/, '');
  a2.push('-filter_complex', g, '-map', ol, '-frames:v', '1', join(dir, 'faces_sheet.png')); spawnSync('ffmpeg', a2, { stdio: 'inherit' }); console.log('faces →', join(dir, 'faces_sheet.png'), n, 'tiles'); }
