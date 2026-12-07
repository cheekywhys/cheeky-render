// d2/movie_check.mjs — measurements of the distances_2 draft in the new style (metrics from d2/movie_render.mjs):
// still ball frames, brightness dips, the old number vs the place label, gag flight times, cuts vs strong accents, length.
//   node d2/movie_check.mjs <outDir>
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir = 'out/distances_2/draft_v3'] = process.argv.slice(2);
const M = JSON.parse(readFileSync(`${dir}/metrics.json`)), R = {}, fps = 30;
// 1) still balls: a ball painted alone that did not change a single pixel (> 6/255) since the previous frame
let total = 0, still = [], low = [], first = 0, minC = Infinity, minAt = null;
for (const f of M) for (const b of f.balls) {
  total++; const area = Math.PI * b.r * b.r;
  if (b.changed === null) { first++; continue; }
  if (b.changed === 0) still.push([f.i, f.T, b.id]);
  if (b.changed >= 0 && b.changed < .002 * area) low.push([f.i, b.id, b.changed]);
  if (b.changed >= 0 && b.changed < minC) { minC = b.changed; minAt = [f.i, b.id, Math.round(area)]; }
}
R.balls = { ballFrames: total, still: still.length, stillList: still.slice(0, 20), under02pct: low.length, lowList: low.slice(0, 20), firstAppearance: first, minChange: minC, minAt };
R.framesWithoutBalls = M.filter(f => !f.balls.length).map(f => f.i);
// 2) brightness dips: a frame darker by > 8/255 than the brightest frame on BOTH sides within ±6 frames (0.2 s)
const Y = M.map(f => f.luma), dips = [];
for (let i = 0; i < Y.length; i++) {
  const L = Y.slice(Math.max(0, i - 6), i), Rr = Y.slice(i + 1, i + 7); if (!L.length || !Rr.length) continue;
  const d = Math.min(Math.max(...L), Math.max(...Rr)) - Y[i];
  if (d > 8) dips.push({ i, T: +M[i].T.toFixed(3), phase: M[i].phase, pair: M[i].pair, luma: Y[i], depth: +d.toFixed(1) });
}
let maxDrop = 0, maxDropAt = null; for (let i = 1; i < Y.length; i++) if (Y[i - 1] - Y[i] > maxDrop) { maxDrop = Y[i - 1] - Y[i]; maxDropAt = [i, M[i].phase, M[i].pair]; }
R.luma = { min: Math.min(...Y), max: Math.max(...Y), dips: dips.length, dipList: dips.slice(0, 30), maxFrameDrop: +maxDrop.toFixed(1), maxDropAt };
// per pair: luma around the dive → reveal
R.lumaAroundReveal = [1, 2, 3, 4].map(p => { const fr = M.filter(f => f.pair === p && (f.phase === 'dive' || (f.phase === 'react' && f.rt < .5))); return fr.map(f => Math.round(f.luma)).join(' '); });
// 3) the falling old number vs the place label
const ov = M.filter(f => f.overlap !== null && f.overlap !== undefined);
R.oldNumberVsPlace = { framesChecked: ov.length, framesOverlapping: ov.filter(f => f.overlap > 0).length, maxOverlapPx: Math.max(0, ...ov.map(f => f.overlap)) };
// 4) gag flights (from the scene sources) and whether they fit in the pair's reaction
const num = (file, re) => { const m = readFileSync(file, 'utf8').match(re); return m ? m.slice(1).map(Number) : null; };
const SYR = num('d2/stpierre.js', /SYR = \[([\d.]+), ([\d.]+)\]/), SCARF = num('d2/antarctica.js', /SCARF = \[([\d.]+), ([\d.]+)\]/), COCK = num('d2/aruba.js', /COCK = \[([\d.]+), ([\d.]+)\]/);
R.gags = { syrup: { s: +(SYR[1] - SYR[0]).toFixed(3), endsAt: SYR[1], reaction: 2.305 }, scarf: { s: +(SCARF[1] - SCARF[0]).toFixed(3), endsAt: SCARF[1], reaction: 2.159 },
  cocktail: { s: +(COCK[1] - COCK[0]).toFixed(3), endsAt: +(COCK[1] - .5).toFixed(3), reaction: 2.885 } };
// 5) cuts vs strong accents
const B = JSON.parse(readFileSync('tasks/distances_2_music/beats.json', 'utf8')), acc = B.strong_accents_s.map(a => a[0]);
const cut = t => { const n = acc.reduce((a, b) => Math.abs(b - t) < Math.abs(a - t) ? b : a); return { t, nearest: n, d: +(t - n).toFixed(3) }; };
R.cuts = [2.612, 4.644, 6.647, 9.532, 11.842, 14.147, 16.451].map(cut);
// 6) phases: frames per phase
R.phases = M.reduce((o, f) => (o[f.pair + ':' + f.phase] = (o[f.pair + ':' + f.phase] || 0) + 1, o), {});
R.frames = M.length;
for (const v of ['draft_silent.mp4', 'draft_preview.mp4']) {
  try { R[v] = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_read_frames,duration:format=duration', '-of', 'json', `${dir}/${v}`]).toString()); } catch (e) { R[v] = 'ffprobe failed: ' + e.message; }
}
writeFileSync(`${dir}/check.json`, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1));
