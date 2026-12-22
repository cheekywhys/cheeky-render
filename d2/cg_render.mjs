// d2/cg_render.mjs — renders controlled_germany_1 (d2/cg.html) frame by frame, raw RGBA straight into ffmpeg (as d2/gt_render.mjs). No sound.
//   node d2/cg_render.mjs <outDir> <width> <fps>      e.g. node d2/cg_render.mjs out/controlled_germany_1/draft 540 30
// -> <outDir>/draft_silent.mp4, timeline.json, sheet.jpg (every 0.5 s). The engine draws at 1080×1920 and the page scales down,
//    so timeline boxes are in 1080 px (tl.begin k = 1). Linux / cloud: CHROME=<path>, FFMPEG=<path>; MAX_SECONDS / START_SECONDS for test chunks.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from './tl_rec.mjs';
const [outDir = 'out/controlled_germany_1/draft', W = '540', FPSs = '30'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 16 / 9), FF = process.env.FFMPEG || 'ffmpeg';
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) console.log('[page]', m.text().slice(0, 300)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve(process.env.CG_PAGE || 'd2/cg.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const END = await p.evaluate('CG.DUR'), MAXS = +process.env.MAX_SECONDS || 0;
const S0 = Math.round((+process.env.START_SECONDS || 0) * FPS);
const N = Math.round((MAXS > 0 ? Math.min(MAXS, END - S0 / FPS) : END - S0 / FPS) * FPS), DUR = N / FPS;
console.log(`page ready in ${Date.now() - t0} ms; ${N} frames, ${DUR.toFixed(3)} s (end ${END})`);
const tl = tlRecorder(FPS);
const silent = `${outDir}/draft_silent.mp4`;
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const t1 = Date.now();
for (let i = 0; i < N; i++) {
  await tl.begin(p, 1);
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
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=2,scale=160:-1,tile=8x5:padding=3`, '-frames:v', '1', `${outDir}/sheet.jpg`], { stdio: 'inherit' });
console.log('done');
