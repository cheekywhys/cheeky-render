// tools/arena/squid_shots.mjs — stills of long_squid_probe (tools/arena/squid_probe.html), no video:
//   node tools/arena/squid_shots.mjs [positions.json] [outDir]
// → <outDir>/k_<t>.png (key frames, full size 1920×1080), review_pack.png (3 across, caption under each),
//   faces_sheet.png (close tiles with a fixed camera: players' faces + numbers on green / red, the hero beats, the 4 guards, the doll both ways,
//   the fire round and what is left), faces.json (face boxes of the key frames, for the mouth spread).
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const posPath = process.argv[2] || 'out/long_squid_probe/positions.json', dir = process.argv[3] || 'out/long_squid_probe/keys'; mkdirSync(dir, { recursive: true });
const pos = JSON.parse(readFileSync(posPath, 'utf8'));
// fix1: [t, caption, wide?] — wide = a fixed wide camera (the crowd at 10/20/30/45 s even where the real camera is elsewhere)
const KEYS = [[0.6, 'HOOK: green, 60 COUNTRIES. 1 WINNER.'], [3.3, 'RED: fear (eyes, sweat, shut eyes)'], [3.8, 'Jamaica loses balance'], [4.25, 'JM shot: flash + tracer'],
  [7.0, 'PICK YOUR COUNTRY! green: hop-walk'], [10.0, 'CROWD at 10 s', 1], [12.15, 'Italy: choo! (jerk)'], [12.5, 'IT shot'], [18.9, 'sniper close-up'],
  [21.6, 'scope: Norway shivers'], [20.0, 'CROWD at 20 s', 1], [23.0, 'wide: Norway falls'], [27.5, 'green: Mexico runs fastest'],
  [29.55, 'FIRE: Mexico burns whole'], [30.0, 'CROWD at 30 s, timer 02:00', 1], [30.6, 'crumbles into ash'], [44.0, 'red: push-in, timer big'], [44.95, 'CROWD at 45 s', 1]];
// fix2: ONLY=<regex> — only the key frames / tiles whose caption matches (the changed places)
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/squid_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const dur = await p.evaluate(q => window.setData(q), pos); console.log('video duration', dur, 's');
const files = [], caps = [], faces = [];
for (const [t, cap, wide] of KEYS.filter(k => !ONLY || ONLY.test(k[1]))) { await p.evaluate(c => { window.CAM_FIX = c; }, wide ? { x: 960, y: 540, z: 1 } : null); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t })); console.log(f, r.ms.toFixed(0), 'ms'); }
await p.evaluate(() => { window.CAM_FIX = null; });
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
// ---- close tiles with a fixed camera (no captions / board)
const at = (id, t) => { const k = pos.ids.indexOf(id), f = pos.frames[Math.round(t * 60)][k]; return [f[0], f[1]]; }, sh = id => pos.events.find(e => e.type === 'shot' && e.id === id);
const TILES = [];
for (const id of ['TH', 'KZ', 'HR', 'PK', 'GH', 'CL']) { const t = 8.0, [x, y] = at(id, t); TILES.push({ t, cam: { x, y: y + 4, z: 7 }, cap: `${id} #${pos.num[id]} green, walking` }); }
for (const id of ['CO', 'BE', 'CZ', 'AT', 'BR', 'CH']) { const t = 24.0, [x, y] = at(id, t); TILES.push({ t, cam: { x, y: y + 4, z: 7 }, cap: `${id} #${pos.num[id]} red${id === 'CH' ? ' (calm)' : ''}` }); }
{ const [x, y] = at('JM', 3.75); TILES.push({ t: 3.75, cam: { x, y, z: 6 }, cap: 'JM wobble' }); }
{ const [x, y] = at('IT', 11.5); TILES.push({ t: 11.5, cam: { x, y, z: 6 }, cap: 'IT ah... ah...' }); }
{ const [x, y] = at('IT', 12.1); TILES.push({ t: 12.1, cam: { x: x - 10, y, z: 5 }, cap: 'IT choo!' }); }
{ const [x, y] = at('NO', 21.3); TILES.push({ t: 21.3, cam: { x: x + 20, y: y + 20, z: 5 }, cap: 'NO shivers, BE: Don\'t move!' }); }
{ const [x, y] = at('MX', 28.9); TILES.push({ t: 28.9, cam: { x, y, z: 6 }, cap: 'MX late brake' }); }
{ const e = sh('JM'); TILES.push({ t: e.t + 1.6, cam: { x: e.x + 20, y: e.y, z: 5 }, cap: 'JM down (grey)' }); }
for (const [k, T] of pos.towers.entries()) TILES.push({ t: 2.5, cam: { x: T.x, y: T.y - 30, z: 5 }, aim: [T.x + (T.x < 960 ? 25 : -25), T.y - 30], cap: `guard tower ${k + 1} (${T.sym})` });
for (const [t, cap] of [[1.0, 'doll: back (green)'], [2.5, 'doll: turning'], [4.0, 'doll: face (red)']]) TILES.push({ t, cam: { x: 230, y: 420, z: 2.4 }, crop: [172, 0], cap });
{ const e = sh('MX'); for (const [d, cap] of [[.08, 'FIRE hit'], [.35, 'burning whole'], [.7, 'burning, charred'], [1.05, 'black, crumbling'], [1.45, 'crumbling'], [2.6, 'ash + sneakers + smoke']])
  TILES.push({ t: e.t + d, cam: { x: e.x, y: e.y - 5, z: 5 }, cap: `MX +${d.toFixed(2)} ${cap}` }); }
