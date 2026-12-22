// tools/arena/sound_squid_g2.mjs — the sound of long_squid_g2 (tug of war, 138 s): node tools/arena/sound_squid_g2.mjs
//   who speaks when = the model's plan (tools/arena/tug_model.js TUGM.SPEECH); voices out/long_squid_g2/voices/<id>.wav (tools/cloud/squid_g2_voice_chain.mjs):
//   the loudspeaker (Kore), GR / CA / BR shouts; «Pull!» of a team = three takes layered (+ a pitch per team so the four teams differ);
//   SFX (ElevenLabs, tasks/long_squid_g2_sfx/raw): the axe released + the chop (both matches), the rope creaking on every heave, the chain of the
//   new rope, a wordless cry for every faller, the «LEFT» card thump; music Racecar 0 … TUGM.MUSIC.to, −30 LUFS, −6 dB under every line, fade-out 1.2 s.
// -> out/long_squid_g2/sound/mix.wav, cues.txt; tools/arena/data/squid_g2_speech.js (window.SQUID_SPEECH: mouths for the scene + the stop-list).
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); require('./tug_model.js'); const T = globalThis.TUGM, DUR = T.DUR;
const OUT = 'out/long_squid_g2/sound', V = 'out/long_squid_g2/voices', RAW = 'tasks/long_squid_g2_sfx/raw', SPEECH_JS = 'tools/arena/data/squid_g2_speech.js';
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const need = f => { if (!existsSync(f)) throw new Error('missing ' + f); return f; };
// ---- the voice lines (one cue per line; a team chant = one cue for 9 mouths)
const ID = { 'Game two. Tug of war.': 'SPK_game2', 'Nine players per team.': 'SPK_nine', 'Game two is over.': 'SPK_over2' };
const idOf = L => L.who === 'SPK' ? ID[L.text] : { 'CA|Hold on!': 'CA_hold', 'BR|Hold on!': 'BR_hold', 'GR|Hold on!': 'GR_hold', 'BR|Too easy!': 'BR_easy', 'GR|Lean back!': 'GR_lean', 'GR|Three steps!': 'GR_three', 'GR|We did it!': 'GR_did' }[`${L.who}|${L.text}`];
const PITCH = { 1: 1.0, 2: .93, 3: .88, 4: 1.07 };   // the four teams' chants: one pitch each
const chantFile = {};
const chant = t => { if (chantFile[t]) return chantFile[t]; const o = join(tmp, `pull_t${t}.wav`), p = PITCH[t];
  ff(['-i', need(join(V, 'PULL_a.wav')), '-i', need(join(V, 'PULL_b.wav')), '-i', need(join(V, 'PULL_c.wav')), '-filter_complex',
    ['a', 'b', 'c'].map((x, i) => `[${i}]silenceremove=start_periods=1:start_threshold=-45dB,aresample=44100,asetrate=${Math.round(44100 * p * (1 + .03 * (i - 1)))},aresample=44100,atempo=${(1 / p).toFixed(4)},adelay=${i * 35}[${x}]`).join(';') +
    ';[a][b][c]amix=inputs=3:normalize=0,volume=-3dB', '-c:a', 'pcm_s16le', o]); return chantFile[t] = o; };
const plan = T.SPEECH.filter(L => !L.cry), cues = [], mouths = [];
const seen = new Set();
for (const L of plan) {
  const w = T.WHO[L.who];
  if (L.text === 'Pull!') { const key = `${w.team}@${L.start}`; const f = chant(w.team), d = dur(f);
    mouths.push({ who: L.who, start: L.start, end: +(L.start + Math.min(d, .9)).toFixed(3), text: L.text });
    if (!seen.has(key)) { seen.add(key); cues.push({ id: `PULL_t${w.team}`, who: `T${w.team}`, f, start: L.start, end: +(L.start + d).toFixed(3), text: 'Pull!' }); } continue; }
  const id = idOf(L); if (!id) throw new Error('no voice for ' + JSON.stringify(L));
  const f = need(join(V, `${id}.wav`)), d = dur(f);
  cues.push({ id, who: L.who, f, start: L.start, end: +(L.start + d).toFixed(3), text: L.text }); mouths.push({ who: L.who, start: L.start, end: +(L.start + d).toFixed(3), text: L.text }); }
