// tools/arena/mix_long_ring_1.mjs — the final sound of long_ring_1 into the video WITHOUT re-rendering the picture:
//   node tools/arena/mix_long_ring_1.mjs [--video out/long_ring_1/final/final_nomusic.mp4] [--out out/long_ring_1/final/final.mp4]
// narrator.wav + sfx_mix.wav + music.wav → sum (no auto-normalising) → gain to TARGET LUFS integrated → limiter (no auto-level)
// → AAC 192k, video stream copied. Measures the result; if integrated is off by > 0.3 LU or the true peak > −1 dBFS, corrects once.
import { spawnSync, execFileSync } from 'node:child_process';
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const VIDEO = arg('video', 'out/long_ring_1/final/final_nomusic.mp4'), OUTF = arg('out', 'out/long_ring_1/final/final.mp4'), S = 'out/long_ring_1/sound';
const TARGET = -14.5, CEIL_DB = -1.0;
const meas = f => { const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr;
  const I = [...e.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), P = [...e.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop(); return { I: +I[1], TP: +P[1] }; };
const sum = `${S}/mix_sum.wav`;
// note: reaching −14.5 integrated lifts the whole mix ~7 dB (the voice covers only ~13 % of the time, the quiet bed the rest),
// so the limiter takes up to ~7 dB off the voice peaks; a compressor in front (tried 08.12, attack 4 ms) only made the peaks worse
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${S}/narrator.wav`, '-i', `${S}/sfx_mix.wav`, '-i', `${S}/music.wav`, '-filter_complex', '[0:a][1:a][2:a]amix=inputs=3:normalize=0[a]', '-map', '[a]', '-c:a', 'pcm_f32le', sum]);
const m0 = meas(sum); console.log(`sum: ${m0.I} LUFS, true peak ${m0.TP} dBFS`);
let gain = TARGET - m0.I, lim = 10 ** ((CEIL_DB - .6) / 20), r;   // limiter a bit under the ceiling: AAC adds inter-sample overs
for (let pass = 0; pass < 3; pass++) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', VIDEO, '-i', sum, '-filter_complex', `[1:a]volume=${gain.toFixed(2)}dB,alimiter=limit=${lim.toFixed(4)}:level=0:attack=5:release=150[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', OUTF]);
  r = meas(OUTF); console.log(`pass ${pass + 1}: gain ${gain.toFixed(2)} dB, limiter ${(20 * Math.log10(lim)).toFixed(2)} dBFS → ${r.I} LUFS, true peak ${r.TP} dBFS`);
  const okI = Math.abs(r.I - TARGET) <= .3, okP = r.TP <= CEIL_DB; if (okI && okP) break;
  if (!okP) lim *= 10 ** ((CEIL_DB - r.TP - .1) / 20); if (!okI) gain += TARGET - r.I;
}
console.log(`${OUTF}: ${r.I} LUFS integrated, true peak ${r.TP} dBFS (target ${TARGET}, ≤ ${CEIL_DB})`);
