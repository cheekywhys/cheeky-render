// tools/arena/squid_g1_safe_check.mjs — the finishers behind the line (long_squid_g1_fix1 p.1), on positions.json:
//   node tools/arena/squid_g1_safe_check.mjs [positions.json]
// 1 PLACES: the 36 final places — neighbours ≥ 48 px (overlap ≤ 20 % of the diameter), none on the doll (head / dress / legs) or the bottom-left tower,
//   inside the field (ball 210..1036 in y, ≥ 4 px from the frame's left edge), spread over the zone (top / left / under / right counts).
// 2 THROUGH: a moving ball (a runner to its place or a walker at the line) closer than 48 px to a SITTING finisher — each such pass, how long.
import { readFileSync } from 'node:fs';
const P = JSON.parse(readFileSync(process.argv[2] || 'out/long_squid_g1/positions.json', 'utf8')), F = P.frames, ids = P.ids, fps = P.fps;
const DOLL = [[141, 319, 258, 430], [148, 312, 430, 622], [178, 282, 622, 748]], TOWER = [0, 152, 852, 1080];
const hit = (x, y, [a, b, c, d], m = 0) => Math.hypot(x - Math.max(a, Math.min(x, b)), y - Math.max(c, Math.min(y, d))) < 30 + m;
const ARR = {}; for (const e of P.events) if (e.type === 'arrive') ARR[e.id] = e.t;
const last = F[F.length - 1], S = ids.map((id, i) => ({ id, x: last[i][0], y: last[i][1], st: last[i][2] })).filter(q => q.st === 3);
let md = 1e9, mp = ''; for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { const d = Math.hypot(S[a].x - S[b].x, S[a].y - S[b].y); if (d < md) { md = d; mp = `${S[a].id}/${S[b].id}`; } }
const onDoll = S.filter(q => DOLL.some(r => hit(q.x, q.y, r))).map(q => q.id), onTower = S.filter(q => hit(q.x, q.y, TOWER)).map(q => q.id);
const out = S.filter(q => q.x < 34 || q.y < 240 || q.y > 1006).map(q => q.id);
const zone = { 'слева от куклы': S.filter(q => q.x < 141).length, 'под куклой': S.filter(q => q.x >= 141 && q.y > 748).length, 'справа от куклы': S.filter(q => q.x > 319 && q.y <= 748).length };
const bad = []; const line = (ok, s) => { console.log(`  ${ok ? 'OK     ' : 'КРАСНОЕ'} ${s}`); if (!ok) bad.push(s); };
line(S.length === 36 && md >= 48 - 1e-6 && !onDoll.length && !onTower.length && !out.length,
  `мест ${S.length}; мин. расстояние соседей ${md.toFixed(1)} px (${mp}, ≥ 48 = перекрытие ≤ 20 %); на кукле ${onDoll.join(' ') || 'нет'}; на вышке ${onTower.join(' ') || 'нет'}; у края / вне поля ${out.join(' ') || 'нет'}; ${Object.entries(zone).map(([k, n]) => k + ' ' + n).join(', ')}`);
// 2
const open = {}, passes = [];
for (let f = 0; f < F.length; f += 2) { const t = f / fps, Fr = F[f];
  const sit = [], mov = []; ids.forEach((id, i) => { const q = Fr[i]; if (q[2] === 3 && ARR[id] != null && t >= ARR[id]) sit.push(i); else if (q[2] === 0 || q[2] === 3) mov.push(i); });
  const now = new Set();
  for (const a of mov) for (const b of sit) { if (Math.hypot(Fr[a][0] - Fr[b][0], Fr[a][1] - Fr[b][1]) < 48) { const k = `${ids[a]}>${ids[b]}`; now.add(k); if (open[k] == null) open[k] = t; } }
  for (const k of Object.keys(open)) if (!now.has(k)) { passes.push({ k, a: open[k], b: t }); delete open[k]; } }
for (const k of Object.keys(open)) passes.push({ k, a: open[k], b: F.length / fps });
const real = passes.filter(p => p.b - p.a >= .1);
line(!real.length, `проходов «сквозь» сидящих (ближе 48 px, ≥ 0,1 с): ${real.length}${real.length ? ' — ' + real.slice(0, 12).map(p => `${p.k} ${p.a.toFixed(1)} (${(p.b - p.a).toFixed(2)} с)`).join(', ') : ''}`);
console.log(`SQUID_G1_SAFE: ${bad.length ? 'КРАСНОЕ — ' + bad.length : 'OK'}`); if (bad.length) process.exit(1);
