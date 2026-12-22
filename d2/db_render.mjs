// d2/db_render.mjs - renders delete_blue_remake_1 (d2/db.html) frame by frame, raw RGBA straight into ffmpeg (copy of whose_render.mjs).
//   node d2/db_render.mjs <outDir> <width> <fps>      e.g. node d2/db_render.mjs out/delete_blue_remake_1/draft 540 30
// -> <outDir>/draft_silent.mp4 (no sound), draft_preview.mp4 (+ music_ref.wav, for checking sync), timeline.json, sheet.jpg (every 0.5 s)
// --timeline-only: no video, timeline.json at 270 px. Linux / Kaggle: CHROME=<path>, FFMPEG=<path>, MUSIC=<wav>.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from './tl_rec.mjs';
const TLO = process.argv.includes('--timeline-only');
// --shots <dir> <width> t…  → <dir>/t_<t>.png (tools/faces_sheet.mjs --shots d2/db_render.mjs)
if (process.argv[2] === '--shots') {
  const [, , , dir, w, ...ts] = process.argv; mkdirSync(dir, { recursive: true });
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.goto(pathToFileURL(resolve('d2/db.html')).href, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 120000 });
  const { writeFileSync } = await import('node:fs');
  for (const t of ts) { const { url } = await p.evaluate(o => window.shot(o), { t: +t, w: +w }); writeFileSync(`${dir}/t_${t}.png`, Buffer.from(url.split(',')[1], 'base64')); }
  await b.close(); process.exit(0);
}
const [outDir = 'out/delete_blue_remake_1/draft', W = '540', FPSs = '30'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 16 / 9), FF = process.env.FFMPEG || 'ffmpeg';
const MUSIC = process.env.MUSIC || 'out/delete_blue_remake_1/sound/music_ref.wav';
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) console.log('[page]', m.text().slice(0, 300)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/db.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const END = await p.evaluate('DB.END'), MAXS = +process.env.MAX_SECONDS || 0;   // MAX_SECONDS: test runs render only the first N s
const S0 = Math.round((+process.env.START_SECONDS || 0) * FPS);   // START_SECONDS: a chunk [start, start + MAX_SECONDS) for patching a final (fix3, 13.12)
const N = Math.round((MAXS > 0 ? Math.min(MAXS, END - S0 / FPS) : END - S0 / FPS) * FPS), DUR = N / FPS;
console.log(`page ready in ${Date.now() - t0} ms; ${N} frames, ${DUR.toFixed(3)} s (end ${END})`);
const tl = tlRecorder(FPS);
if (TLO) {
  for (let i = 0; i < N; i++) { await tl.begin(p, 270 / 1080); await p.evaluate(T => window.frame(T, 270), i / FPS); await tl.take(p); }
  tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
  await b.close(); console.log(`timeline.json: ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(0);
}
const silent = `${outDir}/draft_silent.mp4`;
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const t1 = Date.now();
for (let i = 0; i < N; i++) {
  await tl.begin(p, OW / 1080);
  const url = await p.evaluate((T, w) => window.frame(T, w), (S0 + i) / FPS, OW);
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
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=2,scale=160:-1,tile=8x4:padding=3`, '-frames:v', '1', `${outDir}/sheet.jpg`], { stdio: 'inherit' });
console.log('done');
