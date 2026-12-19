// tools/arena/sound_lifts_1.mjs — the sound of long_lifts_1: node tools/arena/sound_lifts_1.mjs
//   times   from the scene itself (tools/arena/lifts_1.html → LIFTS1.cueTimes(): every event of every world in video time);
//   voices  out/long_lifts_1/voices/<id>.wav (−16 LUFS, Gemini + Whisper, tools/cloud/lifts1_voice_chain.mjs). A country's line is FIXED at
//           its event; an Earth line goes to the first free moment ≥ its wish (never over another line, 0.12 s apart). Silences > 8 s in a
//           game are closed by short queue shouts (Q1–Q5: «Go!», «Jump!», «Whoa!»…), LONG_RULES type ИГРА;
//   music   per world (owner 12.12 ok): On The Eve (intro + volcano), You Know Me (jungle), Matterhorn (ice), Sagas (space), Helios from 195 s
//           (award); each −30 LUFS, −6 dB under every line, 2 s cross-fades at the transitions, a 3 s fade-out at the end;
//   SFX     ONLY on falls: glass at a break (volcano), a whistle at every «out» (not the black hole), the splash of the world at the plop:
//           lava plop (probe), water / ice (ElevenLabs 12.12, 1 variant), the black-hole suck at the «out» in space.
// -> out/long_lifts_1/sound/mix.wav, cues.txt, music.json; tools/arena/data/lifts_1_speech.js (window.LIFTS_SPEECH: who speaks when).
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const OUT = 'out/long_lifts_1/sound', V = 'out/long_lifts_1/voices', RAW0 = 'tasks/long_lifts_probe_sfx/raw', RAW1 = 'tasks/long_lifts_1_sfx/raw';
mkdirSync(OUT, { recursive: true });
const all = Object.fromEntries(['volcano', 'jungle', 'ice', 'space'].map(w => [w, JSON.parse(readFileSync(`out/long_lifts_1/physics_${w}/positions.json`, 'utf8'))]));
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const br = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const pg = await br.newPage(); await pg.goto(pathToFileURL(resolve('tools/arena/lifts_1.html')).href); await pg.waitForFunction('window.ready', { timeout: 90000 });
const DUR = await pg.evaluate(q => window.setData(q), all), T = await pg.evaluate('LIFTS1.cueTimes()'); await br.close();
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) throw new Error('ffmpeg: ' + r.stderr.slice(0, 800)); };
const seg = (k, w) => T.segs.find(s => s.kind === k && (!w || s.w === w));
const { volcano: VO, jungle: JU, ice: IC, space: SP } = T.worlds, A = T.award;
const thr = (W, id) => W.threats.filter(h => h.v < W.out[id]).pop().v;   // the warning of the threat that took this ball
// ---- the cues: [id, who, wish (video s), fixed?] ----
const F = 1, E = 0;
const CUES = [
  ['MX_andale', 'MX', .1, F], ['E1', 'EARTH', 1.4, E], ['E2', 'EARTH', 4.4, E],
  // volcano
  ['E8a', 'EARTH', 8.15, E], ['SE_no', 'SE', VO.out.SE + .05, F], ['E3', 'EARTH', VO.out.SE + 1.0, E], ['E8b', 'EARTH', VO.out.SE + 3.2, E],
  ['E4', 'EARTH', thr(VO, 'PT') - .1, F], ['PT_ai', 'PT', VO.out.PT + .55, F],
  ['KE_nonono_b', 'KE', VO.out.KE - 2.3, F], ['E5', 'EARTH', VO.out.KE + .4, E],
  ['DE_hmm', 'DE', VO.out.DE - 3.3, F], ['DE_nein', 'DE', VO.out.DE + .05, F],
  ['US_got', 'US', VO.out.US - 2.2, F], ['E9', 'EARTH', VO.out.US + 1.0, E],
  ['E7', 'EARTH', VO.fin.NG + .2, E], ['KR_move', 'KR', VO.shove.find(s => s.id === 'KR').v - .45, F], ['NG_spot', 'NG', VO.shove.find(s => s.id === 'KR').v + .55, F], ['E6', 'EARTH', VO.out.KR + .3, E],
  ['E10', 'EARTH', VO.out.TR + .1, E], ['CN_close', 'CN', VO.out.CN + .05, F], ['E11', 'EARTH', VO.out.CN + 1.3, E], ['ES_no', 'ES', VO.out.ES + .05, F],
  ['E12', 'EARTH', VO.holds[0].v0 + .1, E], ['E13', 'EARTH', seg('recap', 'volcano').v0 + .5, E],
  // jungle
  ['E14', 'EARTH', seg('trans', 'jungle').v0 + 3, E], ['MA_shade', 'MA', seg('trans', 'jungle').v0 + 9.25, F],   // owner 12.12 final: 2:45.5 ['E15', 'EARTH', JU.out.FR - 1.4, F], ['FR_sacre', 'FR', JU.out.FR + .1, F],
  ['CH_92', 'CH', JU.land.CH[1] + .25, F], ['CH_8', 'CH', JU.out.CH + .1, F], ['E16', 'EARTH', JU.out.CH + 1.4, E],
  ['CA_after', 'CA', JU.jump.JM[0] - 2.4, F], ['JM_goman', 'JM', JU.jump.JM[0] + .05, F], ['CA_sorry', 'CA', JU.out.CA + .05, F],
  ['MX_ay', 'MX', JU.out.MX + .05, F], ['E17', 'EARTH', JU.plop.MX - .1, E],
  ['MA_way', 'MA', JU.shove.find(s => s.id === 'MA').v - 1.25, F], ['MA_oops', 'MA', JU.out.MA + .05, F], ['LK_bye', 'LK', JU.out.LK + .05, F],
  ['ZA_almost', 'ZA', JU.out.ZA + .05, F], ['E18', 'EARTH', JU.holds[0].v0 + .1, E], ['E19', 'EARTH', seg('recap', 'jungle').v0 + .5, E],
  // ice
  ['E20', 'EARTH', seg('trans', 'ice').v0 + 3, E], ['BT_snow', 'BT', seg('trans', 'ice').v0 + 11.21, F],   // owner 12.12 final: 4:38.5 ['JM_ice', 'JM', IC.out.JM - 2.7, F], ['GB_chilly', 'GB', IC.out.GB - 3.0, F], ['E21', 'EARTH', IC.out.GB + 1.3, E],
  ['BR_samba', 'BR', IC.land.BR[1] + .1, F], ['E22', 'EARTH', IC.land.BR[1] + 1.95, E], ['AR_too', 'AR', IC.out.AR - 2.1, F], ['AR_no', 'AR', IC.out.AR + .05, F],
  ['BT_friend', 'BT', IC.out.BT - 1.25, F], ['E23', 'EARTH', IC.holds[0].v0 + .3, E],
  // space
  ['AR_cheat', 'AR', seg('recap', 'ice').v0 + 2.31, F], ['JP_focus', 'JP', seg('trans', 'space').v0 + 12.31, F],   // owner 12.12 final: 5:48.5, 6:03.5
  ['E24', 'EARTH', seg('trans', 'space').v0 + 3, E], ['JP_precision', 'JP', SP.out.JP - 3.6, F], ['JP_nani', 'JP', SP.out.JP - 1.45, F], ['E25', 'EARTH', SP.out.JP + 1.9, E],
  ['BR_trophy', 'BR', SP.holds[0].v0 - 3.4, F], ['E26', 'EARTH', SP.holds[0].v0 + .05, E], ['BR_nooo', 'BR', SP.out.BR - 1.95, F],
  ['NP_hello', 'NP', SP.fin.NP + 3.3, F], ['E27', 'EARTH', SP.fin.NP + 4.4, E],
  // award by code (owner 12.12): lines at the scene's own moments (LIFTS1 AWT.lines); crowd shouts at the samba / the cannons / the wave;
  // the close (the last 11.5 s) has no voice: the end screen
  ['E28', 'EARTH', A.v0 + A.lines.E28, E], ['NP_whole', 'NP', A.v0 + A.lines.NP_whole, F], ['Q4_gogo', 'CROWD', A.v0 + A.lines.Q4_gogo, F],
  ['E29', 'EARTH', A.v0 + A.lines.E29, E], ['Q3_whoa', 'CROWD', A.v0 + A.lines.Q3_whoa, F], ['Q1_go', 'CROWD', A.v0 + A.lines.Q1_go, F] ];
