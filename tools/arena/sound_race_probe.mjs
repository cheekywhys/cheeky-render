// tools/arena/sound_race_probe.mjs — the sound of long_race_probe (start + stage 1 London, 64.5 s): node tools/arena/sound_race_probe.mjs
//   who speaks when = the plan in tools/arena/scene_race.js (RACE.PLAN, copied below as IDs in the same order); voices out/long_race_probe/voices/<id>.wav
//   (tools/cloud/race_probe_voice_chain.mjs). BR_shower ×1.2 (pitch kept). NO sound effects (task: the Big Ben bell only if a ready one exists — none).
//   Music «Racecar» (music_lib), −30 LUFS, −6 dB under every line, fade-out 1.5 s.
// -> out/long_race_probe/sound/mix.wav, cues.txt; tools/arena/data/race_speech.js (window.RACE_SPEECH: mouths for the scene).
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); globalThis.window = globalThis; require('./race_model.js'); const DUR = globalThis.RMODEL.T.END;
const OUT = 'out/long_race_probe/sound', V = 'out/long_race_probe/voices', SPEECH_JS = 'tools/arena/data/race_speech.js';
const MU = { file: 'music_lib/Racecar - The Grey Room _ Density & Time.mp3', from: 0, lufs: -30, duckDb: -6, fadeOut: 1.5 };
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const need = f => { if (!existsSync(f)) throw new Error('missing ' + f); return f; };
// the plan (same order and starts as RACE.PLAN in scene_race.js)
const PLAN = [['E_welcome', 'EARTH', .30, 'Welcome to the World Grand Race! Eight countries, five worlds, one finish line — at the Grand Canyon!'], ['E_pick', 'EARTH', 6.65, 'Pick your racer in the comments — now!'],
  ['IT_myself', 'IT', 8.95, 'I pick myself. Obviously.'], ['DE_checked', 'DE', 11.05, 'Engines checked. Tires checked.'], ['JP_early', 'JP', 13.40, 'I arrived forty minutes early.'], ['NG_music', 'NG', 15.55, 'Turn up the music!'],
  ['E_count', 'EARTH', 17.54, 'Three... two... one... go!'], ['IT_espresso', 'IT', 20.95, 'Wait — my espresso!'], ['E_coffee', 'EARTH', 22.70, 'Italy is still drinking coffee!'], ['IT_calma', 'IT', 25.30, "Calma! I'm coming!"],
  ['E_stage1', 'EARTH', 29.0, "Stage one: London. It's raining. Of course it's raining."], ['GB_lovely', 'GB', 32.8, 'Lovely weather today!'], ['BR_shower', 'BR', 34.45, 'This is not weather. This is a shower!'],
  ['MX_sorry', 'MX', 38.70, 'Sorry, amigo!'], ['DE_clean', 'DE', 40.05, 'My car was clean. Was.'], ['E_bridge', 'EARTH', 43.6, 'Tower Bridge is opening! Jump or wait!'], ['JP_wait', 'JP', 45.95, 'I will wait. Rules are rules.'],
  ['NG_hold', 'NG', 49.10, 'Hold your seats!'], ['IT_mamma', 'IT', 52.45, 'Mamma mia, bellissimo!'], ['GB_bong', 'GB', 55.5, "Bong... four o'clock. Tea time."], ['E_tea', 'EARTH', 58.75, 'Britain stopped for tea. In the middle of a race.'],
  ['BR_bring', 'BR', 62.5, 'Bring me one too!']];
const TEMPO = { BR_shower: 1.2 };
const vf = id => { const src = need(join(V, `${id}.wav`)); if (!TEMPO[id]) return src; const o = join(tmp, `${id}.wav`); ff(['-i', src, '-af', `atempo=${TEMPO[id]}`, '-c:a', 'pcm_s16le', o]); return o; };
const cues = PLAN.map(([id, who, start, text]) => { const f = vf(id), d = dur(f); return { id, who, f, start, end: +(start + d).toFixed(3), text }; }).sort((a, b) => a.start - b.start);
const overl = []; for (let i = 1; i < cues.length; i++) if (cues[i].start < cues[i - 1].end - .02) overl.push(`${cues[i - 1].id} ${cues[i - 1].start}–${cues[i - 1].end} × ${cues[i].id} ${cues[i].start}`);
let pg = [0, cues[0].start], pe = cues[0].end; for (const L of cues.slice(1)) { if (L.start - pe > pg[1] - pg[0]) pg = [pe, L.start]; pe = Math.max(pe, L.end); } if (DUR - pe > pg[1] - pg[0]) pg = [pe, DUR];
const late = cues.filter(L => L.end > DUR - .3).map(L => `${L.id} ends ${L.end}`);
// ---- mix
const ins = [], fl = [], tags = [];
cues.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
const mus0 = join(tmp, 'music_raw.wav'), mus = join(tmp, 'music.wav');
ff(['-ss', String(MU.from), '-i', need(MU.file), '-t', String(DUR + .5), '-af', 'aresample=44100,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', mus0]);
const musLen = dur(mus0); if (musLen < DUR - .1) throw new Error(`the music is only ${musLen.toFixed(1)} s`);
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
ff(['-i', mus0, '-af', `volume=${(MU.lufs - lufs(mus0)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', mus]);
const spans = []; for (const L of cues) { const a = L.start - .15, e = L.end + .15, s = spans[spans.length - 1]; if (s && a <= s[1]) s[1] = Math.max(s[1], e); else spans.push([a, e]); }
const duck = spans.map(([a, e]) => `between(t,${a.toFixed(2)},${e.toFixed(2)})`).join('+'), dk = Math.pow(10, MU.duckDb / 20).toFixed(4);
ins.push('-i', mus); fl.push(`[${ins.length / 2 - 1}]volume='if(${duck},${dk},1)':eval=frame,afade=t=out:st=${(DUR - MU.fadeOut).toFixed(2)}:d=${MU.fadeOut}[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
const script = join(tmp, 'filter.txt'); writeFileSync(script, fl.join(';\n'));
ff([...ins, '-/filter_complex', script, '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
const mouths = cues.map(L => ({ who: L.who, start: L.start, end: L.end, text: L.text }));
writeFileSync(SPEECH_JS, `// written by tools/arena/sound_race_probe.mjs — who speaks when (video s), the real take lengths\nwindow.RACE_SPEECH = ${JSON.stringify(mouths)};\n`);
// ---- report
const mL = lufs(mus), sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `voice cues (${cues.length}):\n${cues.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(5)} ${L.id.padEnd(12)} «${L.text}»`).join('\n')}\n` +
  `overlaps of voice cues: ${overl.length ? overl.join('; ') : 'none'}\nlines past the end: ${late.length ? late.join('; ') : 'none'}\n` +
  `longest pause without a voice: ${(pg[1] - pg[0]).toFixed(2)} s (${pg[0].toFixed(2)}–${pg[1].toFixed(2)}) ${pg[1] - pg[0] > 8.05 ? 'КРАСНОЕ' : 'OK'}\n` +
  `sfx: none (no ready Big Ben bell in the library; no new sounds)\n` +
  `music: ${MU.file} from ${MU.from} s, bed ${mL} LUFS (target ${MU.lufs}), ${MU.duckDb} dB under lines, fade-out ${MU.fadeOut} s\n` +
  `silence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
if (longest > 1 || overl.length || late.length) process.exitCode = 1;
