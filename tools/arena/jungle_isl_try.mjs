// tools/arena/jungle_isl_try.mjs — the island alone: the overview + one close view per zone → out/long_jungle_probe/try/ (+ sheet). For tuning the map.
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const D = 'out/long_jungle_probe/try'; mkdirSync(D, { recursive: true });
const V = [['overview', 5400, 3200, .175], ['temple', 5400, 3150, .95], ['waterfall', 4450, 1500, .95], ['mountains', 2500, 1550, .7], ['caves', 8050, 1250, .8], ['swamp', 2300, 4400, .8],
  ['bamboo', 5150, 4800, .95], ['beach', 9000, 4900, .7], ['jungle', 6600, 3300, 1], ['mid', 5400, 3200, .42]];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('console', m => { if (/FAIL|Error/.test(m.text())) console.log('PAGE', m.text()); }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle.html')).href); await p.waitForFunction('window.ready', { timeout: 300000 }); console.log('ready', await p.evaluate('window.ready'), 'bake ms', Math.round(await p.evaluate('window.bakeMs')));
const files = []; for (const [n, x, y, z] of V) { const r = await p.evaluate(o => window.isl(o), { x, y, z, t: 3.2, w: 1920 }); const f = join(D, `${n}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); console.log(n, Math.round(r.ms), 'ms'); }
await b.close();
const a = ['-y', '-v', 'error']; files.forEach(f => a.push('-i', f)); a.push('-filter_complex', files.map((_, i) => `[${i}]scale=640:-1,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${V[i][0]}':x=8:y=8:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.6[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % 4) * 640}_${Math.floor(i / 4) * 360}`).join('|')}:fill=black[o]`, '-map', '[o]', join(D, 'sheet.jpg'));
console.log(spawnSync('ffmpeg', a, { encoding: 'utf8' }).stderr || 'sheet ok');
