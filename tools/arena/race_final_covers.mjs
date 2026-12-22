// tools/arena/race_final_covers.mjs — long_race_1 covers 1 and 3 from the FINAL (owner 14.12): the same moments and crops as race_stages_keys.mjs,
//   drawn at 3840 by the final code (sharp 1280×720 crop), plus a check sheet: each cover beside the same frame cut from the final video.
//   node tools/arena/race_final_covers.mjs [final.mp4=out/long_race_1/final/final.mp4] → out/long_race_1/final/cover_1_photo.png, cover_3_jackpot.png, covers_check.png
import { createRequire } from 'node:module';
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const video = process.argv[2] || 'out/long_race_1/final/final.mp4', dir = dirname(video), kdir = join(dir, 'covers_raw'); mkdirSync(kdir, { recursive: true });
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
const COVERS = [['E.CAN.PHOTO - .3', 'WHO WON?', ['IN', 'DE', 'JP'], 'cover_1_photo'], ['E.VEG.JACK + 1.0', 'JACKPOT!', ['MX', 'IT'], 'cover_3_jackpot', 1920]];
const FPS = 60;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/race_full.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const T = await p.evaluate(list => { const S = RSTM.S, E = RSTM.EVA; return list.map(x => +eval(x)); }, COVERS.map(k => k[0]));
COVERS.forEach((k, i) => k[0] = Math.round(T[i] * FPS) / FPS);   // snap to a frame of the 60 fps final
const save = (url, f) => writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true }); if (r.status) throw new Error(r.stderr.slice(0, 600)); };
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
const pairs = [];
for (const [t, words, ids, name, minW] of COVERS) {
  const r0 = await p.evaluate(o => window.shot(o), { t, w: 1920 }), fs = r0.faces.filter(f => (!ids.length || ids.includes(f.id)) && f.x > 0 && f.x < 1920 && f.y > 0 && f.y < 1080);
  const x0 = Math.min(...fs.map(f => f.x - f.r * 2.2)), x1 = Math.max(...fs.map(f => f.x + f.r * 2.2)), y0 = Math.min(...fs.map(f => f.y - f.r * 2.4)), y1 = Math.max(...fs.map(f => f.y + f.r * 2.4));
  let w = Math.max(x1 - x0, (y1 - y0) * 16 / 9, minW || 900); w = Math.min(w, 1920); const h = w * 9 / 16;
  const cx = Math.min(Math.max((x0 + x1) / 2, w / 2), 1920 - w / 2), cy = Math.min(Math.max((y0 + y1) / 2 + h * .08, h / 2), 1080 - h / 2);
  const crop = `crop=${Math.round(w * 2)}:${Math.round(h * 2)}:${Math.round((cx - w / 2) * 2)}:${Math.round((cy - h / 2) * 2)}`;
  const r = await p.evaluate(o => { window.NO_OVERLAY = true; const s = window.shot(o); window.NO_OVERLAY = false; return s; }, { t, w: 3840 });
  const raw = join(kdir, `${name}_raw.png`); save(r.url, raw); const out = join(dir, `${name}.png`);
  ff(['-i', raw, '-vf', `${crop},scale=1280:720,eq=saturation=1.2:contrast=1.06,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(words)}':x=(w-text_w)/2:y=34:fontsize=${words.length > 10 ? 92 : 120}:fontcolor=0xFFE23C:borderw=10:bordercolor=0x14161C`, out]);
  // the same frame from the final video (same crop, half size) — to see that the cover IS the final frame
  const vf = join(kdir, `${name}_video.png`);
  if (existsSync(video)) ff(['-ss', t.toFixed(4), '-i', video, '-frames:v', '1', '-vf', `crop=${Math.round(w)}:${Math.round(h)}:${Math.round(cx - w / 2)}:${Math.round(cy - h / 2)},scale=1280:720`, vf]);
  pairs.push([out, vf, t, name]); console.log(`${name}: t ${t.toFixed(3)} s, crop ${Math.round(w)}×${Math.round(h)} at ${Math.round(cx)},${Math.round(cy)} → ${out}`); }
await b.close();
if (existsSync(video)) { const a = []; pairs.forEach(([c, v]) => a.push('-i', c, '-i', v)); let fc = '';
  pairs.forEach(([, , t, n], i) => { fc += `[${2 * i}]scale=640:360[c${i}];[${2 * i + 1}]scale=640:360,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`video ${t.toFixed(2)} s`)}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6[v${i}];[c${i}][v${i}]hstack[r${i}];`; });
  fc += `${pairs.map((_, i) => `[r${i}]`).join('')}vstack=${pairs.length}[o]`; ff([...a, '-filter_complex', fc, '-map', '[o]', '-frames:v', '1', join(dir, 'covers_check.png')]); console.log('check →', join(dir, 'covers_check.png')); }
