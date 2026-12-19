// tools/arena/lifts_keys.mjs — long_lifts_1 key frames (stills, no video) from tools/arena/lifts_1.html:
//   node tools/arena/lifts_keys.mjs <shots.json> <outDir> [width]
//   shots.json: [{ w: 'jungle', g: 25.1, cam: { x, y, z }, cap: '…' } | { v: 512, cap }]  (w+g = world + game time; v = video time)
//   → <outDir>/k_NN.png, review_pack.png (3 across, captions), faces_sheet.png (heroes, up to 3 different mouths each), montage.json
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const [shotsPath, dir, W = '1920'] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const shots = JSON.parse(readFileSync(shotsPath, 'utf8'));
const all = Object.fromEntries(['volcano', 'jungle', 'ice', 'space'].map(w => [w, JSON.parse(readFileSync(`out/long_lifts_1/physics_${w}/positions.json`, 'utf8'))]));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/lifts_1.html')).href); await p.waitForFunction('window.ready', { timeout: 90000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const dur = await p.evaluate(q => window.setData(q), all); const mont = await p.evaluate('window.montage()'); writeFileSync(join(dir, 'montage.json'), JSON.stringify(mont, null, 1));
console.log('video', (dur / 60 | 0) + ':' + String((dur % 60).toFixed(1)).padStart(4, '0'), mont.map(m => `${m.kind}${m.w ? ' ' + m.w : ''} ${m.v0}–${m.v1}`).join(' | '));
const files = [], caps = [], faces = [];
const meta = await p.evaluate('LIFTS1.meta()'), aw = mont.find(m => m.kind === 'award').v0, cueT = await p.evaluate('LIFTS1.cueTimes()');
const named = { TRANS_JUNGLE: mont.find(m => m.kind === 'trans' && m.w === 'jungle').v0 + 3.2, AWARD: aw + 12, AWARD_A: aw + 2.5, AWARD_S: aw + 12, AWARD_H: aw + 45,
  ...Object.fromEntries(meta.holds.map(h => ['HOLD_' + h.w, h.v0 + 1])), ...Object.fromEntries(mont.filter(m => m.kind === 'recap').map(m => ['RECAP_' + m.w, m.v0 + 6])) };
for (const s of shots) if (typeof s.g === 'string') s.g = all[s.w].events.find(e => e.type === s.g.split('_')[0].toLowerCase() && e.id === s.g.split('_')[1]).t + .15;
for (const [n, s] of shots.entries()) { const v = typeof s.v === 'string' ? named[s.v] : s.v ?? await p.evaluate(q => window.vOf(q.w, q.g), s);
  const r = await p.evaluate(o => window.shot(o), { t: v, w: +W, cam: s.cam || null });
  const f = join(dir, `k_${String(n + 1).padStart(2, '0')}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f);
  const mm = Math.floor(v / 60), ss = (v % 60).toFixed(1).padStart(4, '0'); caps.push(`${mm}:${ss}  ${s.cap || ''}`); r.faces.forEach(q => faces.push({ ...q, file: f, t: v })); console.log(f, `${mm}:${ss}`, r.ms.toFixed(0), 'ms'); }
await b.close(); writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
const TW = 640, TH = 360, CH = 40, cols = 3, rows = Math.ceil(files.length / cols), args = ['-y', '-v', 'error']; files.forEach(f => args.push('-i', f));
let fc = files.map((f, i) => `[${i}]scale=${TW}:${TH},pad=${TW}:${TH + CH}:0:0:color=0x1A0A10,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(caps[i])}':x=10:y=${TH + 9}:fontsize=17:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';');
const pad = cols * rows - files.length; for (let i = 0; i < pad; i++) fc += `;color=0x1A0A10:s=${TW}x${TH + CH}:d=1[e${i}]`;
const allL = [...files.map((_, i) => `[s${i}]`), ...Array.from({ length: pad }, (_, i) => `[e${i}]`)], rl = [];
for (let r = 0; r < rows; r++) { fc += `;${allL.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; args.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', join(dir, 'review_pack.png')); spawnSync('ffmpeg', args, { stdio: 'inherit' }); console.log('sheet →', join(dir, 'review_pack.png'));
const WANT = ['MX', 'SE', 'KE', 'US', 'KR', 'NG', 'CH', 'CA', 'BR', 'GB', 'BT', 'JP', 'NP'], tiles = [];
for (const id of WANT) { const mine = faces.filter(q => q.id === id && q.r > 30 && q.x - q.r * 1.6 > 0 && q.y - q.r * 1.7 > 0 && q.x + q.r * 1.6 < +W && q.y + q.r * 1.5 < +W * 9 / 16).sort((a, b) => b.r - a.r), seen = new Set(), pick = [];
  for (const q of mine) { if (seen.has(q.mouth)) continue; seen.add(q.mouth); pick.push(q); if (pick.length === 3) break; } for (const q of pick) tiles.push({ id, ...q }); }
const tdir = join(dir, 'faces'); mkdirSync(tdir, { recursive: true }); const tf = [];
tiles.forEach((q, i) => { const S = Math.round(q.r * 3.4), x = Math.round(q.x - S / 2), y = Math.round(q.y - S * .55), f = join(tdir, `f${i}.png`);
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', q.file, '-vf', `crop=${S}:${S}:${Math.max(0, x)}:${Math.max(0, y)},scale=200:200,pad=200:232:0:0:color=0x1A0A10,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${q.id} ${q.mouth}`)}':x=6:y=206:fontsize=15:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); });
if (tf.length) { const n = tf.length, c2 = 6, r2 = Math.ceil(n / c2), a2 = ['-y', '-v', 'error']; tf.forEach(f => a2.push('-i', f)); let g = '', ps = c2 * r2 - n;
  for (let i = 0; i < ps; i++) g += `color=0x1A0A10:s=200x232:d=1[z${i}];`; const L = [...tf.map((_, i) => `[${i}]`), ...Array.from({ length: ps }, (_, i) => `[z${i}]`)], rr = [];
  for (let r = 0; r < r2; r++) { g += `${L.slice(r * c2, r * c2 + c2).join('')}hstack=${c2}[q${r}];`; rr.push(`[q${r}]`); }
  g += r2 > 1 ? `${rr.join('')}vstack=${r2}[o]` : ''; if (r2 === 1) g = g.replace(/;$/, '');
  a2.push('-filter_complex', g, '-map', r2 > 1 ? '[o]' : '[q0]', '-frames:v', '1', join(dir, 'faces_sheet.png')); spawnSync('ffmpeg', a2, { stdio: 'inherit' }); console.log('faces →', join(dir, 'faces_sheet.png'), n, 'tiles'); }
