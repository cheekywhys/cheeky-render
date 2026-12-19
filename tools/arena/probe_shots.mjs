// tools/arena/probe_shots.mjs — stills of the long_fusion_1 probe (tools/arena/fusion_probe.html) + one sheet (4 across) for a look before any video.
//   node tools/arena/probe_shots.mjs <outDir> <width> <t> <t> …      → <outDir>/p_<t>.png + <outDir>/sheet.png
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const [dir, W, ...ts] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 300)); });
await p.goto(pathToFileURL(resolve('tools/arena/fusion_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const files = [];
for (const t of ts) { const r = await p.evaluate(o => window.shot(o), { t: +t, w: +W }); const f = join(dir, `p_${(+t).toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); console.log(f, r.ms.toFixed(0), 'ms'); }
await b.close();
const n = files.length, cols = 4, rows = Math.ceil(n / cols), args = ['-y', '-v', 'error'];
files.forEach(f => args.push('-i', f)); const pad = cols * rows - n;
let fc = files.map((f, i) => `[${i}]scale=480:270,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${(+ts[i]).toFixed(1)}':x=8:y=8:fontsize=22:fontcolor=yellow:borderw=2:expansion=none[s${i}]`).join(';');
for (let i = 0; i < pad; i++) fc += `;color=black:s=480x270:d=1[e${i}]`;
const all = [...files.map((f, i) => `[s${i}]`), ...Array.from({ length: pad }, (_, i) => `[e${i}]`)];
const rowsL = []; for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rowsL.push(`[r${r}]`); }
fc += rows > 1 ? `;${rowsL.join('')}vstack=${rows}` : ''; if (rows === 1) fc = fc.replace(/\[r0\]$/, '');
args.push('-filter_complex', fc, '-frames:v', '1', join(dir, 'sheet.png')); spawnSync('ffmpeg', args, { stdio: 'inherit' }); console.log('sheet →', join(dir, 'sheet.png'));
