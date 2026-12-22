// tools/arena/sound_squid_g1.mjs — the sound of long_squid_g1 (game 1 whole, 158 s): node tools/arena/sound_squid_g1.mjs [positions.json]
//   who speaks when = the scene's own plan (scene_squid.js PLAN_SPEECH, read from squid_g1.html): the doll on EVERY turn (quick turns ×1.33 faster),
//   the loudspeaker (Kore), 8 country shouts; voices out/long_squid_g1/voices/<id>.wav (−16 LUFS, tools/cloud/squid_g1_voice_chain.mjs);
//   SFX ONLY for the shots / eliminations: the shot (muzzle flash frame), a thud when a ball lands, fire (probe), ice (freeze + shatter),
//   chem (bubbling + the double splat), the time-out volley with echo (one take over 150.3 … 153.3) + the thuds;
//   music Death Duel from 4.0 s, −30 LUFS, −6 dB under every line, fade-out 1.2 s.
// -> out/long_squid_g1/sound/mix.wav, cues.txt; tools/arena/data/squid_g1_speech.js (window.SQUID_SPEECH: mouths + timeline meta).
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const posPath = process.argv[2] || 'out/long_squid_g1/positions.json', P = JSON.parse(readFileSync(posPath, 'utf8')), DUR = P.dur;
const OUT = 'out/long_squid_g1/sound', V = 'out/long_squid_g1/voices', RAW1 = 'tasks/long_squid_probe_sfx/raw', RAW2 = 'tasks/long_squid_g1_sfx/raw';
const MUSIC = join('music_lib', readdirSync('music_lib').find(n => /^Death Duel/.test(n))), TRACK0 = 4.0;
const FALL = [.1, 1.6], ICE_HOLD = .85, CHEM_POP = 2.0;   // = scene_squid.js FALL0..FALL1, ICE.hold, CHEMT.pop
const SPEECH_JS = 'tools/arena/data/squid_g1_speech.js';
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'), PV = join(tmp, 'voices'); mkdirSync(PV, { recursive: true });
// ---- the plan from the scene (without an old speech file)
if (existsSync(SPEECH_JS)) rmSync(SPEECH_JS);
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const pg = await b.newPage(); await pg.goto(pathToFileURL(resolve('tools/arena/squid_g1.html')).href); await pg.waitForFunction('window.ready', { timeout: 60000 });
await pg.evaluate(q => window.setData(q), P); const PLAN = await pg.evaluate(() => SQUID.speech().map(L => ({ ...L }))); await b.close();
// ---- voice files per line
const quick = new Set(P.turns.filter(q => q.quick).map(q => +q.t0.toFixed(3)));
const idOf = L => { if (L.who === 'DOLL') return (L.text.startsWith('Red') ? 'DOLL_red' : 'DOLL_green') + (quick.has(+L.start.toFixed(3)) ? '_q' : '');
  if (L.who === 'SPK') return { 'Game one. Red light, green light.': 'SPK_game', 'Two minutes remaining.': 'SPK_two', 'One minute remaining.': 'SPK_one', 'Ten seconds.': 'SPK_ten', 'Game one is over.': 'SPK_over' }[L.text] || 'SPK_out010';
  return { 'Ah... ah... choo!': 'IT_choo', "Don't move!": 'BE_dontmove', 'No way!': 'BR_noway', 'So cold!': 'IE_cold', 'Made it!': 'KE_madeit', 'Run!': 'NZ_run', 'Wait for me!': 'PH_wait', 'Oh no...': 'TH_ohno' }[L.text]; };
