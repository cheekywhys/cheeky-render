// tools/arena/render_lifts1.mjs — long_lifts_1 «ЛИФТЫ» (tools/arena/lifts_1.html + tools/arena/data/lifts_1_<world>_positions.json), raw RGBA into ffmpeg.
//   node tools/arena/render_lifts1.mjs <outDir> <width> <fps>            (cloud: tools/cloud/render.yml; env START_SECONDS + MAX_SECONDS = one chunk)
//   AWARD layer: the renderer tools/arena/render_lifts1_award.mjs (same page) — the balls of the crane pieces, laid over award_anim locally.
// The scene is stateless (every frame from the positions + time), so a chunk needs no pre-roll. -> <outDir>/draft_silent.mp4, timeline.json, sheet.jpg.
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from '../../d2/tl_rec.mjs';
const AWARD = process.argv[1].endsWith('render_lifts1_award.mjs') || process.env.LIFTS_AWARD_LAYER === '1';
const [outDir = 'out/long_lifts_1/draft', W = '960', FPSs = '30'] = process.argv.slice(2);
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 9 / 16), FF = process.env.FFMPEG || 'ffmpeg';
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const all = Object.fromEntries(['volcano', 'jungle', 'ice', 'space'].map(w => [w, JSON.parse(readFileSync(`tools/arena/data/lifts_1_${w}_positions.json`, 'utf8'))]));
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
let errs = 0; p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) { if (errs++ < 20) console.log('[page]', m.text().slice(0, 300)); } });
p.on('pageerror', e => { if (errs++ < 20) console.log('[err]', e.message); });
await p.goto(pathToFileURL(resolve('tools/arena/lifts_1.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const END = await p.evaluate(q => window.setData(q), all);
const silent = join(outDir, 'draft_silent.mp4');
if (AWARD) {   // the two crane spans, one after the other, frames twice as tall (top = premultiplied colour, bottom = alpha)
  const S = await p.evaluate('window.awardSpans()'), fr = []; for (const [a, z] of [S.a, S.c]) for (let i = Math.round(a * FPS); i < Math.round(z * FPS); i++) fr.push(i);
  console.log(`award layer: spans ${JSON.stringify(S)}, ${fr.length} frames`);
  const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH * 2}`, '-r', String(FPS), '-i', '-', '-frames:v', String(fr.length), '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv444p', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (const [n, i] of fr.entries()) { const url = await p.evaluate((T, w) => window.oframe(T, w), i / FPS, OW); const buf = Buffer.from(url.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (n % 150 === 0) console.log(`frame ${n}/${fr.length}`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log(`award layer ${fr.length} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s, page errors ${errs}`); process.exit(errs ? 1 : 0); }
const START = +process.env.START_SECONDS || 0, MAXS = +process.env.MAX_SECONDS || 0;
const F0 = Math.round(START * FPS), F1 = Math.round((MAXS > 0 ? Math.min(START + MAXS, END) : END) * FPS), N = F1 - F0;
console.log(`page ready in ${Date.now() - t0} ms; frames ${F0}…${F1 - 1} (${N}), end ${END}`);
const tl = tlRecorder(FPS, { w: 1920, h: 1080 });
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
{ const M = await p.evaluate('TL.meta()'), f = join(outDir, 'timeline.json'); tl.write(f, M);   // + events / endScreen for tools/stoplist_long.mjs (d2/tl_rec.mjs keeps only its own keys)
  const T = JSON.parse(readFileSync(f, 'utf8')); T.events = M.events || []; T.endScreen = M.endScreen || null; T.startSeconds = START; writeFileSync(f, JSON.stringify(T)); }
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await b.close();
console.log(`${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (${((Date.now() - t1) / N).toFixed(0)} ms/frame), page errors ${errs}`);
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=1/4,scale=240:-1,tile=8x4:padding=3`, '-frames:v', '1', join(outDir, 'sheet.jpg')], { stdio: 'inherit' });
if (errs) process.exit(1);
