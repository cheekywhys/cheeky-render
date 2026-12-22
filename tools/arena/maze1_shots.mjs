// tools/arena/maze1_shots.mjs — stills of long_maze_1's maze (tools/arena/maze1.html), no video:
//   node tools/arena/maze1_shots.mjs [outDir] [list]     list: keys (default, the event key frames) | map | t=12.5,40.2,… (just these)
// → <outDir>/m_<t>.png (1920×1080), maze_review.png (3 across, captions), faces.json (screen face boxes + text boxes, for the size / text checks)
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const dir = process.argv[2] || 'out/long_maze_1/keys/maze', LIST = process.argv[3] || 'keys'; mkdirSync(dir, { recursive: true });
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/maze1.html')).href); await p.waitForFunction('window.ready', { timeout: 180000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const E = await p.evaluate(() => MAZE1.E), f2 = v => +(+v).toFixed(2);
const KEYS = [[0.3, 'HOOK: RU, title'], [f2(E.ruPick + .3), 'RU first key'], [f2(E.usHit + .15), 'US strong push'], [f2(E.brPick + .2), 'BR catches the rolling key'], [7.5, 'WIDE: the maze, water from 1 s'],
  [10.5, 'PICK YOUR HERO!'], [16.0, 'AR bolas knock BR'], [22.0, 'EG glowing footprints'], [27.0, 'NG speed trail'], [f2(E.egExit + .3), 'EG out first'], [f2(E.ngDeath + .15), 'NG spikes'],
  [f2(E.ngDeath + 1.2), 'NG ghost'], [f2(E.brHit + .2), 'BR hits AR, yellow rolls'], [f2(E.usPick + .3), 'US grabs yellow'], [f2(E.jpCloak + .5), 'JP cloak (icon + push-in)'], [f2(E.jpCloak + 3.0), 'JP see-through'],
  [f2(E.krExit - .6), 'KR at the cyan door'], [f2(E.ruPurple + 1), 'RU carries 3 keys'], [f2(E.stab + .1), 'FR stab: purple flies'], [f2(E.mxHit + .2), 'MX hits RU'], [f2(E.junk + .3), 'SE picks junk'],
  [f2(E.itHit + .2), 'IT hits UA'], [f2(E.snatch + .2), 'MX jump-grab'], [f2(E.block + .1), 'IT shield block'], [f2(E.mxExit), 'MX out'], [f2(E.auArm + .05), 'AU senses the trap'], [f2(E.auArm + .75), 'the volley misses'],
  [f2(E.auEgg + .6), 'AU egg icon'], [f2(E.inArm + .45), 'IN over spikes, the rock falls'], [f2(E.inDeath + .3), 'IN under the rock'], [f2(E.frSheep + .6), 'FR sheep icon'], [f2(E.caYield + .4), 'CA: after you'],
  [f2(E.frExit - .2), 'FR through green'], [f2(E.jpDoor - .4), 'JP appears at purple'], [f2(E.auExit - .4), 'AU out'], [198.0, 'RU + BR: had keys'], [f2(E.build + .9), 'SE builds a raft'],
  [f2(E.raft + 2), 'the raft floats'], [f2(E.uaBlue + .2), 'UA takes blue'], [f2(E.ruHitUA + .2), 'RU hits UA'], [f2(E.toss + .25), 'CA skates, tosses'], [f2(E.uaDoor + 1.2), 'blue door'], [f2(E.uaExit + .3), 'UA last out'], [239.8, 'end of the maze']];
const list = LIST === 'keys' ? KEYS : LIST.startsWith('t=') ? LIST.slice(2).split(',').map(v => [+v, '']) : [];
const files = [], caps = [], faces = [];
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
for (const [t, cap] of list) { const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  const f = join(dir, `m_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`${t.toFixed(2)} s (${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')})  ${cap}`);
  r.faces.forEach(q => faces.push({ ...q, t, cam: r.cam, text: r.text })); console.log(f, r.ms.toFixed(0), 'ms', 'z', r.cam.z.toFixed(2)); }
if (list.length) writeFileSync(join(dir, 'faces.json'), JSON.stringify(faces));
if (LIST === 'map') { await p.evaluate(() => { window.CAM_FIX = { x: 0, y: 0, z: 1 }; window.NO_OVERLAY = true; });
  for (const t of [3, 120, 210]) { const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); const f = join(dir, `map_${t}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); caps.push(`map at ${t} s`); } }
await b.close();
const sheet = (list2, cols, W, H, out, capsL) => { if (!list2.length) return; const rows = Math.ceil(list2.length / cols), a = ['-y', '-v', 'error']; list2.forEach(f => a.push('-i', f));
  let fc = list2.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';');
  const padn = cols * rows - list2.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${H + 40}:d=1[e${i}]`;
  const all = [...list2.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', out); };
sheet(files, LIST === 'map' ? 1 : 3, LIST === 'map' ? 1280 : 640, LIST === 'map' ? 720 : 360, join(dir, LIST === 'map' ? 'maze_maps.png' : LIST === 'keys' ? 'maze_review.png' : 'maze_try.png'), caps);
