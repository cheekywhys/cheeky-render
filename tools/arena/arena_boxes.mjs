// tools/arena/arena_boxes.mjs — рамка ГРУППЫ арены для tools/must_see_check.mjs (scripts_checks_1, п.1: «для арены — из positions»).
//   node tools/arena/arena_boxes.mjs <round.json> <out_boxes.json> [--fps 60] [--must-see out_must_see.json]
// Каждый кадр: экранная рамка (1920×1080) шариков в игре (не падающих / не лопнувших) — как tools/arena/camera_check.mjs (SCENE.camDbg).
// Кадр без рамки (меньше 2 шариков в игре: победа), общие планы (тег 'wide') и смены раундов — не судятся: --must-see пишет
// готовый must_see.json с этими окнами в except (группа ≥ 40 % большей стороной зоны 1536×1080 без табло, как в camera_check).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const a = process.argv.slice(2), opt = k => a.includes(k) ? a[a.indexOf(k) + 1] : null, fps = +(opt('--fps') || 60);
const cfg = JSON.parse(readFileSync(a[0], 'utf8')), pos = JSON.parse(readFileSync(join(cfg.outDir, 'positions.json'), 'utf8'));
const ROUND = [[206.2, 212.6], [331.0, 338.6], [428.2, 435.8], [492.6, 499.6]];   // смены раундов: всё кольцо нарочно (camera_check)
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[page error]', e.message));
await p.goto(pathToFileURL(resolve(cfg.page || 'tools/arena/arena.html')).href); await p.waitForFunction('window.ready');
await p.evaluate((c, q) => window.setData(c, q), cfg, pos);
const R = await p.evaluate((dur, fps) => { const o = []; for (let i = 0; i < Math.round(dur * fps); i++) { const d = window.SCENE.camDbg(i / fps); o.push([d.box, d.tag, d.n]); } return o; }, cfg.dur, fps);
await b.close();
const boxes = R.map(([bx, , n]) => bx && n >= 1 ? [[...bx, 'group']] : []);
writeFileSync(a[1], JSON.stringify({ fps, frames: R.length, boxes }));
console.log(`рамки группы: ${R.length} кадр. → ${a[1]}`);
if (opt('--must-see')) {
  const skip = R.map(([bx, tag, n], i) => !bx || n < 2 || tag === 'wide' || ROUND.some(([x, y]) => i / fps >= x && i / fps < y));
  const ex = []; skip.forEach((s, i) => { if (!s) return; const L = ex[ex.length - 1]; if (L && Math.abs(L[1] - i / fps) < 1e-6) L[1] = +((i + 1) / fps).toFixed(4); else ex.push([+(i / fps).toFixed(4), +((i + 1) / fps).toFixed(4)]); });
  const ms = { defaults: { margin: .05, maxOcc: .2, minSize: .06 }, items: [
    { id: 'group', name: 'группа в игре ≥ 40 % (большая сторона, зона без табло)', from: 0, to: cfg.dur, minSize: .40, size: 'larger', frame: [0, 0, 1536, 1080], inFrame: false, maxOcc: null, skipEffects: false, tol: 1 / fps, except: ex } ] };
  writeFileSync(opt('--must-see'), JSON.stringify(ms, null, 1));
  console.log(`must_see: ${opt('--must-see')} (не судится окон: ${ex.length})`);
}
