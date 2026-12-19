// tools/arena/jungle_gas_check.mjs — THE GAS IS HONEST (long_jungle_probe п.3): by positions.json (tools/arena/jungle_positions.mjs), frame by frame:
//   a ball inside the gas (outside the circle, by its own coordinates — not the page's flag) whose HP does not fall → RED (time, country);
//   the damage in the gas is the SAME for everyone (dps from the json, ±15 %) → else RED; HP at zero and not out within 0.1 s → RED;
//   HP that grows after the gas (poisoned) → RED, unless a scripted heal (json h.hit falls: GB's tea, 17.12); the gas rate is measured net of the scripted hits. Prints one line per check + ИТОГ; exit 1 on red.   node tools/arena/jungle_gas_check.mjs [positions.json]
import { readFileSync } from 'node:fs';
const P = JSON.parse(readFileSync(process.argv[2] || 'tools/arena/data/jungle_positions.json', 'utf8')), F = P.frames, dps = P.dps, red = [], seen = {};
// the rate is compared only away from the edge (±0.1 s from entering / leaving: a frame there is partly outside)
const steady = (i, id) => { for (let k = i - 3; k <= i + 3; k++) { const f = F[k]; if (!f || !ins(f, f.h[id])) return false; } return true; };
const ins = (f, h) => f.gas && Math.hypot(h.x - f.gas.x, h.y - f.gas.y) > f.gas.r;
for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i], ds = b.s - a.s; if (ds <= 1e-6) continue;
  for (const [id, h] of Object.entries(b.h)) { const h0 = a.h[id]; if (h.out || h0.out) continue; const gasIn = ins(a, h0) && ins(b, h);
    if (gasIn) { seen[id] = (seen[id] || 0) + ds; const dh = (h.hit ?? 0) - (h0.hit ?? 0), rate = (h0.hp - h.hp - dh) / ds; /* 17.12: scripted hits / heals (P.HIT, json h.hit) are not the gas */ if (h0.hp > 0 && !(rate > 0)) red.push(`${b.T.toFixed(2)} с ${id}: в газе, здоровье не падает (${h0.hp.toFixed(1)} → ${h.hp.toFixed(1)})`);
      else if (h0.hp > 0 && h.hp > 0 && steady(i, id) && Math.abs(rate - dps) > dps * .15) red.push(`${b.T.toFixed(2)} с ${id}: урон газа ${rate.toFixed(1)} %/с, у всех должен быть ${dps}`); }
    if (h.hp > h0.hp + 1e-6 && !((h.hit ?? 0) < (h0.hit ?? 0) - 1e-6)) red.push(`${b.T.toFixed(2)} с ${id}: здоровье растёт (${h0.hp.toFixed(1)} → ${h.hp.toFixed(1)})`); }
  for (const [id, h] of Object.entries(b.h)) if (h.hp <= 0 && !h.out) { const j = F.findIndex((f, k) => k >= i && f.h[id].out); if (j < 0 || F[j].T - b.T > .1 + 1e-9) red.push(`${b.T.toFixed(2)} с ${id}: здоровье 0, а не выбыл`); } }
const U = [...new Set(red)], who = Object.entries(seen).map(([id, s]) => `${id} ${s.toFixed(1)} с`).join(', ') || 'никто';
console.log(`ГАЗ ЧЕСТНЫЙ: ${U.length ? 'КРАСНОЕ' : 'OK'} — в газе побывали: ${who}; урон ${dps} %/с у всех${U.length ? `; где (${U.length}): ${U.slice(0, 6).join('; ')}` : ''}`);
process.exit(U.length ? 1 : 0);