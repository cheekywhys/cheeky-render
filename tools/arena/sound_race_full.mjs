// tools/arena/sound_race_full.mjs — the sound of long_race_1 (the whole video): node tools/arena/sound_race_full.mjs
//   voices: London = tools/arena/data/race_speech.js (the accepted probe, out/long_race_probe/voices, BR_shower ×1.2);
//           stages 2–5 + finish + podium = RSTM.LINES (race_stages_model.js: the starts), out/long_race_1/voices/<id>.wav cut to DUR (s_DE_no trimmed).
//   music by sections (task fix4): London Racecar → Sahara Rotator → Amazon You Know Me → Alps Death Duel → Vegas On The Eve → Canyon Sagas → podium Helios from 3:20;
//   every section −30 LUFS, −6 dB under every line, 1 s crossfade at the stage plates, fade-out 1.5 s. NO sound effects (no ElevenLabs).
// -> out/long_race_1/sound/mix.wav, cues.txt
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
vm.runInThisContext(readFileSync('tools/arena/race_model.js', 'utf8')); vm.runInThisContext(readFileSync('tools/arena/race_stages_model.js', 'utf8'));
const R = globalThis.RSTM, S = R.S, DUR = S.END;
globalThis.window = globalThis; vm.runInThisContext(readFileSync('tools/arena/data/race_speech.js', 'utf8'));
const OUT = 'out/long_race_1/sound', VP = 'out/long_race_probe/voices', V = 'out/long_race_1/voices';
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const need = f => { if (!existsSync(f)) throw new Error('missing ' + f); return f; };
// ---- London: the probe ids in the order of RACE_SPEECH
const LON = ['E_welcome', 'E_pick', 'IT_myself', 'DE_checked', 'JP_early', 'NG_music', 'E_count', 'IT_espresso', 'E_coffee', 'IT_calma', 'E_stage1', 'GB_lovely', 'BR_shower', 'MX_sorry', 'DE_clean', 'E_bridge', 'JP_wait', 'NG_hold', 'IT_mamma', 'GB_bong', 'E_tea', 'BR_bring'];
const sp = window.RACE_SPEECH; if (sp.length !== LON.length) throw new Error(`race_speech.js has ${sp.length} lines, expected ${LON.length}`);
const cues = [], notes = [];
sp.forEach((L, i) => { const id = LON[i]; let f = need(join(VP, `${id}.wav`)); if (id === 'BR_shower') { const o = join(tmp, `${id}.wav`); ff(['-i', f, '-af', 'atempo=1.2', '-c:a', 'pcm_s16le', o]); f = o; }
  cues.push({ id, who: L.who, f, start: L.start, end: +(L.start + dur(f)).toFixed(3), text: L.text }); });
for (const L of R.LINES) { const src = need(join(V, `${L.id}.wav`)), d0 = dur(src), want = R.DUR[L.id]; let f = src;
  if (d0 > want + .03) { f = join(tmp, `${L.id}.wav`); ff(['-i', src, '-t', want.toFixed(3), '-af', 'afade=t=out:st=' + Math.max(0, want - .05).toFixed(3) + ':d=0.05', '-c:a', 'pcm_s16le', f]); notes.push(`${L.id} cut ${d0.toFixed(3)} → ${want}`); }
  else if (Math.abs(d0 - want) > .03) notes.push(`${L.id}: file ${d0.toFixed(3)} ≠ model ${want}`);
  cues.push({ id: L.id, who: L.who, f, start: L.start, end: +(L.start + Math.min(d0, want)).toFixed(3), text: L.text }); }
