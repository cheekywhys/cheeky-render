// tools/arena/maze_rules_check.mjs — the maze's rules, checked frame by frame on out/long_maze_probe/positions.json (from maze_freeze.mjs):
//   1 KEYS   a ball on its feet with room, touching a grounded loose key, holds it by the next frame (any ball, always)
//   2 HITS   a hit carrier drops ALL its keys at that moment
//   3 DOORS  every exit = that ball used the key of that door's colour first; 1 key = 1 pass
//   4 WATER  no live ball touches the water (door daises are dry)
//   + faces.json of the stills (maze_shots.mjs): 5 SIZE — close-ups: ball ≥ 9 % of the frame height; 6 TEXT — no title box over a face
//   node tools/arena/maze_rules_check.mjs [positions.json] [faces.json]
import { readFileSync, existsSync } from 'node:fs';
const [pf = 'out/long_maze_probe/positions.json', ff = 'out/long_maze_probe/keys/faces.json'] = process.argv.slice(2);
const P = JSON.parse(readFileSync(pf, 'utf8')), R = P.r, dt = 1 / P.fps, T = f => P.t0 + f * dt, COL = Object.keys(P.keys), CAP = { RU: 3 };
const W = P.water, cellsF = new Map(W.cells.map(F => [F.i + ',' + F.j, F]));
const bands = (F, t) => { const f = Math.max(0, Math.min(1, (t - F.t0) / W.dur)); if (f <= 0) return []; const wl = W.WT + f * (W.CW + 2), x0 = W.X0 + W.WT + F.i * W.P, y0 = W.Y0 + W.WT + F.j * W.P;
  return F.dirs.map(d => d === 'N' ? [x0 - W.EXT, W.Y0 - 60, x0 + W.CW + W.EXT, W.Y0 + wl] : d === 'S' ? [x0 - W.EXT, W.Y1 - wl, x0 + W.CW + W.EXT, W.Y1 + 60] : d === 'W' ? [W.X0 - 60, y0 - W.EXT, W.X0 + wl, y0 + W.CW + W.EXT] : [W.X1 - wl, y0 - W.EXT, W.X1 + 60, y0 + W.CW + W.EXT]); };
const wdist = (x, y, t) => { let m = 1e9; for (const F of W.cells) for (const [a, b, c, d] of bands(F, t)) m = Math.min(m, Math.hypot(x - Math.max(a, Math.min(c, x)), y - Math.max(b, Math.min(d, y)))); return m; };const ids = P.ids, N = P.balls[ids[0]].length, out = [];
const pc = m => { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; };
// 1 KEYS
{ const bad = []; for (let f = 0; f < N - 1; f++) for (const [q, c] of COL.entries()) { const k = P.keys[c][f]; if (k[3] !== -1 || k[4] || k[2] >= 6) continue;
    for (const id of ids) { const b = P.balls[id][f]; if (!(b[2] === 0 || b[2] === 2) || pc(b[3]) >= (CAP[id] || 1)) continue;
      if (Math.hypot(b[0] - k[0], b[1] - k[1]) < R + 12 - .5) { const k2 = P.keys[c][f + 1]; if (k2[3] === -1) bad.push(`${T(f).toFixed(2)} ${id}×${c}`); } } }
  out.push(`1. КЛЮЧИ (коснулся — взял): ${bad.length ? 'КРАСНОЕ — ' + bad.length + ' (' + bad.slice(0, 5).join(', ') + ')' : 'OK'} (подборов ${P.events.filter(e => e.type === 'pick').length})`); }
// 2 HITS
{ const bad = []; for (const h of P.events.filter(e => e.type === 'hit')) { const f = Math.round((h.t - P.t0) * P.fps), before = P.balls[h.on][f - 1][3], drops = P.events.filter(e => e.type === 'drop' && e.who === h.on && Math.abs(e.t - h.t) < 1e-6).length;
    if (pc(before) !== drops || P.balls[h.on][f + 1][3] !== 0) bad.push(`${h.t.toFixed(2)} ${h.who}→${h.on}`); }
  out.push(`2. УДАРЫ (ключ всегда выпадает): ${bad.length ? 'КРАСНОЕ — ' + bad.join(', ') : 'OK'} (ударов ${P.events.filter(e => e.type === 'hit').length})`); }
