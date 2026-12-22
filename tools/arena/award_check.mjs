// tools/arena/award_check.mjs — fin 16.12 (owner): the award scene stills. 3 frames 1920×1080 (start / middle / end) → out/long_maze_1/final/champ_check/,
// plus a self-check sheet every 0.6 s (595.0–607.0 video s) → champ_check/sheet.jpg.   node tools/arena/award_check.mjs [v1,v2,v3]
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
globalThis.window = globalThis; (0, eval)(readFileSync('tools/arena/maze1_cuts.js', 'utf8')); const C = window.MAZE_CUTS, D = 'out/long_maze_1/final/champ_check'; mkdirSync(D, { recursive: true });
const KEY = (process.argv[2] || '596.4,600.8,606.6').split(',').map(Number), NAMES = ['1_start', '2_middle', '3_end'];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(pathToFileURL(resolve('tools/arena/arena1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const shot = async (v, w) => { const r = await p.evaluate(o => window.shot(o).url, { t: v - C.SPLIT, w }); return Buffer.from(r.split(',')[1], 'base64'); };
for (let i = 0; i < KEY.length; i++) writeFileSync(join(D, `${NAMES[i] || i}_${KEY[i].toFixed(1)}.png`), await shot(KEY[i], 1920));
const files = []; for (let v = 595.0; v <= 607.0 + 1e-6; v += .6) { const f = join(D, `s_${v.toFixed(1)}.png`); writeFileSync(f, await shot(v, 480));
  const g = join(D, `sl_${v.toFixed(1)}.png`); spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-vf', `drawtext=fontfile=d2/fonts/ariblk.ttf:text='${v.toFixed(1)}':x=4:y=4:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6`, g]); files.push(g); }
await b.close();
const a = ['-y', '-v', 'error']; files.forEach(f => a.push('-i', f)); a.push('-filter_complex', `${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % 6) * 480}_${Math.floor(i / 6) * 270}`).join('|')}:fill=black[o]`, '-map', '[o]', '-frames:v', '1', join(D, 'sheet.jpg'));
console.log(spawnSync('ffmpeg', a, { encoding: 'utf8' }).stderr || 'ok');
