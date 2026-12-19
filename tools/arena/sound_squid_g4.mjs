// tools/arena/sound_squid_g4.mjs — the sound of long_squid_g4 (the final duel, 90 s): node tools/arena/sound_squid_g4.mjs   (copy of sound_squid_g3.mjs)
//   who speaks when = the model's plan (tools/arena/final_model.js FNM.SPEECH); voices out/long_squid_g4/voices/<id>.wav (tools/cloud/squid_g4_voice_chain.mjs);
//   the loudspeaker as game 1: pauses cut to ≤ 0.18 s, tempo ×1.27 «Final game…» / ×1.2 «Player 004…» (pitch kept).
//   SFX: the lines light up (tasks/long_squid_g4_sfx: lights), a body thump on every shove (shove), a whoosh into every slow motion (slowmo),
//   the shot + the thud of KR landing and falling (game 1: tasks/long_squid_probe_sfx shot/thud), the «LEFT: 1» card (game 2: card).
//   Music FNM.MUSIC, −30 LUFS, −6 dB under every line, fade-out 1.2 s.
// -> out/long_squid_g4/sound/mix.wav, cues.txt; tools/arena/data/squid_g4_speech.js (window.SQUID_SPEECH: mouths for the scene + the stop-list).
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); require('./final_model.js'); const M = globalThis.FNM, DUR = M.DUR;
const OUT = 'out/long_squid_g4/sound', V = 'out/long_squid_g4/voices', RAW = 'tasks/long_squid_g4_sfx/raw', P1 = 'tasks/long_squid_probe_sfx/raw', G2 = 'tasks/long_squid_g2_sfx/raw', SPEECH_JS = 'tools/arena/data/squid_g4_speech.js';
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const need = f => { if (!existsSync(f)) throw new Error('missing ' + f); return f; };
// ---- the voice lines
const ID = { 'SPK|Final game. Squid game.': 'SPK_game4', 'SPK|Player 004, eliminated.': 'SPK_out004', 'SPK|Game over.': 'SPK_over4', 'KR|My game!': 'KR_mygame', 'GB|Not today!': 'GB_nottoday',
  'KR|Out of my way!': 'KR_outofway', 'GB|Nice try!': 'GB_nicetry', 'GB|Cheers!': 'GB_cheers', 'KR|Hah!': 'KR_hah', 'GB|Is that all?': 'GB_isthatall', 'KR|Come on!': 'KR_comeon',
  'GB|Whoa!': 'GB_whoa', 'GB|Give up!': 'GB_giveup', 'KR|Never!': 'KR_never' };
const TEMPO = { SPK_game4: 1.27, SPK_out004: 1.2 };
const vf = id => { const src = need(join(V, `${id}.wav`)); if (!TEMPO[id]) return src; const o = join(tmp, `${id}.wav`);
  ff(['-i', src, '-af', `silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.18:stop_threshold=-40dB:stop_silence=0.1,atempo=${TEMPO[id]}`, '-c:a', 'pcm_s16le', o]); return o; };
const cues = [], mouths = [];
for (const L of M.SPEECH) { const id = ID[`${L.who}|${L.text}`]; if (!id) throw new Error('no voice for ' + JSON.stringify(L));
  const f = vf(id), d = dur(f); cues.push({ id, who: L.who, f, start: L.start, end: +(L.start + d).toFixed(3), text: L.text, plan: L.end });
  mouths.push({ who: L.who, start: L.start, end: +(L.start + d).toFixed(3), text: L.text }); }
