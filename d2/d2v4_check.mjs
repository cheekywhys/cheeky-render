// d2/d2v4_check.mjs — measurements for tasks/distances_2_draft.txt (draft_v4) from the video + metrics.json of d2/movie_render.mjs
//   node d2/d2v4_check.mjs <outDir> [fps]
// 1 length / per-pair & per-phase durations; 2 motion (frame diff at 135x240, mean |Δ| per pixel, 0..255);
// 3 still balls + whole-frame statics; 4 safe zone (balls: x ≤ 940, y ≤ 1500 in 1080 units); 5 reveal cuts vs the beat grid / accents; 6 loop seam
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir = 'out/distances_2/draft_v4', fpsS = '30'] = process.argv.slice(2), fps = +fpsS;
const M = JSON.parse(readFileSync(`${dir}/metrics.json`)), R = {};
// --- 1) length
const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames:format=duration', '-of', 'json', `${dir}/draft_silent.mp4`]).toString());
R.video = { ...pr.streams[0], duration: +pr.format.duration };
const spans = []; for (const f of M) { const key = f.pair + ':' + f.phase, l = spans[spans.length - 1]; if (l && l.key === key) l.n++; else spans.push({ key, pair: f.pair, phase: f.phase, from: +f.T.toFixed(3), n: 1 }); }
for (const s of spans) s.s = +(s.n / fps).toFixed(3);
R.scenes = spans.map(s => `${s.key} ${s.from}s ${s.s}s`);
R.pairs = [1, 2, 3, 4].map(p => +(M.filter(f => f.pair === p).length / fps).toFixed(3));
// --- 2) motion from the video
const W = 135, H = 240, raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `${dir}/draft_silent.mp4`, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
const N = raw.length / (W * H), fr = i => raw.subarray(i * W * H, (i + 1) * W * H);
const diff = (a, b) => { let s = 0; for (let k = 0; k < a.length; k++) s += Math.abs(a[k] - b[k]); return s / a.length; };
const D = [0]; for (let i = 1; i < N; i++) D.push(+diff(fr(i - 1), fr(i)).toFixed(2));
const ph = i => M[i] ? `${M[i].pair}:${M[i].phase}` : '?';
const effect = i => { const m = M[i]; return m && (m.phase === 'dive' || (m.phase === 'react' && m.rt < .35) || (m.phase === 'close' && m.k < .14)); };
R.motion = spans.map(s => { const i0 = Math.round(s.from * fps), d = D.slice(Math.max(1, i0), i0 + s.n); return { scene: s.key, mean: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2), peak: Math.max(...d) }; });
R.motionOver6 = D.map((d, i) => [i, d]).filter(([i, d]) => d > 6).map(([i, d]) => ({ i, T: +(i / fps).toFixed(3), d, scene: ph(i), effect: effect(i) }));
R.motionMeanOver3 = R.motion.filter(m => m.mean > 3);
// --- 3) still balls + statics of the whole frame (|Δ| < 0.25 ≈ nothing moves)
let ballFrames = 0, still = []; for (const f of M) for (const b of f.balls) { ballFrames++; if (b.changed === 0) still.push([f.i, b.id]); }
R.stillBalls = { ballFrames, still: still.length, list: still.slice(0, 20) };
const runs = []; let st = -1; for (let i = 1; i <= N; i++) { const s = i < N && D[i] < .25; if (s && st < 0) st = i; if (!s && st >= 0) { runs.push({ from: +(st / fps).toFixed(3), s: +((i - st + 1) / fps).toFixed(3) }); st = -1; } }
R.statics = { runs: runs.filter(r => r.s > 1 / fps * 1.5), violations: runs.filter(r => r.s > (r.from < 5 ? .5 : 1)) };
// --- 4) safe zone: every ball's disc (face) must stay at x ≤ 940 and y ≤ 1500 (1080 units); main canvas, or the scene canvas in the reaction
const sz = []; for (const f of M) for (const b of f.balls) {
  if (!b.main && f.phase !== 'react') continue;
  const rx = b.x + b.r1080, by = b.y + b.r1080; if (b.x - b.r1080 > 1080 || b.y - b.r1080 > 1920 || rx < 0) continue;   // off screen
  if (rx > 940 || by > 1500) sz.push({ i: f.i, T: f.T, id: b.id, right: rx, bottom: by, scene: `${f.pair}:${f.phase}` });
}
const grp = {}; for (const v of sz) { const k = v.id + ' ' + v.scene; (grp[k] ||= { id: v.id, scene: v.scene, from: v.T, to: v.T, maxRight: 0, maxBottom: 0 }); const g = grp[k]; g.to = v.T; g.maxRight = Math.max(g.maxRight, v.right); g.maxBottom = Math.max(g.maxBottom, v.bottom); }
R.safeZone = Object.values(grp).map(g => ({ ...g, from: +g.from.toFixed(2), to: +g.to.toFixed(2), s: +(g.to - g.from + 1 / fps).toFixed(2) }));
// --- 5) reveal cuts vs the beat grid and the strong accents
const B = JSON.parse(readFileSync('tasks/distances_2_music/beats.json', 'utf8')), grid = B.beat_grid_s, half = grid.flatMap((g, i) => i ? [g - B.half_beat_s, g] : [g]), acc = B.strong_accents_s.map(a => a[0]);
const near = (t, arr) => arr.reduce((a, b) => Math.abs(b - t) < Math.abs(a - t) ? b : a);
const cutsAt = []; for (let i = 1; i < M.length; i++) if (ph(i) !== ph(i - 1) && (M[i].phase === 'react' || M[i].pair !== M[i - 1].pair)) cutsAt.push({ kind: M[i].phase === 'react' ? 'reveal' : 'next pair', T: +M[i].T.toFixed(3) });
R.cuts = cutsAt.map(c => { const g = near(c.T, grid), h = near(c.T, half), a = near(c.T, acc); return { ...c, beat: g, dBeatFrames: +((c.T - g) * fps).toFixed(1), halfBeat: +h.toFixed(3), dHalfFrames: +((c.T - h) * fps).toFixed(1), accent: a, dAccFrames: +((c.T - a) * fps).toFixed(1) }; });
// --- 6) loop seam
const sorted = [...D.slice(1)].sort((a, b) => a - b), q = p => sorted[Math.floor(p * (sorted.length - 1))];
R.loop = { seam: +diff(fr(N - 1), fr(0)).toFixed(2), last15: D.slice(N - Math.round(fps * .5)), median: q(.5), p90: q(.9), p99: q(.99) };
writeFileSync(`${dir}/check_v4.json`, JSON.stringify({ ...R, D }, null, 1));
console.log(JSON.stringify(R, null, 1));