const lines = [], busy = [];
const free = (s, d) => !busy.some(([a, b]) => s < b + .12 && s + d > a - .12);
for (const [id, who, wish, fix] of CUES.filter(c => c[3] === F)) { const f = join(V, `${id}.wav`); if (!existsSync(f)) throw new Error('missing voice ' + f); const d = dur(f);
  let s = wish; while (!free(s, d)) s += .05; lines.push({ id, who, f, start: +s.toFixed(3), end: +(s + d).toFixed(3), d, late: +(s - wish).toFixed(2) }); busy.push([s, s + d]); }
for (const [id, who, wish] of CUES.filter(c => c[3] === E)) { const f = join(V, `${id}.wav`); if (!existsSync(f)) throw new Error('missing voice ' + f); const d = dur(f);
  let s = wish; while (!free(s, d)) s += .05; lines.push({ id, who, f, start: +s.toFixed(3), end: +(s + d).toFixed(3), d, late: +(s - wish).toFixed(2) }); busy.push([s, s + d]); }
// queue shouts: a silence > 8 s inside a game segment gets one in its middle (rotating Q1…Q5)
const QS = ['Q1_go', 'Q2_jump', 'Q3_whoa', 'Q4_gogo', 'Q5_whoa']; let qn = 0;
for (let pass = 0; pass < 6; pass++) { lines.sort((a, b) => a.start - b.start); let added = 0;
  for (const g of T.segs.filter(s => s.kind === 'game')) { const inside = lines.filter(L => L.end > g.v0 && L.start < g.v1); const pts = [g.v0 + (g.w === 'volcano' ? 8 : 0), ...inside.flatMap(L => [L.start, L.end]), g.v1];
    for (let i = 0; i + 1 < pts.length; i += 2) { const a = pts[i], b = pts[i + 1]; if (b - a <= 8) continue; const id = QS[qn++ % QS.length], f = join(V, `${id}.wav`), d = dur(f), s = (a + b) / 2 - d / 2;
      if (!free(s, d)) continue; lines.push({ id, who: 'QUEUE', f, start: +s.toFixed(3), end: +(s + d).toFixed(3), d, late: 0 }); busy.push([s, s + d]); added++; } }
  if (!added) break; }
