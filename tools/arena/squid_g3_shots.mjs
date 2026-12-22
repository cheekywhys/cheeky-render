// tools/arena/squid_g3_shots.mjs — stills of long_squid_g3 (tools/arena/squid_g3.html), no video:
//   node tools/arena/squid_g3_shots.mjs [outDir]        (ONLY=<regex> → only matching captions; TIMES=a,b,… → only these video frames → range_pack.png)
// → <outDir>/k_<t>.png (key frames 1920×1080, the video camera), review_pack.png (3 across, captions), faces_sheet.png (close tiles:
//   the crack and the shards by phases, every kind of behaviour, the push, the rush, the finish of GB and KR), faces.json.
// All the times come from the model (tools/arena/glass_model.js), so the stills follow the game if the seed changes.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url); const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
require('./glass_model.js'); const M = globalThis.GLM;
const dir = process.argv[2] || 'out/long_squid_g3/keys'; mkdirSync(dir, { recursive: true });
const F = M.FALLS, W = M.ATT.filter(a => a.ok), kindF = k => F.find(a => a.kind === k), P = M.PUSH, RU = M.RUSH, f0 = F[0];
const sayT = (txt, who) => { const L = M.SPEECH.find(q => q.text === txt && (!who || q.who === who)); return L ? L.start + .3 : null; };
const KEYS = [[.8, 'HOOK: speaker «Game three. Glass bridge.» — the whole bridge'], [2.5, 'the queue + the order panel appears'], [4.2, 'the draw: THE ORDER over the queue'], [9.6, 'the queue of 18 waits nervously, board LEFT: 18, timer 03:00'], [14.2, 'push-in on the queue (×1.7)'],
  [f0.tj - .15, `1. ${f0.who} crouches (bold)`], [f0.tj + .4, `${f0.who} in the air`], [f0.tc + .3, `CRACK under ${f0.who} (step in)`], [f0.ts + .12, `${f0.who}: the pane shatters`], [f0.ts + .7, `${f0.who} falls, shards`], [f0.ts + 1.2, `${f0.who} leaving the frame`],
  [sayT('Which one?'), `${kindF('dither').who}: Which one? (dither)`], [kindF('eyes').tj - .6, `${kindF('eyes').who} shuts eyes`], [kindF('peek').t0 + 2.0, `${kindF('peek').who} peeks down`],
  [M.WIDE[0][0] + .9, 'short wide shot 1'], [W[0].tl + .6, `${W[0].who}: IT HOLDS (relief)`], [kindF('runup').tj - .45, `${kindF('runup').who} runs up`], [kindF('count').tj - 1.4, `${kindF('count').who} counts 1-2-3`],
  [kindF('tiptoe').tj + .6, `${kindF('tiptoe').who} tiptoes onto the pane`],
  [sayT('Just go!'), `PUSH: ${P.pusher} Just go!`], [P.tHop + .9, `PUSH: ${P.pusher} on ${P.who}'s pane`], [P.tShove + .2, `PUSH: the shove — ${P.who} Wait, no!`], [P.tj + .4, `PUSH: ${P.who} flies onto the pane`], [P.ts + .6, `PUSH: ${P.who} falls`], [sayT('Sorry!'), `PUSH: ${P.pusher} Sorry!`],
  [kindF('wobble').tl + .45, `${kindF('wobble').who} wobbles`], [W[1].tl + .6, `${W[1].who}: it holds`], [M.WIDE[2][0] + .9, 'short wide shot 3'], [W[2].tl + .6, `${W[2].who}: it holds`],
  [RU.t0 + .6, `RUSH: Hurry up! (timer ${Math.ceil(M.timerLeft(RU.t0 + .6))} s)`], [RU.tj + .4, `RUSH: ${RU.who} jumps without looking`], [RU.ts + .5, `RUSH: ${RU.who} falls`],
  [F[15].ts + .6, `16th fall: ${F[15].who}`], [W[3].tj + .4, `${W[3].who} (17th) jumps: the last unknown row`], [W[3].tl + .7, `${W[3].who}: it holds!`],
  [M.FIN.t + 2.5, 'GB + KR on the right ledge: We are safe!'], [M.T_OVER + .6, 'Game three is over. (wide)'], [M.T_LEFT2 + .8, 'LEFT: 2'], [179.95, 'the last frame']].filter(k => k[0] != null);
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
if (process.env.TIMES) { KEYS.length = 0; for (const s of process.env.TIMES.split(',')) KEYS.push([+s, 'video frame']); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/squid_g3.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log('video duration', await p.evaluate(() => window.setData()), 's');
const files = [], caps = [], faces = [];
for (const [t, cap] of KEYS.filter(k => !ONLY || ONLY.test(k[1]))) { await p.evaluate(() => { window.CAM_FIX = null; window.NO_OVERLAY = false; }); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t })); console.log(f, r.ms.toFixed(0), 'ms'); }
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
// ---- close tiles (fixed camera, no overlay), crop 760×760 around the point
const TILES = [], st = (id, t) => M.state(id, t);
const near = (id, t, z, cap, dy = 0, dx = 0) => { const q = st(id, t); TILES.push({ t, cam: { x: q.x + dx, y: q.y + dy, z }, cap }); };
{ const a = kindF('eyes'), c0 = M.paneC(a.row, a.lane); for (const [t, cap] of [[a.tl + .05, 'lands'], [a.tc + .12, 'crack 25 %'], [a.tc + .3, 'crack 60 %'], [a.tc + .48, 'crack 95 %'], [a.ts + .06, 'SHATTER'], [a.ts + .25, 'shards, the drop'], [a.ts + .6, 'falling'], [a.ts + 1.0, 'shards below']])
  TILES.push({ t, cam: { x: c0[0], y: c0[1] - 10 + (t > a.ts + .3 ? 60 : 0), z: 4.6 }, cap: `${a.who} ${cap}` }); }
