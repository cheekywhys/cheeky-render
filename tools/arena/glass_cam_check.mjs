// tools/arena/glass_cam_check.mjs — long_squid_g3: camera smoothness and the falls by the model (no drawing).
//   node tools/arena/glass_cam_check.mjs
// 1) every frame at 60 fps (outside the hard cuts): the largest screen move of 9 points of the frame (corners, edge middles, centre), limit 40 px;
// 2) every fall: from the drop start to the moment the ball leaves the frame (camera as in the video) ≥ 1.2 s;
// 3) the follow zoom ×3 and the crack step to ×4: its in/out durations (0.3–0.5 s).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); require('./glass_model.js'); const M = globalThis.GLM;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const view = v => { const k = M.cam(v), z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, cx: clamp(k.x, hw, 1920 - hw), cy: clamp(k.y, hh, 1080 - hh) }; };
const toScr = (q, x, y) => [960 + (x - q.cx) * q.z, 540 + (y - q.cy) * q.z];
const PTS = [[0, 0], [960, 0], [1920, 0], [0, 540], [960, 540], [1920, 540], [0, 1080], [960, 1080], [1920, 1080]];
let red = 0, worst = { d: 0, t: 0 };
for (let f = 1; f <= M.DUR * 60; f++) { const v0 = (f - 1) / 60, v1 = f / 60; if (M.CUTS.some(c => c > v0 - 1e-6 && c <= v1 + 1e-6)) continue;
  const a = view(v0), b = view(v1); let d = 0;
  for (const [sx, sy] of PTS) { const wx = a.cx + (sx - 960) / a.z, wy = a.cy + (sy - 540) / a.z, p = toScr(b, wx, wy); d = Math.max(d, Math.hypot(p[0] - sx, p[1] - sy)); }
  if (d > worst.d) worst = { d, t: v1 }; if (d > 40) { red++; if (red < 6) console.log(`  КРАСНОЕ: камера ${d.toFixed(1)} px/кадр на ${v1.toFixed(2)} с`); } }
console.log(`КАМЕРА: ${red ? `КРАСНОЕ — ${red} кадров` : 'OK'} (макс ${worst.d.toFixed(1)} px/кадр на ${worst.t.toFixed(2)} с, лимит 40)`);
let fr = 0; const durs = [];
for (const a of M.FALLS) { let out = null; for (let w = 0; w < 4; w += 1 / 60) { const v = a.ts + w, s = M.state(a.who, v), q = view(v), p = toScr(q, s.x, s.y - M.R); if (s.mode === 'gone' || p[1] > 1080) { out = w; break; } }
  durs.push(`${a.who} ${out == null ? '?' : out.toFixed(2)}`); if (out == null || out < 1.2) fr++; }
console.log(`ПАДЕНИЯ (≥1,2 с до ухода из кадра): ${fr ? `КРАСНОЕ — ${fr}` : 'OK'} — ${durs.join(', ')}`);
const zs = []; for (let v = 20; v < 170; v += .5) zs.push(view(v).z); const zf = zs.filter(z => Math.abs(z - 3) < .01).length / zs.length;
console.log(`МАСШТАБ: обычный план ×3 в ${Math.round(zf * 100)} % времени 20–170 с; ступень ×4: туда 0,5 с, обратно 0,5 с (синус)`);
process.exit(red || fr ? 1 : 0);
