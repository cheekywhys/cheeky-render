// tools/arena/fusion_sfx.mjs — long_fusion_1 sound effects placed from tools/arena/data/fusion_timing.json (the same phases the scene draws).
//   node tools/arena/fusion_sfx.mjs  → out/long_fusion_1/voices/sfx.wav (48 kHz stereo, whole video) + sfx_cues.txt
// Sounds: tasks/long_fusion_1_sfx/raw (drumroll, machine hum, crickets, error buzzer — ElevenLabs 09.12) + the earlier libraries (long_ring_1, penalty_1, rivals_1).
// Levels are set under the voice (voice lines are −16 LUFS each): most cues −12…−18 dB; the flash boom and the crowd reaction after it are louder
// (the 1–2 s without words after every fusion = the stands react + the machine sounds, owner 09.12).
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
const OUT = 'out/long_fusion_1/voices', TM = JSON.parse(readFileSync('tools/arena/data/fusion_timing.json', 'utf8'));
const LIB = { horn: 'tasks/long_ring_1_sfx/raw/horn_v1.mp3', drum: 'tasks/long_fusion_1_sfx/raw/drumroll_v1.mp3', gasp: 'tasks/long_ring_1_sfx/raw/gasp_v1.mp3',
  whoosh: 'tasks/rivals_1_sfx/raw/whoosh_v1.mp3', bonk: 'tasks/long_ring_1_sfx/raw/bonk_v1.mp3', hum: 'tasks/long_fusion_1_sfx/raw/machine_hum_v1.mp3',
  boom: 'tasks/rivals_1_sfx/raw/boom_v1.mp3', cheer: 'tasks/long_ring_1_sfx/raw/cheer_v1.mp3', applause: 'tasks/penalty_1_sfx/raw/applause_polite_v1.mp3',
  sparkle: 'tasks/penalty_1_sfx/raw/sparkle_v1.mp3', spin: 'tasks/long_ring_1_sfx/raw/spin_v1.mp3', crickets: 'tasks/long_fusion_1_sfx/raw/crickets_v1.mp3',
  error: 'tasks/long_fusion_1_sfx/raw/error_buzz_v1.mp3', bam: 'tasks/long_ring_1_sfx/raw/bam_v1.mp3', slowmo: 'tasks/long_ring_1_sfx/raw/slowmo_v1.mp3',
  fanfare: 'tasks/long_ring_1_sfx/raw/fanfare_v1.mp3', confetti: 'tasks/long_ring_1_sfx/raw/confetti_v1.mp3', laugh: 'tasks/rivals_1_sfx/raw/laugh_v1.mp3',
  waves: 'tasks/rivals_1_sfx/raw/waves_v1.mp3', hooves: 'tasks/penalty_1_sfx/raw/cleats_run_v1.mp3', click: 'tasks/penalty_1_sfx/raw/protractor_click_v1.mp3', boing: 'tasks/hand_of_god_1_sfx/raw/jump_v1.mp3' };   // fix1 10.12
