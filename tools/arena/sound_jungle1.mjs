// tools/arena/sound_jungle1.mjs — long_jungle_1: the sound of the whole video (LONG_RULES §4) from out/long_jungle_1/audio_plan.json (tools/arena/jungle1_positions.mjs):
//   voices (out/long_jungle_1/voices/<id>.wav at their video start), sfx from sfx_lib/jungle + sfx_lib/battle (only those named in the plan, at their dB),
//   music by sections at −30 LUFS (each piece levelled on the part actually used), −6 dB under every line, crossfades .8 s, fade-out 1.5 s at the end.
//   Every stem is padded to END and the mix length is checked (lesson of long_maze_1, 16.12: the mix ended with the first stem).
//   node tools/arena/sound_jungle1.mjs → out/long_jungle_1/sound/{mix.wav, report.txt}  (exit 1 = a red check)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const OUT = 'out/long_jungle_1/sound', V = 'out/long_jungle_1/voices', SR = 44100, LUFS = -30, DUCK_DB = -6; mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const P = JSON.parse(readFileSync('out/long_jungle_1/audio_plan.json', 'utf8')), END = P.END;
// music files and where in each track the section starts (s). Helios: the bright part (180–245 s); the others from the top (no quiet intro, checked −40 dB)
const FILES = { 'You Know Me': ['You Know Me - Jeremy Black.mp3', 0], 'Matterhorn': ['Matterhorn - Jeremy Black.mp3', 0], 'Radar': ['Radar - The Grey Room _ Density & Time.mp3', 0],
  'Sagas': ['Sagas - The Grey Room _ Density & Time.mp3', 0], 'Death Duel': ['Death Duel - Alex Jones _ Xander Jones.mp3', 4.6], 'Helios': ['Helios - Jeremy Black.mp3', 180] };
const MUSIC = P.music.map(([from, name], i) => { const f = FILES[name]; if (!f) throw new Error('unknown music ' + name); return { from, to: i < P.music.length - 1 ? P.music[i + 1][0] : END, name, file: f[0], at: f[1] }; });
const ff = (a, what) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error(what + ': ' + r.stderr.slice(0, 1500)); };
const need = f => { if (!existsSync(f)) throw new Error('missing ' + f); return f; };
const pcm = f => { const buf = execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28, windowsHide: true }); return new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4); };
const lufs = (f, extra = []) => { const r = spawnSync('ffmpeg', ['-v', 'info', ...extra, '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); const m = r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/); return m ? +m[1] : NaN; };
const wav = (f, data) => { const h = Buffer.alloc(44), d = Buffer.alloc(data.length * 2); for (let i = 0; i < data.length; i++) d.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(data[i] * 32767))), i * 2);
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(f, Buffer.concat([h, d])); };
const N = Math.ceil(END * SR);
// ---- voices (mono, as recorded) + sfx (library levels, plan dB) → mono tracks of exactly END
const vo = new Float32Array(N), fx = new Float32Array(N), put = (dst, s, t, g = 1) => { const o = Math.round(t * SR); for (let i = 0; i < s.length && o + i < N; i++) if (o + i >= 0) dst[o + i] += s[i] * g; };
const takes = []; for (const L of P.lines) { const s = pcm(need(join(V, L.id + '.wav'))); put(vo, s, L.start); takes.push({ ...L, len: s.length / SR }); }
// sfx: [t, name, dB, rate, maxDur]. rate = a resample (pitch ±8 %), maxDur trims with a 60 ms fade. CROWD LIMIT (task long_jungle_sound): at most 4 sounds at once —
// a sound that starts while 4 louder-than −30 dB sounds still play is ducked by 9 dB (the voices are never touched; the music is already under the effects).
const S = {}, live = [], SFXLOG = [], SFX_BUS = -3; let ducked = 0;   // the effects bus −3 dB: the voice stays clearly the loudest
for (const [t, n, db, rate = 1, md = 0] of [...P.sfx].sort((a, b) => a[0] - b[0])) { S[n] = S[n] || pcm(need(join('sfx_lib', n + '.wav'))); let src = S[n];
  if (rate !== 1) { const L = Math.floor(src.length / rate), o = new Float32Array(L); for (let i = 0; i < L; i++) { const x = i * rate, k = Math.floor(x), f = x - k; o[i] = (src[k] || 0) * (1 - f) + (src[k + 1] || 0) * f; } src = o; }
  if (md > 0 && src.length > md * SR) { const L = Math.floor(md * SR), F = Math.floor(.06 * SR), o = src.slice(0, L); for (let i = 0; i < F; i++) o[L - 1 - i] *= i / F; src = o; }
  for (let i = live.length - 1; i >= 0; i--) if (live[i] <= t) live.splice(i, 1);
  let g = (db || 0) + SFX_BUS; if (live.length >= 4) { g -= 9; ducked++; } live.push(t + src.length / SR); SFXLOG.push([t, n, g]); put(fx, src, t, 10 ** (g / 20)); }
