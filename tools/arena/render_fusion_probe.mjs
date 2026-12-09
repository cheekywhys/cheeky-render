// tools/arena/render_fusion_probe.mjs - long_fusion_1 PROBE (tools/arena/fusion_probe.html, 16:9) frame by frame, raw RGBA straight into ffmpeg (copy of d2/rivals_render.mjs).
//   node tools/arena/render_fusion_probe.mjs <outDir> <width> <fps>      e.g. … out/long_fusion_1/probe 960 30
// -> <outDir>/draft_silent.mp4 (no sound), draft_preview.mp4 (+ music_ref.wav, for checking sync), timeline.json, sheet.jpg (every 0.5 s)
// --timeline-only: no video, timeline.json at 480 px. Linux / Kaggle: CHROME=<path>, FFMPEG=<path>, MUSIC=<wav>.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from '../../d2/tl_rec.mjs';
const TLO = process.argv.includes('--timeline-only');
const [outDir = 'out/long_fusion_1/probe', W = '960', FPSs = '30'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 9 / 16), FF = process.env.FFMPEG || 'ffmpeg';
const MUSIC = process.env.MUSIC || '/nonexistent';
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) console.log('[page]', m.text().slice(0, 300)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/fusion_probe.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const END = await p.evaluate('SCENE.END'), MAXS = +process.env.MAX_SECONDS || 0;   // MAX_SECONDS: test runs render only the first N s
const N = Math.round((MAXS > 0 ? Math.min(MAXS, END) : END) * FPS), DUR = N / FPS;
console.log(`page ready in ${Date.now() - t0} ms; ${N} frames, ${DUR.toFixed(3)} s (end ${END})`);
const tl = tlRecorder(FPS, { w: 1920, h: 1080 });
if (TLO) {
  for (let i = 0; i < N; i++) { await tl.begin(p, 480 / 1920); await p.evaluate(T => window.frame(T, 480), i / FPS); await tl.take(p); }
  tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
  await b.close(); console.log(`timeline.json: ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(0);
}
const silent = `${outDir}/draft_silent.mp4`;
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const t1 = Date.now();
for (let i = 0; i < N; i++) {
  await tl.begin(p, OW / 1920);
  const url = await p.evaluate((T, w) => window.frame(T, w), i / FPS, OW);
  await tl.take(p);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 120 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
}
tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await b.close();
console.log(`${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (total ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (existsSync(MUSIC)) spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-i', MUSIC, '-map', '0:v', '-map', '1:a', '-t', DUR.toFixed(3), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', `${outDir}/draft_preview.mp4`], { stdio: 'inherit' });
else console.log('no music file', MUSIC);
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=2,scale=240:-1,tile=8x5:padding=3`, '-frames:v', '1', `${outDir}/sheet.jpg`], { stdio: 'inherit' });
console.log('done');
