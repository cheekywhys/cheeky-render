// tools/arena/trap_check.mjs — «ЧЕСТНОСТЬ ЛОВУШЕК» (LONG_RULES, решение владельца 09.12): по positions.json КАЖДЫЙ кадр — если живой шарик
// касается зоны ловушки и в течение 0,1 с не начинает выбывать от неё — КРАСНОЕ (время, страна, ловушка). И наоборот: выбывание «от ловушки»
// без касания — тоже КРАСНОЕ (смерть по сценарию).
//   node tools/arena/trap_check.mjs <positions.json> [--selftest]
// Формат (общий, пишет движок; первый — лабиринт, tools/arena/maze_freeze.mjs):
//   { fps, t0, r, balls: { ID: [[x, y, mode, …], …] }, traps: [{ name, kind: 'rect', x0, y0, x1, y1 }], deaths: [{ t, who, by }] }
//   mode: 0 run, 1 knock, 2 dizzy, 3 door, 4 dead, 5 out (живой = 0…2).
// --selftest: добавляет ложную ловушку поперёк самого людного коридора — проверка обязана дать КРАСНОЕ (иначе скрипт не годится).
import { readFileSync } from 'node:fs';
const [file] = process.argv.slice(2).filter(a => !a.startsWith('--')), SELF = process.argv.includes('--selftest');
const P = JSON.parse(readFileSync(file, 'utf8')), R = P.r, dt = 1 / P.fps, T = f => +(P.t0 + f * dt).toFixed(2);
const traps = [...P.traps];
if (SELF) { // the busiest 40×40 square of the map → a fake trap
  const H = new Map(); for (const a of Object.values(P.balls)) a.forEach(([x, y, m]) => { if (m > 2) return; const k = `${Math.floor(x / 40)},${Math.floor(y / 40)}`; H.set(k, (H.get(k) || 0) + 1); });
  const [k] = [...H].sort((a, b) => b[1] - a[1])[0], [i, j] = k.split(',').map(Number); traps.push({ name: 'FAKE (selftest)', kind: 'rect', x0: i * 40, y0: j * 40, x1: i * 40 + 40, y1: j * 40 + 40 }); }
const touch = (x, y, z) => { const nx = Math.max(z.x0, Math.min(z.x1, x)), ny = Math.max(z.y0, Math.min(z.y1, y)); return Math.hypot(x - nx, y - ny) < R; };
const red = [];
for (const [id, a] of Object.entries(P.balls)) for (const z of traps) {
  let f = 0; while (f < a.length) { const [x, y, m] = a[f]; if (m <= 2 && touch(x, y, z)) {
      const d = (P.deaths || []).find(e => e.who === id && Math.abs(e.t - T(f)) <= .1 + 1e-6 && (!e.by || z.name.startsWith(e.by)));
      if (!d) { let g = f; while (g < a.length && a[g][2] <= 2 && touch(a[g][0], a[g][1], z)) g++; red.push(`${T(f)}–${T(g - 1)} с ${id} касается «${z.name}» и не выбывает`); f = g; continue; } }
    f++; } }
for (const d of P.deaths || []) { const a = P.balls[d.who], f = Math.round((d.t - P.t0) * P.fps), z = traps.find(q => !d.by || q.name.startsWith(d.by));
  const ok = z && [f - 1, f, f + 1].some(g => a[g] && touch(a[g][0], a[g][1], z)); if (!ok) red.push(`${d.t.toFixed(2)} с ${d.who} выбыл «${d.by}» без касания ловушки`); }
const n = Object.values(P.balls).reduce((s, a) => s + a.length, 0);
console.log(`ЧЕСТНОСТЬ ЛОВУШЕК: ${red.length ? 'КРАСНОЕ — ' + red.length : 'OK'} (${traps.length} ловушк., ${Object.keys(P.balls).length} шариков, ${n} шарико-кадров, смертей ${(P.deaths || []).length})`);
red.slice(0, 20).forEach(s => console.log('  ' + s));
process.exitCode = SELF ? (red.length ? 0 : 1) : (red.length ? 1 : 0);
