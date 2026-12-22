// tools/arena/arena1_tail_sheet.mjs — long_maze_fix1: frames of the award (arena page t = video − SPLIT) → out/long_maze_1/fix1_joins/award_sheet.jpg
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, readFileSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
globalThis.window = globalThis; (0, eval)(readFileSync('tools/arena/maze1_cuts.js', 'utf8')); const C = window.MAZE_CUTS, D = 'out/long_maze_1/fix1_joins';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/arena1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const T = [595, 597, 599, 601, 603, 605, 607, 609, 611, 613, 614.5, 615.3]; const files = [];
for (const v of T) { const r = await p.evaluate(o => window.shot({ t: o, w: 640 }).url, v - C.SPLIT); const f = join(D, `a_${v}.png`); writeFileSync(f, Buffer.from(r.split(',')[1], 'base64'));
  const g = join(D, `al_${v}.png`); spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-vf', `drawtext=fontfile=d2/fonts/ariblk.ttf:text='${v}':x=6:y=6:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6`, g]); files.push(g); }
await b.close();
const a = ['-y', '-v', 'error']; files.forEach(f => a.push('-i', f)); a.push('-filter_complex', `${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % 4) * 640}_${Math.floor(i / 4) * 360}`).join('|')}[o]`, '-map', '[o]', '-frames:v', '1', join(D, 'award_sheet.jpg'));
console.log(spawnSync('ffmpeg', a, { encoding: 'utf8' }).stderr || 'ok');
