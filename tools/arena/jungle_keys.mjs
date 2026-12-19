// tools/arena/jungle_keys.mjs — the probe's key frames (1920×1080 PNG) → out/long_jungle_probe/keys/ + sheet.jpg (stop 1 of long_jungle_probe).
// Scene frames by the video time T (JUNG) and the 7 zones close (JISL alone, z ≥ 1).
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const D = 'out/long_jungle_probe/keys'; mkdirSync(D, { recursive: true }); const ONLY = process.argv[2] ? process.argv[2].split(',') : null;   // e.g. 11,12,13 → only those shots, no zones, sheet_part.jpg
if (!ONLY) for (const f of readdirSync(D)) unlinkSync(join(D, f));
const SHOTS = [['01_start_window_3', 1.6], ['02_flyover_step', 6.0], ['03_flyover_island', 9.0], ['04_clash_RU_KE', 19.0], ['05_crate_pillar_plane', 27.3], ['06_crate_parachute', 28.6],
  ['07_crate_land', 29.62], ['08_GB_ES_cape', 31.2], ['09_rocket_icon', 34.6], ['10_split', 40.0], ['11_gas_window', 43.2], ['12_gas_KE', 46.2], ['13_RU_out', 50.6], ['14_gas_wide', 54.2]];
const ZONES = [['z1_temple', 5400, 3150, 1], ['z2_waterfall_river', 4500, 1560, 1], ['z3_mountains_ravine', 2900, 1820, 1], ['z4_caves', 8000, 1280, 1], ['z5_swamp', 2300, 4450, 1],
  ['z6_bamboo', 5150, 4850, 1], ['z7_beach_ship', 9450, 4850, 1]];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('console', m => { if (/FAIL|Error|error/.test(m.text())) console.log('PAGE', m.text()); }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle.html')).href); await p.waitForFunction('window.ready', { timeout: 300000 }); console.log('ready', await p.evaluate('window.ready'));
const files = [], names = [];
for (const [n, t] of SHOTS.filter(s => !ONLY || ONLY.includes(s[0].slice(0, 2)))) { const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); const f = join(D, `${n}_${t}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); names.push(`${n} ${t}s`); const hs = (r.faces || []).filter(q => q.id !== 'EARTH').map(q => (2 * q.r / 1080 * 100).toFixed(1) + '%'); console.log(n, t, Math.round(r.ms), 'ms', 'heroes', hs.join(' ')); }
for (const [n, x, y, z] of ONLY ? [] : ZONES) { const r = await p.evaluate(o => window.isl(o), { x, y, z, t: 3.2, w: 1920 }); const f = join(D, `${n}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); names.push(n); console.log(n, Math.round(r.ms), 'ms'); }
console.log('RU out at', await p.evaluate('JUNG.RU_OUT'));
await b.close();
const a = ['-y', '-v', 'error']; files.forEach(f => a.push('-i', f)); const C = 4, w = 640, h = 360;
a.push('-filter_complex', files.map((_, i) => `[${i}]scale=${w}:${h},drawtext=fontfile=d2/fonts/ariblk.ttf:text='${names[i]}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % C) * w}_${Math.floor(i / C) * h}`).join('|')}:fill=black[o]`, '-map', '[o]', '-q:v', '3', join(D, ONLY ? 'sheet_part.jpg' : 'sheet.jpg'));
console.log(spawnSync('ffmpeg', a, { encoding: 'utf8' }).stderr || 'sheet ok');
