// d2/alive_check.mjs — reads out/balls_test/frames/metrics.json (each ball painted alone, frame by frame) and reports:
// still frames (no pixel of the ball changed), tremor amplitude and rate, the emotion snap duration, ball size.
import { readFileSync } from 'node:fs';
const m = JSON.parse(readFileSync(process.argv[2] || 'out/balls_test/frames/metrics.json', 'utf8'));
const FPS = 60, R = m.R;
for (const who of ['RU', 'US']) {
  const a = m.M[who], area = Math.PI * R * R;
  const ch = a.slice(1).map(f => f.changed);
  const still = a.slice(1).filter(f => f.changed === 0).map(f => f.i);
  const low = a.slice(1).filter(f => f.changed < area * .002).map(f => f.i);
  const minF = a.slice(1).reduce((p, f) => f.changed < p.changed ? f : p);
  // tremor: offsets the generator gave (dx, dy) in the hold phase 1.65–3.5 s, and the centroid of the painted ball
  const hold = a.filter(f => f.t >= 1.65);
  const amp = hold.map(f => Math.hypot(f.dx, f.dy));
  let jumps = 0; for (let i = 1; i < hold.length; i++) if (hold[i].dx !== hold[i - 1].dx || hold[i].dy !== hold[i - 1].dy) jumps++;
  const dur = (hold.at(-1).t - hold[0].t);
  // centroid against its own 15-frame moving average (removes breathing/lean), px at 1080
  const cdev = hold.map((f, i) => { const w = hold.slice(Math.max(0, i - 7), i + 8); const mx = w.reduce((s, g) => s + g.cx, 0) / w.length, my = w.reduce((s, g) => s + g.cy, 0) / w.length; return Math.hypot(f.cx - mx, f.cy - my); });
  let cj = 0; for (let i = 1; i < hold.length; i++) if (Math.hypot(hold[i].cx - hold[i - 1].cx, hold[i].cy - hold[i - 1].cy) > 1) cj++;
  // the snap: eye scale from the first rise to within 2 % of its final hold value
  const i0 = a.findIndex(f => f.eye > 1.001), peak = a.reduce((p, f) => f.eye > p.eye ? f : p);
  const holdEye = 2.0, i1 = a.findIndex((f, i) => i > peak.i && Math.abs(f.eye - holdEye) < .02 * (holdEye - 1));
  const q = arr => { const s = [...arr].sort((x, y) => x - y); return `min ${s[0].toFixed(1)} · median ${s[s.length >> 1].toFixed(1)} · max ${s.at(-1).toFixed(1)}`; };
  console.log(`== ${who}`);
  console.log(`frames compared: ${ch.length}; frames with NO change: ${still.length}${still.length ? ' → ' + still.join(',') : ''}; frames with < 0.2 % of the ball area changed: ${low.length}${low.length ? ' → ' + low.join(',') : ''}`);
  console.log(`least change: frame ${minF.i} (t=${minF.t}) ${minF.changed} px (${(100 * minF.changed / area).toFixed(2)} % of the ball area); changed px per frame: ${q(ch)}`);
  console.log(`tremor (generator, 1.65–3.5 s): offset ${q(amp)} px; new offset ${jumps} times in ${dur.toFixed(2)} s = ${(jumps / dur).toFixed(1)} per s`);
  console.log(`tremor (measured centroid of the painted ball vs its moving average): ${q(cdev)} px; centroid moves > 1 px on ${cj} of ${hold.length - 1} frames`);
  console.log(`snap: eye ${a[i0 - 1].eye} → peak ${peak.eye} at frame ${peak.i} → hold ${holdEye}±2 % at frame ${i1}: from frame ${i0 - 1} (t=${a[i0 - 1].t}) to ${i1} (t=${a[i1].t}) = ${i1 - i0 + 1} frames = ${((i1 - i0 + 1) / FPS).toFixed(3)} s; overshoot ${((peak.eye / holdEye - 1) * 100).toFixed(1)} %`);
}
console.log(`ball: r = ${R} px at 1080 → diameter ${2 * R} = ${(200 * R / 1080).toFixed(1)} % of the frame width (× 1.08 at the end of the push-in = ${(216 * R / 1080).toFixed(1)} %)`);
console.log(`contact points (1080): RU ${m.ru.map(v => v.toFixed(0))}, US ${m.us.map(v => v.toFixed(0))}; map colour under them RU ${m.onLand.RU}, US ${m.onLand.US}; zoom ${m.zoom.toFixed(3)}`);
