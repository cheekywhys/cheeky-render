// tools/arena/maze1_camera_check.mjs — long_maze_1, the maze + the flood (tools/arena/maze1.html):
//  1 wide shots (tag 'wide', zoom ≤ 1.6) ≤ 3 s   2 a solo walk shot (tag ends with 'walk' / 'run', one hero) ≤ 6 s
//  3 on each maze event (pick, hit, bolas, stab, snatch, block, artifact, exit, death, toss, build) the hero ≥ 12 % of the frame height (0.2 s after; exit / death 0.3 s before: then the ball is gone)
//  4 text (titles, KEYS LEFT, minimap) not on faces, every 0.5 s   5 the flood: the zoom ≤ 1.6 at most 3 s
// usage: node tools/arena/maze1_camera_check.mjs → OK / КРАСНОЕ lines, out/long_maze_1/maze_camera_check.json
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
globalThis.window = globalThis;
const load = f => (0, eval)(readFileSync(f, 'utf8'));
load('tools/arena/data/maze1_sim.js'); load('tools/arena/maze1_plans.js'); load('tools/arena/maze1_model.js');
const KINDS = new Set(['pick', 'hit', 'bolas', 'stab', 'snatch', 'block', 'artifact', 'exit', 'death', 'toss', 'build']);
const EVS = window.MZM.SIM.EV.filter(e => KINDS.has(e.type) && e.who).map(e => ({ t: e.t, type: e.type, who: e.who }));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/maze1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const R = await p.evaluate(EVS => { const res = {};
  const SH = MAZE1.SH.map(s => ({ t0: s.t0, t1: s.t1, tag: s.tag }));
  res.wide = SH.filter(s => /wide/.test(s.tag)).map(s => ({ tag: s.tag, d: +(Math.min(s.t1, 240) - Math.max(0, s.t0)).toFixed(2) }));
  res.solo = SH.filter(s => /(walk|run)$/.test(s.tag)).map(s => ({ tag: s.tag, t0: s.t0, d: +(s.t1 - s.t0).toFixed(2) }));
  res.size = []; for (const e of EVS) { const r = window.shot({ t: e.t + (e.type === 'exit' || e.type === 'death' ? -.3 : .2), w: 1920, noImg: true }), f = r.faces.find(q => q.id === e.who); const v = f ? +(2 * f.r / 1080 * 100).toFixed(1) : null; if (v == null || v < 12) res.size.push(`${e.type} ${e.who}@${e.t.toFixed(1)} ${v}`); }
  res.n = EVS.length;
  const hit = (q, f, k = .8) => { const cx = Math.max(q.x0, Math.min(f.x, q.x1)), cy = Math.max(q.y0, Math.min(f.y, q.y1)); return Math.hypot(cx - f.x, cy - f.y) < f.r * k; };
  const txt = []; let fw = 0;
  for (let t = 0; t <= 270; t += .5) { const r = window.shot({ t, w: 1920, noImg: true }); for (const q of r.text || []) for (const f of r.faces) if (hit(q, f)) txt.push(`${t.toFixed(1)} ${q.kind} on ${f.id}`); if (t >= 240 && r.cam.z <= 1.6) fw += .5; }
  res.text = { n: txt.length, ex: txt.slice(0, 10), all: txt }; res.floodWide = fw; return res; }, EVS);
await b.close(); writeFileSync('out/long_maze_1/maze_camera_check.json', JSON.stringify(R, null, 1));
const L = (ok, s) => console.log((ok ? 'OK       ' : 'КРАСНОЕ  ') + s);
const wb = R.wide.filter(w => w.d > 3); L(!wb.length, `1 общие планы лабиринта ≤3 с: ${R.wide.map(w => w.d).join(', ')} ${wb.map(w => w.tag).join(' ')}`);
const sb = R.solo.filter(w => w.d > 6); L(!sb.length, `2 соло-проход ≤6 с: ${R.solo.length} планов, самый длинный ${Math.max(0, ...R.solo.map(w => w.d))} с ${sb.map(w => `${w.tag}@${w.t0} ${w.d}`).join('; ')}`);
L(!R.size.length, `3 герой ≥12 % на событиях: ${R.n - R.size.length}/${R.n} ${R.size.join('; ')}`);
L(!R.text.n, `4 надписи не на лицах: ${R.text.n} ${R.text.ex.join('; ')}`);
L(R.floodWide <= 3, `5 потоп: общий план ${R.floodWide} с (≤3)`);
