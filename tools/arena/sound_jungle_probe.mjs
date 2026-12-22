// tools/arena/sound_jungle_probe.mjs — the sound of long_jungle_probe (55 s): node tools/arena/sound_jungle_probe.mjs
//   voices out/long_jungle_probe/voices/<id>.wav (tools/cloud/jungle_voice_chain.mjs), starts = LINES in tools/arena/scene_jungle.js (copied below, same ids);
//   sfx from sfx_lib/jungle (task п.5, made 16.12) + the battle hits from sfx_lib/battle; the coughs and the gas from tools/arena/data/jungle_positions.json;
//   music «On The Eve» (music_lib), −30 LUFS, −6 dB under every line, fade-out 1.5 s.
// -> out/long_jungle_probe/sound/mix.wav, cues.txt; tools/arena/data/jungle_speech.js (window.JUNG_DUR: the real take lengths → the mouths and TL.speech).
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const DUR = 55, OUT = 'out/long_jungle_probe/sound', V = 'out/long_jungle_probe/voices', SPEECH_JS = 'tools/arena/data/jungle_speech.js', J = 'sfx_lib/jungle', B = 'sfx_lib/battle';
const MU = { file: 'music_lib/On The Eve - The Grey Room _ Density & Time.mp3', from: 9,   /* 0–9 s of the track has gaps (silence 3.3–4.6, 7.9–8.8 s) */ lufs: -30, duckDb: -6, fadeOut: 1.5 };
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); return r; };
mkdirSync(OUT, { recursive: true }); const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const need = f => { if (!existsSync(f)) throw new Error('missing ' + f); return f; };
// the lines (same ids and starts as LINES in scene_jungle.js)
const PLAN = [['J_E_welcome', 'EARTH', .6, 'Welcome to Last Ball Standing!'], ['J_E_island', 'EARTH', 8.1, 'The island is huge… and the gas is coming.'],
  ['J_RU_come', 'RU', 16.3, 'Come here, little one!'], ['J_KE_slow', 'KE', 19.8, 'Too slow, my friend!'], ['J_E_drop', 'EARTH', 25.4, 'Supply drop incoming!'],
  ['J_ES_box', 'ES', 30.4, 'This box is mine!'], ['J_GB_was', 'GB', 34.6, 'Was.'], ['J_ID_lunch', 'ID', 40.3, 'Lunch is served.'],
  ['J_E_gas', 'EARTH', 42.3, 'Attention! The gas is moving!'], ['J_RU_breath', 'RU', 45.9, 'I can hold my breath!'], ['J_KE_cough', 'KE', 48.6, 'Cough, cough… still fast!']];
const cues = PLAN.map(([id, who, start, text]) => { const f = need(join(V, `${id}.wav`)), d = dur(f); return { id, who, f, start, end: +(start + d).toFixed(3), text }; }).sort((a, b) => a.start - b.start);
const overl = []; for (let i = 1; i < cues.length; i++) if (cues[i].start < cues[i - 1].end - .02) overl.push(`${cues[i - 1].id} ${cues[i - 1].start}–${cues[i - 1].end} × ${cues[i].id} ${cues[i].start}`);
let pg = [0, cues[0].start], pe = cues[0].end; for (const L of cues.slice(1)) { if (L.start - pe > pg[1] - pg[0]) pg = [pe, L.start]; pe = Math.max(pe, L.end); } if (DUR - pe > pg[1] - pg[0]) pg = [pe, DUR];
const late = cues.filter(L => L.end > DUR - .3).map(L => `${L.id} ends ${L.end}`);
// ---- sfx: [file, video s, dB, {loop to s, fade}]
const P = JSON.parse(readFileSync('tools/arena/data/jungle_positions.json', 'utf8')), F = P.frames;
const SX = [];
const LAND = 29.5, DROP = 27.6, OPEN = 33.8, SPL = 38;
for (let k = 0; k < 4; k++) SX.push([B + '/hit.wav', 15.5 + k * 2.2 + .25, -4, null, 'RU lunge']);                    // the RU–KE clash
for (let k = 0; k < 3; k++) SX.push([B + '/hit.wav', LAND + .2 + k * 1.4 + .22, -5, null, 'GB lunge']);             // GB vs ES at the crate
SX.push([J + '/plane_drone.wav', 25.0, -3, { to: 30.4, fin: .6, fout: 1.2 }, 'plane']);
SX.push([J + '/parachute_land.wav', LAND, 0, null, 'crate lands']);
SX.push([J + '/crate_open.wav', OPEN, 0, null, 'crate opens']);
SX.push([J + '/coconut_barrage.wav', SPL + .55, -3, null, 'coconuts']);
SX.push([B + '/crit.wav', SPL + 1.85, -2, null, 'stone hits']);
SX.push([J + '/gas_hiss.wav', 42.0, -6, { to: DUR, fin: 1.0, fout: 1.5 }, 'gas']);
// the coughs: the start of each cough window (scene: in the gas and floor(s·2.2) % 3 = 0), not while that hero speaks
const inGas = (f, h) => f.gas && Math.hypot(h.x - f.gas.x, h.y - f.gas.y) > f.gas.r;
const cough = (f, id) => !f.h[id].out && inGas(f, f.h[id]) && Math.floor(f.s * 2.2) % 3 === 0;
for (const id of ['RU', 'KE', 'GB', 'ES', 'ID', 'KR']) for (let i = 1; i < F.length; i++) if (cough(F[i], id) && !cough(F[i - 1], id)) {
  const t = F[i].T; if (cues.some(L => L.who === id && t > L.start - .2 && t < L.end + .1)) continue; SX.push([J + '/cough.wav', t, -3, null, `${id} cough`]); }
