// tools/arena/maze1_joins_sheet.mjs — long_maze_fix1: a frame sheet ±3 s around each maze cut (video seconds) → out/long_maze_1/fix1_joins/joins_sheet.jpg
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
globalThis.window = globalThis; (0, eval)(readFileSync('tools/arena/maze1_cuts.js', 'utf8')); const C = window.MAZE_CUTS; console.log('D', C.D.toFixed(2), 'SPLIT', C.SPLIT.toFixed(2), 'joins', C.joins.map(j => j.toFixed(2)).join(' '));
const D = 'out/long_maze_1/fix1_joins'; mkdirSync(D, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/maze1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const T = []; for (const j of C.joins) for (const d of [-3, -1.5, -.6, -.05, .05, .6, 1.5, 3]) T.push(+(j + d).toFixed(2));
const files = []; for (const v of T) { const r = await p.evaluate(o => window.shot({ v: o, w: 640 }).url, v); const f = join(D, `v_${v.toFixed(2)}.png`); writeFileSync(f, Buffer.from(r.split(',')[1], 'base64'));
  const g = join(D, `l_${v.toFixed(2)}.png`); spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-vf', `drawtext=fontfile=d2/fonts/ariblk.ttf:text='${v.toFixed(2)}':x=6:y=6:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6`, g]); files.push(g); }
await b.close();
const a = ['-y', '-v', 'error']; files.forEach(f => a.push('-i', f)); a.push('-filter_complex', `${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % 4) * 640}_${Math.floor(i / 4) * 360}`).join('|')}[o]`, '-map', '[o]', '-frames:v', '1', join(D, 'joins_sheet.jpg'));
console.log(spawnSync('ffmpeg', a, { encoding: 'utf8' }).stderr || 'ok');
