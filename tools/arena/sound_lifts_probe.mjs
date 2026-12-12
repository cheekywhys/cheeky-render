// tools/arena/sound_lifts_probe.mjs — the sound of long_lifts_probe: node tools/arena/sound_lifts_probe.mjs [positions.json]
//   voices  out/long_lifts_probe/voices/<id>.wav (−16 LUFS, tools/cloud/lifts_voice_chain.mjs) at the cue times below (pushed later if they would overlap);
//   music   music_lib/On The Eve … .mp3 from 0, −30 LUFS, −6 dB under every line (soft 0.15 s edges), fade-out 1.5 s at the end;
//   SFX     ONLY on falls (ENGINE card «ЗВУК»): glass break at the crack, a falling whistle at every «out», a lava plop at every plop
//           (tasks/long_lifts_probe_sfx/raw/<name>_v1|v2.mp3, variants alternate, each levelled to −18 LUFS then its gain).
// -> out/long_lifts_probe/sound/mix.wav (44.1 kHz stereo, the whole video), cues.txt, and tools/arena/data/lifts_probe_speech.js
//    (window.LIFTS_SPEECH: who speaks when — the scene's timeline meta for the stop-list).
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const POS = process.argv[2] || 'out/long_lifts_probe/physics/positions.json', P = JSON.parse(readFileSync(POS, 'utf8'));
const OUT = 'out/long_lifts_probe/sound', V = 'out/long_lifts_probe/voices', RAW = 'tasks/long_lifts_probe_sfx/raw';
const MUSIC = join('music_lib', readdirSync('music_lib').find(n => /^On The Eve/.test(n)));
const vOf = g => g < 3 ? g : g + 5, DUR = vOf(P.dur);
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); };
mkdirSync(OUT, { recursive: true });
const ev = (type, id) => P.events.find(e => e.type === type && (!id || e.id === id));
// ---- voice cues (video time; storyboard STORYBOARD_long_lifts_probe.md) ----
const CUES = [['E1', 'EARTH', .15], ['E2', 'EARTH', 4.0], ['E3', 'EARTH', vOf(ev('out', 'SE').t) + .15], ['E4', 'EARTH', vOf(P.splash[0].t) + .05]   /* splash.t = the warning start (lifts_core: hit 0.8 s later) */,
  ['KE_nonono_b', 'KE', vOf(ev('land', 'KE') && P.events.filter(e => e.type === 'land' && e.id === 'KE')[2].t) + 1.3], ['E5', 'EARTH', vOf(ev('out', 'KE').t) + .1],
  ['E6', 'EARTH', vOf(P.events.find(e => e.type === 'shove' && e.id === 'KR').t) + .05], ['E7', 'EARTH', vOf(ev('finish', 'MX').t) + .1]];
const lines = []; let lastEnd = 0;
for (const [id, who, t] of CUES) { const f = join(V, `${id}.wav`); if (!existsSync(f)) throw new Error('missing voice ' + f); const d = dur(f), s = Math.max(t, lastEnd + .12);
  lines.push({ id, who, f, start: +s.toFixed(3), end: +(s + d).toFixed(3), d }); lastEnd = s + d; }
// ---- SFX cues: only falls ----
const sfx = []; let k = 0; const q = (t, name, db) => sfx.push({ t, name, db, f: join(RAW, `${name}_v${(k++ % 2) + 1}.mp3`) });
for (const [pid, tb] of Object.entries(P.breaks || {})) q(vOf(tb) - .02, 'glass', -3);
for (const e of P.events.filter(e => e.type === 'out')) q(vOf(e.t) + (e.how === 'crack' ? .2 : .08), 'whistle', -8);
for (const e of P.events.filter(e => e.type === 'plop')) q(vOf(e.t) - .05, 'plop', -4);
// ---- mix ----
const lev = (inp, out, I) => ff(['-i', inp, '-af', `aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=${I}:TP=-2:LRA=11,aresample=44100`, '-c:a', 'pcm_s16le', out]);
const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const ins = [], fl = [], tags = [];
lines.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
const levelled = {}; sfx.forEach((S, i) => { const o = join(tmp, `${S.name}_${S.f.slice(-6, -4)}.wav`); if (!levelled[o]) { lev(S.f, o, -18); levelled[o] = 1; }
  ins.push('-i', o); fl.push(`[${ins.length / 2 - 1}]volume=${S.db}dB,adelay=${Math.round(S.t * 1000)}:all=1[s${i}]`); tags.push(`[s${i}]`); });
const mus = join(tmp, 'music.wav'); ff(['-i', MUSIC, '-t', String(DUR + .5), '-af', 'aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-30:TP=-6:LRA=11,aresample=44100', '-c:a', 'pcm_s16le', mus]);
const duck = lines.map(L => `between(t,${(L.start - .15).toFixed(2)},${(L.end + .25).toFixed(2)})`).join('+');
ins.push('-i', mus); fl.push(`[${ins.length / 2 - 1}]volume='if(${duck},0.5012,1)':eval=frame,afade=t=out:st=${(DUR - 1.5).toFixed(2)}:d=1.5[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
ff([...ins, '-filter_complex', fl.join(';'), '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
writeFileSync('tools/arena/data/lifts_probe_speech.js', `// written by tools/arena/sound_lifts_probe.mjs — who speaks when (video s)\nwindow.LIFTS_SPEECH = ${JSON.stringify(lines.map(L => ({ id: L.id, who: L.who, start: L.start, end: L.end })))};\n`);
const silences = []; let prev = 0; for (const L of lines) { if (L.start - prev > 0) silences.push([prev, L.start]); prev = L.end; } silences.push([prev, DUR]);
const pick = [3, 8], gaps = silences.map(([a, b]) => { const g = b <= pick[0] || a >= pick[1] ? b - a : Math.max(Math.min(b, pick[0]) - a, 0) + Math.max(b - Math.max(a, pick[1]), 0); return { a, b, g }; });
const txt = `voices (${lines.length}):\n${lines.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(5)} ${L.id}`).join('\n')}\nsfx (${sfx.length}):\n${sfx.map(S => `  ${S.t.toFixed(2)}  ${S.name} ${S.db} dB  ${S.f}`).join('\n')}\n` +
  `music: ${MUSIC} −30 LUFS, −6 dB under lines\nlongest silence without a voice: ${Math.max(...gaps.map(x => x.g)).toFixed(2)} s (${gaps.sort((x, y) => y.g - x.g)[0].a.toFixed(2)}…)\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
