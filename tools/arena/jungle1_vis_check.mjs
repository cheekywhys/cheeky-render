// tools/arena/jungle1_vis_check.mjs — long_jungle_1 fix1 (owner 19.12): «ВИДИМОСТЬ В СХВАТКЕ» — a hero in a fight / an ult / taking damage / speaking is seen ≥ 85 %
//   through the tree crowns. The island measures, for every drawn ball, the mean crown cover left over its disc after the cut (window.JVIS, jungle_island.js);
//   engaged = a hit on it (−0.5…+0.8 s), its strike / ult (±0.6 s), its line (the whole take). Sampled every 0.25 s at 960 px.
//   node tools/arena/jungle1_vis_check.mjs [from] [to] → «ВИДИМОСТЬ: OK (min …)» / «КРАСНОЕ — …» (exit 1)
import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [A0 = '0', B0 = '9999'] = process.argv.slice(2), MIN = .85, STEP = .25;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 3600000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const R = await p.evaluate((a0, b0, step, min) => { const P = JUNG.P(), V = s => JUNG.V(s), W = [];
  for (const [id, s] of P.HIT) W.push([id, V(s) - .5, V(s) + .8, 'hit']); for (const [s, id] of P.STRIKE || []) W.push([id, V(s) - .6, V(s) + .6, 'strike']);
  for (const l of JUNG.LINES) if (l.who !== 'EARTH') W.push([l.who, l.v, l.e, 'line']);
  const ts = new Set(); for (const [, a, z] of W) for (let t = Math.ceil(Math.max(a, a0) / step) * step; t <= Math.min(z, b0); t += step) ts.add(+t.toFixed(2));
  const bad = [], c = document.createElement('canvas'); let n = 0, worst = 1;
  for (const t of [...ts].sort((x, y) => x - y)) { if (JUNG.cutAt(t)) continue; const eng = new Set(W.filter(([, a, z]) => t >= a && t <= z).map(q => q[0])); window.JVIS = []; window.shot({ t, w: 960 });
    const vis = {}; for (const q of window.JVIS) vis[q.id] = Math.min(vis[q.id] ?? 1, q.vis); window.JVIS = null;
    for (const id of eng) { if (vis[id] == null) continue; n++; worst = Math.min(worst, vis[id]); if (vis[id] < min) bad.push([t, id, vis[id]]); } }
  return { n, worst, bad }; }, +A0, +B0, STEP, MIN);
await b.close();
const tc = v => { const m = Math.floor(v / 60); return `${m}:${(v - m * 60).toFixed(2).padStart(5, '0')}`; };
if (!R.bad.length) { console.log(`ВИДИМОСТЬ В СХВАТКЕ: OK (${R.n} проверок, минимум ${(R.worst * 100).toFixed(0)} %)`); process.exit(0); }
console.log(`ВИДИМОСТЬ В СХВАТКЕ: КРАСНОЕ — ${R.bad.length} из ${R.n}: ${R.bad.slice(0, 30).map(([t, id, v]) => `${id} ${tc(t)} ${(v * 100).toFixed(0)} %`).join('; ')}`); process.exit(1);
