// tools/arena/arena1_shots.mjs — stills of long_maze_1's arena (tools/arena/arena1.html, t = VIDEO seconds 270…650), no video:
//   node tools/arena/arena1_shots.mjs [outDir] [list]     list: keys (default, the event key frames) | map | t=12.5,40.2,… (just these)
// → <outDir>/m_<t>.png (1920×1080), maze_review.png (3 across, captions), faces.json (screen face boxes + text boxes, for the size / text checks)
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const dir = process.argv[2] || 'out/long_maze_1/keys/arena', LIST = process.argv[3] || 'keys'; mkdirSync(dir, { recursive: true });
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/arena1.html')).href); await p.waitForFunction('window.ready', { timeout: 180000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const E = await p.evaluate(() => Object.fromEntries(Object.entries(ARENA1S.T).map(([k, v]) => [k, v == null ? null : ARENA1S.vidOf(v) + 270]))), f2 = v => +(+v).toFixed(2);
const KEYS = [[270.4, 'ARENA: they run in, icons'], [273.0, 'icons JP MX FR'], [276.8, 'WIDE colosseum'], [280.5, 'US + FR partners'], [286.0, 'FIGHT!'], [290.0, 'first clashes'], [305.0, 'MX vs US'],
  [f2(E.slam + .1), 'UA Hammer time: stun'], [f2(E.cloak + .5), 'JP vanishes'], [f2(E.crit + .1), 'JP crit on UA'], [f2(E.hole + .8), 'EG black hole'], [f2(E.beam + .05), 'US sky beam'], [f2(E.egKO + 1.6), 'EG out (ghost)'],
  [f2(E.pull + .3), 'MX: come to papa'], [f2(E.usKO + .2), 'US out'], [f2(E.sheep + .5), 'KR a sheep'], [f2(E.mxKO + .2), 'MX out'], [f2(E.storm + .3), 'JP blade storm'], [f2(E.egg + .6), 'AU down: the egg'],
  [f2(E.revive + .3), 'AU is back'], [f2(E.uaKO + .2), 'UA out'], [f2(E.chopFR + .2), 'AU chop: FR out'], [f2(E.jpKO + .2), 'KR headshot: JP out'], [600.0, 'final KR vs AU'], [f2(E.dodge + .2), 'KR dodges (slow)'],
  [f2(E.last - .3), 'the last arrow (slow)'], [f2(E.auKO + .3), 'AU out — KR wins'], [632.0, 'award: medal under the face'], [645.0, 'champion, the stands cheer']];const list = LIST === 'keys' ? KEYS : LIST.startsWith('t=') ? LIST.slice(2).split(',').map(v => [+v, '']) : [];
const files = [], caps = [], faces = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
for (const [t, cap] of list) { const r = await p.evaluate(o => window.shot(o), { t: t - 270, w: 1920 });
  const f = join(dir, `m_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s (${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')})  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t, cam: r.cam, text: r.text })); console.log(f, r.ms.toFixed(0), 'ms', 'z', r.cam.z.toFixed(2)); }
if (list.length) writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
if (false) {
  for (const t of [3, 120, 210]) { const r = await p.evaluate(o => window.shot(o), { t: t - 270, w: 1920 }); const f = join(dir, `map_${t}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`map at ${t} s`); } }
await b.close();
const sheet = (list2, cols, W, H, out, capsL) => { if (!list2.length) return; const rows = Math.ceil(list2.length / cols), a = ['-y', '-v', 'error']; list2.forEach(f => a.push('-i', f));
  let fc = list2.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';');
  const padn = cols * rows - list2.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${H + 40}:d=1[e${i}]`;
  const all = [...list2.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
sheet(files, LIST === 'map' ? 1 : 3, LIST === 'map' ? 1280 : 640, LIST === 'map' ? 720 : 360, join(dir, LIST === 'keys' ? 'arena_review.png' : 'arena_try.png'), caps);
