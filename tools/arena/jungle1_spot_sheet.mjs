// tools/arena/jungle1_spot_sheet.mjs — long_jungle_1: frames at given VIDEO times (1920×1080), optional crop around a hero, 2 columns → out/long_jungle_1/spot/<name>.jpg
//   [MP4=out/…/final.mp4] node tools/arena/jungle1_spot_sheet.mjs <name> t1[:HERO[:zoom]] t2 …     (zoom 2 = a 960×540 crop around the hero, scaled back up)
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const [name, ...T] = process.argv.slice(2), D = 'out/long_jungle_1/spot'; mkdirSync(D, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const files = [], labs = [];
for (const [i, a] of T.entries()) { const [ts, hero, zs] = a.split(':'), t = +ts, z = +(zs || 2); const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); const f = join(D, `_${i}.png`); if (process.env.MP4) spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', process.env.MP4, '-frames:v', '1', f]); else writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64'));   /* MP4=… : the frame from the rendered video (the page only gives the hero's place) */
  let crop = null; if (hero) { const q = (r.faces || []).find(x => x.id === hero); if (q) { const W = Math.round(1920 / z), H = Math.round(1080 / z); crop = [W, H, Math.round(Math.min(1920 - W, Math.max(0, q.x - W / 2))), Math.round(Math.min(1080 - H, Math.max(0, q.y - H / 2)))]; } else console.log('no face', hero, t); }
  files.push([f, crop]); labs.push(`${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}${hero ? ' ' + hero : ''}`); }
await b.close();
const a = ['-y', '-v', 'error']; files.forEach(([f]) => a.push('-i', f)); const C = Math.min(2, files.length);
a.push('-filter_complex', files.map(([, c], i) => `[${i}]${c ? `crop=${c.join(':')},` : ''}scale=960:540,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${labs[i].replace(/:/g, '\\:')}':x=10:y=10:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.6[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') +
  (files.length > 1 ? `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % C) * 960}_${Math.floor(i / C) * 540}`).join('|')}:fill=black[o]` : 'null[o]'), '-map', '[o]', '-q:v', '3', join(D, name + '.jpg'));
const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log(name, r.stderr || 'ok');
