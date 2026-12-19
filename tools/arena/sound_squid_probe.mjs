// tools/arena/sound_squid_probe.mjs — the sound of long_squid_probe (task fix2 p.3–5): node tools/arena/sound_squid_probe.mjs [positions.json]
//   voices  out/long_squid_probe/voices/<id>.wav (−16 LUFS, tools/cloud/squid_voice_chain.mjs): loudspeaker (Kore), doll (Leda) on EVERY turn
//           at the moment the head starts turning, IT / BE / BR shouts;
//   SFX     ONLY (task): the sniper shot in the frame of the flash (every shot), a dull thud on the sand when each ball lands,
//           the fire round (ignition + crackle over the burning) — tasks/long_squid_probe_sfx/raw/<name>_v1|v2.mp3, levelled to −18 LUFS + gain;
//   music   music_lib/Death Duel … from TRACK0 s of the track, −30 LUFS, −6 dB under every line (0.15 s edges), fade-out 1.2 s.
// -> out/long_squid_probe/sound/mix.wav (44.1 kHz stereo, 45 s), cues.txt, levels (music LUFS, longest silence), and
//    tools/arena/data/squid_speech.js (window.SQUID_SPEECH: who speaks when — mouths + timeline meta).
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const P = JSON.parse(readFileSync(process.argv[2] || 'out/long_squid_probe/positions.json', 'utf8')), DUR = P.dur;
const OUT = 'out/long_squid_probe/sound', V = 'out/long_squid_probe/voices', RAW = 'tasks/long_squid_probe_sfx/raw';
const MUSIC = join('music_lib', readdirSync('music_lib').find(n => /^Death Duel/.test(n))), TRACK0 = 4.0;   // the track opens with 4.0 s of silence
const FIRE = [.8, 1.8], FALL = [.1, 1.6];   // = scene_squid.js FIRE / FALL0..FALL1
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true });
const shots = P.events.filter(e => e.type === 'shot'), sh = id => shots.find(e => e.id === id);
// ---- voice cues ----
// the loudspeaker takes are slow (pauses 0.3–0.7 s): pauses cut to 0.15 s and the tempo ×1.2 (pitch kept), so «Game one…» fits 0.5–3.2
// before the first «Red light!» and «Player 010, eliminated.» fits between the fall and the next «Green light!»
const TEMPO = { SPK_game: 1.27, SPK_out010: 1.2 }, PV = join(OUT, '_tmp', 'voices'); mkdirSync(PV, { recursive: true });
const IT_TAKE = process.env.IT_TAKE || 'IT_choo';   // the sneeze take chosen after the Whisper check
// IT_choo take: 4 «ah» then «ah-choo» — kept from IT_CUT s (the last two «ah» + the sneeze, «choo» at IT_CHOO s of the cut) so it is «Ah… ah… choo!»
const IT_CUT = 1.0, IT_CHOO = .85;
const vf = id => { const src = join(V, `${id === 'IT_choo' ? IT_TAKE : id}.wav`); if (!existsSync(src)) throw new Error('missing voice ' + src);
  if (id === 'IT_choo') { const o = join(PV, 'IT_choo.wav'); ff(['-ss', String(IT_CUT), '-i', src, '-af', 'afade=t=in:d=0.03', '-c:a', 'pcm_s16le', o]); return o; }
  if (!TEMPO[id]) return src;
  const o = join(PV, `${id}.wav`); ff(['-i', src, '-af', `silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.18:stop_threshold=-40dB:stop_silence=0.1,atempo=${TEMPO[id]}`, '-c:a', 'pcm_s16le', o]); return o; };