for (const [k, f] of Object.entries(LIB)) if (!existsSync(f)) { console.log('missing sound', k, f); process.exit(1); }
const cues = [];   // [t, sound, gain dB, max length s]
const P = (S, k) => S.phases.find(p => p.k === k);
for (const S of TM.segs) {
  if (S.kind === 'hook') cues.push([0, 'cheer', -12, 4], [.2, 'horn', -14]);
  if (S.kind === 'bow') cues.push([S.t0 + .3, 'whoosh', -14], [S.t0 + 1.5, 'cheer', -14, 4], [S.t0 + 3, 'confetti', -12], [S.t0 + 5, 'applause', -16, 6]);
  if (S.kind === 'award') { const a1 = P(S, 'award1'); cues.push([S.t0 + .2, 'drum', -14, 3]); for (const k of ['award3', 'award2']) cues.push([P(S, k).t0 + .3, 'applause', -16, 3]);
    cues.push([a1.t0 + .3, 'fanfare', -12], [a1.t0 + 1.0, 'confetti', -12], [a1.t0 + 1.2, 'cheer', -14, 4]); }
  if (S.kind !== 'round') continue;
  const fl = P(S, 'flash'), big = fl.o.big, lv = P(S, 'lever'), cnt = P(S, 'count');
  cues.push([S.t0 + .05, 'horn', -16]);
  if (!S.fast) { cues.push([P(S, 'search').t0 + .1, 'drum', -16, 3], [P(S, 'pickA').t0, 'gasp', -15], [P(S, 'pickB').t0, 'gasp', -15]);
    const j = P(S, 'jump'); cues.push([j.t0 - .3, 'whoosh', -14], [j.t0 + .2, 'whoosh', -15], [j.t0 + .8, 'applause', -18, 2.5]); }
  else { const b = P(S, 'both'), jc = P(S, 'jumpcaps'); cues.push([b.t0 + .1, 'drum', -17, 1.5], [b.t0 + .9, 'gasp', -15], [jc.t0 - .3, 'whoosh', -14], [jc.t0 + .2, 'whoosh', -15]); }
  // lever slaps (the same times as the scene: s1 = t0 + 1.55, jam: t0 + 1.95 and t1 − 1.0)
  const s1 = lv.o.by && lv.lines.length ? lv.lines[lv.lines.length - 1].b + .75 : lv.t0 + (lv.o.jam ? 1.95 : 1.55);   // = pullAt in the scene (R12: the USA pulls)
  if (lv.o.by && lv.lines.length) cues.push([s1 - .9, 'whoosh', -16], [s1 + .45, 'whoosh', -17]);   // hop out / hop back
  cues.push([s1, 'bonk', -12]); if (lv.o.jam) cues.push([s1 + .25, 'gasp', -17], [lv.t1 - 1.0, 'bonk', -11]);   // owner 09.12: a failure = shock (gasp), laughter only on «Ha-ha-ha»
  const h0 = cnt ? cnt.t0 - .3 : lv.t1 - 1.0; cues.push([h0, 'hum', -13, Math.max(1, fl.t0 - h0)]);
  if (big) cues.push([h0 + 2.6, 'hum', -12, Math.max(.5, fl.t0 - h0 - 2.6)], [fl.t0 - .2, 'slowmo', -12]);
  if (S.error) { const er = P(S, 'error'); cues.push([er.t0 + .1, 'error', -12], [er.t0 + 1.0, 'bam', -14], [er.t0 + 1.7, 'bam', -15], [er.t0 + .2, 'gasp', -15]); }
  // the fusion: boom, then 1–2 s of the stands (gasp → cheer) with the machine settling — no words there
  cues.push([fl.t0, 'boom', -8], [fl.t0 + .15, 'gasp', -12], [fl.t0 + 1.1, 'cheer', -13, 2.2]);
  const bt = P(S, 'birth'); cues.push([bt.t0, 'spin', -13], [bt.t0 + 1.1, 'sparkle', -14]);
  const bk = P(S, 'back'); cues.push([bk.t0, 'whoosh', -15], [bk.t0 + .4, 'sparkle', -16], [bk.t0 + 1.8, 'applause', -17, 2.5]);
  // fix1 10.12: the one-off scenes (each once in the video)
  if (S.meter) cues.push([bt.t0 + .7, 'boing', -9], [bt.t0 + 1.15, 'whoosh', -15]);   // owner 10.12: the meter pops off on a spring, no confetti
  if (S.surf) { const j = P(S, 'jump'); cues.push([j.t0 - .3, 'waves', -12, 2.4], [j.t0 + .25, 'waves', -10, 1.2]); }
  if (S.race) { const j = P(S, 'jump'); cues.push([j.t0 + .2, 'hooves', -12, 2.0], [j.t0 - .3 + 2.5, 'click', -6], [P(S, 'caps').t0, 'hooves', -16, 1.6]); }
  for (const p of S.phases) if (p.o.vuvu) cues.push([p.t0, 'horn', -8, 1.4]);
  if (S.dance) { const st = P(S, 'stage'); cues.push([st.t0 + .2, 'applause', -16, Math.min(4, st.t1 - st.t0)]); }
  if (S.silent) for (const k of ['stage', 'glass']) { const p = P(S, k); if (p) cues.push([p.t0 + .2, 'crickets', -14, Math.min(3, p.t1 - p.t0)]); }
}
cues.sort((a, b) => a[0] - b[0]);
// mix in Node (09.12: one big ffmpeg amix graph per 24 cues hung at random under low RAM): every sound decoded ONCE to 48 kHz stereo float,
// then added into one buffer (gain, optional cut ≤ c[3] s with a 0.35 s fade-out), clipped to 16 bit like amix normalize=0 did
const END = TM.end, SR = 48000, N = Math.ceil(END * SR), mix = new Float32Array(N * 2), dec = {};
const load = k => dec[k] || (dec[k] = (() => { const r = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', LIB[k], '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-'], { windowsHide: true, maxBuffer: 1 << 30, timeout: 60000 });
  if (r.status || r.error) { console.log('ffmpeg decode', k, r.error ? String(r.error) : String(r.stderr)); process.exit(1); }
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length)); })());
for (const [t, k, db, cut] of cues) { const s = load(k), g = Math.pow(10, db / 20), n0 = Math.round(t * SR), len = Math.min(s.length / 2, cut ? Math.round(cut * SR) : Infinity), fs = cut ? Math.max(0, len - Math.round(.35 * SR)) : len;
  for (let i = 0; i < len && n0 + i < N; i++) { if (n0 + i < 0) continue; const f = i < fs ? 1 : 1 - (i - fs) / (len - fs); mix[(n0 + i) * 2] += s[i * 2] * g * f; mix[(n0 + i) * 2 + 1] += s[i * 2 + 1] * g * f; } }
const wav = Buffer.alloc(44 + N * 4); wav.write('RIFF', 0); wav.writeUInt32LE(36 + N * 4, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N * 2; i++) wav.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(mix[i] * 32767))), 44 + i * 2);
writeFileSync(join(OUT, 'sfx.wav'), wav);
writeFileSync(join(OUT, 'sfx_cues.txt'), cues.map(c => `${c[0].toFixed(2)}\t${c[1]}\t${c[2]} dB${c[3] ? `\t≤${c[3].toFixed(1)} s` : ''}`).join('\n') + '\n');
console.log(`sfx.wav ${END.toFixed(2)} s, ${cues.length} cues`);
