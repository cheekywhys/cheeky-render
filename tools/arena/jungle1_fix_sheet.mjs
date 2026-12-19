// tools/arena/jungle1_fix_sheet.mjs — long_jungle_1: a close-up sheet of only the places the owner fixed on 17.12 (the fight sheet review):
// round 2 (18.12): KE speed trail, ES bull, ID volcano (whole cone, basalt), PL horses.
// → out/long_jungle_1/combat_fix/sheet_N.jpg (8 frames 960×540 each, 2 columns).   node tools/arena/jungle1_fix_sheet.mjs
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const D = 'out/long_jungle_1/combat_fix'; mkdirSync(D, { recursive: true }); for (const f of readdirSync(D)) unlinkSync(join(D, f));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const K = await p.evaluate(() => { const J = window.JUNG, C = J.combat(), P = J.P(), V = s => J.V(s), K = [], U = k => C.ult.find(u => u.kind === k);
  const ul = (k, at, n) => K.push([n, V(U(k).s + at)]);
  for (const [k, at] of [[0, .05], [1, .25], [2, .45], [3, .65], [4, .85], [5, 1.05]]) ul('bull', at, at < 1 ? `ES bull +${at.toFixed(2)} s: ${at < .2 ? 'out of the dust' : 'run'}` : `ES bull +${at.toFixed(2)} s: STRIKE`);
  return K; });
const files = [], names = [], FACES = [];
for (const [i, [n, t]] of K.entries()) { const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); const f = join(D, `${String(i).padStart(2, '0')}_${n.replace(/[^a-z0-9]+/gi, '_')}.png`);
  writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); FACES.push(r.faces); const mm = `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`; names.push(`${n} ${mm}`); console.log(`${mm} ${n}`); }
await b.close();
for (let s = 0; s * 8 < files.length; s++) { const F = files.slice(s * 8, s * 8 + 8), N = names.slice(s * 8, s * 8 + 8), a = ['-y', '-v', 'error'], C = 2, w = 960, h = 540; F.forEach(f => a.push('-i', f));
  a.push('-filter_complex', F.map((_, i) => `[${i}]scale=${w}:${h},drawtext=fontfile=d2/fonts/ariblk.ttf:text='${N[i].replace(/:/g, '\\:')}':x=10:y=10:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.6[s${i}]`).join(';') + ';' +
    F.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${F.length}:layout=${F.map((_, i) => `${(i % C) * w}_${Math.floor(i / C) * h}`).join('|')}:fill=black[o]`, '-map', '[o]', '-q:v', '3', join(D, `sheet_${s + 1}.jpg`));
  const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log(`sheet_${s + 1}`, r.stderr || 'ok'); }
// the faces close-up: ES / PL / KE from the strike frame and ES from the first run frame (2× crops)
{ const L = files.length - 1, pick = [[1, 'ES', 'ES (run)'], [L, 'PL', 'PL at the strike'], [L, 'ES', 'ES at the strike'], [L, 'KE', 'KE at the strike']]; const a = ['-y', '-v', 'error'], fl = [];
  pick.forEach(([fi, id, n], i) => { const q = (FACES[fi] || []).find(z => z.id === id); if (!q) { console.log('no face', id, JSON.stringify((FACES[fi] || [])[0])); return; } a.push('-i', files[fi]); const S = Math.round(Math.max(260, q.r * 4.4)), x = Math.max(0, Math.round(q.x - S / 2)), y = Math.max(0, Math.round(q.y - S * .55));
    fl.push(`[${fl.length}]crop=${S}:${S}:${x}:${y},scale=540:540,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${n}':x=10:y=10:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6[f${fl.length}]`); });
  a.push('-filter_complex', fl.join(';') + ';' + fl.map((_, i) => `[f${i}]`).join('') + `hstack=inputs=${fl.length}[o]`, '-map', '[o]', '-q:v', '3', join(D, 'faces.jpg')); const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log('faces', r.stderr || 'ok'); }