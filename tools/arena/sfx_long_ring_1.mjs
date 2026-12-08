// tools/arena/sfx_long_ring_1.mjs — the SFX track of long_ring_1 from the picture's events: node tools/arena/sfx_long_ring_1.mjs
// Needs out/long_ring_1/meta.json (tools/arena/meta_dump.mjs) + positions.json; sounds tasks/long_ring_1_sfx/raw/<name>_v1|v2.mp3 (tools/sfx_gen.mjs).
// Every sample is levelled to −18 LUFS, then gets its cue gain; variants alternate. Writes out/long_ring_1/sound/sfx_mix.wav (44.1 kHz stereo)
// and sfx_cues.txt. The SFX bed sits well under the narrator (voice phrases −15 LUFS, SFX loud moments ≈ −22…−20).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const OUT = 'out/long_ring_1', RAW = 'tasks/long_ring_1_sfx/raw', SR = 44100, MASTER = -6;   // dB on everything
const M = JSON.parse(readFileSync(`${OUT}/meta.json`, 'utf8'));
const cues = [], q = (t, s, db = 0) => cues.push({ t, s, db });
// exits
for (const e of M.exits) {
  if (e.how === 'spike') { q(e.t, 'pssh', 0); q(e.t + .12, 'out', -6); continue; }
  if (e.how === 'physics') q(e.t, 'out', -5);
  q(e.t + .05, 'drop', e.id === 'JP' ? 0 : -3);
}
// clashes, near-misses, peeks
M.clashes.forEach((k, i) => { q(k.t, 'bonk', -2); if (i % 2 === 0) q(k.t + .18, 'dizzy', -9); });
for (const m of M.nearMiss) q(m.t0 + .1, 'gasp', -5);
for (const k of M.peeks) q(k.t + .1, 'gasp', -9);
// rounds and mechanics
for (const t of [.15, 207.2, 332.0, 429.3, 493.4]) q(t, 'horn', -3);
q(333.6, 'spikes', -4); q(427.6, 'spikes', -8);
for (const [, t] of M.tiles.crack) q(t, 'crack', -5);
for (const [, t] of M.tiles.fall) q(t, 'crumble', -3);
// staged scenes
q(44.6, 'scuffle', -7); q(47.0, 'scuffle', -8); q(50.12, 'spin', -3);
for (const t of [80.0, 84.0, 194.9, 197.6]) q(t, 'slurp', -5);
q(197.0, 'bam', 0); q(197.22, 'bonk', -4);
q(508.3, 'bonk', -4); q(519.8, 'scuffle', -8);
q(398.6, 'choir', -4); q(510.0, 'choir', -9); q(528.8, 'choir', -9); q(551.9, 'choir', -6);
q(539.8, 'slowmo', -2);
q(552.0, 'fanfare', 0); q(552.0, 'confetti', -4); q(552.6, 'cheer', -5); q(565.0, 'cheer', -9);
q(557.6, 'ghosts', -6);

// ---- decode + level each variant once
const cache = {};
const load = f => cache[f] ??= (() => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', 'loudnorm=I=-18:TP=-2:LRA=11,aresample=44100', '-ac', '1', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); })();
const dur = Math.ceil(M.end * SR), mix = new Float32Array(dur), used = {};
cues.sort((a, b) => a.t - b.t);
for (const c of cues) {
  used[c.s] = (used[c.s] || 0) + 1; const v = used[c.s] % 2 ? 1 : 2, f = `${RAW}/${c.s}_v${v}.mp3`;
  if (!existsSync(f)) { console.log('missing', f); continue; }
  const x = load(f), g = 10 ** ((c.db + MASTER) / 20), o = Math.round(c.t * SR);
  for (let i = 0; i < x.length && o + i < dur; i++) if (o + i >= 0) mix[o + i] += x[i] * g;
  c.v = v;
}
let peak = 0; for (const v of mix) peak = Math.max(peak, Math.abs(v));
const lim = peak > .89 ? .89 / peak : 1;   // −1 dBFS ceiling
const pcm = Buffer.alloc(dur * 4); for (let i = 0; i < dur; i++) { const s = Math.max(-1, Math.min(1, mix[i] * lim)) * 32767 | 0; pcm.writeInt16LE(s, i * 4); pcm.writeInt16LE(s, i * 4 + 2); }
const hdr = Buffer.alloc(44); hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22);
hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
mkdirSync(`${OUT}/sound`, { recursive: true });
writeFileSync(`${OUT}/sound/sfx_mix.wav`, Buffer.concat([hdr, pcm]));
writeFileSync(`${OUT}/sound/sfx_cues.txt`, cues.map(c => `${c.t.toFixed(2)}\t${c.s}_v${c.v}\t${c.db} dB`).join('\n') + '\n');
console.log(`${cues.length} cues, peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS → limiter ×${lim.toFixed(2)}; ${OUT}/sound/sfx_mix.wav (${(M.end).toFixed(1)} s)`);
