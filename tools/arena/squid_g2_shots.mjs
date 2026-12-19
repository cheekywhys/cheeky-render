// tools/arena/squid_g2_shots.mjs — stills of long_squid_g2 (tools/arena/squid_g2.html), no video:
//   node tools/arena/squid_g2_shots.mjs [outDir]        (ONLY=<regex> → only matching captions; TIMES=a,b,… → only these video frames → range_pack.png)
// → <outDir>/k_<t>.png (key frames 1920×1080, the video camera), review_pack.png (3 across, caption under each),
//   faces_sheet.png (close tiles: hands on the rope, faces, «lean back / three steps» by phases, the axe, both falls), faces.json.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url); const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
require('./tug_model.js'); const T = globalThis.TUGM;
const dir = process.argv[2] || 'out/long_squid_g2/keys'; mkdirSync(dir, { recursive: true });
const KEYS = [[.6, 'speaker: Game two. Tug of war.'], [3.6, 'the team draw'], [9.0, 'teams 1 + 2 walk in'], [12.2, 'they pick up the rope (face-off)'],
  [17.6, 'T2 pulls: CA close'], [22.8, 'T1 pulls back: FR close'], [28.0, 'the mark over the pit'], [33.0, 'T2 leads again (wide)'], [47.7, 'CI slips'], [56.0, 'CA: Hold on!'],
  [61.2, 'CA at the edge'], [62.95, 'the axe falls'], [63.3, 'the chop'], [64.7, 'tilt down: team 2 falls'], [66.2, 'deep in the pit'], [69.2, 'LEFT: 27 + a new rope'],
  [72.9, 'BR: Too easy!'], [82.4, 'T4 dragged'], [87.0, 'GR glances at the edge'],
  [89.3, 'fix2 medium T4: GR Lean back! (before the lean)'], [91.6, 'fix2 medium T4: leaned back'], [97.0, 'fix2 medium T4: GR Three steps!'],
  [98.45, 'fix2 medium T4: step 1 done'], [98.75, 'fix2 medium T4: rope jerk 1'], [99.9, 'fix2 medium T4: step 2 done'], [101.3, 'fix2 medium T4: step 3 done'],
  [101.5, 'fix2 CUT: T3 fall on faces'], [101.9, 'fix2 T3 on faces'], [102.8, 'fix2 BR on his belly'], [107.0, 'T3 tries to get up'],
  [113.6, 'BR at the edge'], [116.8, 'the axe (match 2)'], [117.35, 'fix1 pit: BR on the lip'], [118.2, 'fix1 pit: BR comes at us'], [119.3, 'fix1 pit: the chain'], [121.0, 'fix1 pit: the last ones'],
  [123.2, 'fix1 T4 jumps for joy (medium)'], [126.8, 'GR: We did it!'], [131.5, 'T1 walks back in'], [133.5, 'fix2 end: Game two is over.'], [134.8, 'T1 back, cheers silently'], [135.3, 'fix2 end: LEFT 18'], [136.9, 'fix2 end: T4 sit, tired'], [137.9, 'fix2 end: the last frame']];
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
if (process.env.TIMES) { KEYS.length = 0; for (const s of process.env.TIMES.split(',')) KEYS.push([+s, 'video frame']); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/squid_g2.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log('video duration', await p.evaluate(() => window.setData()), 's');
const files = [], caps = [], faces = [];
for (const [t, cap] of KEYS.filter(k => !ONLY || ONLY.test(k[1]))) { await p.evaluate(() => { window.CAM_FIX = null; }); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t })); console.log(f, r.ms.toFixed(0), 'ms'); }
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
// ---- close tiles (fixed camera, no overlay) — cam {x,y,z} in world px; video: the video camera + a crop [x,y] of 760×760
const st = (id, t) => T.state(id, t);
const TILES = [];
const near = (id, t, z, cap, dy = 0, dx = 0) => { const q = st(id, t); TILES.push({ t, cam: { x: q.x + dx, y: q.y + dy, z }, cap }); };
near('FR', 20.0, 5, 'hands: FR fists on the rope', 0, 0); near('LK', 33.0, 5, 'hands: LK, the rope through'); near('GB', 44.0, 5.2, 'GB heaves (winning)');
near('CA', 17.0, 5, 'CA strains (T2 leads)'); near('CA', 49.0, 5, 'CA: Hold on!'); near('CA', 61.5, 5, 'CA at the edge (scared)');
near('CI', 47.55, 4.5, 'CI slips'); near('CI', 48.6, 4.5, 'CI sits, dragged'); near('FR', 38.0, 5, 'FR: Pull!');
for (const [t, cap] of [[62.7, 'the axe: released (shakes)'], [63.0, 'the axe falls'], [63.25, 'the chop'], [63.45, 'the rope cut, pistons out']]) TILES.push({ t, cam: { x: 960, y: 500, z: 2.6 }, cap });
for (const [id, t] of [['CA', 63.9], ['KE', 64.5], ['SA', 65.0]]) { const q = st(id, t); TILES.push({ t, cam: { x: q.x, y: q.y, z: 3.2 }, cap: `M1 fall: ${id}` }); }
near('FR', 63.7, 4, 'T1 tumbles back (the cut)'); near('NG', 66.8, 4.5, 'T1 fist pump');
near('BR', 73.0, 4.5, 'BR: Too easy! (walking)'); near('DE', 80.0, 5, 'DE drags (cocky)'); near('GR', 82.5, 5, 'GR dragged (scared)');
// fix1: the lean and every step at ONE fixed close camera on GR + CZ + NP (so the frames compare): before / leaned / each step mid + end
{ const CAM = { x: 1290, y: 575, z: 3.2 };
  for (const [t, cap] of [[89.4, 'fix1 dragged (upright)'], [90.6, 'fix1 leaning'], [91.6, 'fix1 leaned back 41°'], [97.5, 'fix1 before step 1'], [98.0, 'fix1 step 1: front foot'], [98.45, 'fix1 step 1 done'],
    [99.5, 'fix1 step 2: front foot'], [99.9, 'fix1 step 2 done'], [100.95, 'fix1 step 3: front foot'], [101.35, 'fix1 step 3 done']]) TILES.push({ t, cam: CAM, cap }); }
