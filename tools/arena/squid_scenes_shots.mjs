// tools/arena/squid_scenes_shots.mjs — stills of long_squid_scenes (tools/arena/squid_scenes.html), no video:
//   node tools/arena/squid_scenes_shots.mjs [outDir]   (TIMES=a,b,… → only these frames → range_pack.png; SHEET=name)
// → <outDir>/k_<t>.png (key frames 1920×1080, the video camera), review_pack.png (3 across, captions), faces_sheet.png (close tiles: FR with the baguette,
//   SE with the bolt, the tea and the cup, the piggy over GB's head, + the faces of every scene).
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const dir = process.argv[2] || 'out/long_squid_scenes/keys'; mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); let errs = 0; p.on('pageerror', e => { if (errs++ < 10) console.log('[err]', e.message); }); p.on('console', m => { if (m.type() === 'error' && errs++ < 10) console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/squid_scenes.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log('clip duration', await p.evaluate(() => window.setData()), 's');
let KEYS = await p.evaluate(() => SSC.KEYS);
if (process.env.TIMES) KEYS = process.env.TIMES.split(',').map(s => [+s, 'frame']);
const files = [], caps = [];
for (const [t, cap] of KEYS) { await p.evaluate(() => { window.CAM_FIX = null; }); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s  ${cap}`); }
// ---- close tiles: a fixed camera { x, y, z } (world) at a time; crop 760×760 at the frame centre
const G = await p.evaluate(() => ({ fr: SSC.seatOf('FR'), aw: SSC.awardGB(), pig: SSC.pigPos(12.5) }));
const TILES = process.env.TIMES ? [] : [
  [8.65, { x: G.fr[0] - 30, y: G.fr[1] - 60, z: 4.0 }, 'FR: the baguette IN the mouth'], [9.05, { x: G.fr[0] - 30, y: G.fr[1] - 60, z: 4.0 }, 'FR: bitten off, crumbs'], [9.6, { x: G.fr[0] - 20, y: G.fr[1] - 60, z: 4.0 }, 'FR chewing, cheeks'],
  [6.2, { x: G.fr[0], y: G.fr[1] - 55, z: 4.4 }, 'FR sniffs: yuck'], [4.2, { x: 428, y: 610, z: 2.6 }, 'BR + IN: egg to the mouth, bite'], [4.75, { x: 428, y: 610, z: 2.6 }, 'BR + IN: chewing, happy'],
  [10 + 2.95, { x: 1040, y: 890, z: 3.0 }, 'SE at the post, hex key'], [10 + 6.3, { x: 880, y: 760, z: 1.6 }, 'the bed: stage 3', 1080], [10 + 8.2, { x: 1130, y: 880, z: 3.2 }, 'SE proud'],
  [10 + 9.0, { x: 1150, y: 880, z: 3.4 }, 'SE sees the bolt'], [10 + 9.75, { x: 1150, y: 860, z: 3.4 }, 'the bolt + «?»'],
  [20 + 1.0, { x: 400, y: 470, z: 2.3 }, 'GB: tea, pinky out'], [20 + 3.4, { x: 1540, y: 480, z: 2.2 }, 'KR glares'], [20 + 5.4, { x: 960, y: 540, z: 1 }, 'the cup slides (medium)', 1080],
  [20 + 6.7, { x: 1490, y: 470, z: 2.2 }, 'KR pushes the cup back'], [20 + 8.6, { x: 330, y: 470, z: 2.2 }, 'GB shrugs'],
  [30 + 4.0, { x: G.aw[0] + 60, y: G.aw[1] - 170, z: 2.5 }, 'the piggy comes down (video cam)', 1080], [30 + 8.0, { x: G.aw[0] + 70, y: G.aw[1] - 60, z: 3.4 }, 'GB hugs the piggy'],
  [30 + 9.9, { x: G.aw[0] + 40, y: G.aw[1] - 90, z: 3.4 }, 'GB lifts: straining'], [30 + 12.5, { x: G.aw[0] + 60, y: G.aw[1] - 170, z: 2.5 }, 'over his head, notes (video cam)', 1080]];function EGt(t) { return t; }
const tdir = join(dir, 'tiles'); mkdirSync(tdir, { recursive: true }); const tf = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
for (const [i, [t, cam, cap, crop]] of TILES.entries()) { await p.evaluate(o => { window.CAM_FIX = o; }, cam); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const raw = join(tdir, `raw${i}.png`), f = join(tdir, `t${i}.png`); writeFileSync(raw, Buffer.from(r.url.split(',')[1], 'base64'));
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', `crop=${crop || 760}:${crop || 760}:${960 - (crop || 760) / 2}:${540 - (crop || 760) / 2},scale=300:300,pad=300:332:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${t.toFixed(2)} ${cap}`)}':x=6:y=307:fontsize=14:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); }
await p.evaluate(() => { window.CAM_FIX = null; }); await b.close();
const sheet = (list, cols, Wd, H, out, capsL) => { const rows = Math.ceil(list.length / cols), a = ['-y', '-v', 'error']; list.forEach(f => a.push('-i', f));
  let fc = capsL ? list.map((f, i) => `[${i}]scale=${Wd}:${H},pad=${Wd}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';') : list.map((f, i) => `[${i}]null[s${i}]`).join(';');
  const h2 = capsL ? H + 40 : H, padn = cols * rows - list.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${Wd}x${h2}:d=1[e${i}]`;
  const all = [...list.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
if (files.length) sheet(files, 3, 640, 360, join(dir, process.env.TIMES ? (process.env.SHEET || 'range_pack.png') : 'review_pack.png'), caps);
if (tf.length) sheet(tf, 7, 300, 332, join(dir, 'faces_sheet.png'), null);
console.log('page errors', errs);
