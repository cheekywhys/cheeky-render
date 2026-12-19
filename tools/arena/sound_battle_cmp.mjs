import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
const pcm = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const m = pcm('out/long_arena_probe/sound/music.wav'), s = pcm('out/long_arena_probe/sound/sfx.wav'), EV = JSON.parse(readFileSync('out/long_arena_probe/sound/events.json'));
const rms = (a, t, d) => { const o = Math.round(t * 44100), n = Math.round(d * 44100); let q = 0; for (let i = 0; i < n; i++) q += (a[o + i] || 0) ** 2; return 10 * Math.log10(q / n + 1e-12); };
const by = {}; for (const e of EV) { const d = rms(s, e.t, .2) - rms(m, e.t, .2); (by[e.n] = by[e.n] || []).push(d); }
for (const [n, a] of Object.entries(by)) { a.sort((x, y) => x - y); console.log(n, 'sfx−music dB over 0.2 s: min', a[0].toFixed(1), 'median', a[a.length >> 1].toFixed(1), 'n', a.length); }