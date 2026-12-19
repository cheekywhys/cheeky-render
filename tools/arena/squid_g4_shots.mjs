// tools/arena/squid_g4_shots.mjs — stills of long_squid_g4 (tools/arena/squid_g4.html), no video:
//   node tools/arena/squid_g4_shots.mjs [outDir]        (ONLY=<regex> → only matching captions; TIMES=a,b,… → only these video frames → range_pack.png)
// → <outDir>/k_<t>.png (key frames 1920×1080, the video camera), review_pack.png (3 across, captions), faces_sheet.png (close tiles: the balancing on the line,
//   both slow motions, the decisive shove, the shot, GB's joy, every line), faces.json. All the times come from the model (tools/arena/final_model.js).
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url); const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
require('./final_model.js'); const M = globalThis.FNM;
const dir = process.argv[2] || 'out/long_squid_g4/keys'; mkdirSync(dir, { recursive: true });
const V = g => M.vOf(g), SH = k => M.SHOVES.find(s => s.kind === k), sayT = txt => { const L = M.SPEECH.find(q => q.text === txt); return L ? L.start + .3 : null; };
const bal = (id, n = 0) => M.S[id].filter(s => s.kind === 'hold' && s.mode === 'balance')[n], SL = M.SLOW_V;
const KEYS = [[.4, 'HOOK: «Final game. Squid game.» — the whole field'], [1.7, 'the square lights up'], [3.0, 'the triangle lights up'], [4.3, 'the circle lights up (pan)'], [6.2, 'KR in the square, GB in the triangle; LEFT: 2'],
  [sayT('My game!'), 'KR: My game! (hops along the base)'], [V(11.0), 'KR feints, GB blocks'], [V(SH('first').g) + .1, '1st SHOVE: GB shoves KR'], [V(SH('first').g) + .6, 'KR slides to the bottom line'],
  [V(bal('KR').g0) + .5, 'KR BALANCES on the line'], [sayT('Not today!'), 'GB: Not today!'], [V(bal('KR').g1) - .1, 'KR holds on (balance end)'],
  [V(22.6), 'KR backs up for a run-up'], [sayT('Out of my way!'), 'KR: Out of my way!'], [V(25.0), 'the break-in: the run-up'], [V(26.6), 'chest to chest'],
  [V(SH('side').g) + .15, 'GB from the side'], [V(31.2), 'KR feint up…'], [V(31.75), '…and cuts down'], [V(SH('kr').g) + .15, 'KR shoves GB'], [V(bal('GB').g0) + .4, 'GB on his line'],
  [M.WIDE[0] + .7, 'short wide shot: the whole field'], [V(SH('kr2').g) + .15, 'KR shoves GB toward the apex'], [V(SH('back').g) + .15, 'GB shoves back'],
  [SL[0][0] + .3, 'SLOW 1: GB dives at KR'], [SL[0][0] + 1.3, 'SLOW 1: KR flies at the upper line'], [SL[0][1] - .2, 'SLOW 1: KR on the line'], [sayT('Nice try!'), 'GB: Nice try!'],
  [V(58.8), 'the clinch low'], [SL[1][0] + .3, 'SLOW 2: KR shoves GB'], [SL[1][0] + 1.5, 'SLOW 2: GB to the lower line'], [SL[1][1] - .2, 'SLOW 2: GB on the line'],
  [V(SH('counter').g) + .15, 'GB counters'], [V(69.2), 'both crouch, exhausted'], [V(70.6), 'KR run-up (the decisive)'], [V(71.1), 'GB steps aside'],
  [SL[2][0] + .25, 'SLOW 3: GB shoves KR from below'], [V(M.G_OUT), 'SLOW 3: KR over the line (OUT by the rule)'], [SL[2][0] + 1.9, 'SLOW 3: KR flying'],
  [V(M.G_LAND) + .2, 'KR lands beyond the line, the guard aims'], [M.SHOT.v + .03, 'THE SHOT (flash, tracer)'], [M.SHOT.v + .12, 'the hit (no blood)'], [M.SHOT.v + 1.0, 'KR falls, greys'],
  [sayT('Player 004, eliminated.'), 'Kore: Player 004, eliminated.'], [M.V_LEFT1 + .6, 'LEFT: 1'], [sayT('Game over.'), 'Kore: Game over.'], [sayT('Cheers!'), 'GB: Cheers!'], [89.95, 'the last frame (GB jumps)']].filter(k => k[0] != null);
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
if (process.env.TIMES) { KEYS.length = 0; for (const s of process.env.TIMES.split(',')) KEYS.push([+s, 'video frame']); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/squid_g4.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log('video duration', await p.evaluate(() => window.setData()), 's');
const files = [], caps = [], faces = [];
for (const [t, cap] of KEYS.filter(k => !ONLY || ONLY.test(k[1]))) { await p.evaluate(() => { window.CAM_FIX = null; window.NO_OVERLAY = false; }); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t })); console.log(f, r.ms.toFixed(0), 'ms'); }
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
// ---- close tiles (fixed camera, no overlay), crop 760×760 around the point
const TILES = [], ctr = (id, t) => { const s = M.state(id, t); return [s.x, s.y - M.R - s.h]; };
const pair = (t, z, cap, dy = 0) => { const a = ctr('KR', t), b = ctr('GB', t); TILES.push({ t, cam: { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 + dy, z }, cap }); };
const near = (id, t, z, cap, dy = 0) => { const p = ctr(id, t); TILES.push({ t, cam: { x: p[0], y: p[1] + dy, z }, cap }); };
near('KR', 4.0, 4.6, 'intro: KR angry'); near('GB', 4.0, 4.6, 'intro: GB angry'); near('KR', sayT('My game!'), 4.6, 'KR: My game!');
pair(V(SH('first').g) + .05, 3.6, '1st shove'); near('KR', V(bal('KR').g0) + .3, 4.6, 'KR balances (0.3 s)'); near('KR', V(bal('KR').g0) + 1.0, 4.6, 'KR balances (1.0 s)'); near('KR', V(bal('KR').g1) - .1, 4.6, 'KR holds on');
near('GB', sayT('Not today!'), 4.6, 'GB: Not today!'); near('KR', sayT('Out of my way!') + .2, 4.4, 'KR: Out of my way!'); pair(V(26.6), 4.0, 'chest to chest'); near('GB', V(bal('GB').g0) + .5, 4.6, 'GB on his line');
pair(SL[0][0] + .5, 4.2, 'SLOW 1 a'); pair(SL[0][0] + 1.4, 4.0, 'SLOW 1 b'); near('KR', SL[0][1] - .3, 4.6, 'SLOW 1: KR on the line');
near('GB', sayT('Nice try!'), 4.6, 'GB: Nice try!');
pair(SL[1][0] + .5, 4.2, 'SLOW 2 a'); pair(SL[1][0] + 1.5, 4.0, 'SLOW 2 b'); near('GB', SL[1][1] - .3, 4.6, 'SLOW 2: GB on the line');
pair(SL[2][0] + .3, 3.6, 'SLOW 3: the decisive shove'); near('KR', V(M.G_OUT), 4.0, 'SLOW 3: KR over the line'); near('KR', V(M.G_LAND) + .3, 4.4, 'KR caught beyond the line');
{ const T = M.TOWERS[M.SHOT.tower]; TILES.push({ t: M.SHOT.v + .03, cam: { x: T.x, y: T.y - 25, z: 5 }, cap: 'the guard fires' }); }
near('KR', M.SHOT.v + .1, 4.4, 'the hit (impact, no blood)'); near('KR', M.SHOT.v + 1.2, 4.4, 'KR fallen, grey');
near('GB', M.SHOT.v + .3, 4.6, 'GB flinches at the shot'); near('GB', sayT('Cheers!'), 4.6, 'GB: Cheers!'); near('GB', V(78.8), 4.4, 'GB jumps for joy'); near('GB', 89.5, 4.4, 'GB joy (the end)');
TILES.push({ t: 50.0, board: true, crop: [80, 40], cap: 'board: LEFT 2' }); TILES.push({ t: M.V_LEFT1 + 1.0, board: true, crop: [80, 40], cap: 'board: LEFT 1, KR crossed' });const cropAt = q => { if (q.crop) return q.crop; const z = q.cam.z, hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(q.cam.x, hw), 1920 - hw), cy = Math.min(Math.max(q.cam.y, hh), 1080 - hh);
  const sx = 960 + (q.cam.x - cx) * z, sy = 540 + (q.cam.y - cy) * z; return [Math.round(Math.min(Math.max(sx - 380, 0), 1160)), Math.round(Math.min(Math.max(sy - 380, 0), 320))]; };
