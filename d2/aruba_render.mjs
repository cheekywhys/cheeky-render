// d2/aruba_render.mjs — renders style_test_aruba (d2/aruba.html, plain 2D canvas) frame by frame in one browser.
//   node d2/aruba_render.mjs <outDir> <width> <fps> [all | a-b | t=1.0,2.2 (seconds)] [video.mp4]
// With a video name the frames go as raw pixels straight into ffmpeg (no PNG: the browser's PNG encoder costs ~0.7 s a frame).
// → <outDir>/f0000.png … (or t1.00.png for times), <outDir>/metrics.json, the time spent.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const [outDir = 'out/style_test/frames', W = '540', FPSs = '60', list = 'all', video = ''] = process.argv.slice(2);
import { spawn } from 'node:child_process';
const FPS = +FPSs, N = Math.round(4.0 * FPS);
mkdirSync(outDir, { recursive: true });
const t0 = Date.now();
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) console.log('[page]', m.text().slice(0, 300)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/aruba.html')).href + `?w=${W}`, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log(`page ready in ${Date.now() - t0} ms`);
let jobs = [...Array(N).keys()].map(i => ({ T: i / FPS, name: `f${String(i).padStart(4, '0')}.png`, i }));
if (list.startsWith('t=')) jobs = list.slice(2).split(',').map(s => ({ T: +s, name: `t${(+s).toFixed(2)}.png`, i: -1 }));
else if (list !== 'all') { const [a, z] = list.split('-').map(Number); jobs = jobs.filter(j => j.i >= a && j.i <= z); }
const metrics = [], t1 = Date.now();
const OW = +W, OH = Math.round(OW * 16 / 9);
let ff = null;
if (video) { await p.evaluate(() => { window.RAW = true; }); ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video], { stdio: ['pipe', 'inherit', 'inherit'] }); }
for (const j of jobs) {
  const url = await p.evaluate(T => window.frame(T), j.T);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (ff) { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  else writeFileSync(`${outDir}/${j.name}`, buf);
  metrics.push({ i: j.i, ...(await p.evaluate(() => window.lastMeasure)) });
}
writeFileSync(`${outDir}/metrics.json`, JSON.stringify(metrics));
if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
console.log(`${jobs.length} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (total with start ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
await b.close();
