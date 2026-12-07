// d2/fr_render.mjs — renders flags_russia (d2/flags_russia.html) frame by frame, raw RGBA straight into ffmpeg.
//   node d2/fr_render.mjs <outDir> <width> <fps>      e.g. node d2/fr_render.mjs out/flags_russia/draft_v1 540 30
// → <outDir>/draft_silent.mp4 (the deliverable, no sound), draft_preview.mp4 (+ music_ref.wav, for watching only),
//   metrics.json (per-frame motion: mean/peak luma diff at 135×240), sheet.jpg (one frame every 0.5 s)
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from './tl_rec.mjs';
// --timeline-only: no video — every frame drawn at 270 px only to write <outDir>/timeline.json (tools/stoplist_check.mjs)
const TLO = process.argv.includes('--timeline-only');
// Optional 4th/5th args: a time range [from, to) in seconds (a test piece; no music preview then).
// Linux / Kaggle: CHROME=<path to chromium>, FFMPEG=<path>, MUSIC=<wav> (default tasks/flags_russia_music/music_ref.wav).
const [outDir = 'out/flags_russia/draft_v1', W = '540', FPSs = '30', FROM, TO] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 16 / 9), FF = process.env.FFMPEG || 'ffmpeg';
const MUSIC = process.env.MUSIC || 'tasks/flags_russia_music/music_ref_user2.wav';   // the owner's track (music_user2)
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
p.on('console', m => { if (m.type() === 'error' || /FAIL|LOG/.test(m.text())) console.log('[page]', m.text().slice(0, 300)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/flags_russia.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const END = await p.evaluate('FR.END'), I0 = FROM != null ? Math.round(+FROM * FPS) : 0, I1 = TO != null ? Math.round(Math.min(+TO, END) * FPS) : Math.round(END * FPS);
const N = I1 - I0, DUR = N / FPS;
console.log(`page ready in ${Date.now() - t0} ms; fonts ${await p.evaluate('window.fontsOk')}; ${N} frames (${I0}..${I1 - 1}), ${DUR.toFixed(3)} s (end ${END})`);
writeFileSync(`${outDir}/plan.json`, JSON.stringify(await p.evaluate('FR.plan()')));   // the timing for d2/fr_motion.mjs
const tl = tlRecorder(FPS);
if (TLO) {
  for (let i = 0; i < N; i++) { await tl.begin(p, 270 / 1080); await p.evaluate(T => { window.frame(T, 270); }, (I0 + i) / FPS); await tl.take(p); }
  tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
  await b.close(); console.log(`timeline.json: ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(0);
}
const silent = `${outDir}/draft_silent.mp4`;
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const metrics = [], t1 = Date.now();
for (let i = 0; i < N; i++) {
  await tl.begin(p, OW / 1080);
  const url = await p.evaluate((T, w) => window.frame(T, w), (I0 + i) / FPS, OW);
  await tl.take(p);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  metrics.push({ i, ...(await p.evaluate(() => window.lastMeasure)) });
  if (i % 120 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
}
writeFileSync(`${outDir}/metrics.json`, JSON.stringify(metrics));
if (!I0) tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await b.close();
console.log(`${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (total ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
// preview with the reference music (it is 18.6 s long; the owner's track in the app plays on — the preview is silent after that)
if (!I0 && existsSync(MUSIC)) spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-i', MUSIC, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', `${outDir}/draft_preview.mp4`], { stdio: 'inherit' });
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=2,scale=160:-1,tile=10x5:padding=3`, '-frames:v', '1', `${outDir}/sheet.jpg`], { stdio: 'inherit' });
console.log('done');