// the crop follows the target on screen (the camera is clamped at the world edges: a guard at the edge is NOT at the frame centre)
const cropAt = q => { if (q.crop) return q.crop; const z = q.cam.z, hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(q.cam.x, hw), 1920 - hw), cy = Math.min(Math.max(q.cam.y, hh), 1080 - hh), [ax, ay] = q.aim || [q.cam.x, q.cam.y];
  const sx = 960 + (ax - cx) * z, sy = 540 + (ay - cy) * z; return [Math.round(Math.min(Math.max(sx - 380, 0), 1160)), Math.round(Math.min(Math.max(sy - 380, 0), 320))]; };
await p.evaluate(() => { window.NO_OVERLAY = true; });
const tdir = join(dir, 'tiles'); mkdirSync(tdir, { recursive: true }); const tf = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
for (const [i, q] of TILES.filter(q => !ONLY || ONLY.test(q.cap)).entries()) { await p.evaluate(c => { window.CAM_FIX = c; }, q.cam); const r = await p.evaluate(o => window.shot(o), { t: q.t, w: 1920 });
  const raw = join(tdir, `raw${i}.png`), f = join(tdir, `t${i}.png`); writeFileSync(raw, Buffer.from(r.url.split(',')[1], 'base64'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', `crop=760:760:${cropAt(q).join(':')},scale=300:300,pad=300:332:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${q.t.toFixed(2)} ${q.cap}`)}':x=6:y=307:fontsize=15:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); }
await p.evaluate(() => { window.CAM_FIX = null; window.NO_OVERLAY = false; });
await b.close();
const sheet = (list, cols, W, H, out, capsL) => { const rows = Math.ceil(list.length / cols), a = ['-y', '-v', 'error']; list.forEach(f => a.push('-i', f));
  let fc = capsL ? list.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';') : list.map((f, i) => `[${i}]null[s${i}]`).join(';');
  const h2 = capsL ? H + 40 : H, padn = cols * rows - list.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${h2}:d=1[e${i}]`;
  const all = [...list.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
sheet(files, 3, 640, 360, join(dir, 'review_pack.png'), caps);
sheet(tf, 6, 300, 332, join(dir, 'faces_sheet.png'), null);
