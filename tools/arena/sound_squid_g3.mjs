// tools/arena/sound_squid_g3.mjs — the sound of long_squid_g3 (glass bridge, 180 s): node tools/arena/sound_squid_g3.mjs
//   who speaks when = the model's plan (tools/arena/glass_model.js GLM.SPEECH); voices out/long_squid_g3/voices/<id>.wav (tools/cloud/squid_g3_voice_chain.mjs);
//   SFX (ElevenLabs, tasks/long_squid_g3_sfx/raw): the crack at every crack start, the shatter at every shatter; falling cries = the ready ones of game 2
//   (tasks/long_squid_g2_sfx/raw/cry_v1…4); music Stats 0 … 180, −30 LUFS, −6 dB under every line, fade-out 1.2 s.
// -> out/long_squid_g3/sound/mix.wav, cues.txt; tools/arena/data/squid_g3_speech.js (window.SQUID_SPEECH: mouths for the scene + the stop-list).
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); require('./glass_model.js'); const M = globalThis.GLM, DUR = M.DUR;
const OUT = 'out/long_squid_g3/sound', V = 'out/long_squid_g3/voices', RAW = 'tasks/long_squid_g3_sfx/raw', CRY = 'tasks/long_squid_g2_sfx/raw', SPEECH_JS = 'tools/arena/data/squid_g3_speech.js';
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const need = f => { if (!existsSync(f)) throw new Error('missing ' + f); return f; };
// ---- the voice lines
const ID = { 'SPK|Game three. Glass bridge.': 'SPK_game3', 'SPK|Game three is over.': 'SPK_over3', 'FR|Which one?': 'FR_which', 'FI|Which one?': 'FI_which', 'NG|Just go!': 'NG_go',
  'GR|Wait, no!': 'GR_wait', 'NG|Sorry!': 'NG_sorry', 'UA|Hurry up!': 'UA_hurry', 'GB|Hurry up!': 'GB_hurry', "GB|We're safe!": 'GB_safe',
  'MA|Please hold!': 'MA_hold', "BE|Don't look down!": 'BE_down', 'SE|Here I go!': 'SE_go', 'LB|Okay, okay.': 'LB_okay', 'KR|Almost there!': 'KR_almost' };   // fix2
const cues = [], mouths = [];
for (const L of M.SPEECH.filter(L => !L.cry)) { const id = ID[`${L.who}|${L.text}`]; if (!id) throw new Error('no voice for ' + JSON.stringify(L));
  const f = need(join(V, `${id}.wav`)), d = dur(f); cues.push({ id, who: L.who, f, start: L.start, end: +(L.start + d).toFixed(3), text: L.text });
  if (L.who !== 'SPK') mouths.push({ who: L.who, start: L.start, end: +(L.start + d).toFixed(3), text: L.text }); else mouths.push({ who: 'SPK', start: L.start, end: +(L.start + d).toFixed(3), text: L.text }); }
cues.sort((a, b) => a.start - b.start);
const overl = []; for (let i = 1; i < cues.length; i++) if (cues[i].start < cues[i - 1].end - .02) overl.push(`${cues[i - 1].id} ${cues[i - 1].start}–${cues[i - 1].end} × ${cues[i].id} ${cues[i].start}`);
// ---- SFX: per fall the crack (its start), the shatter, the cry
const sfx = [], kk = {}; const q = (t, name, db, dir = RAW, nv = 4) => { kk[name] = (kk[name] || 0) + 1; sfx.push({ t, name, db, f: need(join(dir, `${name}_v${((kk[name] - 1) % nv) + 1}.mp3`)) }); };
for (const a of M.FALLS) { q(a.tc, 'crack', -5); q(a.ts - .02, 'shatter', -2);
  const cry = M.SPEECH.find(L => L.cry && L.who === a.who); q(cry.start, 'cry', -8, CRY, 4); mouths.push({ who: a.who, start: cry.start, end: cry.end, text: '(falling cry)', cry: 1 }); }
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
writeFileSync(SPEECH_JS, `// written by tools/arena/sound_squid_g3.mjs — who speaks when (video s); cry = a wordless falling cry (ElevenLabs, game 2)\nwindow.SQUID_SPEECH = ${JSON.stringify(mouths)};\n`);
// ---- levels + report
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); const S = r.stderr.slice(r.stderr.lastIndexOf('Summary:')), m = S.match(/I:\s+(-?[\d.]+) LUFS/); return m ? +m[1] : NaN; };
const mL = lufs(mus), sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `voice cues (${cues.length}):\n${cues.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(4)} ${L.id.padEnd(10)} «${L.text}»`).join('\n')}\n` +
  `overlaps of voice cues: ${overl.length ? overl.join('; ') : 'none'}\n` +
  `sfx (${sfx.length}):\n${sfx.map(S => `  ${S.t.toFixed(2)}  ${S.name} ${S.db} dB  ${S.f}`).join('\n')}\n` +
  `music: ${MU.file} ${MU.from}–${MU.to} s, bed ${mL} LUFS (target ${MU.lufs}), ${MU.duckDb} dB under lines, fade-out ${MU.fadeOut} s\n` +
  `silence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
if (longest > 1) process.exitCode = 1;
