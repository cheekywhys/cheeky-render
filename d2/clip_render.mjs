// d2/clip_render.mjs — the COMMON renderer of a short (tools_unify_1, 20.12): one page → raw RGBA frames → ffmpeg, as the old copies
// d2/<x>_render.mjs (kg/sim type, + START_SECONDS of cg/cmj/db). A clip keeps only its settings file d2/<x>_clip.mjs, which is the entry:
//   node d2/<x>_clip.mjs <outDir> <width> <fps>            → <outDir>/draft_silent.mp4, draft_preview.mp4 (+ settings music), timeline.json, sheet.jpg
//   node d2/<x>_clip.mjs <outDir> 540 30 --timeline-only   → timeline.json only (frames drawn at 270 px)
//   node d2/<x>_clip.mjs --shots <dir> <width> t…          → <dir>/t_<t>.png (tools/faces_sheet.mjs --shots)
// Cloud: --renderer d2/<x>_clip.mjs (render.yml calls node <renderer> out/render W FPS; MAX_SECONDS / START_SECONDS = chunks).
// Env: CHROME, FFMPEG, MUSIC (overrides settings music), MAX_SECONDS, START_SECONDS.
// Settings (export default): clip, page ('d2/x.html'), end ('X.END'), tl ('1080': the engine draws at 1080 → boxes k = 1;
//   'page': the page draws at the given width → k = width / 1080), music (wav for draft_preview), sheet ('8x4').
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tlRecorder } from './tl_rec.mjs';

// settle (owner 20.12, after kg's old renderer gave other frames 173–179 in one run): before the first frame wait for every font
// (document.fonts.ready), every picture — <img> and every new Image() made by the page scripts (recorded by watchImages) — loaded AND
// decoded, then 0.3 s without requests. Changes no drawing, only when the first frame starts.
const watchImages = p => p.evaluateOnNewDocument(() => {
  const I = window.Image, all = window.__clipImgs = [];
  window.Image = function (...a) { const i = new I(...a); all.push(i); return i; }; window.Image.prototype = I.prototype;
});
async function settle(p) {
  await p.evaluate(async () => {
    await document.fonts.ready;
    const imgs = [...(window.__clipImgs || []), ...document.images];
    await Promise.all(imgs.map(i => (i.complete ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); }))
      .then(() => (i.naturalWidth ? i.decode().catch(() => 0) : 0))));
    await document.fonts.ready;
  });
  await p.waitForNetworkIdle({ idleTime: 300, timeout: 30000 }).catch(() => console.log('settle: network not idle after 30 s'));
}
export const isMain = url => !!process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === url;
const CHROME = () => process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function render(C) {
  const pageUrl = pathToFileURL(resolve(C.page)).href, K = w => C.tl === 'page' ? w / 1080 : 1;
  if (process.argv[2] === '--shots') {
    const [, , , dir, w, ...ts] = process.argv; mkdirSync(dir, { recursive: true });
    const b = await puppeteer.launch({ executablePath: CHROME(), headless: true, args: ['--allow-file-access-from-files'] });
    const p = await b.newPage(); await watchImages(p); await p.goto(pageUrl, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 120000 }); await settle(p);
    for (const t of ts) { const { url } = await p.evaluate(o => window.shot(o), { t: +t, w: +w }); writeFileSync(`${dir}/t_${t}.png`, Buffer.from(url.split(',')[1], 'base64')); }
    await b.close(); process.exit(0);
  }
  const TLO = process.argv.includes('--timeline-only');
  const [outDir = `out/${C.clip}/draft`, W = '540', FPSs = '30'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const FPS = +FPSs, OW = +W, OH = Math.round(OW * 16 / 9), FF = process.env.FFMPEG || 'ffmpeg';
  const MUSIC = process.env.MUSIC || C.music || `out/${C.clip}/sound/music_ref.wav`;
  mkdirSync(outDir, { recursive: true });
  const t0 = Date.now(), linux = process.platform === 'linux';
  const b = await puppeteer.launch({ executablePath: CHROME(), headless: true, protocolTimeout: 600000,
    args: ['--allow-file-access-from-files', '--disable-web-security', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
  const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
  p.on('console', m => { if (m.type() === 'error' || /FAIL/.test(m.text())) console.log('[page]', m.text().slice(0, 300)); });
  p.on('pageerror', e => console.log('[err]', e.message));
  await watchImages(p);
  await p.goto(pageUrl, { waitUntil: 'load' });
  await p.waitForFunction('window.ready', { timeout: 120000 });
  if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
  await settle(p);
  const END = await p.evaluate(C.end), MAXS = +process.env.MAX_SECONDS || 0;
  const S0 = Math.round((+process.env.START_SECONDS || 0) * FPS);
  const N = Math.round((MAXS > 0 ? Math.min(MAXS, END - S0 / FPS) : END - S0 / FPS) * FPS), DUR = N / FPS;
  console.log(`page ready in ${Date.now() - t0} ms; ${N} frames, ${DUR.toFixed(3)} s (end ${END})`);
  const tl = tlRecorder(FPS);
  if (TLO) {
    for (let i = 0; i < N; i++) { await tl.begin(p, K(270)); await p.evaluate(T => window.frame(T, 270), (S0 + i) / FPS); await tl.take(p); }
    tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()'));
    await b.close(); console.log(`timeline.json: ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(0);
  }
  const silent = `${outDir}/draft_silent.mp4`;
  const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-frames:v', String(N), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t1 = Date.now();
  for (let i = 0; i < N; i++) {
    await tl.begin(p, K(OW));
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
  spawnSync(FF, ['-y', '-v', 'error', '-i', silent, '-vf', `fps=2,scale=160:-1,tile=${C.sheet || '8x4'}:padding=3`, '-frames:v', '1', `${outDir}/sheet.jpg`], { stdio: 'inherit' });
  console.log('done');
}