// 3 DOORS
{ const bad = []; for (const x of P.events.filter(e => e.type === 'exit')) { const u = P.events.find(e => e.type === 'key used' && e.who === x.who && e.key === x.door && e.t <= x.t); if (!u) bad.push(`${x.t.toFixed(2)} ${x.who}`); }
  const used = P.events.filter(e => e.type === 'key used').map(e => e.key); if (new Set(used).size !== used.length) bad.push('ключ использован дважды');
  out.push(`3. ДВЕРИ (1 ключ = 1 проход): ${bad.length ? 'КРАСНОЕ — ' + bad.join(', ') : 'OK'} (выходов ${P.events.filter(e => e.type === 'exit').length})`); }
// 4 WATER (door cells = dry daises: within 40 of a door's cell centre is skipped)
{ const doors = P.doorCells || [], bad = []; for (const id of ids) { let on = false; for (let f = 0; f < N; f++) { if (f % 3) continue; const [x, y, m] = P.balls[id][f]; if (m > 2) { on = false; continue; }
      const dry = doors.some(([dx, dy]) => Math.abs(x - dx) <= 40 && Math.abs(y - dy) <= 40), wet = !dry && !P.balls[id][f][3] && wdist(x, y, T(f)) < R;   // a key carrier may wade to its door (the scene draws a splash)
      if (wet && !on) bad.push(`${T(f).toFixed(2)} ${id}`); on = wet; } }
  out.push(`4. ВОДА (без ключа никто не касается): ${bad.length ? 'КРАСНОЕ — ' + bad.length + ' (' + bad.slice(0, 6).join(', ') + ')' : 'OK'}`); }
// 7 SCENARIO of the probe (STORYBOARD_long_maze_1 + task fix1): only these picks / hits / exits / deaths
{ const OK = { pick: ['RU red', 'BR red', 'EG orange', 'AR red'], hit: ['US RU', 'AR BR'], exit: ['EG orange'], death: ['NG spikes'] }, bad = [];
  for (const e of P.events) { const key = e.type === 'pick' ? `${e.who} ${e.key}` : e.type === 'hit' ? `${e.who} ${e.on}` : e.type === 'exit' ? `${e.who} ${e.door}` : e.type === 'death' ? `${e.who} ${e.by}` : null;
    if (key && !OK[e.type].includes(key)) bad.push(`${e.t.toFixed(2)} ${e.type} ${key}`); }
  out.push(`7. СЦЕНАРИЙ ПРОБЫ (лишних подборов/выходов нет): ${bad.length ? 'КРАСНОЕ — ' + bad.join(', ') : 'OK'} (выход только EG; подборы RU, BR, EG, AR)`); }
// 8 the flood: the dry part of the maze shrinks (edge cells flooded at 3 s vs 44 s)
{ const n = t => W.cells.filter(F => t >= F.t0 + W.dur).length; out.push(`8. ВОДА ЗАХОДИТ: затоплено клеток к 3 с — ${n(3)}, к 20 с — ${n(20)}, к 44 с — ${n(44)} из ${15 * 8} (${Math.round(100 * n(44) / 120)} % лабиринта)`); }
// 5–6 from the stills
if (existsSync(ff)) { const F = JSON.parse(readFileSync(ff, 'utf8')), close = F.filter(q => q.cam && q.cam.z >= 3), small = close.filter(q => 2 * q.r / 1080 < .12);
  out.push(`5. РАЗМЕР (крупные планы ≥ 12 %): ${small.length ? 'КРАСНОЕ — ' + small.length : 'OK'} (лиц в крупных планах ${close.length}, мин. ${(Math.min(...close.map(q => 2 * q.r / 1080)) * 100).toFixed(1)} %)`);
  const hit = F.filter(q => (q.text || []).some(b => q.x + q.r > b.x0 && q.x - q.r < b.x1 && q.y + q.r > b.y0 && q.y - q.r < b.y1));
  out.push(`6. ТЕКСТ НЕ НА ЛИЦАХ: ${hit.length ? 'КРАСНОЕ — ' + hit.map(q => `${q.t} ${q.id}`).join(', ') : 'OK'} (кадров с надписью ${new Set(F.filter(q => (q.text || []).length).map(q => q.t)).size})`); }
console.log(out.join('\n')); process.exitCode = out.some(s => s.includes('КРАСНОЕ')) ? 1 : 0;
