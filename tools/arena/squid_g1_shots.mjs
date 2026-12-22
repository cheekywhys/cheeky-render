// tools/arena/squid_g1_shots.mjs — stills of long_squid_g1 (tools/arena/squid_g1.html), no video:
//   node tools/arena/squid_g1_shots.mjs [positions.json] [outDir]        (ONLY=<regex> → only matching captions)
// → <outDir>/k_<t>.png (key frames 1920×1080), review_pack.png (3 across, caption under each), faces_sheet.png (close tiles, fixed camera:
//   ICE and CHEM by phases, the beats before each shot, the safe ones plopping / cheering, the time-out faces, the board), faces.json.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const posPath = process.argv[2] || 'out/long_squid_g1/positions.json', dir = process.argv[3] || 'out/long_squid_g1/keys'; mkdirSync(dir, { recursive: true });
const pos = JSON.parse(readFileSync(posPath, 'utf8'));
const S = pos.events.filter(e => e.type === 'shot'), E = Object.fromEntries(S.filter(e => e.key && e.key !== 'MASS').map(e => [e.key, e])), first = pos.events.find(e => e.type === 'cross');
const ARR = Object.fromEntries(pos.events.filter(e => e.type === 'arrive').map(e => [e.id, e.t]));
const KEYS = [[0.6, 'HOOK 0:00: 60 COUNTRIES. 1 WINNER. (as the probe)'], [45.9, '0:45 green again: the game goes on'], [60, 'CROWD at 1:00', 1],
  [E.E5.wob[0] + .2, `${E.E5.id} stumbles on the stop`], [E.E6.late[0] + .55, `QUICK red: ${E.E6.id} cannot stop`],
  [E.E7.look[0] + .3, `${E.E7.id} looks back`], [E.E7.t + .45, `ICE: ${E.E7.id} frosts over`], [E.E7.t + 1.0, 'ICE: the block, the scared face'], [E.E7.t + 1.35, 'ICE: it shatters'], [E.E7.t + 2.6, `${E.E7.buddy}: Brrr!`],
  [E.E8.scope[0] + .9, `SCOPE 2: ${E.E8.id} on one foot`], [E.E8.t + .05, 'SCOPE 2: the shot'], [E.E9.move[0] + .1, `${E.E9.pusher} pushes ${E.E9.id}`],
  [E.E10.close[0] + .6, 'SNIPER CLOSE-UP 2'], [E.E10.look[0] + .35, `${E.E10.id} looks back`], [E.E11.t + .5, `${E.E11.id} flinched → shot`],
  [90, 'CROWD at 1:30 (One minute remaining)', 1], [first.t + .5, `FIRST over the line: ${first.id} — Made it!`],
  [E.E12.t + .35, `CHEM: ${E.E12.id} turns green`], [E.E12.t + 1.1, 'CHEM: the panic run'], [E.E12.t + 1.85, `CHEM: into ${E.E13.id}`], [E.E12.t + 2.12, 'CHEM: both pop'],
  [E.E14.late[0] + .6, `QUICK red: ${E.E14.id} cannot stop`], [120, 'CROWD at 2:00', 1], [123.5, 'push-in (red): finishers, big timer'], [E.E16.oneFoot[0] + .7, `${E.E16.id} on one foot`],
  [141.5, '00:08 the sprint, Run!'], [146.4, 'Wait for me!'], [148.4, 'CROWD at 2:28 (before the red)', 1], [150.45, '00:00 the volley begins'], [152.3, 'the volley'], [154.3, 'all 8 down'],
  [155.0, 'step to the line'], [156.6, 'LEFT: 36']];
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
// TIMES=120,123.5,… → only these frames (video camera), sheet SHEET (default range_pack.png), no tiles
if (process.env.TIMES) { KEYS.length = 0; for (const s of process.env.TIMES.split(',')) { const t = +s; const r = Math.ceil(150 - Math.min(t, 150)); KEYS.push([t, `video frame, timer ${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`]); } }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/squid_g1.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const dur = await p.evaluate(q => window.setData(q), pos); console.log('video duration', dur, 's');
const files = [], caps = [], faces = [];
for (const [t, cap, wide] of KEYS.filter(k => !ONLY || ONLY.test(k[1]))) { await p.evaluate(c => { window.CAM_FIX = c; }, wide ? { x: 960, y: 540, z: 1 } : null); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t })); console.log(f, r.ms.toFixed(0), 'ms'); }
await p.evaluate(() => { window.CAM_FIX = null; });
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
// ---- close tiles (fixed camera, no overlay)
const at = (id, t) => { const k = pos.ids.indexOf(id), f = pos.frames[Math.round(t * 60)][k]; return [f[0], f[1]]; };
const TILES = [];
{ const e = E.E7; for (const [d, cap] of [[.1, 'ICE hit'], [.45, 'frost spreads'], [.8, 'frozen in the block'], [1.0, 'cracks'], [1.3, 'shatters'], [1.6, 'shards fall'], [3.2, 'shards melt']]) TILES.push({ t: e.t + d, cam: { x: e.x, y: e.y - 5, z: 4.5 }, cap: `${e.id} +${d.toFixed(2)} ${cap}` }); }
{ const e = E.E7, [x, y] = at(e.buddy, e.t + 2.6); TILES.push({ t: e.t + 2.7, cam: { x, y, z: 5 }, cap: `${e.buddy}: Brrr! (frosty)` }); }
{ const e = E.E12, c = e.contact; for (const [d, cap] of [[.25, 'CHEM hit, greening'], [.6, 'green + bubbles'], [1.1, 'panic run'], [1.5, 'panic run'], [1.85, `into ${E.E13.id}`], [2.1, 'both pop'], [2.3, 'splash'], [4.0, 'green puddles']])
  TILES.push({ t: e.t + d, cam: { x: (e.x + c[0]) / 2, y: (e.y + c[1]) / 2 - 5, z: 3.2 }, cap: `${e.id} +${d.toFixed(2)} ${cap}` }); }
{ const e = E.E5, [x, y] = at(e.id, e.wob[0] + .15); TILES.push({ t: e.wob[0] + .15, cam: { x, y, z: 6 }, cap: `${e.id} stumbles` }); }
{ const e = E.E6, [x, y] = at(e.id, e.late[0] + .6); TILES.push({ t: e.late[0] + .6, cam: { x, y, z: 6 }, cap: `${e.id} late brake (skid)` }); }
{ const e = E.E7, [x, y] = at(e.id, e.look[0] + .35); TILES.push({ t: e.look[0] + .35, cam: { x, y, z: 6 }, cap: `${e.id} looks back` }); }
{ const e = E.E8, [x, y] = at(e.id, e.oneFoot[0] + 2); TILES.push({ t: e.oneFoot[0] + 2, cam: { x, y, z: 6 }, cap: `${e.id} one foot` }); }
{ const e = E.E9, [x, y] = at(e.id, e.lunge[0] + .2), [x2, y2] = at(e.pusher, e.lunge[0] + .2); TILES.push({ t: e.lunge[0] + .25, cam: { x: (x + x2) / 2, y: (y + y2) / 2, z: 4.5 }, cap: `${e.pusher} pushes ${e.id}` }); }
{ const e = E.E11, [x, y] = at(e.id, e.move[0] + .1); TILES.push({ t: e.move[0] + .1, cam: { x, y, z: 6 }, cap: `${e.id} flinches` }); }
{ const id = first.id, a = ARR[id]; for (const [d, cap] of [[.25, 'plops down'], [1.0, 'breathes out'], [2.8, 'cheers']]) { const [x, y] = at(id, a + d); TILES.push({ t: a + d, cam: { x, y, z: 6 }, cap: `${id} safe: ${cap}` }); } }
TILES.push({ t: 138.0, cam: { x: 230, y: 860, z: 3.2 }, cap: 'safe ones under the doll' });
TILES.push({ t: 140.5, cam: { x: 230, y: 470, z: 2.2 }, cap: 'behind the line, the doll free' });
for (const id of ['TH', 'PK', 'PH']) { const [x, y] = at(id, 149.95); TILES.push({ t: 149.95, cam: { x, y, z: 5.5 }, cap: `${id} 00:00 not over the line` }); }
TILES.push({ t: 152.0, cam: { x: 960, y: 85, z: 2.2 }, crop: [180, 190], cap: 'board: LEFT, crosses, safe ticks', overlay: true });
TILES.push({ t: 152.0, cam: { x: 1690, y: 85, z: 2.2 }, crop: [1160, 190], cap: 'board: timer 00:00', overlay: true });
const cropAt = q => { if (q.crop) return q.crop; const z = q.cam.z, hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(q.cam.x, hw), 1920 - hw), cy = Math.min(Math.max(q.cam.y, hh), 1080 - hh), [ax, ay] = q.aim || [q.cam.x, q.cam.y];
  const sx = 960 + (ax - cx) * z, sy = 540 + (ay - cy) * z; return [Math.round(Math.min(Math.max(sx - 380, 0), 1160)), Math.round(Math.min(Math.max(sy - 380, 0), 320))]; };
const tdir = join(dir, 'tiles'); mkdirSync(tdir, { recursive: true }); const tf = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
for (const [i, q] of TILES.filter(q => !process.env.TIMES && (!ONLY || ONLY.test(q.cap))).entries()) {
  await p.evaluate(o => { window.CAM_FIX = o.board ? null : o.cam; window.NO_OVERLAY = !o.board; }, { cam: q.cam, board: !!q.overlay });
  const r = await p.evaluate(o => window.shot(o), { t: q.t, w: 1920 });
  const raw = join(tdir, `raw${i}.png`), f = join(tdir, `t${i}.png`); writeFileSync(raw, Buffer.from(r.url.split(',')[1], 'base64'));
  const vf = q.overlay ? `crop=760:760:${q.crop[0] < 600 ? 0 : 1160}:0,crop=760:200:0:20,scale=300:-1,pad=300:332:0:0:color=0x14161C` : `crop=760:760:${cropAt(q).join(':')},scale=300:300,pad=300:332:0:0:color=0x14161C`;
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
