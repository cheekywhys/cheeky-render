// tools/arena/race_shots.mjs — stills of long_race_probe (tools/arena/race_probe.html), no video:
//   node tools/arena/race_shots.mjs [outDir]          ONLY=<regex> → only the key frames / tiles / cars whose caption matches
// → <outDir>/k_<t>.png (key frames, 1920×1080), review_pack.png (3 across, caption under each),
//   faces_sheet.png (close tiles: every driver at its beats, fixed camera), cars_sheet.png (the 8 cars big, 2 × 4), faces.json.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const dir = process.argv[2] || 'out/long_race_probe/keys'; mkdirSync(dir, { recursive: true });
// the neighbour project's screen recording: nothing heavy while its flag is fresh (CLAUDE.md «ЗАПИСЬ WRK»)
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
const KEYS = [[1.2, 'HOOK: the grid, 8 COUNTRIES · 5 WORLDS · 1 FINISH'], [2.55, 'DE backfire (first event)'], [3.3, 'MX truck hops'], [7.2, 'PICK YOUR RACER'],
  [9.9, 'IT: I pick myself. Obviously.'], [12.2, 'DE: Engines checked'], [14.3, 'JP early / NG'], [16.3, 'NG: Turn up the music!'], [19.3, 'countdown: 3 lights'],
  [20.4, 'GO: IT still sips the espresso'], [21.6, 'IT: Wait — my espresso!'], [23.5, 'Italy is still drinking coffee'], [25.6, 'IT launches on the back wheel'],
  [27.3, 'IT passes everyone (gesture)'], [28.4, 'IT takes the lead'], [30.3, 'STAGE 1: RAINY LONDON plate'], [31.5, 'the rain starts'], [33.5, 'GB: Lovely weather!'],
  [36.0, 'BR: This is a shower! / JP+NG pass IT'], [38.75, 'MX splashes DE (puddle)'], [39.3, 'MX: Sorry, amigo!'], [41.2, 'DE wet: My car was clean. Was.'],
  [44.6, 'Tower Bridge opens (leaves rising)'], [47.0, 'JP waits at the edge'], [48.1, 'NG backs up for a run'], [50.9, 'NG on the leaf (launch)'], [51.7, 'NG in the air'],
  [52.6, 'NG lands, IT launches'], [53.2, 'IT flies on the back wheel'], [55.8, 'leaves down, the queue goes; Big Ben bongs'], [57.6, 'GB stops, cup out'],
  [58.6, 'GB sips, pinky out; the others pass'], [60.0, 'Britain stopped for tea (GB last)'], [63.0, 'BR: Bring me one too!']];
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/race_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const files = [], caps = [], faces = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
if (process.env.NOKEYS !== '1') for (const [t, cap] of KEYS.filter(k => !ONLY || ONLY.test(k[1]))) { const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t })); console.log(f, r.ms.toFixed(0), 'ms'); }
writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
// ---- faces: close tiles with the camera on each driver at its beat (no overlay)
const TILES = [['IT', 9.6, 'IT I pick myself'], ['DE', 12.0, 'DE engines checked'], ['JP', 14.2, 'JP forty minutes early'], ['NG', 16.2, 'NG turn up the music'],
  ['IT', 20.5, 'IT sips through GO'], ['IT', 21.5, 'IT wait my espresso'], ['IT', 26.0, 'IT calma (pinch)'], ['GB', 33.6, 'GB lovely weather'], ['BR', 36.0, 'BR a shower'],
  ['MX', 39.2, 'MX sorry amigo'], ['DE', 39.3, 'DE splashed'], ['DE', 41.5, 'DE was clean. Was.'], ['JP', 47.3, 'JP rules are rules'], ['NG', 49.5, 'NG hold your seats'],
  ['IT', 53.0, 'IT mamma mia'], ['GB', 56.2, 'GB bong'], ['GB', 58.6, 'GB sips, pinky'], ['BR', 62.9, 'BR bring me one'], ['IN', 47.0, 'IN watching'], ['MX', 2.0, 'MX on the grid'], ['BR', 2.0, 'BR on the grid'], ['IN', 2.0, 'IN on the grid'], ['GB', 2.0, 'GB on the grid'], ['NG', 51.8, 'NG flying']];
await p.evaluate(() => { window.NO_OVERLAY = true; });
const tdir = join(dir, 'tiles'); mkdirSync(tdir, { recursive: true }); const tf = [];
for (const [i, [id, t, cap]] of TILES.filter(q => !ONLY || ONLY.test(q[2])).entries()) {
  const pos = await p.evaluate((id, t) => { const r = window.shot({ t, w: 1920 }); return r.faces.find(q => q.id === id); }, id, t);
  if (!pos) { console.log('no face', id, t); continue; }
  // zoom: a camera that puts this face big in the middle
  const cam = await p.evaluate((id, t, fx, fy) => { const c = RACE.camAt(t); return { x: c.x + (fx - 960) / c.z, y: c.y + (fy - 540) / c.z, z: c.z * 3.2 }; }, id, t, pos.x, pos.y);
  await p.evaluate(c => { window.CAM_FIX = c; }, cam); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); await p.evaluate(() => { window.CAM_FIX = null; });
  const raw = join(tdir, `raw${i}.png`), f = join(tdir, `t${i}.png`); writeFileSync(raw, Buffer.from(r.url.split(',')[1], 'base64'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', `crop=760:760:580:160,scale=300:300,pad=300:332:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${t.toFixed(1)} ${cap}`)}':x=6:y=307:fontsize=15:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); }
await p.evaluate(() => { window.NO_OVERLAY = false; });
// ---- the cars sheet
const cf = [];
for (const [id, t] of [['GB', 2.0], ['BR', 2.0], ['IN', 2.0], ['JP', 2.0], ['IT', 2.0], ['MX', 2.0], ['DE', 2.0], ['NG', 16.2]].filter(q => !ONLY || ONLY.test('car ' + q[0]))) {
  const url = await p.evaluate((id, t) => window.carShot(id, t), id, t); const f = join(dir, `car_${id}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); cf.push(f); }
await b.close();
const sheet = (list, cols, W, H, out, capsL) => { if (!list.length) return; const rows = Math.ceil(list.length / cols), a = ['-y', '-v', 'error']; list.forEach(f => a.push('-i', f));
  let fc = capsL ? list.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';') : list.map((f, i) => `[${i}]scale=${W}:${H}[s${i}]`).join(';');
  const h2 = capsL ? H + 40 : H, padn = cols * rows - list.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${h2}:d=1[e${i}]`;
  const all = [...list.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
if (!ONLY) { sheet(files, 3, 640, 360, join(dir, 'review_pack.png'), caps); sheet(tf, 6, 300, 332, join(dir, 'faces_sheet.png'), null); sheet(cf, 2, 960, 540, join(dir, 'cars_sheet.png'), null); }
else { if (files.length) sheet(files, 3, 640, 360, join(dir, 'review_only.png'), caps); if (tf.length) sheet(tf, 6, 300, 332, join(dir, 'faces_only.png'), null); if (cf.length) sheet(cf, 2, 960, 540, join(dir, 'cars_only.png'), null); }