const CUES = [['SPK_game', 'SPK', .5, 'Game one. Red light, green light.']];
for (const q of P.turns) CUES.push(q.to === 'face' ? ['DOLL_red', 'DOLL', q.t0, 'Red light!'] : ['DOLL_green', 'DOLL', q.t0, 'Green light!']);
CUES.push(['SPK_out010', 'SPK', sh('JM').t + .45, `Player ${String(P.num.JM).padStart(3, '0')}, eliminated.`]);
{ const s = P.slips.IT; CUES.push(['IT_choo', 'IT', s.move[0] - IT_CHOO, 'Ah... ah... choo!']); }   // the «choo» starts on the jerk
CUES.push(['BE_dontmove', 'BE', 21.0, "Don't move!"]);
CUES.push(['SPK_two', 'SPK', 30.0, 'Two minutes remaining.']);   // the timer shows 02:00 from 30.0 s (02:30 − 30 s)
CUES.push(['BR_noway', 'BR', 32.1, 'No way!']);   // after the ash settles (29.3 + 1.8) and after «Two minutes remaining.» (30.0–31.96)
CUES.sort((a, b) => a[2] - b[2]);
const lines = CUES.map(([id, who, t, text]) => { const f = vf(id), d = dur(f); return { id, who, f, text, start: +t.toFixed(3), end: +(t + d).toFixed(3), d }; });
const overl = []; for (let i = 1; i < lines.length; i++) if (lines[i].start < lines[i - 1].end - .02) overl.push(`${lines[i - 1].id} ${lines[i - 1].start}–${lines[i - 1].end} × ${lines[i].id} ${lines[i].start}`);
// ---- SFX cues ----
const sfx = []; const kk = {}; const q = (t, name, db) => { kk[name] = (kk[name] || 0) + 1; sfx.push({ t, name, db, f: join(RAW, `${name}_v${((kk[name] - 1) % 2) + 1}.mp3`) }); };
for (const e of shots) { q(e.t, 'shot', -2);   // in the frame of the muzzle flash
  if (e.kind === 'fire') q(e.t + .02, 'fire', -4); else q(e.t + FALL[0] + .82 * (FALL[1] - FALL[0]), 'thud', -6); }   // the ball lands at f = 0.82 of the fall (deathPose)
// ---- mix ----
const lev = (inp, out, I) => ff(['-i', inp, '-af', `aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=${I}:TP=-2:LRA=11,aresample=44100`, '-c:a', 'pcm_s16le', out]);
const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const ins = [], fl = [], tags = [];
lines.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
const levelled = {}; sfx.forEach((S, i) => { const o = join(tmp, `${S.name}_${S.f.slice(-6, -4)}.wav`); if (!levelled[o]) { lev(S.f, o, -18); levelled[o] = 1; }
  ins.push('-i', o); fl.push(`[${ins.length / 2 - 1}]volume=${S.db}dB,adelay=${Math.round(S.t * 1000)}:all=1[s${i}]`); tags.push(`[s${i}]`); });
// the bed: the raw piece measured (EBU R128 integrated), then ONE static gain to −30 LUFS (loudnorm's dynamic mode missed it: −27.1)
const mus0 = join(tmp, 'music_raw.wav'), mus = join(tmp, 'music.wav'); ff(['-ss', String(TRACK0), '-i', MUSIC, '-t', String(DUR + .5), '-af', 'aresample=44100,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', mus0]);
const lufs0 = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
ff(['-i', mus0, '-af', `volume=${(-30 - lufs0(mus0)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', mus]);
const duck = lines.map(L => `between(t,${(L.start - .15).toFixed(2)},${(L.end + .15).toFixed(2)})`).join('+');
ins.push('-i', mus); fl.push(`[${ins.length / 2 - 1}]volume='if(${duck},0.5012,1)':eval=frame,afade=t=out:st=${(DUR - 1.2).toFixed(2)}:d=1.2[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
ff([...ins, '-filter_complex', fl.join(';'), '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
writeFileSync('tools/arena/data/squid_speech.js', `// written by tools/arena/sound_squid_probe.mjs — who speaks when (video s)\nwindow.SQUID_SPEECH = ${JSON.stringify(lines.map(L => ({ id: L.id, who: L.who, start: L.start, end: L.end, text: L.text })))};\n`);
// ---- levels: music LUFS (the bed alone, before ducking), voice / shot loudness, the longest silence of the whole mix ----
const lufs = (f, a = []) => { const r = spawnSync('ffmpeg', ['-v', 'info', ...a, '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); const S = r.stderr.slice(r.stderr.lastIndexOf('Summary:')), m = S.match(/I:\s+(-?[\d.]+) LUFS[\s\S]*?Peak:\s+(-?[\d.]+)/); return m ? [+m[1], +m[2]] : [NaN, NaN]; };
const mL = lufs(mus), vL = lines.map(L => lufs(L.f)[0]), sL = Object.keys(levelled).map(f => [f, lufs(f)[0]]);
const sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `voices (${lines.length}):\n${lines.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(4)} ${L.id.padEnd(12)} «${L.text}»`).join('\n')}\n` +
  `overlaps: ${overl.length ? overl.join('; ') : 'none'}\n` +
  `sfx (${sfx.length}):\n${sfx.map(S => `  ${S.t.toFixed(2)}  ${S.name} ${S.db} dB  ${S.f}`).join('\n')}\n` +
  `music: ${MUSIC} from ${TRACK0.toFixed(1)} s of the track, bed ${mL[0]} LUFS (target −30), −6 dB under lines, fade-out 1.2 s\n` +
  `voices ${Math.min(...vL).toFixed(1)}…${Math.max(...vL).toFixed(1)} LUFS each; sfx levelled −18 LUFS then gain (shot −2 dB, fire −4, thud −6)\n` +
  `silence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