const ko = F.find(f => f.h.RU.out); if (ko) SX.push([B + '/stun.wav', ko.T, -3, null, 'RU out']);
// ---- mix
const ins = [], fl = [], tags = [];
cues.forEach((L, i) => { ins.push('-i', L.f); fl.push(`[${ins.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); tags.push(`[v${i}]`); });
SX.forEach(([f, t, db, lp], i) => { if (lp) ins.push('-stream_loop', '-1'); ins.push('-i', need(f)); const n = ins.filter(x => x === '-i').length - 1;
  const len = lp ? lp.to - t : 99, fx = lp ? `,atrim=0:${len.toFixed(3)},afade=t=in:d=${lp.fin},afade=t=out:st=${(len - lp.fout).toFixed(3)}:d=${lp.fout}` : '';
  fl.push(`[${n}]aresample=44100,aformat=channel_layouts=stereo${fx},volume=${db}dB,adelay=${Math.round(t * 1000)}:all=1[s${i}]`); tags.push(`[s${i}]`); });
const mus0 = join(tmp, 'music_raw.wav'), mus = join(tmp, 'music.wav');
ff(['-ss', String(MU.from), '-i', need(MU.file), '-t', String(DUR + .5), '-af', 'aresample=44100,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', mus0]);
const musLen = dur(mus0); if (musLen < DUR - .1) throw new Error(`the music is only ${musLen.toFixed(1)} s`);
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
ff(['-i', mus0, '-af', `volume=${(MU.lufs - lufs(mus0)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', mus]);
const spans = []; for (const L of cues) { const a = L.start - .15, e = L.end + .15, s = spans[spans.length - 1]; if (s && a <= s[1]) s[1] = Math.max(s[1], e); else spans.push([a, e]); }
const duck = spans.map(([a, e]) => `between(t,${a.toFixed(2)},${e.toFixed(2)})`).join('+'), dk = Math.pow(10, MU.duckDb / 20).toFixed(4);
ins.push('-i', mus); fl.push(`[${ins.filter(x => x === '-i').length - 1}]volume='if(${duck},${dk},1)':eval=frame,afade=t=out:st=${(DUR - MU.fadeOut).toFixed(2)}:d=${MU.fadeOut}[m]`); tags.push('[m]');
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
const script = join(tmp, 'filter.txt'); writeFileSync(script, fl.join(';\n'));
ff([...ins, '-/filter_complex', script, '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
writeFileSync(SPEECH_JS, `// written by tools/arena/sound_jungle_probe.mjs — the real take lengths (s) of the lines\nwindow.JUNG_DUR = ${JSON.stringify(Object.fromEntries(cues.map(L => [L.id, +(L.end - L.start).toFixed(3)])))};\n`);
// ---- report
const mL = lufs(mus), sd = spawnSync('ffmpeg', ['-v', 'info', '-i', join(OUT, 'mix.wav'), '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }).stderr;
const sil = [...sd.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1]), longest = sil.length ? Math.max(...sil) : 0;
const txt = `voice cues (${cues.length}):\n${cues.map(L => `  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(5)} ${L.id.padEnd(13)} «${L.text}»`).join('\n')}\n` +
  `overlaps of voice cues: ${overl.length ? overl.join('; ') : 'none'}\nlines past the end: ${late.length ? late.join('; ') : 'none'}\n` +
  `longest pause without a voice: ${(pg[1] - pg[0]).toFixed(2)} s (${pg[0].toFixed(2)}–${pg[1].toFixed(2)}) ${pg[1] - pg[0] > 8.05 ? 'КРАСНОЕ' : 'OK'}\n` +
  `sfx (${SX.length}):\n${SX.sort((a, b) => a[1] - b[1]).map(([f, t, db, lp, n]) => `  ${t.toFixed(2)}${lp ? '–' + lp.to.toFixed(2) : ''}  ${n.padEnd(12)} ${f.split('/').pop()} ${db} dB`).join('\n')}\n` +
  `music: ${MU.file} from ${MU.from} s, bed ${mL} LUFS (target ${MU.lufs}), ${MU.duckDb} dB under lines, fade-out ${MU.fadeOut} s\n` +
  `silence in the mix (< −50 dB, ≥ 0.5 s): ${sil.length ? sil.map(x => x.toFixed(2)).join(', ') + ' s' : 'none'} → longest ${longest.toFixed(2)} s ${longest > 1 ? 'КРАСНОЕ' : 'OK'}\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
if (longest > 1 || overl.length || late.length) process.exitCode = 1;
