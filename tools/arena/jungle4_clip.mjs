// tools/arena/jungle4_clip.mjs — long_jungle_1 REWORK stage 4: a short report clip of the full video (jungle1.html) with the video's own sound (mix.wav):
//   node tools/arena/jungle4_clip.mjs [from=0] [to=30] [w=960] [fps=30] → out/long_jungle_1/rework/stage4/clip_<from>_<to>.mp4 + _timeline.json (stop-list) + _sheet.jpg
import { createRequire } from 'node:module'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { mkdirSync, writeFileSync, rmSync } from 'node:fs'; import { spawnSync } from 'node:child_process'; import { tlRecorder } from '../../d2/tl_rec.mjs';
const [A = 0, B = 30, W = 960, FPS = 30] = process.argv.slice(2).map(Number), OUT = 'out/long_jungle_1/rework/stage4', name = `clip_${A}_${B}`, dir = join(OUT, '_f_' + name);
mkdirSync(OUT, { recursive: true }); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const pp = createRequire(resolve('package.json'))('puppeteer-core');
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 }); await p.evaluate(() => window.setData());
const tl = tlRecorder(FPS, { w: 1920, h: 1080 }), N = Math.round((B - A) * FPS), t0 = Date.now();
for (let i = 0; i < N; i++) { await tl.begin(p, W / 1920); const u = await p.evaluate((T, W) => window.shot({ t: T, w: W }).url, A + i / FPS, W); await tl.take(p);
  writeFileSync(join(dir, `f${String(i).padStart(5, '0')}.png`), Buffer.from(u.split(',')[1], 'base64')); }
const meta = await p.evaluate(() => TL.meta()), cut = (L, k = 'start') => (L || []).filter(x => x[k] < B && (x.end ?? x[k]) > A).map(x => ({ ...x, [k]: x[k] - A, ...(x.end != null ? { end: Math.min(B, x.end) - A } : {}) }));
const m2 = { ...meta, end: B - A, endScreen: undefined, actions: cut(meta.actions), events: (meta.events || []).filter(e => e.t >= A && e.t < B).map(e => ({ ...e, t: e.t - A })), speech: cut(meta.speech), dead: (meta.dead || []).filter(d => d.t >= A && d.t < B).map(d => ({ ...d, t: d.t - A })) };
tl.write(join(OUT, name + '_timeline.json'), m2);
const mp4 = join(OUT, name + '.mp4'); let r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(dir, 'f%05d.png'), '-ss', String(A), '-t', String(B - A), '-i', 'out/long_jungle_1/sound/mix.wav',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-b:a', '192k', '-shortest', mp4]); if (r.status) console.log(String(r.stderr));
r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf', `select=not(mod(n\\,${FPS * 2})),scale=480:-1,tile=5x3`, '-frames:v', '1', join(OUT, name + '_sheet.jpg')]); if (r.status) console.log(String(r.stderr));
rmSync(dir, { recursive: true, force: true }); console.log('clip', mp4, 'frames', N, 'page errors', errs, 'render s', ((Date.now() - t0) / 1000).toFixed(0)); await b.close();
