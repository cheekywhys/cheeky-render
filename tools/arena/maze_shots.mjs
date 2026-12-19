// tools/arena/maze_shots.mjs — stills of long_maze_probe (tools/arena/maze_probe.html), no video:
//   node tools/arena/maze_shots.mjs [outDir]       ONLY=<regex> → only the key frames / tiles whose caption matches; T=<t> → one frame k_<t>.png only
// → <outDir>/k_<t>.png (1920×1080), review_pack.png (3 across, captions), faces_sheet.png (close tiles, no UI), heroes_sheet.png (the 4 heroes big, flag share),
//   maze_map.png (the whole maze, z = 1), faces.json (every face of every key frame: screen x, y, r → size check, text-on-face check).
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const dir = process.argv[2] || 'out/long_maze_probe/keys'; mkdirSync(dir, { recursive: true });
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/maze_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const T = await p.evaluate(() => MAZE.T); console.log('times', JSON.stringify(T));
const f2 = v => +v.toFixed(2);
const KEYS = [[0.0, 'HOOK frame 0: close, RU breaks out'], [1.0, 'HOOK: the crowd behind RU, title'], [2.4, 'STEP OUT: the whole crowd'], [f2(T.ruPick + .25), 'RU grabs the first key'], [f2(T.usHit + .12), 'US slams RU (key drops)'], [f2(T.usHit + .75), 'RU flies, the key rolls'],
  [f2(T.brPick + .3), 'BR catches the key / PICK YOUR COUNTRY'], [10.2, 'EG follows his glowing steps'], [f2(T.egPick + .4), 'EG takes the orange key'], [f2(T.egDoor + 1.6), 'the orange door opens'],
  [f2(T.egExit + .4), 'EG out first: flag, KEYS 7'], [24.5, 'NG sprints (speed trail)'], [f2(T.ngDeath + .2), 'NG hits the spikes'], [f2(T.ngDeath + 1.3), 'NG ghost floats up'],
  [f2(T.arHit + .15), 'AR knocks BR, the key drops'], [f2(T.arPick + .4), 'AR takes the red key'], [34.0, 'BR/AR scuffle, the water in the corridors'], [36.5, 'WIDE: the water came in, IN runs'], [44.0, 'WIDE: water, the last frame']];
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
const files = [], caps = [], faces = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
const list = process.env.T ? [[+process.env.T, 'one']] : KEYS.filter(k => !ONLY || ONLY.test(k[1]));
if (process.env.NOKEYS !== '1') for (const [t, cap] of list) { const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t, cam: r.cam, text: r.text })); console.log(f, r.ms.toFixed(0), 'ms', 'z', r.cam.z.toFixed(2)); }
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
if (process.env.T) { await b.close(); process.exit(0); }
// ---- faces: close tiles (camera on the face, z ×1.6, no UI)
const TILES = [['RU', T.ruPick + .4, 'RU key up'], ['US', T.usHit - .6, 'US ambush'], ['US', T.usHit + .4, 'US smug'], ['RU', T.usHit + .5, 'RU knocked'], ['RU', T.usHit + 1.6, 'RU dizzy'],
  ['BR', T.brPick + .3, 'BR celebrates'], ['EG', 10.2, 'EG calm'], ['EG', T.egPick + .3, 'EG smug key'], ['NG', 24.5, 'NG sprint'], ['NG', T.ngDeath - .3, 'NG sees spikes'],
  ['AR', T.arHit - .4, 'AR charges'], ['BR', T.arHit + .5, 'BR knocked'], ['AR', T.arPick + .4, 'AR key'], ['MX', 12.0, 'MX'], ['FR', 12.0, 'FR'], ['JP', 12.0, 'JP'], ['KR', 25.0, 'KR'],
  ['IT', 12.0, 'IT'], ['CA', 41.0, 'CA water near'], ['SE', 33.4, 'SE water near'], ['IN', 36.0, 'IN water near'], ['AU', 12.0, 'AU'], ['UA', 12.0, 'UA'], ['US', 14.0, 'US chases']];
await p.evaluate(() => { window.NO_OVERLAY = true; });
const tdir = join(dir, 'tiles'); mkdirSync(tdir, { recursive: true }); const tf = [];
for (const [i, [id, t, cap]] of TILES.filter(q => !ONLY || ONLY.test(q[2])).entries()) {
  const cam = await p.evaluate((id, t) => { const b = MZM.ball(id, t); return { x: b.x, y: b.y - 20, z: 5.2 }; }, id, t);
  await p.evaluate(c => { window.CAM_FIX = c; }, cam); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); await p.evaluate(() => { window.CAM_FIX = null; });
  const raw = join(tdir, `raw${i}.png`), f = join(tdir, `t${i}.png`); writeFileSync(raw, Buffer.from(r.url.split(',')[1], 'base64'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', `crop=620:620:650:230,scale=300:300,pad=300:332:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${t.toFixed(1)} ${cap}`)}':x=6:y=307:fontsize=15:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); }
await p.evaluate(() => { window.NO_OVERLAY = false; });
// ---- heroes sheet (4 heroes big) + flag shares
const hf = [], hcap = [];
for (const id of ['EG', 'RU', 'US', 'NG']) { const r = await p.evaluate((id) => window.heroShot(id, 3.3, 960), id); const f = join(dir, `hero_${id}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); hf.push(f);
  const sh = r.share ? Math.round(r.share.all ?? r.share) : '?'; hcap.push(`${id}  flag visible ${sh} %`); console.log('hero', id, JSON.stringify(r.share)); }
// ---- the whole maze
{ await p.evaluate(() => { window.CAM_FIX = { x: 0, y: 0, z: 1 }; window.NO_OVERLAY = true; }); const r = await p.evaluate(o => window.shot(o), { t: 3.4, w: 1920 }); writeFileSync(join(dir, 'maze_map.png'), Buffer.from(r.url.split(',')[1], 'base64'));
  const r2 = await p.evaluate(o => window.shot(o), { t: 44.0, w: 1920 }); writeFileSync(join(dir, 'maze_map_44s.png'), Buffer.from(r2.url.split(',')[1], 'base64')); await p.evaluate(() => { window.CAM_FIX = null; window.NO_OVERLAY = false; }); }
await b.close();
const sheet = (list, cols, W, H, out, capsL) => { if (!list.length) return; const rows = Math.ceil(list.length / cols), a = ['-y', '-v', 'error']; list.forEach(f => a.push('-i', f));
  let fc = capsL ? list.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';') : list.map((f, i) => `[${i}]scale=${W}:${H}[s${i}]`).join(';');
  const h2 = capsL ? H + 40 : H, padn = cols * rows - list.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${h2}:d=1[e${i}]`;
  const all = [...list.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
if (!ONLY) { sheet(files, 3, 640, 360, join(dir, 'review_pack.png'), caps); sheet(tf, 6, 300, 332, join(dir, 'faces_sheet.png'), null); sheet(hf, 2, 960, 540, join(dir, 'heroes_sheet.png'), hcap); }
else { if (files.length) sheet(files, 3, 640, 360, join(dir, 'review_only.png'), caps); if (tf.length) sheet(tf, 6, 300, 332, join(dir, 'faces_only.png'), null); }
