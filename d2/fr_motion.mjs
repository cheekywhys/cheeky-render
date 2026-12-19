// d2/fr_motion.mjs — motion report of a flags_russia draft from <dir>/metrics.json (written by d2/fr_render.mjs):
//   node d2/fr_motion.mjs out/flags_russia/draft_v1 > out/flags_russia/draft_v1/motion.txt
// Per frame: mean = mean abs luma difference vs the previous frame at 135×240. Channel rule (CHANNEL_RULES §4): inside a
// transformation / launch the mean of these per-frame values ≤ 3 and the peak ≤ 6. Flash frames (drop, transformation flashes,
// scene cuts) are effects — listed but not judged. Also: frames with no change at all (whole frame still) must be 0.
import { readFileSync } from 'node:fs';
const dir = process.argv[2] || 'out/flags_russia/draft_v1';
const M = JSON.parse(readFileSync(`${dir}/metrics.json`, 'utf8'));
// the timing written by d2/fr_render.mjs (FR.plan()): scene-local beats, bt(k, i) = beat i of scene k (i past the last → scene end)
const PL = JSON.parse(readFileSync(`${dir}/plan.json`, 'utf8')), B = PL.beats;
const T0 = k => PL.scenes[k].t0, bt = (k, i) => i < PL.scenes[k].beats.length ? PL.scenes[k].beats[i] : PL.scenes[k].t1;
// windows to judge: [name, t0, t1] — music_user2: Saudi / Mozambique launch at +0.3 / +0.25, finale 5 beats
const W = [
  ['1 hook: digs in the flag', 0, bt(0, 1)], ['1 yank, arms back', bt(0, 1), bt(0, 1) + .6],
  ['2 LAUNCH moon/stars', bt(1, 1), bt(1, 1) + .9], ['3 LAUNCH maple leaf', bt(2, 1), bt(2, 1) + .9], ['4 LAUNCH cedar (+ grows)', bt(3, 1) - .1, bt(3, 1) + .75],
  ['4 cedar grows', bt(3, 1) + .75, bt(3, 3)], ['4 PAUSE before the drop', 9.92, 10.25], ['5 LAUNCH sabre', T0(4) + .3, T0(4) + 1.2], ['5 sabre splits', T0(4) + 1.2, bt(4, 2)],
  ['6 LAUNCH AK', T0(5) + .25, T0(5) + 1.15], ['7 Druk flies out + coils (1.1 s)', T0(6) + .25, T0(6) + 1.35], ['7 Bhutan proud, Russia sneaks', T0(6) + 1.45, PL.scenes[6].t1],
  ['8 snatch + Druk flight to Russia', T0(7) + .16, T0(7) + .82],
  ['8 Russia-dragon transformation', T0(7) + .89 + .4, T0(7) + 1.69], ['8 showcase (wings on the beat, fire jets)', T0(7) + 1.69, bt(7, 4)], ['8 LOOP crack-off, red → blue', bt(7, 4) + .12 + .2, PL.end],
];
// effects (flash, punch, shake, cuts) — not judged
const FX = [[0, .02]];
for (let k = 1; k < 8; k++) FX.push([T0(k) - .14, T0(k) + .16]);
FX.push([T0(4), T0(4) + .36], [T0(7) + .82, T0(7) + 1.29], [bt(4, 2), bt(4, 2) + .45]);
// camera shakes / punches (effects): Lebanon fall, AK shot + puff, Bhutan ring closes, finale fire jets, tremble + crack
FX.push([bt(3, 3), bt(3, 3) + .3], [bt(5, 2), bt(5, 2) + .4], [T0(6) + 1.35, T0(6) + 1.55], [bt(7, 2) + .2, bt(7, 2) + .45], [bt(7, 3) - .04, bt(7, 3) + .21], [bt(7, 4), bt(7, 4) + .32]);
const isFx = T => FX.some(([a, b]) => T >= a && T < b);
const out = [], f = x => x.toFixed(2);
let bad = 0; const ok = (c, m) => { if (!c) bad++; out.push((c ? 'ok   ' : 'FAIL ') + m); };
out.push(`frames ${M.length}, ${f(M.length / 30)} s`);
const still = M.filter((m, i) => i && m.mean === 0);
ok(still.length === 0, `frames with no change at all: ${still.length}${still.length ? ' at ' + still.slice(0, 8).map(m => f(m.T)).join(' ') : ''}`);
out.push('', 'PER SCENE (mean of per-frame means / max outside effects)');
for (let k = 0; k < 8; k++) { const a = M.filter(m => m.scene === k && !isFx(m.T)); const mean = a.reduce((s, m) => s + m.mean, 0) / a.length, mx = a.reduce((x, m) => m.mean > x.mean ? m : x);
  out.push(`     scene ${k + 1}: mean ${f(mean)}, max ${f(mx.mean)} at ${f(mx.T)}`); }
out.push('', 'ACTION WINDOWS (rule: mean ≤ 3, peak ≤ 6; effect frames skipped)');
for (const [name, a, b] of W) { const fr = M.filter(m => m.T >= a && m.T < b && !isFx(m.T)); if (!fr.length) continue;
  const mean = fr.reduce((s, m) => s + m.mean, 0) / fr.length, pk = fr.reduce((x, m) => m.mean > x.mean ? m : x);
  ok(mean <= 3 && pk.mean <= 6, `${name.padEnd(32)} ${f(a)}–${f(b)}  mean ${f(mean)}  peak ${f(pk.mean)} at ${f(pk.T)}`); }
out.push('', 'EFFECT FRAMES (flash / cut / shake — allowed to be sharp): top 8');
M.filter(m => isFx(m.T)).sort((x, y) => y.mean - x.mean).slice(0, 8).forEach(m => out.push(`     ${f(m.T)} mean ${f(m.mean)}`));
out.push('', 'TOP 8 OUTSIDE EFFECTS');
M.filter(m => !isFx(m.T)).sort((x, y) => y.mean - x.mean).slice(0, 8).forEach(m => out.push(`     ${f(m.T)} scene ${m.scene + 1} mean ${f(m.mean)}`));
out.push('', bad ? `${bad} FAIL` : 'ALL OK');
console.log(out.join('\n'));
