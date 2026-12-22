// tools/arena/squid_crowd_check.mjs — how far the crowd really walks (task long_squid_probe_fix1 §1), on positions.json:
//   node tools/arena/squid_crowd_check.mjs [positions.json]
// Path = start line x 1400 → finish x 420 (980 px). Leaders = the 5 most advanced alive balls (mean), laggards = the 5 last (mean).
// Also: overtakes (pairs whose order along the path flipped 0 s → 45 s), the smallest distance between two alive centres (no overlap < 60),
// green time with walking, speed spread.
import { readFileSync } from 'node:fs';
const P = JSON.parse(readFileSync(process.argv[2] || 'out/long_squid_probe/positions.json', 'utf8'));
const pct = x => (1400 - x) / 980 * 100, F = t => P.frames[Math.min(P.frames.length - 1, Math.round(t * P.fps))];
const rows = [];
for (const t of [0, 10, 20, 30, 45]) { const xs = F(t).filter(q => q[2] === 0).map(q => q[0]).sort((a, b) => a - b), n = xs.length;
  const lead = xs.slice(0, 5).reduce((a, b) => a + b, 0) / 5, lag = xs.slice(n - 5).reduce((a, b) => a + b, 0) / 5;
  rows.push(`${String(t).padStart(2)} с: лидеры x ${lead.toFixed(0)} (${pct(lead).toFixed(0)} %), отстающие x ${lag.toFixed(0)} (${pct(lag).toFixed(0)} %), разброс ${(lag - lead).toFixed(0)} px, живых ${n}`); }
const a = F(0), z = F(P.dur); let ov = 0, alive = P.ids.map((_, i) => z[i][2] === 0);
for (let i = 0; i < 60; i++) for (let j = i + 1; j < 60; j++) if (alive[i] && alive[j] && Math.sign(a[i][0] - a[j][0]) !== Math.sign(z[i][0] - z[j][0]) && Math.abs(a[i][1] - a[j][1]) < 140) ov++;
let mind = 1e9, at = 0; P.frames.forEach((Fr, f) => { if (f % 3) return; for (let i = 0; i < 60; i++) for (let j = i + 1; j < 60; j++) { if (Fr[i][2] || Fr[j][2]) continue; const d = Math.hypot(Fr[i][0] - Fr[j][0], Fr[i][1] - Fr[j][1]); if (d < mind) { mind = d; at = f / P.fps; } } });
const walk = P.frames.filter(Fr => Fr.some(q => q[2] === 0 && q[3] > 3)).length / P.fps;
rows.forEach(s => console.log('  ' + s));
console.log(`  обгонов (пары рядом по высоте, поменялись местами): ${ov}; мин. расстояние между живыми ${mind.toFixed(1)} px (${at.toFixed(2)} с); толпа идёт ${walk.toFixed(1)} с из ${P.dur}`);
const L45 = rows[4].match(/лидеры x \d+ \((\-?\d+) %\), отстающие x \d+ \((\-?\d+) %\)/), ok = L45 && +L45[1] >= 41 && +L45[1] <= 49 && +L45[2] >= 2 && +L45[2] <= 8 && mind >= 60.8;
console.log(`SQUID_CROWD: ${ok ? 'OK' : 'КРАСНОЕ'} — к 45 с лидеры ${L45[1]} % (цель ≈45), отстающие ${L45[2]} % (цель ≈5)`);
if (!ok) process.exit(1);
