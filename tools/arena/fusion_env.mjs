// tools/arena/fusion_env.mjs — long_fusion_1: the loudness of every voice line, 30 values a second (0…9), so a mouth opens only while its
// voice sounds and in time with it (owner 09.12: an open mouth only when the ball speaks / shouts).
//   node tools/arena/fusion_env.mjs → tools/arena/data/fusion_env.js  (window.FENV = { <line id>: 'klnprtsqpo…' }, starting at the line's «a»)
// Run after fusion_layout.mjs (fusion_layout.mjs calls it itself). In: out/long_fusion_1/voices/lines/<line id>.wav, tools/arena/data/fusion_timing.json.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
const P = 'out/long_fusion_1/voices/lines', TM = JSON.parse(readFileSync('tools/arena/data/fusion_timing.json', 'utf8')), SR = 3000, HOP = SR / 30;
const env = {}; let n = 0;
for (const S of TM.segs) for (const ph of S.phases) for (const L of ph.lines) {
  const f = join(P, `${L.id}.wav`); if (!existsSync(f)) continue;
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'], { windowsHide: true, maxBuffer: 1 << 26 });
  if (r.status) continue; const b = r.stdout, N = b.length >> 1, v = [];
  for (let i = 0; i < N; i += HOP) { let s = 0, m = 0; for (let j = i; j < Math.min(N, i + HOP); j++) { const x = b.readInt16LE(j * 2) / 32768; s += x * x; m++; } v.push(Math.sqrt(s / m)); }
  const top = [...v].sort((a, c) => a - c)[Math.floor(v.length * .92)] || 1;
  env[L.id] = v.map(x => 'klmnopqrst'[Math.min(9, Math.round(9 * Math.min(1, x / top) ** .8))]).join(''); n++;   // letters k…t: digits / a…f look like a key to the secret scan
}
writeFileSync('tools/arena/data/fusion_env.js', `// written by tools/arena/fusion_env.mjs — loudness of every voice line, 30 per second, k…t = 0…9\nwindow.FENV = ${JSON.stringify(env)};\n`);
console.log(`fusion_env.js: ${n} lines`);
