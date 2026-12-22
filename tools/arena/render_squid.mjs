// tools/arena/render_squid.mjs (copy of render_lifts.mjs) — «ИГРА В КАЛЬМАРА» probe video (tools/arena/squid_probe.html + out/long_squid_probe/positions.json), raw RGBA into ffmpeg.
//   node tools/arena/render_squid.mjs <outDir> <width> <fps>          (cloud: tools/cloud/render.yml; env START_SECONDS + MAX_SECONDS = one chunk)
// The scene is stateless (every frame from positions.json + time), so a chunk needs no pre-roll.
// -> <outDir>/draft_silent.mp4, timeline.json, sheet.jpg. Linux: CHROME=<path>, FFMPEG=<path>.
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, readFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from '../../d2/tl_rec.mjs';
const TLO = process.argv[2] === '--timeline-only', [outDir = 'out/long_squid_probe/draft', W = '960', FPSs = '30'] = process.argv.slice(TLO ? 3 : 2);   // --timeline-only: timeline.json only (480 px, no video) — re-check p.3/4/10 without a render
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 9 / 16), FF = process.env.FFMPEG || 'ffmpeg', POS = process.env.SQUID_POS || 'out/long_squid_probe/positions.json';
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
let errs = 0; p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) { if (errs++ < 20) console.log('[page]', m.text().slice(0, 300)); } });
p.on('pageerror', e => { if (errs++ < 20) console.log('[err]', e.message); });
await p.goto(pathToFileURL(resolve(process.env.SQUID_PAGE || 'tools/arena/squid_probe.html')).href, { waitUntil: 'load' });   // g1: render_squid_g1.mjs sets SQUID_PAGE + SQUID_POS
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const END = await p.evaluate(q => window.setData(q), JSON.parse(readFileSync(POS, 'utf8')));
const START = +process.env.START_SECONDS || 0, MAXS = +process.env.MAX_SECONDS || 0;
const F0 = Math.round(START * FPS), F1 = Math.round((MAXS > 0 ? Math.min(START + MAXS, END) : END) * FPS), N = F1 - F0;
console.log(`page ready in ${Date.now() - t0} ms; frames ${F0}…${F1 - 1} (${N}), end ${END}`);
const tl = tlRecorder(FPS, { w: 1920, h: 1080 });
if (TLO) { const TW = +(process.env.TL_W || 480), TS = (process.env.TL_SPANS || '').split(';').filter(Boolean).map(s => s.split('-').map(Number));   // TL_W=1920: the cloud width (mouths can depend on it); TL_SPANS=a-b;c-d (s): only these frames
  for (let i = F0; i < F1; i++) { if (TS.length && !TS.some(([a, b]) => i / FPS >= a && i / FPS < b)) continue; await tl.begin(p, TW / 1920); await p.evaluate((T, w) => window.frame(T, w), i / FPS, TW); await tl.take(p); }
  tl.write(join(outDir, 'timeline.json'), await p.evaluate('TL.meta()')); await b.close(); console.log(`timeline.json ${N} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s, page errors ${errs}`); process.exit(errs ? 1 : 0); }
const silent = join(outDir, 'draft_silent.mp4');
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const t1 = Date.now();
for (let i = F0; i < F1; i++) {
  await tl.begin(p, OW / 1920);
  const url = await p.evaluate((T, w) => window.frame(T, w), i / FPS, OW);
  await tl.take(p);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((i - F0) % 150 === 0) console.log(`frame ${i - F0}/${N} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
}
tl.write(join(outDir, 'timeline.json'), await p.evaluate('TL.meta()'));
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await b.close();
console.log(`${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (${((Date.now() - t1) / N).toFixed(0)} ms/frame), page errors ${errs}`);
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=1,scale=240:-1,tile=8x4:padding=3`, '-frames:v', '1', join(outDir, 'sheet.jpg')], { stdio: 'inherit' });
if (errs) process.exit(1);