for (const k of ['bold', 'dither', 'eyes', 'peek', 'runup', 'count', 'tiptoe', 'wobble']) { const a = kindF(k), t = { bold: a.tj - .1, dither: a.t0 + (a.tj - a.t0) * .42, eyes: a.tj - .7, peek: a.t0 + 2.0, runup: a.tj - .95, count: a.tj - 1.42, tiptoe: a.tj + .55, wobble: a.tl + .35 }[k];
  near(a.who, t, 4.6, `${a.who}: ${k}`); }
for (const [t, cap] of [[P.tHop - 1.0, `${P.pusher}: Just go!`], [P.tHop + 1.0, 'two on one pane'], [P.tShove + .15, 'the shove'], [P.tj + .3, `${P.who} shoved, flies`], [P.tc + .25, 'crack under him'], [P.ts + 1.0, `${P.pusher}: Sorry!`]]) { const c0 = M.spotPos(P.row - 1); TILES.push({ t, cam: { x: c0[0] + 30, y: c0[1] - 25, z: 4.0 }, cap: `PUSH ${cap}` }); }
for (const [t, cap] of [[RU.t0 + .6, 'Hurry up! (behind)'], [RU.t0 + 1.7, 'Hurry up! (2nd)'], [RU.tj + .3, `${RU.who} jumps, not looking`], [RU.tc + .3, 'crack']]) { const c0 = M.spotPos(RU.row - 1); TILES.push({ t, cam: { x: c0[0] - 20, y: c0[1] - 25, z: 3.4 }, cap: `RUSH ${cap}` }); }
near(W[0].who, W[0].tl + .6, 4.6, `${W[0].who}: it holds (relief)`); near(W[3].who, W[3].tj - .8, 4.6, `${W[3].who}: the last jump`);
near('GB', M.FIN.t + 2.6, 4.2, 'GB: We are safe!'); near('KR', M.FIN.t + 3.4, 4.2, 'KR on the right ledge');
TILES.push({ t: 30.0, cam: { x: 116, y: 400, z: 5 }, cap: 'guard ○ (left tower)' }); TILES.push({ t: 120, cam: { x: 1806, y: 400, z: 5 }, cap: 'guard △ watches' });
TILES.push({ t: 100.0, board: true, crop: [96, 40], cap: 'board: order, crossed flags' }); TILES.push({ t: 152.0, board: true, crop: [1160, 40], cap: 'board: timer under 30 s' });
const cropAt = q => { if (q.crop) return q.crop; const z = q.cam.z, hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(q.cam.x, hw), 1920 - hw), cy = Math.min(Math.max(q.cam.y, hh), 1080 - hh);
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