lines.sort((a, b) => a.start - b.start);
// ---- SFX: only falls ----
const sfx = []; let k = 0; const q = (t, name, db, f) => sfx.push({ t, name, db, f: f || join(RAW0, `${name}_v${(k++ % 2) + 1}.mp3`) });
for (const tb of VO.breaks) q(tb - .02, 'glass', -3);
for (const [w, W] of Object.entries(T.worlds)) { for (const [id, t] of Object.entries(W.out)) { if (W.how[id] === 'hole') q(t + .05, 'hole', -4, join(RAW1, 'hole_v1.mp3')); else q(t + (W.how[id] === 'crack' ? .2 : .08), 'whistle', -8); }
  for (const [id, t] of Object.entries(W.plop)) { if (w === 'space') continue; if (w === 'volcano') q(t - .05, 'plop', -4); else q(t - .05, w === 'jungle' ? 'water' : 'ice', -4, join(RAW1, `${w === 'jungle' ? 'water' : 'ice'}_v1.mp3`)); } }
// ---- music per section ----
const LIB = n => join('music_lib', readdirSync('music_lib').find(x => x.startsWith(n)));
const MUS = [{ name: 'On The Eve', v0: 0, v1: seg('trans', 'jungle').v0, from: 0 }, { name: 'You Know Me', v0: seg('trans', 'jungle').v0, v1: seg('trans', 'ice').v0, from: 0 },
  { name: 'Matterhorn', v0: seg('trans', 'ice').v0, v1: seg('trans', 'space').v0, from: 0 }, { name: 'Sagas', v0: seg('trans', 'space').v0, v1: A.v0, from: 0 }, { name: 'Helios', v0: A.v0, v1: DUR, from: 175 }];
const tmp = join(OUT, '_tmp'); mkdirSync(tmp, { recursive: true });
const lev = (inp, out, I) => ff(['-i', inp, '-af', `aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=${I}:TP=-2:LRA=11,aresample=44100`, '-c:a', 'pcm_s16le', out]);
const XF = 2, ins = [], fl = [], tags = [];
MUS.forEach((m, i) => { const len = m.v1 - m.v0 + (i < MUS.length - 1 ? XF : 0), o = join(tmp, `mus${i}.wav`);
  ff(['-ss', String(m.from), '-i', LIB(m.name), '-t', len.toFixed(3), '-af', `aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-30:TP=-6:LRA=11,aresample=44100${i ? `,afade=t=in:d=${XF}` : ''}${i < MUS.length - 1 ? `,afade=t=out:st=${(len - XF).toFixed(3)}:d=${XF}` : `,afade=t=out:st=${(len - 1.2).toFixed(3)}:d=1.2`}`, '-c:a', 'pcm_s16le', o]);
  ins.push('-i', o); fl.push(`[${ins.length / 2 - 1}]adelay=${Math.round(m.v0 * 1000)}:all=1[m${i}]`); tags.push(`[m${i}]`); });