for (const [t, cap] of [[98.2, 'fix1 T3 holds'], [98.75, 'fix1 T3 pitch fwd 1'], [100.2, 'fix1 T3 pitch fwd 2'], [101.8, 'fix1 T3 falls on face']]) TILES.push({ t, cam: { x: 560, y: 575, z: 3.0 }, cap });
near('DE', 92.4, 5, 'T3 puzzled: the rope froze'); near('GR', 97.0, 5, 'GR: Three steps!');
near('BR', 103.0, 5, 'BR on his belly'); near('CN', 106.8, 4.5, 'CN tries to get up'); near('BR', 114.0, 5, 'BR at the edge');
for (const [t, cap] of [[117.6, 'fix1 pit: BR'], [118.4, 'fix1 pit: the chain'], [119.4, 'fix1 pit: RU, DK']]) TILES.push({ t, video: true, crop: [580, 160], cap });
near('GR', 123.4, 4, 'T4 jumps'); near('GR', 126.8, 5, 'GR: We did it!'); near('UA', 134.8, 4.5, 'fix1 UA back, cheers silently'); near('NZ', 137.0, 4.5, 'NZ sits, tired');
TILES.push({ t: 30.0, cam: { x: 130, y: 390, z: 5 }, cap: 'guard ○ (left tower)' }); TILES.push({ t: 64.0, cam: { x: 1790, y: 390, z: 5 }, cap: 'guard △ looks into the pit' });
TILES.push({ t: 66.0, board: true, crop: [96, 30], cap: 'board: LEFT 27, team 2 crossed' }); TILES.push({ t: 120.0, board: true, crop: [1060, 30], cap: 'board: team 3 crossed' });
const cropAt = q => { if (q.crop) return q.crop; const z = q.cam.z, hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(q.cam.x, hw), 1920 - hw), cy = Math.min(Math.max(q.cam.y, hh), 1980 - hh);
  const sx = 960 + (q.cam.x - cx) * z, sy = 540 + (q.cam.y - cy) * z; return [Math.round(Math.min(Math.max(sx - 380, 0), 1160)), Math.round(Math.min(Math.max(sy - 380, 0), 320))]; };
const tdir = join(dir, 'tiles'); mkdirSync(tdir, { recursive: true }); const tf = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
for (const [i, q] of TILES.filter(q => !process.env.TIMES && (!ONLY || ONLY.test(q.cap))).entries()) {
  await p.evaluate(o => { window.CAM_FIX = o.free ? null : o.cam; window.NO_OVERLAY = !o.board; }, { cam: q.cam, free: q.video || q.board, board: !!q.board });
  const r = await p.evaluate(o => window.shot(o), { t: q.t, w: 1920 });
  const raw = join(tdir, `raw${i}.png`), f = join(tdir, `t${i}.png`); writeFileSync(raw, Buffer.from(r.url.split(',')[1], 'base64'));
  const vf = q.board ? `crop=760:120:${q.crop[0]}:${q.crop[1]},scale=300:-1,pad=300:332:0:0:color=0x14161C` : `crop=760:760:${cropAt(q).join(':')},scale=300:300,pad=300:332:0:0:color=0x14161C`;
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', `${vf},drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${q.t.toFixed(2)} ${q.cap}`)}':x=6:y=307:fontsize=14:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); }
await p.evaluate(() => { window.CAM_FIX = null; window.NO_OVERLAY = false; });
await b.close();
const sheet = (list, cols, W, H, out, capsL) => { const rows = Math.ceil(list.length / cols), a = ['-y', '-v', 'error']; list.forEach(f => a.push('-i', f));
  let fc = capsL ? list.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';') : list.map((f, i) => `[${i}]null[s${i}]`).join(';');
  const h2 = capsL ? H + 40 : H, padn = cols * rows - list.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${h2}:d=1[e${i}]`;
  const all = [...list.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
if (files.length) sheet(files, 3, 640, 360, join(dir, process.env.TIMES ? (process.env.SHEET || 'range_pack.png') : 'review_pack.png'), caps);
if (tf.length && !process.env.TIMES) sheet(tf, 6, 300, 332, join(dir, 'faces_sheet.png'), null);