cues.sort((a, b) => a.start - b.start);
const overl = []; for (let i = 1; i < cues.length; i++) if (cues[i].start < cues[i - 1].end - .02) overl.push(`${cues[i - 1].id} ${cues[i - 1].start}–${cues[i - 1].end} × ${cues[i].id} ${cues[i].start}`);
const offPlan = cues.filter(L => Math.abs(L.end - L.plan) > .06).map(L => `${L.id} ends ${L.end} (plan ${L.plan})`);
let pg = [0, cues[0].start], pe = cues[0].end; for (const L of cues.slice(1)) { if (L.start - pe > pg[1] - pg[0]) pg = [pe, L.start]; pe = Math.max(pe, L.end); } if (DUR - pe > pg[1] - pg[0]) pg = [pe, DUR];
// ---- SFX
const sfx = [], kk = {}; const q = (t, name, db, dir = RAW, nv = 4) => { kk[name] = (kk[name] || 0) + 1; sfx.push({ t, name, db, f: need(join(dir, `${name}_v${((kk[name] - 1) % nv) + 1}.mp3`)) }); };
// owner 13.12: ONLY the shove thumps and the shot (no lights, no slow-motion whoosh, no thuds, no card); no new sounds without a task
for (const s of M.SHOVES) q(M.vOf(s.g) - .03, 'shove', s.kind === 'final' ? -2 : -6);
q(M.SHOT.v, 'shot', -2, P1, 2);
// ---- mix
const lev = (inp, out, I) => ff(['-i', inp, '-af', `aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=${I}:TP=-2:LRA=11,aresample=44100`, '-c:a', 'pcm_s16le', out]);
const ins = [], fl = [], tags = [];
cues.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
const levelled = {}; sfx.forEach((S, i) => { const o = join(tmp, `${S.name}_${S.f.slice(-6, -4)}.wav`); if (!levelled[o]) { lev(S.f, o, -18); levelled[o] = 1; }
  ins.push('-i', o); fl.push(`[${ins.length / 2 - 1}]volume=${S.db}dB,adelay=${Math.round(S.t * 1000)}:all=1[s${i}]`); tags.push(`[s${i}]`); });
const MU = M.MUSIC, mus0 = join(tmp, 'music_raw.wav'), mus = join(tmp, 'music.wav');
ff(['-ss', String(MU.from), '-i', need(MU.file), '-t', String(MU.to - MU.from + .5), '-af', 'aresample=44100,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', mus0]);
const musLen = dur(mus0); if (musLen < DUR - .1) throw new Error(`the music is only ${musLen.toFixed(1)} s`);
const lufs0 = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
ff(['-i', mus0, '-af', `volume=${(MU.lufs - lufs0(mus0)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', mus]);
const spans = []; for (const L of cues) { const a = L.start - .15, e = L.end + .15, s = spans[spans.length - 1]; if (s && a <= s[1]) s[1] = Math.max(s[1], e); else spans.push([a, e]); }
const duck = spans.map(([a, e]) => `between(t,${a.toFixed(2)},${e.toFixed(2)})`).join('+'), dk = Math.pow(10, MU.duckDb / 20).toFixed(4);
ins.push('-i', mus); fl.push(`[${ins.length / 2 - 1}]volume='if(${duck},${dk},1)':eval=frame,afade=t=out:st=${(DUR - MU.fadeOut).toFixed(2)}:d=${MU.fadeOut}[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
const script = join(tmp, 'filter.txt'); writeFileSync(script, fl.join(';\n'));
ff([...ins, '-/filter_complex', script, '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
mouths.sort((a, b) => a.start - b.start);
writeFileSync(SPEECH_JS, `// written by tools/arena/sound_squid_g4.mjs — who speaks when (video s), the real take lengths\nwindow.SQUID_SPEECH = ${JSON.stringify(mouths)};\n`);
// ---- levels + report
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); const S = r.stderr.slice(r.stderr.lastIndexOf('Summary:')), m = S.match(/I:\s+(-?[\d.]+) LUFS/); return m ? +m[1] : NaN; };
const mL = lufs(mus), sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `voice cues (${cues.length}):\n${cues.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(4)} ${L.id.padEnd(12)} «${L.text}»`).join('\n')}\n` +
  `overlaps of voice cues: ${overl.length ? overl.join('; ') : 'none'}\nlengths off the model's plan: ${offPlan.length ? offPlan.join('; ') : 'none'}\n` +
  `longest pause without a voice: ${(pg[1] - pg[0]).toFixed(2)} s (${pg[0].toFixed(2)}–${pg[1].toFixed(2)}) ${pg[1] - pg[0] > 8.05 ? 'КРАСНОЕ' : 'OK'}\n` +
  `sfx (${sfx.length}):\n${sfx.map(S => `  ${S.t.toFixed(2)}  ${S.name} ${S.db} dB  ${S.f}`).join('\n')}\n` +
  `music: ${MU.file} ${MU.from}–${MU.to} s, bed ${mL} LUFS (target ${MU.lufs}), ${MU.duckDb} dB under lines, fade-out ${MU.fadeOut} s\n` +
  `silence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
if (longest > 1 || overl.length) process.exitCode = 1;