fl.push(`${tags.join('')}amix=inputs=${tags.length}:normalize=0:duration=longest[mm]`);
const duck = lines.map(L => `between(t,${(L.start - .15).toFixed(2)},${(L.end + .25).toFixed(2)})`).join('+');
// the duck is applied in a second pass (the expression is long): music bed → bed_ducked.wav
const bed = join(tmp, 'bed.wav'); ff([...ins, '-filter_complex', fl.join(';'), '-map', '[mm]', '-c:a', 'pcm_s16le', bed]);
writeFileSync(join(tmp, 'duck.txt'), `volume='if(${duck},0.5012,1)':eval=frame`); const bedD = join(tmp, 'bed_ducked.wav'); ff(['-i', bed, '-/filter:a', join(tmp, 'duck.txt'), '-c:a', 'pcm_s16le', bedD]);
const in2 = ['-i', bedD], f2 = [], t2 = ['[0]'];
lines.forEach((L, i) => { in2.push('-i', L.f); f2.push(`[${in2.length / 2 - 1}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`); t2.push(`[v${i}]`); });
const levelled = {}; sfx.forEach((S, i) => { const o = join(tmp, `${S.name}_${S.f.slice(-6, -4)}.wav`); if (!levelled[o]) { lev(S.f, o, -18); levelled[o] = 1; }
  in2.push('-i', o); f2.push(`[${in2.length / 2 - 1}]volume=${S.db}dB,adelay=${Math.round(S.t * 1000)}:all=1[s${i}]`); t2.push(`[s${i}]`); });
f2.push(`${t2.join('')}amix=inputs=${t2.length}:normalize=0:duration=longest,atrim=0:${DUR.toFixed(3)},alimiter=limit=0.891:level=0[a]`);
writeFileSync(join(tmp, 'mix.txt'), f2.join(';\n')); ff([...in2, '-/filter_complex', join(tmp, 'mix.txt'), '-map', '[a]', '-c:a', 'pcm_s16le', '-ar', '44100', join(OUT, 'mix.wav')]);
writeFileSync('tools/arena/data/lifts_1_speech.js', `// written by tools/arena/sound_lifts_1.mjs — who speaks when (video s)\nwindow.LIFTS_SPEECH = ${JSON.stringify(lines.map(L => ({ id: L.id, who: L.who, start: L.start, end: L.end })))};\n`);
writeFileSync(join(OUT, 'music.json'), JSON.stringify(MUS, null, 1));
const games = T.segs.filter(s => s.kind === 'game'); let maxGap = 0, at = 0; for (const g of games) { const ins3 = lines.filter(L => L.end > g.v0 && L.start < g.v1); let p = g.v0 + (g.w === 'volcano' ? 8 : 0); for (const L of ins3) { if (L.start - p > maxGap) { maxGap = L.start - p; at = p; } p = Math.max(p, L.end); } if (g.v1 - p > maxGap) { maxGap = g.v1 - p; at = p; } }
const late = lines.filter(L => L.late > 1.5);
const fmt = v => `${Math.floor(v / 60)}:${(v % 60).toFixed(1).padStart(4, '0')}`;
const txt = `voices (${lines.length}, Earth ${lines.filter(L => L.who === 'EARTH').length}, speech ${lines.reduce((s, L) => s + L.d, 0).toFixed(1)} s = ${(lines.reduce((s, L) => s + L.d, 0) / DUR * 100).toFixed(1)} % of ${DUR.toFixed(1)} s; Earth ${(lines.filter(L => L.who === 'EARTH').reduce((s, L) => s + L.d, 0) / DUR * 100).toFixed(1)} %):\n` +
  lines.map(L => `  ${fmt(L.start)}–${fmt(L.end)}  ${L.who.padEnd(5)} ${L.id}${L.late > .3 ? `  (later by ${L.late} s)` : ''}`).join('\n') +
  `\nlines later than wished > 1.5 s: ${late.length ? late.map(L => `${L.id} +${L.late}`).join(', ') : 'none'}\nlongest silence inside a game: ${maxGap.toFixed(1)} s at ${fmt(at)}\n` +
  `sfx (${sfx.length}): ${Object.entries(sfx.reduce((o, S) => (o[S.name] = (o[S.name] || 0) + 1, o), {})).map(([n, c]) => `${n} ×${c}`).join(', ')}\n` +
  `music: ${MUS.map(m => `${m.name} ${fmt(m.v0)}–${fmt(m.v1)} (track from ${m.from} s)`).join('; ')}; −30 LUFS, −6 dB under lines, cross-fades ${XF} s\n`;
writeFileSync(join(OUT, 'cues.txt'), txt); console.log(txt + `→ ${join(OUT, 'mix.wav')} (${DUR.toFixed(2)} s)`);