const tdir = join(dir, 'tiles'); mkdirSync(tdir, { recursive: true }); const tf = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
for (const [i, q] of TILES.filter(q => !process.env.TIMES && (!ONLY || ONLY.test(q.cap))).entries()) {
  await p.evaluate(o => { window.CAM_FIX = o.free ? null : o.cam; window.NO_OVERLAY = !o.board; }, { cam: q.cam, free: q.board, board: !!q.board });
  const r = await p.evaluate(o => window.shot(o), { t: q.t, w: 1920 });
  const raw = join(tdir, `raw${i}.png`), f = join(tdir, `t${i}.png`); writeFileSync(raw, Buffer.from(r.url.split(',')[1], 'base64'));
  const vf = q.board ? `crop=760:120:${q.crop[0]}:${q.crop[1]},scale=300:-1,pad=300:332:0:0:color=0x14161C` : `crop=760:760:${cropAt(q).join(':')},scale=300:300,pad=300:332:0:0:color=0x14161C`;
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', `${vf},drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${q.t.toFixed(2)} ${q.cap}`)}':x=6:y=307:fontsize=14:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); }
await p.evaluate(() => { window.CAM_FIX = null; window.NO_OVERLAY = false; });
await b.close();
const sheet = (list, cols, Wd, H, out, capsL) => { const rows = Math.ceil(list.length / cols), a = ['-y', '-v', 'error']; list.forEach(f => a.push('-i', f));
  let fc = capsL ? list.map((f, i) => `[${i}]scale=${Wd}:${H},pad=${Wd}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';') : list.map((f, i) => `[${i}]null[s${i}]`).join(';');
  const h2 = capsL ? H + 40 : H, padn = cols * rows - list.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${Wd}x${h2}:d=1[e${i}]`;
  const all = [...list.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
if (files.length) sheet(files, 3, 640, 360, join(dir, process.env.TIMES ? (process.env.SHEET || 'range_pack.png') : 'review_pack.png'), caps);
if (tf.length && !process.env.TIMES) sheet(tf, 6, 300, 332, join(dir, 'faces_sheet.png'), null);
