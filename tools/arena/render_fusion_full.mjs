// tools/arena/render_fusion_full.mjs — long_fusion_1 WHOLE VIDEO (tools/arena/fusion_full.html) frame by frame, raw RGBA into ffmpeg (copy of render_fusion_probe.mjs + chunks).
//   node tools/arena/render_fusion_full.mjs <outDir> <width> <fps>         (cloud: tools/cloud/render.yml, env START_SECONDS + MAX_SECONDS = one chunk)
//   node tools/arena/render_fusion_full.mjs --shots <outDir> <width> t1 t2 …   → PNG stills <outDir>/t_<t>.png (+ sheet.jpg), for checks
//   node tools/arena/render_fusion_full.mjs --timeline-only <outDir>        → timeline.json at 480 px, no video
// -> <outDir>/draft_silent.mp4, timeline.json, sheet.jpg. Linux: CHROME=<path>, FFMPEG=<path>.
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from '../../d2/tl_rec.mjs';
const argv = process.argv.slice(2), SHOTS = argv[0] === '--shots', TLO = argv[0] === '--timeline-only';
const rest = argv.filter(a => !a.startsWith('--'));
const [outDir = 'out/long_fusion_1/draft', W = '960', FPSs = '30'] = rest;
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 9 / 16), FF = process.env.FFMPEG || 'ffmpeg';
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
let errs = 0; p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) { if (errs++ < 20) console.log('[page]', m.text().slice(0, 300)); } });
p.on('pageerror', e => { if (errs++ < 20) console.log('[err]', e.message); });
await p.goto(pathToFileURL(resolve('tools/arena/fusion_full.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const END = await p.evaluate('SCENE.END');
if (SHOTS) {   // stills at given times (seconds or m:ss.s)
  const ts = rest.slice(2).map(s => s.includes(':') ? +s.split(':')[0] * 60 + +s.split(':')[1] : +s);
  for (const T of ts) { const r = await p.evaluate((T, w) => window.shot({ t: T, w }), T, OW); writeFileSync(join(outDir, `t_${T.toFixed(1).padStart(6, '0')}.png`), Buffer.from(r.url.split(',')[1], 'base64')); console.log(`t ${T.toFixed(2)}: ${r.ms.toFixed(0)} ms`); }
  await b.close(); process.exit(errs ? 1 : 0);
}
const START = +process.env.START_SECONDS || 0, MAXS = +process.env.MAX_SECONDS || 0;
const F0 = Math.round(START * FPS), F1 = Math.round((MAXS > 0 ? Math.min(START + MAXS, END) : END) * FPS), N = F1 - F0;
console.log(`page ready in ${Date.now() - t0} ms; frames ${F0}…${F1 - 1} (${N}), end ${END}`);
const tl = tlRecorder(FPS, { w: 1920, h: 1080 });
// final_v2 10.12: a chunk starts with the scene's memory empty (the mouth filter's «same mouth > 5.5 s → change» lost at 553 s → LB 8.1 s one emotion);
// pre-roll the 8 s before the chunk at 30 steps/s and a tiny width — nothing recorded, only the scene state warmed up
if (F0 > 0) { for (let T = Math.max(0, START - 8); T < START - 1e-6; T += 1 / 30) await p.evaluate((T, w) => window.frame(T, w), T, 160);
  console.log(`pre-roll ${Math.min(8, START).toFixed(1)} s`); }
if (TLO) { for (let i = F0; i < F1; i++) { await tl.begin(p, 480 / 1920); await p.evaluate(T => window.frame(T, 480), i / FPS); await tl.take(p); }
  tl.write(join(outDir, 'timeline.json'), await p.evaluate('TL.meta()')); await b.close(); console.log(`timeline.json ${N} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(0); }
const silent = join(outDir, 'draft_silent.mp4');
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const t1 = Date.now();
for (let i = F0; i < F1; i++) {
  await tl.begin(p, OW / 1920);
  const url = await p.evaluate((T, w) => window.frame(T, w), i / FPS, OW);
  await tl.take(p);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((i - F0) % 300 === 0) console.log(`frame ${i - F0}/${N} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
}
tl.write(join(outDir, 'timeline.json'), await p.evaluate('TL.meta()'));
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await b.close();
console.log(`${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (${((Date.now() - t1) / N).toFixed(0)} ms/frame), page errors ${errs}`);
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=0.5,scale=240:-1,tile=8x6:padding=3`, '-frames:v', '1', join(outDir, 'sheet.jpg')], { stdio: 'inherit' });
if (errs) process.exit(1);
