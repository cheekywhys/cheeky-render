// tools/arena/jungle1_crypt_sheet.mjs — long_jungle_1 fix1: a frame sheet of the crypt cut-in alone (jungle1_objects.html, panel «scene» at Tc) → out/long_jungle_1/fix1/crypt_sheet.jpg
//   node tools/arena/jungle1_crypt_sheet.mjs [Tc …]   (default 12 moments over the 14 s)
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const TS = process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [.6, 1.5, 2.2, 3.4, 4.6, 5.3, 6.5, 7.2, 8.6, 9.8, 11.0, 12.6], D = 'out/long_jungle_1/fix1/crypt_frames'; mkdirSync(D, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle1_objects.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const F = []; for (const t of TS) { const url = await p.evaluate(t => window.panel('scene', t), t); const f = join(D, `c_${t.toFixed(1)}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); F.push([f, t]); }
await b.close();
const a = ['-y', '-v', 'error']; F.forEach(([f]) => a.push('-i', f)); const cols = 4, rows = Math.ceil(F.length / cols);
const fl = F.map(([, t], i) => `[${i}]scale=640:360,drawtext=fontfile=d2/fonts/ariblk.ttf:text='Tc ${t.toFixed(1)}':x=8:y=8:fontsize=24:fontcolor=yellow:box=1:boxcolor=black@0.7[s${i}]`).join(';');
const lay = F.map((_, i) => `${(i % cols) * 640}_${Math.floor(i / cols) * 360}`).join('|');
a.push('-filter_complex', `${fl};${F.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${F.length}:layout=${lay}[o]`, '-map', '[o]', '-q:v', '3', 'out/long_jungle_1/fix1/crypt_sheet.jpg');
const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log(r.stderr || 'out/long_jungle_1/fix1/crypt_sheet.jpg');
