// tools/arena/render.mjs — video renderer of an arena round (16:9). tools/arena/arena.html draws each frame; the raw RGBA goes over one
// binary WebSocket (256 KB pieces, acked per frame) straight into ffmpeg (libx264) — no base64, no CDP payload. Several workers (one
// headless Chrome + one ffmpeg each) render contiguous parts of the clip in parallel; the parts are joined by stream copy.
// Silent video only — sound is muxed later.
//   node tools/arena/render.mjs <outDir> <width> <fps>        e.g. node tools/arena/render.mjs out/arena_test_1/draft_v1 960 30
//     (the same 3 arguments as the d2 renderers → usable as `renderer` of the cloud workflow tools/cloud/render.yml)
//     env: ROUND (default tools/arena/rounds/test1.json); START_SECONDS + MAX_SECONDS = one chunk [start, start + max) (cloud chunks);
//     WORKERS (default 2: on the 8-thread laptop 4 workers gave nothing over 2 — the CPU, not the transfer, is the limit); CHROME, FFMPEG (Linux paths).
//     Positions: <round outDir>/positions.json, else tools/arena/data/<name>_positions.json (the copy that goes to the cloud).
//     → <outDir>/draft_silent.mp4 (width × width·9/16), timeline.json (boxes in 1920×1080 units, for tools/stoplist_check.mjs), sheet.jpg
//   node tools/arena/render.mjs --concat <outDir> <chunkDir> <chunkDir> …   → chunk videos joined by stream copy + timelines merged
//   node tools/arena/render.mjs --bench <width> [frames] [t0]                → frames/s of this path (draw + readback + transfer), no video
import puppeteer from 'puppeteer-core';
import { WebSocketServer } from 'ws';
import { cpus } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from '../../d2/tl_rec.mjs';

