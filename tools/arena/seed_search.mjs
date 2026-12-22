// tools/arena/seed_search.mjs — run the round physics for many seeds, rank by score (steering + penalties), write the table.
// «takeover off» = how far each staged ball still was from its stage path at t0 (px; the stage blend pulls it in — owner: ≤ 60 or hidden).
//   node tools/arena/seed_search.mjs tools/arena/rounds/test1.json [--from 1] [--n 50] [--out out/arena_test_1/seeds.txt]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { loadRound, simulate } from './physics.mjs';
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const { cfg, ST } = await loadRound(a[0]);
const from = +arg('--from', 1), n = +arg('--n', 50), out = arg('--out', `${cfg.outDir || 'out/arena_' + cfg.name}/seeds.txt`);
const rows = [], t0 = performance.now();
for (let s = from; s < from + n; s++) {
  const r = simulate(cfg, ST, { seed: s, record: false });
  const ex = Object.fromEntries(r.exits.map(e => [e.id, e.t]));
  rows.push({ s, score: r.score, steer: r.steer, pen: r.penalty, saves: r.saves.length, unpl: r.unplanned.join(' '),
    ex: (cfg.exits || []).map(e => `${e.id} ${ex[e.id] != null ? ex[e.id].toFixed(1) : '—'}`).join(', '), stageCost: ST.list.flatMap(S => S.balls).map(id => `${id}:${r.perBall[id]}`).join(' '),
    offs: r.events.filter(e => e.type === 'stage'), maxOff: Math.max(0, ...r.events.filter(e => e.type === 'stage').map(e => e.off)) });
}
rows.sort((p, q) => p.score - q.score);
const txt = [`${n} seeds in ${((performance.now() - t0) / 1000).toFixed(1)} s; score = steering (∫|a|dt) + penalties (unplanned exit 20000, late exit 4000/s, missing 30000); save = 3000`,
  ...rows.map(r => `seed ${String(r.s).padStart(3)}  score ${String(r.score).padStart(7)}  steer ${String(r.steer).padStart(6)}  pen ${String(r.pen).padStart(6)}  saves ${r.saves}  | ${r.ex} | unplanned: ${r.unpl || '—'} | takeover off max ${r.maxOff} (${r.offs.map(e => e.id + ' ' + e.off).join(', ')}) | stage balls ${r.stageCost}`)].join('\n');
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, txt); console.log(txt.split('\n').slice(0, 16).join('\n'));
