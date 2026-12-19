// tools/arena/jungle1_walk_check.mjs — long_jungle_1 stage 3 check «НИКТО НЕ СКВОЗЬ ОБЪЕКТЫ»: every hero every 0.1 s of the scene (alive, visible, on the ground —
//   not in the air, not flying, not hidden, not swimming) must stand on a passable cell of the walk grid (JMOVE). Reports the time spans per hero where it stands
//   inside a blocked cell (a trunk, a rock, the temple body, deep water) + the speed check (no one faster than 1.6× the run speed because a route got longer).
//   node tools/arena/jungle1_walk_check.mjs [from] [to]   → prints «OK» or «КРАСНОЕ — …» lines
import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const pp = createRequire(resolve('package.json'))('puppeteer-core'); const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const [from = 0, to = 1e9] = process.argv.slice(2).map(Number);
const r = await p.evaluate(({ from, to, base }) => { const JM = JMOVE; if (base) window.JMOVE = null; const P = JUNG.P(), IDS = Object.keys(P.TRACK), bad = {}, fast = {}, END = Math.min(to, P.END || 520);
  for (const id of IDS) { let run = null, prev = null; const out = (JUNG.outAt ? JUNG.outAt(id) : 1e9);
    for (let s = from; s <= END; s += .1) { const q = JUNG.pos(id, s); const ok = s >= out || q.hide || q.swim || (q.air || 0) > 20 || (q.fly || 0) > 5 || q.ped || (q.alpha ?? 1) < .5 || !JM.ground(q.x, q.y).blocked;
      if (!ok) { if (!run) run = [s, s, Math.round(q.x), Math.round(q.y)]; else run[1] = s; } else if (run) { (bad[id] = bad[id] || []).push(run); run = null; }
      if (prev && s < out && !q.hide) { const v = Math.hypot(q.x - prev.x, q.y - prev.y) / .1; if (v > 1400 && v < 4000 && !(q.air > 20) && !q.fly) { window.JMOVE = null; const o0 = JUNG.pos(id, s - .1), o1 = JUNG.pos(id, s); window.JMOVE = JM; const v0 = Math.hypot(o1.x - o0.x, o1.y - o0.y) / .1; if (base || v > v0 * 1.25) (fast[id] = fast[id] || []).push([+s.toFixed(1), Math.round(v)]); } } prev = q; }
    if (run) (bad[id] = bad[id] || []).push(run); }
  window.JMOVE = JM; return { bad, fast }; }, { from, to, base: !!process.env.BASE });
const nb = Object.values(r.bad).reduce((a, L) => a + L.length, 0), nf = Object.values(r.fast).reduce((a, L) => a + L.length, 0);
console.log(nb ? `СКВОЗЬ ОБЪЕКТЫ: КРАСНОЕ — ${nb} отрезков` : 'СКВОЗЬ ОБЪЕКТЫ: OK');
for (const [id, L] of Object.entries(r.bad)) console.log('  ', id, L.map(([a, b2, x, y]) => `${a.toFixed(1)}–${b2.toFixed(1)} (${x},${y})`).join('  '));
console.log(nf ? `СКОРОСТЬ: КРАСНОЕ — ${nf} кадров быстрее 1400 px/с и быстрее старого движка` : 'СКОРОСТЬ: OK');
for (const [id, L] of Object.entries(r.fast)) console.log('  ', id, L.slice(0, 8).map(([s, v]) => `${s}:${v}`).join(' '), L.length > 8 ? `… +${L.length - 8}` : '');
await b.close();