const FF = process.env.FFMPEG || 'ffmpeg', argv = process.argv.slice(2), DRY = !!process.env.DRYRUN;   // DRYRUN=1: encode to ffmpeg's null muxer (no video file), timeline only
const sheet = dir => spawnSync(FF, ['-y', '-v', 'error', '-i', join(dir, 'draft_silent.mp4'), '-vf', 'fps=0.5,scale=240:-1,tile=7x4:padding=3', '-frames:v', '1', join(dir, 'sheet.jpg')], { stdio: 'inherit' });
function join_(outDir, dirs) {   // chunk dirs (draft_silent.mp4 + timeline.json each) → one video (stream copy) + one timeline
  mkdirSync(outDir, { recursive: true });
  const list = join(outDir, 'chunks.txt'); writeFileSync(list, dirs.map(d => `file '${resolve(d, 'draft_silent.mp4').replace(/\\/g, '/')}'`).join('\n') + '\n');
  if (!DRY) { const r = spawnSync(FF, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', join(outDir, 'draft_silent.mp4')], { stdio: 'inherit' });
    if (r.status) throw new Error('concat failed'); }
  const T = dirs.map(d => JSON.parse(readFileSync(join(d, 'timeline.json'), 'utf8'))), cat = k => T.flatMap(x => x[k] || []);
  const m = { ...T[0], frames: T.reduce((s, x) => s + x.frames, 0), texts: cat('texts'), faces: cat('faces'), cameraScale: cat('cameraScale'), heroMotion: cat('heroMotion'), objects: cat('objects') };
  for (const k of ['balls', 'boxes', 'overlays']) if (T.some(x => x[k])) m[k] = T.flatMap(x => x[k] || Array(x.frames).fill([]));
  if (T.some(x => x.faceLog)) {   // stop-list p.10: shift every chunk's runs by its first frame, join a run cut by the chunk border
    const log = {}; let off = 0; for (const x of T) { for (const [id, runs] of Object.entries(x.faceLog || {})) { const L = log[id] = log[id] || [];
      for (const r of runs) { const q = [r[0] + off, r[1] + off, r[2], r[3], r[4]], p = L.at(-1); if (p && p[1] === q[0] && p[2] === q[2] && p[3] === q[3]) { p[1] = q[1]; p[4] = Math.max(p[4], q[4]); } else L.push(q); } }
      off += x.frames; } m.faceLog = log; m.faceSize = T.find(x => x.faceSize).faceSize; }
  writeFileSync(join(outDir, 'timeline.json'), JSON.stringify(m));
  if (!DRY) sheet(outDir); return m;
}
if (argv[0] === '--concat') { const m = join_(argv[1], argv.slice(2)); console.log(`joined ${argv.length - 2} chunks: ${m.frames} frames → ${argv[1]}/draft_silent.mp4 + timeline.json`); process.exit(0); }

const BENCH = argv[0] === '--bench';
const [outDir, W, FPSs] = BENCH ? [null, argv[1] || '960', '30'] : argv;
const OW = +W, OH = Math.round(OW * 9 / 16), FPS = +FPSs, FRAME = OW * OH * 4;
const ROUND = process.env.ROUND || 'tools/arena/rounds/test1.json';
const cfg = JSON.parse(readFileSync(ROUND, 'utf8'));
const posFile = [join(cfg.outDir, 'positions.json'), `tools/arena/data/${cfg.name}_positions.json`].find(f => existsSync(f));
if (!posFile) { console.log(`no positions for ${cfg.name}: run node tools/arena/physics.mjs ${ROUND} --seed ${cfg.seed}`); process.exit(1); }
const pos = JSON.parse(readFileSync(posFile, 'utf8'));
const START = +process.env.START_SECONDS || 0, MAXS = +process.env.MAX_SECONDS || 0, END = cfg.dur;
const N = BENCH ? +(argv[2] || 60) : Math.round(((MAXS > 0 ? Math.min(START + MAXS, END) : END) - START) * FPS);
const NW = Math.max(1, Math.min(N, +process.env.WORKERS || (cpus().length >= 4 ? 2 : 1)));
const t0 = Date.now(), linux = process.platform === 'linux';

// ---------- the frame socket: each worker connects with ?w=<k>; its bytes go to its sink, one ack per full frame ----------
const sinks = {};
const wss = new WebSocketServer({ host: '127.0.0.1', port: 0, maxPayload: 64 << 20 }); await new Promise(r => wss.on('listening', r));
wss.on('connection', (s, req) => { const k = +new URL(req.url, 'http://x').searchParams.get('w'); let acc = 0;
  s.on('message', async d => { const sk = sinks[k]; acc += d.length; if (sk.ff && !sk.ff.stdin.write(d)) await new Promise(r => sk.ff.stdin.once('drain', r));
    if (acc >= FRAME) { if (acc !== FRAME) console.log(`worker ${k}: frame size ${acc} != ${FRAME}`); acc = 0; sk.frames++; s.send('k'); } }); });
const WSURL = `ws://127.0.0.1:${wss.address().port}/`;

async function worker(k, a, b, dir) {   // frames [a, b) → dir/draft_silent.mp4 + dir/timeline.json
  const sk = sinks[k] = { frames: 0, ff: null };
  if (dir) { mkdirSync(dir, { recursive: true });
    sk.ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(b - a),
      '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', ...(DRY ? ['-f', 'null', '-'] : ['-movflags', '+faststart', join(dir, 'draft_silent.mp4')])], { stdio: ['pipe', 'inherit', 'inherit'] }); }
  const br = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
    args: ['--allow-file-access-from-files', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
  const p = await br.newPage(); await p.setViewport({ width: 600, height: 400 });
  p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) console.log(`[page ${k}]`, m.text().slice(0, 300)); });
  p.on('pageerror', e => console.log(`[err ${k}]`, e.message));
  await p.goto(pathToFileURL(resolve(process.env.PAGE || cfg.page || 'tools/arena/arena.html')).href, { waitUntil: 'load' });   // long videos: cfg.page
  await p.waitForFunction('window.ready', { timeout: 120000 });
  if (await p.evaluate('window.ready') === 'fail') throw new Error('page failed');
  await p.evaluate((c, q) => window.setData(c, q), cfg, pos);
  await p.evaluate(u => { window._wsChunk = 262144; return window.wsOpen(u); }, `${WSURL}?w=${k}`);
  // stop-list meta: one continuous shot (no cuts); actions = stages + physics exits; effects = the camera's zoom steps
  const M = await p.evaluate(() => (window.SCENE || SCN).meta()), hits = pos.events.filter(e => e.type === 'hit').map(e => e.t);
  await p.evaluate(m => window.setMeta(m), {
    end: END, cuts: [], firstEvent: hits.length ? Math.min(...hits) : null, title: { present: true, required: true },
    actions: M.actions || [...M.stages.map(s => ({ start: s.t0, end: s.t1, name: s.name })), ...M.exits.filter(e => e.how === 'physics').map(e => ({ start: Math.max(0, e.t - .6), end: e.t + cfg.fall.T, name: `exit ${e.id}` }))],
    effects: M.shots.map(s => ({ start: s.t, end: s.t + s.d, name: 'zoom' })),
  });
  const tl = tlRecorder(FPS), t1 = Date.now();
  for (let i = a; i < b; i++) {
    const f = await p.evaluate(process.env.NOSEND ? (T, w, ks) => window.drawOnly(T, w, ks) : (T, w, ks) => window.wsFrame(T, w, ks), BENCH ? +(argv[3] || 20) + i / 30 : START + i / FPS, OW, OW / 1920);
    await tl.take({ evaluate: async () => f });
    if (k === 0 && (i - a) % 150 === 0) console.log(`worker 0: frame ${i - a}/${b - a} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
  }
  if (dir) tl.write(join(dir, 'timeline.json'), await p.evaluate('TL.meta()'));
  await br.close();
  if (sk.ff) { sk.ff.stdin.end(); await new Promise(r => sk.ff.on('close', r)); }
  return { frames: sk.frames, loop: Date.now() - t1 };
}

const parts = Array.from({ length: NW }, (_, k) => [Math.round(k * N / NW), Math.round((k + 1) * N / NW)]);
if (!BENCH) mkdirSync(outDir, { recursive: true });
console.log(`${N} frames ${OW}×${OH} ${BENCH ? 'bench' : FPS + ' fps'} from ${START.toFixed(3)} s, ${NW} workers (${posFile})`);
const segDir = k => join(outDir || '.', `_part${k}`);
const t1 = Date.now();
const got = await Promise.all(parts.map(([a, b], k) => worker(k, a, b, BENCH ? null : segDir(k))));
const sec = (Date.now() - t1) / 1000; wss.close();
const loop = Math.max(...got.map(g => g.loop));   // the render loops only (Chrome start-up excluded)
console.log(`${got.reduce((s, x) => s + x.frames, 0)}/${N} frames: render loop ${(loop / 1000).toFixed(1)} s = ${(loop / N).toFixed(0)} ms/frame (${NW} workers; with Chrome start ${sec.toFixed(1)} s, total ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (BENCH) process.exit(0);
join_(outDir, parts.map((_, k) => segDir(k)));
for (let k = 0; k < NW; k++) rmSync(segDir(k), { recursive: true, force: true });
rmSync(join(outDir, 'chunks.txt'), { force: true });
console.log('done');