cues.sort((a, b) => a.start - b.start);
const overl = []; for (let i = 1; i < cues.length; i++) if (cues[i].start < cues[i - 1].end - .02) overl.push(`${cues[i - 1].id} ${cues[i - 1].start}–${cues[i - 1].end} × ${cues[i].id} ${cues[i].start}`);
let pg = [0, cues[0].start], pe = cues[0].end; for (const L of cues.slice(1)) { if (L.start - pe > pg[1] - pg[0]) pg = [pe, L.start]; pe = Math.max(pe, L.end); } if (DUR - pe > pg[1] - pg[0]) pg = [pe, DUR];
const late = cues.filter(L => L.end > DUR - .3).map(L => `${L.id} ends ${L.end}`);
// ---- music sections
const LUFS = -30, DUCK = -6, XF = 1.0, FADE = 1.5;
const mfile = n => join('music_lib', require0(n));
function require0(n) { const f = spawnSync('powershell', ['-NoProfile', '-Command', `(Get-ChildItem music_lib -Filter '${n}*')[0].Name`], { encoding: 'utf8', windowsHide: true }).stdout.trim(); if (!f) throw new Error('no music ' + n); return f; }
const SEC = [['Racecar', 0, S.SAH, 0], ['Rotator', S.SAH, S.AMA, 0], ['You Know Me', S.AMA, S.ALP, 0], ['Death Duel', S.ALP, S.VEG, 20], ['On The Eve', S.VEG, S.CAN, 0], ['Sagas', S.CAN, S.POD, 0], ['Helios', S.POD, DUR, 200]];
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
const secs = SEC.map(([name, a, b, from], i) => { const file = mfile(name), a0 = i ? a - XF / 2 : 0, b0 = i < SEC.length - 1 ? b + XF / 2 : DUR, len = b0 - a0, raw = join(tmp, `m${i}_raw.wav`), o = join(tmp, `m${i}.wav`);
  ff(['-stream_loop', '-1', '-ss', String(from), '-i', need(file), '-t', len.toFixed(3), '-af', 'aresample=44100,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', raw]);
  const g = (LUFS - lufs(raw)).toFixed(2), fin = i ? `afade=t=in:st=0:d=${XF}` : 'anull', fout = i < SEC.length - 1 ? `afade=t=out:st=${(len - XF).toFixed(3)}:d=${XF}` : `afade=t=out:st=${(len - FADE).toFixed(3)}:d=${FADE}`;
  ff(['-i', raw, '-af', `volume=${g}dB,${fin},${fout}`, '-c:a', 'pcm_s16le', o]); return { name, a0, b0, f: o, gain: g, from, trackLen: dur(file) }; });
// ---- mix
const ins = [], fl = [], tags = [];
cues.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
const mt = []; secs.forEach((m, i) => { ins.push('-i', m.f); fl.push(`[${ins.length / 2 - 1}]adelay=${Math.round(m.a0 * 1000)}:all=1[s${i}]`); mt.push(`[s${i}]`); });
fl.push(`${mt.join('')}amix=inputs=${mt.length}:normalize=0:duration=longest[mm]`);
const spans = []; for (const L of cues) { const a = L.start - .15, e = L.end + .15, s = spans[spans.length - 1]; if (s && a <= s[1]) s[1] = Math.max(s[1], e); else spans.push([a, e]); }
const dk = Math.pow(10, DUCK / 20).toFixed(4);
// the duck as a gain envelope: a sum of between() over ~150 spans is fine for ffmpeg's expression parser
fl.push(`[mm]volume='if(${spans.map(([a, e]) => `between(t,${a.toFixed(2)},${e.toFixed(2)})`).join('+')},${dk},1)':eval=frame[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
const script = join(tmp, 'filter.txt'); writeFileSync(script, fl.join(';\n'));
ff([...ins, '-/filter_complex', script, '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
// ---- report
const sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `video ${DUR.toFixed(2)} s; voice cues ${cues.length}\n${cues.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(5)} ${L.id.padEnd(15)} «${L.text}»`).join('\n')}\n` +
  `notes: ${notes.length ? notes.join('; ') : 'none'}\noverlaps of voice cues: ${overl.length ? overl.join('; ') : 'none'}\nlines past the end: ${late.length ? late.join('; ') : 'none'}\n` +
  `longest pause without a voice: ${(pg[1] - pg[0]).toFixed(2)} s (${pg[0].toFixed(2)}–${pg[1].toFixed(2)})\n` +
  `music (each section ${LUFS} LUFS, ${DUCK} dB under lines, ${XF} s crossfades):\n${secs.map(m => `  ${m.a0.toFixed(2)}–${m.b0.toFixed(2)} ${m.name} from ${m.from} s (track ${m.trackLen.toFixed(0)} s${m.b0 - m.a0 > m.trackLen - m.from ? ', LOOPED' : ''}), gain ${m.gain} dB`).join('\n')}\n` +
  `sfx: none\nsilence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
if (longest > 1 || overl.length || late.length) process.exitCode = 1;
