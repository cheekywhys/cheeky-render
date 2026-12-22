// tools/arena/race_full_shots.mjs — stills of long_race_1 (tools/arena/race_full.html), no video:
//   node tools/arena/race_full_shots.mjs <outDir> <t> [<t> …] [--w 960] [--cap "text|text|…"]   → <outDir>/k_<t>.png + sheet.png (3 across, time + caption)
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const A = process.argv.slice(2), opt = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const dir = A[0]; mkdirSync(dir, { recursive: true });
const W = +(opt('--w') || 960), caps = (opt('--cap') || '').split('|'), ts = A.slice(1).filter((a, i, arr) => !a.startsWith('--') && !['--w', '--cap'].includes(arr[i - 1])).map(Number);
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/race_full.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const files = [], cl = [];
for (const [i, t] of ts.entries()) { const r = await p.evaluate(o => { try { return window.shot(o); } catch (e) { return { err: e.stack } } }, { t, w: W }); if (r.err) { console.log('[draw err]', t, r.err.slice(0, 600)); continue; } const f = join(dir, `k_${t.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); cl.push(`${t.toFixed(2)} s  ${caps[i] || ''}`); console.log(f, r.ms.toFixed(0), 'ms'); }
await b.close();
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
if (files.length > 1) { const cols = 3, w = 640, h = 360, rows = Math.ceil(files.length / cols), a = ['-y', '-v', 'error']; files.forEach(f => a.push('-i', f));
  let fc = files.map((f, i) => `[${i}]scale=${w}:${h},pad=${w}:${h + 34}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(cl[i])}':x=8:y=${h + 7}:fontsize=17:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';');
  const padn = cols * rows - files.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${w}x${h + 34}:d=1[e${i}]`;
  const all = [...files.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; a.push('-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', join(dir, 'sheet.png')); spawnSync('ffmpeg', a, { stdio: 'inherit' }); console.log('sheet →', join(dir, 'sheet.png')); }