const TEMPO = { SPK_game: 1.27, SPK_out010: 1.2, IE_cold: 1.2 }   /* fix1: «So cold!» 2.13 s → ends before the doll sings at 71 */, IT_CUT = 1.0;
const vf = id => { const base = id.replace(/_q$/, ''), src = join(V, `${base}.wav`); if (!existsSync(src)) throw new Error('missing voice ' + src);
  const o = join(PV, `${id}.wav`);
  if (id === 'IT_choo') { ff(['-ss', String(IT_CUT), '-i', src, '-af', 'afade=t=in:d=0.03', '-c:a', 'pcm_s16le', o]); return o; }
  if (id.endsWith('_q')) { ff(['-i', src, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,atempo=1.33', '-c:a', 'pcm_s16le', o]); return o; }   // quick turn = fast
  if (TEMPO[id]) { ff(['-i', src, '-af', `silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.18:stop_threshold=-40dB:stop_silence=0.1,atempo=${TEMPO[id]}`, '-c:a', 'pcm_s16le', o]); return o; }
  return src; };
const lines = PLAN.map(L => { const id = idOf(L); if (!id) throw new Error('no voice for ' + JSON.stringify(L)); const f = vf(id), d = dur(f);
  return { id, who: L.who, f, text: L.text, start: +L.start.toFixed(3), end: +(L.start + d).toFixed(3), d }; }).sort((a, b) => a.start - b.start);
const overl = []; for (let i = 1; i < lines.length; i++) if (lines[i].start < lines[i - 1].end - .02) overl.push(`${lines[i - 1].id} ${lines[i - 1].start}–${lines[i - 1].end} × ${lines[i].id} ${lines[i].start}`);
// ---- SFX
const sfx = [], kk = {}; const q = (t, name, db, dir = RAW1) => { kk[name] = (kk[name] || 0) + 1; sfx.push({ t, name, db, f: join(dir, `${name}_v${((kk[name] - 1) % 2) + 1}.mp3`) }); };
const shots = P.events.filter(e => e.type === 'shot'), mass = shots.filter(e => e.key === 'MASS');
for (const e of shots) { const land = e.t + FALL[0] + .82 * (FALL[1] - FALL[0]);
  if (e.key === 'MASS') { q(land, 'thud', -8); continue; }
  if (e.kind === 'chem2') continue;   // popped by the chem one: the splat covers both
  q(e.t, 'shot', -2);
  if (e.kind === 'fire') q(e.t + .02, 'fire', -4);
  else if (e.kind === 'ice') { q(e.t + .02, 'ice', -4, RAW2); q(e.t + ICE_HOLD, 'shatter', -3, RAW2); }
  else if (e.kind === 'chem') { q(e.t + .05, 'bubble', -6, RAW2); q(e.t + CHEM_POP, 'splat', -3, RAW2); }
  else q(land, 'thud', -6); }
if (mass.length) { q(mass[0].t - .05, 'volley', -1, RAW2); q(mass[4].t - .05, 'volley', -2, RAW2); }   // each take ≈ 2 s of shots + echo: v1 then v2 cover 150.3 … 153.3
// ---- mix
const lev = (inp, out, I) => ff(['-i', inp, '-af', `aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=${I}:TP=-2:LRA=11,aresample=44100`, '-c:a', 'pcm_s16le', out]);
const ins = [], fl = [], tags = [];
lines.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
const levelled = {}; sfx.forEach((S, i) => { const o = join(tmp, `${S.name}_${S.f.slice(-6, -4)}.wav`); if (!levelled[o]) { lev(S.f, o, -18); levelled[o] = 1; }
  ins.push('-i', o); fl.push(`[${ins.length / 2 - 1}]volume=${S.db}dB,adelay=${Math.round(S.t * 1000)}:all=1[s${i}]`); tags.push(`[s${i}]`); });
const mus0 = join(tmp, 'music_raw.wav'), mus = join(tmp, 'music.wav'); ff(['-ss', String(TRACK0), '-i', MUSIC, '-t', String(DUR + .5), '-af', 'aresample=44100,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', mus0]);
const lufs0 = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
ff(['-i', mus0, '-af', `volume=${(-30 - lufs0(mus0)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', mus]);
// ducking: merged windows (a long sum of between() is slow) → one expression per merged span
const spans = []; for (const L of lines) { const a = L.start - .15, e = L.end + .15, s = spans[spans.length - 1]; if (s && a <= s[1]) s[1] = Math.max(s[1], e); else spans.push([a, e]); }
const duck = spans.map(([a, e]) => `between(t,${a.toFixed(2)},${e.toFixed(2)})`).join('+');
ins.push('-i', mus); fl.push(`[${ins.length / 2 - 1}]volume='if(${duck},0.5012,1)':eval=frame,afade=t=out:st=${(DUR - 1.2).toFixed(2)}:d=1.2[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
const script = join(tmp, 'filter.txt'); writeFileSync(script, fl.join(';\n'));
ff([...ins, '-/filter_complex', script, '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
writeFileSync(SPEECH_JS, `// written by tools/arena/sound_squid_g1.mjs — who speaks when (video s)\nwindow.SQUID_SPEECH = ${JSON.stringify(lines.map(L => ({ id: L.id, who: L.who, start: L.start, end: L.end, text: L.text })))};\n`);
// ---- levels
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); const S = r.stderr.slice(r.stderr.lastIndexOf('Summary:')), m = S.match(/I:\s+(-?[\d.]+) LUFS/); return m ? +m[1] : NaN; };
const mL = lufs(mus);
const sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `voices (${lines.length}):\n${lines.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(4)} ${L.id.padEnd(12)} «${L.text}»`).join('\n')}\n` +
  `overlaps: ${overl.length ? overl.join('; ') : 'none'}\n` +
  `sfx (${sfx.length}):\n${sfx.map(S => `  ${S.t.toFixed(2)}  ${S.name} ${S.db} dB  ${S.f}`).join('\n')}\n` +
  `music: ${MUSIC} from ${TRACK0.toFixed(1)} s, bed ${mL} LUFS (target −30), −6 dB under lines, fade-out 1.2 s\n` +
  `silence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
if (overl.length || longest > 1) process.exitCode = 1;
