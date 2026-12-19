// tools/arena/render_maze1.mjs — long_maze_1 renderer for the cloud (tools/cloud/render.yml: node <renderer> <outDir> <width> <fps>, START_SECONDS / MAX_SECONDS in VIDEO seconds).
// Two pages: tools/arena/maze1.html (video 0–SPLIT: maze + flood, through the fix1 cuts) and tools/arena/arena1.html (video SPLIT–END, page t = video − SPLIT). A chunk must not cross SPLIT (maze1_cuts.js).
// Both scenes are stateless (frozen sims), so a chunk needs no pre-roll. The timeline meta is written in VIDEO seconds (tools/cloud/maze1_draft_chain.mjs merges it).
// -> <outDir>/draft_silent.mp4, timeline.json, sheet.jpg. Linux: CHROME=<path>, FFMPEG=<path>.  Local check: --timeline-only <dir> 480 10 (TL_SPANS=a-b in video s).
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, readFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from '../../d2/tl_rec.mjs';
const TLO = process.argv[2] === '--timeline-only', [outDir = 'out/long_maze_1/draft', W = '960', FPSs = '30'] = process.argv.slice(TLO ? 3 : 2);
const FPS = +FPSs, OW = +W, OH = Math.round(OW * 9 / 16), FF = process.env.FFMPEG || 'ffmpeg', { SPLIT, END: VEND } = (globalThis.window = globalThis, (0, eval)(readFileSync('tools/arena/maze1_cuts.js', 'utf8')), window.MAZE_CUTS);   // fix1: 270 − cuts, 650 − cuts
const START = +process.env.START_SECONDS || 0, MAXS = +process.env.MAX_SECONDS || 0, ARENA = START >= SPLIT - 1e-6, OFF = ARENA ? SPLIT : 0;
const STOP = Math.min(MAXS > 0 ? START + MAXS : (ARENA ? VEND : SPLIT), ARENA ? VEND : SPLIT);
mkdirSync(outDir, { recursive: true });
const t0 = Date.now(), linux = process.platform === 'linux';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
let errs = 0; p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) { if (errs++ < 20) console.log('[page]', m.text().slice(0, 300)); } });
p.on('pageerror', e => { if (errs++ < 20) console.log('[err]', e.message); });
await p.goto(pathToFileURL(resolve(ARENA ? 'tools/arena/arena1.html' : 'tools/arena/maze1.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 180000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
if (ARENA) await p.evaluate((SP, VE) => { // the arena's meta in VIDEO seconds (the page's own setData is in sim seconds)
  const A = window.ARENA1S, V = s => A.vidOf(s) + SP, L = A.LOG;
  const actions = [...L.filter(e => e.type === 'ko').map(e => ({ start: V(e.t), end: V(e.t) + 2.4, name: `${e.who} knocked out` })), ...L.filter(e => e.type === 'slam').map(e => ({ start: V(e.t) - 1.3, end: V(e.t) + .6, name: 'hammer jump + slam' })),
    ...L.filter(e => e.type === 'latch').map(e => ({ start: V(e.t) - .6, end: V(e.t) + .7, name: `${e.who} hook ${e.dst}` }))];
  const effects = L.filter(e => ['crit', 'beam', 'slam'].includes(e.type)).map(e => ({ start: V(e.t), end: V(e.t) + .3, name: e.type }));
  const aw = A.AWARD + SP, events = [SP + .2, ...L.filter(e => ['crit', 'stun', 'ko', 'ult', 'artifact', 'latch', 'slam', 'beam', 'revive', 'egg'].includes(e.type) || (e.type === 'hit' && e.kind === 'attack'))   /* 16.12: a landed hit is an event (p.10) */.map(e => V(e.t)).filter(t => t < aw),
    ...(window.MAZE_SPEECH || []).filter(q => q.start >= SP).map(q => q.start), aw].filter(t => t >= SP && t <= VE).sort((a, b) => a - b).map(t => ({ t }));
  TL.setMeta({ end: VE, cuts: [], scenes: [], firstEvent: 0.2, title: { present: true, required: false }, actions, effects, events, mustSee: [], speech: (window.MAZE_SPEECH || []).map(q => ({ who: q.who, start: q.start, end: q.end })) }); }, SPLIT, VEND);
else await p.evaluate(() => window.setData());
const F0 = Math.round(START * FPS), F1 = Math.round(STOP * FPS), N = F1 - F0;
console.log(`${ARENA ? 'arena' : 'maze'} page ready in ${Date.now() - t0} ms; video frames ${F0}…${F1 - 1} (${N})`);
const tl = tlRecorder(FPS, { w: 1920, h: 1080 }), at = i => i / FPS - OFF;
if (TLO) { const TW = +(process.env.TL_W || 480), TS = (process.env.TL_SPANS || '').split(';').filter(Boolean).map(s => s.split('-').map(Number));
  for (let i = F0; i < F1; i++) { if (TS.length && !TS.some(([a, b]) => i / FPS >= a && i / FPS < b)) continue; await tl.begin(p, TW / 1920); await p.evaluate((T, w) => window.frame(T, w), at(i), TW); await tl.take(p); }
  tl.write(join(outDir, 'timeline.json'), await p.evaluate('TL.meta()')); await b.close(); console.log(`timeline.json, ${((Date.now() - t0) / 1000).toFixed(0)} s, page errors ${errs}`); process.exit(errs ? 1 : 0); }
const silent = join(outDir, 'draft_silent.mp4');
const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const t1 = Date.now();
for (let i = F0; i < F1; i++) {
  await tl.begin(p, OW / 1920);
  const url = await p.evaluate((T, w) => window.frame(T, w), at(i), OW);
  await tl.take(p);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((i - F0) % 300 === 0) console.log(`frame ${i - F0}/${N} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
}
tl.write(join(outDir, 'timeline.json'), await p.evaluate('TL.meta()'));
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await b.close();
console.log(`${N} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s (${((Date.now() - t1) / N).toFixed(0)} ms/frame), page errors ${errs}`);
spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=1,scale=240:-1,tile=8x4:padding=3`, '-frames:v', '1', join(outDir, 'sheet.jpg')], { stdio: 'inherit' });
if (errs) process.exit(1);
