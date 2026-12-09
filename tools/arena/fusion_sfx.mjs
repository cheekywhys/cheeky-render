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
  fanfare: 'tasks/long_ring_1_sfx/raw/fanfare_v1.mp3', confetti: 'tasks/long_ring_1_sfx/raw/confetti_v1.mp3', laugh: 'tasks/rivals_1_sfx/raw/laugh_v1.mp3' };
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
    const j = P(S, 'jump'); cues.push([j.t0, 'whoosh', -14], [j.t0 + .2, 'whoosh', -15], [j.t0 + .8, 'applause', -18, 2.5]); }
  else { const b = P(S, 'both'), jc = P(S, 'jumpcaps'); cues.push([b.t0 + .1, 'drum', -17, 1.5], [b.t0 + .9, 'gasp', -15], [jc.t0, 'whoosh', -14], [jc.t0 + .2, 'whoosh', -15]); }
  // lever slaps (the same times as the scene: s1 = t0 + 1.55, jam: t0 + 1.95 and t1 − 1.0)
  const s1 = lv.t0 + (lv.o.jam ? 1.95 : 1.55); cues.push([s1, 'bonk', -12]); if (lv.o.jam) cues.push([s1 + .3, 'laugh', -18], [lv.t1 - 1.0, 'bonk', -11]);
  const h0 = cnt ? cnt.t0 - .3 : lv.t1 - 1.0; cues.push([h0, 'hum', -13, Math.max(1, fl.t0 - h0)]);
  if (big) cues.push([h0 + 2.6, 'hum', -12, Math.max(.5, fl.t0 - h0 - 2.6)], [fl.t0 - .2, 'slowmo', -12]);
  if (S.error) { const er = P(S, 'error'); cues.push([er.t0 + .1, 'error', -12], [er.t0 + 1.0, 'bam', -14], [er.t0 + 1.7, 'bam', -15], [er.t0 + .6, 'laugh', -17]); }
  // the fusion: boom, then 1–2 s of the stands (gasp → cheer) with the machine settling — no words there
  cues.push([fl.t0, 'boom', -8], [fl.t0 + .15, 'gasp', -12], [fl.t0 + 1.1, 'cheer', -13, 2.2]);
  const bt = P(S, 'birth'); cues.push([bt.t0, 'spin', -13], [bt.t0 + 1.1, 'sparkle', -14]);
  const bk = P(S, 'back'); cues.push([bk.t0, 'whoosh', -15], [bk.t0 + .4, 'sparkle', -16], [bk.t0 + 1.8, 'applause', -17, 2.5]);
  if (S.silent) for (const k of ['stage', 'glass']) { const p = P(S, k); if (p) cues.push([p.t0 + .2, 'crickets', -14, Math.min(3, p.t1 - p.t0)]); }
}
cues.sort((a, b) => a[0] - b[0]);
const END = TM.end, tmp = join(OUT, '_sfx'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const parts = [];
for (let g = 0; g < cues.length; g += 24) { const grp = cues.slice(g, g + 24), out = join(tmp, `g${g}.wav`);
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...grp.flatMap(c => ['-i', LIB[c[1]]]), '-filter_complex',
    grp.map((c, k) => `[${k}]aformat=sample_rates=48000:channel_layouts=stereo,${c[3] ? `atrim=0:${c[3].toFixed(2)},afade=t=out:st=${Math.max(0, c[3] - .35).toFixed(2)}:d=0.35,` : ''}volume=${c[2]}dB,adelay=${Math.round(c[0] * 1000)}|${Math.round(c[0] * 1000)}[v${k}]`).join(';') + ';' +
    grp.map((_, k) => `[v${k}]`).join('') + `amix=inputs=${grp.length}:normalize=0:duration=longest,apad,atrim=0:${END}[o]`, '-map', '[o]', '-t', String(END), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out], { encoding: 'utf8', windowsHide: true });
  if (r.status) { console.log('ffmpeg', r.stderr); process.exit(1); } parts.push(out); }
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...parts.flatMap(p => ['-i', p]), '-filter_complex', `${parts.map((_, k) => `[${k}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest[o]`,
  '-map', '[o]', '-t', String(END), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', join(OUT, 'sfx.wav')], { encoding: 'utf8', windowsHide: true });
if (r.status) { console.log('ffmpeg sum', r.stderr); process.exit(1); }
rmSync(tmp, { recursive: true, force: true });
writeFileSync(join(OUT, 'sfx_cues.txt'), cues.map(c => `${c[0].toFixed(2)}\t${c[1]}\t${c[2]} dB${c[3] ? `\t≤${c[3].toFixed(1)} s` : ''}`).join('\n') + '\n');
console.log(`sfx.wav ${END.toFixed(2)} s, ${cues.length} cues`);
