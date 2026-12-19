// tools/arena/music_long_ring_1.mjs — the music bed of long_ring_1 by chapters: node tools/arena/music_long_ring_1.mjs
// Chapters (owner 08.12): round 1 On The Eve, round 2 Racecar, round 3 (spikes) Death Duel, semi-final Rotator, final + victory Sagas.
// A change sits on the round start (the round caption), equal-power crossfade 1 s centred on it. A track shorter than its chapter loops:
// crossfade 2 s from A back to B, B picked near the wanted point by the best waveform match (keeps the beat).
// Every track is levelled to LUFS_BED (a quiet bed, well under the voice −15 and the game sounds), then −6 dB under every narrator phrase
// (out/long_ring_1/sound/narrator_cues.txt), fade-out at the end. Writes out/long_ring_1/sound/music.wav (44.1 kHz stereo) + music_cues.txt.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const SR = 44100, OUT = 'out/long_ring_1/sound', LUFS_BED = -24, DUCK = -6;
const END = JSON.parse(readFileSync('tools/arena/rounds/long_ring_1.json', 'utf8')).dur;
const LIB = n => `music_lib/${n}.mp3`;
// [chapter start, track, offset in the track (skip a near-silent intro), loop: [A, B wanted] if the chapter is longer than the track]
const CH = [
  { t: 0, name: 'Round 1', file: LIB('On The Eve - The Grey Room _ Density & Time'), off: 0, loop: [174, 14] },
  { t: 207.2, name: 'Round 2: two gaps', file: LIB('Racecar - The Grey Room _ Density & Time'), off: 12 },   // owner 08.12: skip the sparse intro
  { t: 332.0, name: 'Round 3: spikes', file: LIB('Death Duel - Alex Jones _ Xander Jones'), off: 16.5 },   // owner 08.12: skip the quiet intro
  { t: 429.3, name: 'Semi-final: the floor falls', file: LIB('Rotator - The Grey Room _ Density & Time'), off: 4 },
  { t: 493.4, name: 'Final: Japan vs Vatican', file: LIB('Sagas - The Grey Room _ Density & Time'), off: 0 },
];
const XF = 1.0, LXF = 2.0;
function decode(f) {   // stereo f32, levelled to LUFS_BED by a measured linear gain
  const s = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr;
  const mm = [...s.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), lufs = +mm[1], g = 10 ** ((LUFS_BED - lufs) / 20);
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', 'aresample=44100', '-ac', '2', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  const x = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4).map(v => v * g); return { x, lufs, n: x.length / 2 };
}
// best B near the wanted point: the 3 s after B that looks most like the 3 s after A (mono, decimated)
function bestB(x, A, B0) {
  const W = 3 * SR, a0 = Math.round(A * SR); let best = B0, bs = -1e9;
  for (let B = B0 - 2; B <= B0 + 2; B += 1 / 200) { const b0 = Math.round(B * SR); let s = 0, na = 0, nb = 0;
    for (let i = 0; i < W; i += 8) { const p = x[2 * (a0 + i)] + x[2 * (a0 + i) + 1], q = x[2 * (b0 + i)] + x[2 * (b0 + i) + 1]; s += p * q; na += p * p; nb += q * q; }
    const c = s / Math.sqrt(na * nb + 1e-12); if (c > bs) { bs = c; best = B; } }
  return { B: best, corr: bs };
}
// the stream of one chapter: track from `off`, looping A→B with a crossfade when needed; returns sample getter (stereo frame i)
function stream(tr, ch, len) {
  const out = new Float32Array(2 * Math.ceil(len * SR)); let pos = ch.off * SR, info = '';
  let loopA = Infinity, loopB = 0; if (ch.loop) { const { B, corr } = bestB(tr.x, ch.loop[0], ch.loop[1]); loopA = ch.loop[0]; loopB = B; info = `loop ${loopA.toFixed(2)} → ${B.toFixed(3)} (match ${corr.toFixed(2)})`; }
  const L = LXF * SR;
  for (let i = 0; i < out.length / 2; i++) {
    let p = pos + i; const per = (loopA - loopB) * SR;
    // past A + LXF/2 the track continues from B (any number of loops); around A it crossfades A ↔ B
    while (isFinite(loopA) && p > loopA * SR + L / 2) p -= per;
    const pA = loopA * SR - L / 2;
    let l = 0, r = 0;
    if (p >= pA && isFinite(loopA)) { const u = (p - pA) / L, ga = Math.cos(u * Math.PI / 2), gb = Math.sin(u * Math.PI / 2), q = Math.round(p - per);
      const j = Math.round(p); l = (tr.x[2 * j] || 0) * ga + (tr.x[2 * q] || 0) * gb; r = (tr.x[2 * j + 1] || 0) * ga + (tr.x[2 * q + 1] || 0) * gb; }
    else { const j = Math.round(p); l = tr.x[2 * j] || 0; r = tr.x[2 * j + 1] || 0; }
    out[2 * i] = l; out[2 * i + 1] = r;
  }
  return { out, info, tracklen: tr.n / SR };
}
const N = Math.round(END * SR), mix = new Float32Array(2 * N), lines = [];
CH.forEach((ch, k) => {
  const t0 = Math.max(0, ch.t - XF / 2), t1 = k + 1 < CH.length ? CH[k + 1].t + XF / 2 : END, tr = decode(ch.file), off0 = ch.off - (ch.t - t0);
  const st = stream(tr, { ...ch, off: Math.max(0, off0) }, t1 - t0);
  const need = (t1 - t0) + ch.off, short = need > tr.n / SR - 2;
  if (short && !ch.loop) console.log(`!! ${ch.name}: track ${(tr.n / SR).toFixed(1)} s shorter than needed ${need.toFixed(1)} s — set loop`);
  for (let i = 0; i < st.out.length / 2; i++) { const t = t0 + i / SR, s = Math.round(t * SR); if (s >= N) break;
    let g = 1; if (k > 0 && t < ch.t + XF / 2) { const u = (t - (ch.t - XF / 2)) / XF; g = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI / 2); }
    if (k + 1 < CH.length && t > CH[k + 1].t - XF / 2) { const u = (t - (CH[k + 1].t - XF / 2)) / XF; g *= Math.cos(Math.max(0, Math.min(1, u)) * Math.PI / 2); }
    mix[2 * s] += st.out[2 * i] * g; mix[2 * s + 1] += st.out[2 * i + 1] * g; }
  lines.push(`${ch.t.toFixed(1)}\t${ch.name}\t${ch.file.replace('music_lib/', '')}\ttrack ${tr.lufs.toFixed(1)} LUFS → ${LUFS_BED}\t${(t1 - t0).toFixed(1)} s from ${ch.off} s${st.info ? '\t' + st.info : ''}`);
});
// duck under the narrator, fade out at the end
const cues = readFileSync(`${OUT}/narrator_cues.txt`, 'utf8').trim().split('\n').map(l => l.split('\t')).map(([a, b]) => [+a, +b]);
const dk = 10 ** (DUCK / 20), env = new Float32Array(N).fill(1);
for (const [a, b] of cues) { const s0 = a - .15, s1 = b + .25, rin = .15, rout = .4;
  for (let s = Math.max(0, Math.floor((s0 - rin) * SR)); s < Math.min(N, Math.ceil((s1 + rout) * SR)); s++) { const t = s / SR;
    const u = t < s0 ? (t - (s0 - rin)) / rin : t > s1 ? 1 - (t - s1) / rout : 1, g = 1 - (1 - dk) * Math.max(0, Math.min(1, u)); env[s] = Math.min(env[s], g); } }
const FO = 1.5; for (let s = Math.floor((END - FO) * SR); s < N; s++) env[s] *= Math.max(0, (END - s / SR) / FO);
for (let s = 0; s < N; s++) { mix[2 * s] *= env[s]; mix[2 * s + 1] *= env[s]; }
let peak = 0; for (const v of mix) peak = Math.max(peak, Math.abs(v)); const lim = peak > .7 ? .7 / peak : 1;
const pcm = Buffer.alloc(N * 4); for (let s = 0; s < N; s++) { pcm.writeInt16LE(Math.max(-1, Math.min(1, mix[2 * s] * lim)) * 32767 | 0, s * 4); pcm.writeInt16LE(Math.max(-1, Math.min(1, mix[2 * s + 1] * lim)) * 32767 | 0, s * 4 + 2); }
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
writeFileSync(`${OUT}/music.wav`, Buffer.concat([h, pcm])); writeFileSync(`${OUT}/music_cues.txt`, lines.join('\n') + '\n');
console.log(lines.join('\n')); console.log(`peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS ×${lim.toFixed(2)}; ${cues.length} phrases ducked ${DUCK} dB; ${OUT}/music.wav (${END} s)`);
