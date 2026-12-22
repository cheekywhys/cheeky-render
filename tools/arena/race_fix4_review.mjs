// tools/arena/race_fix4_review.mjs — long_race_1 fix4: a review sheet of stills (tools/arena/race_full.html), times = live-timeline expressions.
//   node tools/arena/race_fix4_review.mjs [out=out/long_race_1/review_fix4.png] [ONLY=regex on the caption] [COLS=3]
import { createRequire } from 'node:module';
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const out = process.argv[2] || 'out/long_race_1/review_fix4.png', kdir = join(dirname(out), 'keys_fix4'); mkdirSync(kdir, { recursive: true });
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
let KEYS = [
  ['E.ALP.WAVE[0] + 1.2', 'avalanche: the wall + the rear of the pack'], ['E.ALP.ENGULF - 1.2', 'avalanche: the wall gains on Britain/Italy'],
  ['E.ALP.ENGULF + 1.0', 'the ball: swallowed the bus'], ['L("p_JP_faster", .5)', 'the ball rolls past Japan'], ['E.ALP.CRASH - 1.0', 'the ball overtakes the leaders'],
  ['E.ALP.CRASH + .45', 'the crash: snow explosion'], ['E.ALP.CRASH + 1.6', 'the bus in the drift, NG climbs out'], ['L("p_NG_meant", .6)', 'NG on the roof, spiral eyes'],
  ['L("c_E_deep", 0) - .7', 'CANYON: the camera pulls back'], ['L("c_E_deep", .5)', 'CANYON «over a kilometre deep»'], ['L("c_E_deep", 1) + 1.3', 'CANYON back to the race'],
  ['S.VEG + 3', 'VEGAS wide (was 333.8)'], ['S.VEG + 5.5', 'VEGAS wide 2'], ['L("v_BR_party", .5)', 'VEGAS Brazil party']];
const only = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null; if (only) KEYS = KEYS.filter(k => only.test(k[1]));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/race_full.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const T = await p.evaluate(list => { const S = RSTM.S, E = RSTM.EVA, L = (id, f = .6) => { const l = RSTM.LINES.find(q => q.id === id); return l ? l.start + f * (l.end - l.start) : NaN; }; return list.map(x => +eval(x)); }, KEYS.map(k => k[0]));
const save = (url, f) => writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true }); if (r.status) throw new Error(r.stderr.slice(0, 600)); };
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
const files = [], caps = [];
for (const [i, [, cap]] of KEYS.entries()) { const t = T[i]; if (!isFinite(t)) { console.log('bad time', cap); continue; } const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); const f = join(kdir, `k_${t.toFixed(2)}.png`); save(r.url, f); files.push(f); caps.push(`${t.toFixed(1)} s  ${cap}`); }
await b.close();
const cols = +(process.env.COLS || 3), W = 640, H = 360, rows = Math.ceil(files.length / cols), a = []; files.forEach(f => a.push('-i', f));
let fc = files.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(caps[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';');
const padn = cols * rows - files.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${H + 40}:d=1[e${i}]`;
const all = [...files.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; ff([...a, '-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out]);
console.log('sheet →', out, files.length, 'frames');