wav(join(tmp, 'voices.wav'), vo); wav(join(tmp, 'sfx.wav'), fx);
// ---- music: each section from its track's `at`, levelled to −30 LUFS on the used piece, .8 s crossfades (half before, half after the border)
const XF = .8, ins = [], fl = [];
MUSIC.forEach((m, i) => { const a = i ? m.from - XF / 2 : 0, e = i < MUSIC.length - 1 ? m.to + XF / 2 : END, len = e - a, at = Math.max(0, m.at - (m.from - a));
  const raw = join(tmp, `mus${i}_raw.wav`), lev = join(tmp, `mus${i}.wav`);
  ff(['-ss', at.toFixed(3), '-t', len.toFixed(3), '-i', need('music_lib/' + m.file), '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', raw], 'music cut ' + i);
  const got = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw], { encoding: 'utf8', windowsHide: true }).stdout.trim();
  if (got < len - .1) throw new Error(`music ${m.name}: the track is too short for the section (${got.toFixed(1)} < ${len.toFixed(1)} s)`);
  ff(['-i', raw, '-af', `volume=${(LUFS - lufs(raw)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', lev], 'music level ' + i);
  const fin = i ? `afade=t=in:d=${XF},` : '', fout = i < MUSIC.length - 1 ? `afade=t=out:st=${(len - XF).toFixed(3)}:d=${XF}` : `afade=t=out:st=${(len - 1.5).toFixed(3)}:d=1.5`;
  ins.push('-i', lev); fl.push(`[${i}]${fin}${fout},adelay=${Math.round(a * 1000)}:all=1,apad=whole_dur=${END.toFixed(3)}[m${i}]`); });
const spans = []; for (const L of [...P.lines].sort((a, b) => a.start - b.start)) { const a = L.start - .15, e = L.end + .25, s = spans[spans.length - 1]; if (s && a <= s[1]) s[1] = Math.max(s[1], e); else spans.push([a, e]); }
const dk = (10 ** (DUCK_DB / 20)).toFixed(4), duck = spans.map(([a, e]) => `between(t,${a.toFixed(2)},${e.toFixed(2)})`).join('+');
const nm = MUSIC.length;
fl.push(`${MUSIC.map((_, i) => `[m${i}]`).join('')}amix=inputs=${nm}:normalize=0:duration=longest,volume='if(${duck},${dk},1)':eval=frame[mus]`);
ins.push('-i', join(tmp, 'voices.wav'), '-i', join(tmp, 'sfx.wav'));
fl.push(`[${nm}]aformat=channel_layouts=stereo,apad=whole_dur=${END.toFixed(3)}[v]`, `[${nm + 1}]aformat=channel_layouts=stereo,apad=whole_dur=${END.toFixed(3)}[s]`,
  `[mus][v][s]amix=inputs=3:normalize=0:duration=longest,atrim=0:${END.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
const script = join(tmp, 'filter.txt'); writeFileSync(script, fl.join(';\n'));
ff([...ins, '-/filter_complex', script, '-map', '[a]', '-ar', String(SR), '-c:a', 'pcm_s16le', join(OUT, 'mix.wav')], 'mix');
writeFileSync(join(tmp, 'f_mus.txt'), fl.slice(0, nm + 1).join(';\n'));
ff([...ins.slice(0, nm * 2), '-/filter_complex', join(tmp, 'f_mus.txt'), '-map', '[mus]', '-ar', String(SR), '-c:a', 'pcm_s16le', join(tmp, 'music.wav')], 'music only');
// ---- checks: length = END, no hole (−50 dB ≥ .5 s), music level per section, loudness per minute, overlaps of takes, longest pause without a voice
const mixDur = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(OUT, 'mix.wav')], { encoding: 'utf8', windowsHide: true }).stdout.trim();
const red = [], fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
if (!(Math.abs(mixDur - END) < .05)) red.push(`ДЛИНА МИКСА ${mixDur} s ≠ ${END.toFixed(3)} s`);
const sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }).stderr;
const holes = [...sd.matchAll(/silence_start: (-?[\d.]+)[\s\S]*?silence_duration: ([\d.]+)/g)].map(m => [+m[1], +m[2]]).filter(([a]) => a < END - 1.6); if (holes.length) red.push('ТИШИНА: ' + holes.map(([a, d]) => `${fmt(a)} (${d} s)`).join(', '));
const secs = MUSIC.map(m => ({ ...m, L: lufs(join(tmp, 'music.wav'), ['-ss', String(m.from + .5), '-t', String(m.to - m.from - 1)]) }));
for (const s of secs) if (!(s.L <= -28 && s.L >= -38)) red.push(`МУЗЫКА ${fmt(s.from)}: ${s.L} LUFS`);
const perMin = []; for (let a = 0; a < END - 1; a += 60) perMin.push(lufs(join(OUT, 'mix.wav'), ['-ss', String(a), '-t', String(Math.min(60, END - a))]));
perMin.forEach((L, i) => { if (!(L > -30)) red.push(`ГРОМКОСТЬ минута ${i + 1}: ${L} LUFS`); });
const tk = [...takes].sort((a, b) => a.start - b.start), ov = []; for (let i = 1; i < tk.length; i++) if (tk[i].start < tk[i - 1].start + tk[i - 1].len - .02 && tk[i].start - tk[i - 1].start > .1) ov.push(`${tk[i - 1].id}×${tk[i].id} ${fmt(tk[i].start)}`);
if (ov.length) red.push('НАЛОЖЕНИЕ голосов: ' + ov.join(', '));
let gap = [0, 0], pe = 0; for (const L of tk) { if (L.start - pe > gap[1] - gap[0]) gap = [pe, L.start]; pe = Math.max(pe, L.start + L.len); }
const LV = lufs(join(tmp, 'voices.wav')), LS = lufs(join(tmp, 'sfx.wav')), LM = lufs(join(tmp, 'music.wav')); if (!(LV > LS && LS > LM)) red.push(`УРОВНИ: голос ${LV}, эффекты ${LS}, музыка ${LM} LUFS — нужно голос > эффекты > музыка`);
const rep = [`long_jungle_1 sound: ${fmt(END)} (${END.toFixed(3)} s), mix ${mixDur} s, ${takes.length} voice takes, ${P.sfx.length} sfx, music ${MUSIC.length} sections`,
  ...secs.map(s => `  music ${fmt(s.from)}–${fmt(s.to)} «${s.name}» from ${s.at} s: ${s.L} LUFS (with ducking; bed −30, −6 dB under lines)`),
  `mix integrated: ${lufs(join(OUT, 'mix.wav'))} LUFS; voices ${LV} LUFS; sfx ${LS} LUFS; music ${LM} LUFS (voice loudest, music under the effects: ${LV > LS && LS > LM ? 'да' : 'НЕТ'}); sfx ducked by the crowd limit: ${ducked}`,
  `loudness per minute (LUFS): ${perMin.map(x => x.toFixed(1)).join(', ')}`,
  `longest pause without a voice: ${(gap[1] - gap[0]).toFixed(1)} s (${fmt(gap[0])}–${fmt(gap[1])})`,
  `holes without sound: ${holes.length ? holes.length : 'none'}; overlaps of takes: ${ov.length || 'none'}`,
  red.length ? 'КРАСНОЕ:\n' + red.join('\n') : 'звук: все проверки зелёные'];
writeFileSync(join(OUT, 'report.txt'), rep.join('\n') + '\n'); console.log(rep.join('\n')); process.exit(red.length ? 1 : 0);
