// tools/arena/jungle4_crate_check.mjs — long_jungle_1 REWORK stage 4: «НЕ СКВОЗЬ ЯЩИКИ» + «НЕ СЛИПАЮТСЯ» for the air-drop (scene s 0–90, every 0.1 s):
//   1. a hero on the ground (air < 20, alive, visible) never stands inside a landed supply crate (box 90 px: |dx| < R + 45 and |dy| < 50) while the crate is drawn;
//   2. two heroes on the ground never closer than 95 px (the balls are 110 wide) for more than 0.4 s, outside a scripted strike (lunge) — lists the spans.
//   3. every hero lands (touch-down time) before his first strike / line after GO.
//   node tools/arena/jungle4_crate_check.mjs → «OK» / «КРАСНОЕ — …» lines
import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const pp = createRequire(resolve('package.json'))('puppeteer-core'); const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const r = await p.evaluate(() => { const P = JUNG.P(), IDS = JUNG.IDS, R = 55, out = { crate: [], close: {}, late: [] };
  const crates = P.FX.filter(F => F.y > 1000 && F.y < 1e6 && F.a > 25 && F.a < 32 && F.b > 60 && F.b < 90);   // the ground crates (landed → fade)
  const CR = P.MARKS.filter(M => M.pillar != null).map(M => ({ x: M.x, y: M.y, a: M.pillar, b: M.b + .6 }));   /* 18.12: the crates from the plan (drop №2 moved them by zones) */
  const strike = (id, s) => (P.CB ? P.CB.ATK : []).some(q => (q.a === id || q.t === id || (Array.isArray(q.t) && q.t.includes(id))) && s > q.s - 1 && s < q.s + .8);
  for (let s = 26.6; s <= 90; s += .1) { const L = IDS.filter(id => s < JUNG.outAt(id)).map(id => [id, JUNG.pos(id, s)]).filter(([, q]) => (q.air || 0) < 20 && !q.hide && !q.swim);
    for (const [id, q] of L) for (const [i, C] of CR.entries()) if (s >= C.a && s < C.b && Math.abs(q.x - C.x) < R + 45 && Math.abs(q.y - C.y) < 50) out.crate.push(`${id} в ящике ${i + 1} на ${s.toFixed(1)} с`);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a, qa] = L[i], [c, qc] = L[j]; if (Math.hypot(qa.x - qc.x, qa.y - qc.y) < 95 && !strike(a, s) && !strike(c, s)) (out.close[a + '-' + c] = out.close[a + '-' + c] || []).push(+s.toFixed(1)); } }
  for (const id of IDS) { const H = P.DROP.H[id], first = Math.min(...(P.CB ? P.CB.ATK : []).filter(q => q.a === id || q.t === id).map(q => q.s - .5), ...JUNG.LINES.filter(l => l.who === id && l.s > P.DROP.GO).map(l => l.s)); if (H.tl > first) out.late.push(`${id}: приземлился ${H.tl.toFixed(2)}, первое действие ${first.toFixed(2)}`); }
  out.land = IDS.map(id => `${id} ${P.DROP.H[id].tl.toFixed(2)}`).join(', ');
  return out; });
const close = Object.entries(r.close).map(([k, T]) => { const sp = []; for (const t of T) { const l = sp[sp.length - 1]; if (l && t - l[1] < .15) l[1] = t; else sp.push([t, t]); } return [k, sp.filter(([a, b]) => b - a >= .4)]; }).filter(([, sp]) => sp.length);
console.log(r.crate.length ? `НЕ СКВОЗЬ ЯЩИКИ: КРАСНОЕ — ${r.crate.length} (${[...new Set(r.crate.map(x => x.split(' на ')[0]))].join('; ')}; первое ${r.crate[0]})` : 'НЕ СКВОЗЬ ЯЩИКИ: OK');
console.log(close.length ? `НЕ СЛИПАЮТСЯ: КРАСНОЕ — ${close.map(([k, sp]) => `${k} ${sp.map(([a, b]) => a + '–' + b).join(',')}`).join('; ')}` : 'НЕ СЛИПАЮТСЯ: OK');
console.log(r.late.length ? `ПРИЗЕМЛЕНИЕ ДО ДЕЙСТВИЯ: КРАСНОЕ — ${r.late.join('; ')}` : 'ПРИЗЕМЛЕНИЕ ДО ДЕЙСТВИЯ: OK');
console.log('приземления (с):', r.land); await b.close();