cues.sort((a, b) => a.start - b.start);
const overl = []; for (let i = 1; i < cues.length; i++) if (cues[i].start < cues[i - 1].end - .02) overl.push(`${cues[i - 1].id} ${cues[i - 1].start}–${cues[i - 1].end} × ${cues[i].id} ${cues[i].start}`);
// ---- SFX
const sfx = [], kk = {}, NV = { cry: 4 }; const q = (t, name, db) => { kk[name] = (kk[name] || 0) + 1; sfx.push({ t, name, db, f: need(join(RAW, `${name}_v${((kk[name] - 1) % (NV[name] || 2)) + 1}.mp3`)) }); };
for (const m of T.M) { q(m.tr, 'axe_release', -4); q(m.tc - .03, 'chop', -1);
  for (let i = 0; i < m.keys.length - 1; i++) { const [a, da] = m.keys[i], [b, db] = m.keys[i + 1]; if (da !== db && Math.abs(db - da) >= 7) q(a, 'creak', -13); }
  for (const c of T.CHAIN[m.n]) { const cry = T.SPEECH.find(L => L.cry && L.who === c.id); q(cry ? cry.start : c.over, 'cry', m.n === 2 ? -6 : -9);
    mouths.push({ who: c.id, start: cry ? cry.start : c.over, end: cry ? cry.end : c.over + .85, text: '(falling cry)', cry: 1 }); } }
q(68.2, 'chain', -10); q(68.2, 'card', -6); q(135.0, 'card', -6);
// ---- mix
const lev = (inp, out, I) => ff(['-i', inp, '-af', `aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=${I}:TP=-2:LRA=11,aresample=44100`, '-c:a', 'pcm_s16le', out]);
const ins = [], fl = [], tags = [];
cues.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
const levelled = {}; sfx.forEach((S, i) => { const o = join(tmp, `${S.name}_${S.f.slice(-6, -4)}.wav`); if (!levelled[o]) { lev(S.f, o, -18); levelled[o] = 1; }
  ins.push('-i', o); fl.push(`[${ins.length / 2 - 1}]volume=${S.db}dB,adelay=${Math.round(S.t * 1000)}:all=1[s${i}]`); tags.push(`[s${i}]`); });
const M = T.MUSIC, mus0 = join(tmp, 'music_raw.wav'), mus = join(tmp, 'music.wav');
ff(['-ss', String(M.from), '-i', need(M.file), '-t', String(M.to - M.from + .5), '-af', 'aresample=44100,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', mus0]);
const lufs0 = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
ff(['-i', mus0, '-af', `volume=${(M.lufs - lufs0(mus0)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', mus]);
const spans = []; for (const L of cues) { const a = L.start - .15, e = L.end + .15, s = spans[spans.length - 1]; if (s && a <= s[1]) s[1] = Math.max(s[1], e); else spans.push([a, e]); }
const duck = spans.map(([a, e]) => `between(t,${a.toFixed(2)},${e.toFixed(2)})`).join('+'), dk = Math.pow(10, M.duckDb / 20).toFixed(4);
ins.push('-i', mus); fl.push(`[${ins.length / 2 - 1}]volume='if(${duck},${dk},1)':eval=frame,afade=t=out:st=${(DUR - M.fadeOut).toFixed(2)}:d=${M.fadeOut}[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
const script = join(tmp, 'filter.txt'); writeFileSync(script, fl.join(';\n'));
ff([...ins, '-/filter_complex', script, '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
mouths.sort((a, b) => a.start - b.start);
writeFileSync(SPEECH_JS, `// written by tools/arena/sound_squid_g2.mjs — who speaks when (video s); cry = a wordless falling cry (ElevenLabs)\nwindow.SQUID_SPEECH = ${JSON.stringify(mouths)};\n`);
// ---- levels + report
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); const S = r.stderr.slice(r.stderr.lastIndexOf('Summary:')), m = S.match(/I:\s+(-?[\d.]+) LUFS/); return m ? +m[1] : NaN; };
const mL = lufs(mus), sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `voice cues (${cues.length}):\n${cues.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(4)} ${L.id.padEnd(10)} «${L.text}»`).join('\n')}\n` +
  `overlaps of voice cues: ${overl.length ? overl.join('; ') : 'none'}\n` +
  `sfx (${sfx.length}):\n${sfx.map(S => `  ${S.t.toFixed(2)}  ${S.name} ${S.db} dB  ${S.f}`).join('\n')}\n` +
  `music: ${M.file} ${M.from}–${M.to} s, bed ${mL} LUFS (target ${M.lufs}), ${M.duckDb} dB under lines, fade-out ${M.fadeOut} s\n` +
  `silence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
if (longest > 1) process.exitCode = 1;
