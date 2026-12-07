// d2/movie_render.mjs — renders distances_2 in the new style (d2/movie.html) frame by frame in one browser, raw RGBA
// straight into ffmpeg (no PNG), plus per-frame metrics for d2/movie_check.mjs.
//   node d2/movie_render.mjs <outDir> <width> <fps>
// → <outDir>/draft_silent.mp4, <outDir>/draft_preview.mp4 (+ music_ref.wav), <outDir>/metrics.json, <outDir>/sheet.jpg
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from './tl_rec.mjs';
// --timeline-only: no video — every frame drawn at 270 px only to write <outDir>/timeline.json (tools/stoplist_check.mjs)
const TLO = process.argv.includes('--timeline-only');
const [outDir = 'out/distances_2/draft_v3', W = '540', FPSs = '30'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FPS = +FPSs; let DUR = 18.61, N = 0;
mkdirSync(outDir, { recursive: true });
const t0 = Date.now();
// Linux / Kaggle (final 06.12): CHROME=<chromium>, FFMPEG=<ffmpeg>, MUSIC=<wav or a missing path = no music copy>
const linux = process.platform === 'linux', FF = process.env.FFMPEG || 'ffmpeg', MUSIC = process.env.MUSIC || 'tasks/distances_2_music/music_ref.wav';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
p.on('console', m => { if (m.type() === 'error' || /FAIL|LOG/.test(m.text())) console.log('[page]', m.text().slice(0, 300)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/movie.html')).href + `?w=${TLO ? 270 : W}`, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 300000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
DUR = await p.evaluate('STORY2.DUR'); N = Math.ceil(DUR * FPS - 1e-6);   // draft2: the length comes from story2.js
console.log(`page ready in ${Date.now() - t0} ms; DUR ${DUR}, ${N} frames`);
await p.evaluate(() => { window.RAW = true; });
const tl = tlRecorder(FPS);
if (TLO) {   // the final video is cut to floor(DUR × fps) frames, so is the timeline
  const NT = Math.floor(DUR * FPS + 1e-6);
  for (let i = 0; i < NT; i++) { await tl.begin(p, 270 / 1080); await p.evaluate(T => { window.frame(T); }, i / FPS); await tl.take(p); }
  tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
  await b.close(); console.log(`timeline.json: ${NT} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(0);
}
const OW = +W, OH = Math.round(OW * 16 / 9), silent = `${outDir}/draft_silent.mp4`;
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-t', String(DUR), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const metrics = [], t1 = Date.now();
for (let i = 0; i < N; i++) {
  await tl.begin(p, OW / 1080);
  const T = i / FPS, url = await p.evaluate(T => window.frame(T), T);
  await tl.take(p);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  metrics.push({ i, ...(await p.evaluate(() => window.lastMeasure)) });
  if (i % 60 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
}
writeFileSync(`${outDir}/metrics.json`, JSON.stringify(metrics));
tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await b.close();
console.log(`${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (total ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
// the preview with the reference music, and a contact sheet (one frame every 0.5 s)
if (existsSync(MUSIC)) spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-i', MUSIC, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), `${outDir}/draft_music.mp4`], { stdio: 'inherit' });
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=2,scale=180:-1,tile=10x4:padding=3`, '-frames:v', '1', `${outDir}/sheet.png`], { stdio: 'inherit' });
console.log('done');
