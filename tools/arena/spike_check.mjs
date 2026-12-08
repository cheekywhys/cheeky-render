// tools/arena/spike_check.mjs — fix2 check: no ball touches an UP spike without popping.
//   node tools/arena/spike_check.mjs <round.json> [positions.json]
// For every recorded frame of the spike round: a ball still in play (state 0) whose edge reaches the tips of an up segment (up > .5) = a touch.
// Popped balls switch to state 2 on the pop step, so a pop is never counted. Prints touches, nearest misses and the rises per segment.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
await import(pathToFileURL(resolve('tools/arena/arena_core.js')).href);
const C = globalThis.ARENA_CORE;
const cfg = JSON.parse(readFileSync(process.argv[2], 'utf8')), P = JSON.parse(readFileSync(process.argv[3] || `${cfg.outDir}/positions.json`, 'utf8'));
cfg.ring.spikes.cyc = P.spikes || [];
let touch = 0, frames = 0, minGap = 1e9, where = '';
const list = [];
for (let fi = 0; fi < P.frames.length; fi++) {
  const t = fi / P.fps, ring = C.ringAt(cfg, t), sp = ring.spikes; if (!sp || sp.on < .5) continue; frames++;
  P.ids.forEach((id, k) => { const f = P.frames[fi][k]; if (!f || f[6] !== 0) return; const r = P.r[k], dx = f[0] - ring.cx, dy = f[1] - ring.cy, d = Math.hypot(dx, dy), phi = Math.atan2(dy, dx);
    sp.segs.forEach(([a0, a1], i) => { if (sp.up[i] <= .5) return; const mid = (a0 + a1) / 2, out = Math.max(0, Math.abs(C.angDiff(phi, mid)) - (a1 - a0) / 2); if (out >= r / ring.R * .8) return;
      const gap = (ring.R - sp.h * sp.on * sp.up[i]) - (d + r); if (gap < minGap) { minGap = gap; where = `${id} @${t.toFixed(2)} seg ${i}`; }
      if (gap < -1) { touch++; if (list.length < 12) list.push(`${id}@${t.toFixed(2)}(${gap.toFixed(1)}px)`); } }); });
}
const rises = {}; for (const [i] of P.spikes || []) rises[i] = (rises[i] || 0) + 1;
console.log(`spike round frames ${frames}: touches of an up spike without a pop = ${touch}${list.length ? ' — ' + list.join(' ') : ''}`);
console.log(`closest a ball got to up tips: ${minGap.toFixed(1)} px (${where}); cycles ${(P.spikes || []).length}, per segment ${JSON.stringify(rises)}`);
console.log('pops:', P.events.filter(e => e.type === 'exit' && e.how === 'spike').map(e => `${e.id} ${e.t.toFixed(2)}`).join(', '));
