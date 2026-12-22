// d2/mj_render.mjs — space_moon_jump_1: the map-C renderer d2/cg_render.mjs on the page d2/mj.html (cloud: node d2/mj_render.mjs <outDir> <w> <fps>,
// chunks by START_SECONDS / MAX_SECONDS). Local extras:
//   node d2/mj_render.mjs <outDir> 540 30 --timeline-only   → <outDir>/timeline.json only (frames drawn at 270 px, no video)
//   node d2/mj_render.mjs --shots <dir> <width> t…           → <dir>/t_<t>.png (tools/faces_sheet.mjs --shots)
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const TLO = process.argv.includes('--timeline-only'), SHOTS = process.argv[2] === '--shots';
if (!TLO && !SHOTS) { process.env.CG_PAGE = 'd2/mj.html'; await import('./cg_render.mjs'); }
else {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto(pathToFileURL(resolve('d2/mj.html')).href, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 120000 });
  if (SHOTS) { const [, , , dir, w, ...ts] = process.argv; mkdirSync(dir, { recursive: true });
    for (const t of ts) { const { url } = await p.evaluate(o => window.shot(o), { t: +t }); writeFileSync(`${dir}/t_${t}.png`, Buffer.from(url.split(',')[1], 'base64')); } }
  else { const { tlRecorder } = await import('./tl_rec.mjs'); const [outDir, , FPSs = '30'] = process.argv.slice(2).filter(a => !a.startsWith('--')), FPS = +FPSs; mkdirSync(outDir, { recursive: true });
    const END = await p.evaluate('MJ.END'), N = Math.round(END * FPS), tl = tlRecorder(FPS), t0 = Date.now();
    for (let i = 0; i < N; i++) { await tl.begin(p, 1); await p.evaluate(T => window.frame(T, 270), i / FPS); await tl.take(p); }
    tl.write(`${outDir}/timeline.json`, await p.evaluate('TL.meta()')); console.log(`timeline.json: ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`); }
  await b.close();
}
