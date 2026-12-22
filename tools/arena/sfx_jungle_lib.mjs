// tools/arena/sfx_jungle_lib.mjs — builds sfx_lib/jungle/<name>.wav from the 2 raw ElevenLabs takes (raw/<name>_v1|v2.mp3).
// Pick by measurement: mean volume (louder wins), a take with > 35 % near-silence or a hard cut at the end loses. Level: mean −16 dB, peak ≤ −0.5 dB.
// usage: node tools/arena/sfx_jungle_lib.mjs            → writes the wavs + picks.json (README is written by hand from picks.json)
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const LIB = 'sfx_lib/jungle', jobs = JSON.parse(readFileSync(join(LIB, 'jobs.json'), 'utf8'));
const meas = f => { const r = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect,silencedetect=n=-45dB:d=0.25', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const mv = +(/mean_volume: (-?[\d.]+)/.exec(r) || [0, -99])[1], mx = +(/max_volume: (-?[\d.]+)/.exec(r) || [0, -99])[1], dur = +(/Duration: (\d+):(\d+):([\d.]+)/.exec(r) || []).slice(1).reduce((a, v) => a * 60 + +v, 0);
  const sil = [...r.matchAll(/silence_duration: ([\d.]+)/g)].reduce((a, m) => a + +m[1], 0);
  // tail level: last 0.08 s — a loud tail on a non-loop = cut off
  const t = spawnSync('ffmpeg', ['-hide_banner', '-sseof', '-0.08', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, tail = +(/mean_volume: (-?[\d.]+)/.exec(t) || [0, -99])[1];
  return { mv, mx, dur, sil, tail }; };
const picks = {};
for (const j of jobs) { const M = [1, 2].map(k => ({ k, ...meas(join(LIB, 'raw', `${j.name}_v${k}.mp3`)) }));
  const score = m => m.mv - (m.sil / m.dur > .35 ? 20 : 0) - (!j.loop && m.tail > m.mv + 3 ? 6 : 0);
  const best = M.slice().sort((a, b) => score(b) - score(a))[0], gain = Math.min(-16 - best.mv, -0.5 - best.mx);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', join(LIB, 'raw', `${j.name}_v${best.k}.mp3`), '-af', `volume=${gain.toFixed(2)}dB`, '-ar', '44100', '-ac', '1', join(LIB, j.name + '.wav')]);
  picks[j.name] = { take: `v${best.k}`, dur: +best.dur.toFixed(2), loop: !!j.loop, mean: best.mv, max: best.mx, gain: +gain.toFixed(1), other: M.filter(m => m !== best).map(m => ({ mean: m.mv, sil: +m.sil.toFixed(2), tail: m.tail }))[0] };
  console.log(j.name.padEnd(16), picks[j.name].take, `${best.dur.toFixed(2)} s mean ${best.mv} max ${best.mx} gain ${gain.toFixed(1)} | other mean ${picks[j.name].other.mean}`); }
writeFileSync(join(LIB, 'picks.json'), JSON.stringify(picks, null, 1));
