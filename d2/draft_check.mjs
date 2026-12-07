// d2/draft_check.mjs — measurements of a rendered draft (metrics.json + info.json from d2/draft.mjs) and the mp4.
//   node d2/draft_check.mjs <framesDir> <video.mp4>     → prints the report, writes <framesDir>/check.json
// 1) still balls: for every ball in every frame, pixels changed vs the same ball in the previous frame (painted alone,
//    threshold 6/255); 0 = still. 2) length (frames, ffprobe). 3) cuts vs the strong accents of beats.json.
// 4) main movements (the gag table the story code itself uses) ≥ 1.2 s.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir = 'out/distances_2/draft/frames', video = 'out/distances_2/draft/draft_silent.mp4'] = process.argv.slice(2);
const M = JSON.parse(readFileSync(`${dir}/metrics.json`)), I = JSON.parse(readFileSync(`${dir}/info.json`));
const B = JSON.parse(readFileSync('tasks/distances_2_music/beats.json'));
const R = {};
// 1) still balls
let total = 0, still = [], low = [], unknown = 0, minChange = Infinity, minAt = null;
for (const f of M) for (const b of f.balls) {
  total++;
  if (b.changed === null) { unknown++; continue; }
  if (b.changed === 0) still.push([f.i, b.id]);
  if (b.changed >= 0 && b.changed < .002 * b.area) low.push([f.i, b.id, b.changed]);
  if (b.changed >= 0 && b.changed < minChange) { minChange = b.changed; minAt = [f.i, b.id, b.area]; }
}
R.balls = { ballFrames: total, still: still.length, stillList: still.slice(0, 40), under02pct: low.length, lowList: low.slice(0, 40), firstAfterCutOrRestart: unknown, minChange, minAt };
// 2) length
R.frames = M.length; R.expectedFrames = I.N; R.lengthByFrames = +(M.length / I.FPS).toFixed(3);
try { R.ffprobe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames:format=duration', '-of', 'json', video]).toString(); } catch (e) { R.ffprobe = 'ffprobe failed: ' + e.message; }
// 3) cuts vs strong accents
const acc = B.strong_accents_s.map(a => Array.isArray(a) ? a[0] : +String(a).split(',')[0]);
const near = t => acc.reduce((m, a) => Math.abs(a - t) < Math.abs(m - t) ? a : m, 1e9);
R.cuts = I.P.flatMap((p, k) => [['pair ' + (k + 1) + ' start', p.s], ['pair ' + (k + 1) + ' reveal', p.rev]]).map(([n, t]) => ({ n, t, frame: Math.round(t * I.FPS), accent: near(t), diff: +(t - near(t)).toFixed(3) }));
// 4) main movements
R.gags = Object.entries(I.GAG).filter(([, v]) => Array.isArray(v)).map(([k, [a, b]]) => ({ k, from: a, to: b, dur: +(b - a).toFixed(2), ok: b - a >= 1.2 - 1e-9 }));
writeFileSync(`${dir}/check.json`, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1));
