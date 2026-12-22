// tools/arena/sound_squid_final.mjs — long_squid_final: the sound of the WHOLE video (LONG_RULES §4), from the parts' own mixes:
//   g1 (Death Duel from 4.0 s) → scene 1 → g2 (Racecar) → scene 2 → g3 (Stats) → scene 3 → g4 (Sagas) → the award (Deified from 0:00, fade-out 1.5 s).
//   The scenes have no voices and no sounds: under them a quiet bed, Matterhorn (Jeremy Black, «мягкий, ровный», music_lib/README) — one track running on
//   through the 3 scenes (0 / 10 / 20 s of it), −30 LUFS, fade-in 1.2 s over the game's own 1.2 s fade-out, fade-out 1.5 s over the next game's start
//   → no hole without music anywhere. Every bed −30 LUFS; the game mixes are taken as they are (their beds are −30 LUFS, −6 dB under lines).
//   node tools/arena/sound_squid_final.mjs  → out/long_squid_final/sound/mix.wav, parts.json, report.txt  (exit 1 = a red check)
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const OUT = 'out/long_squid_final/sound'; mkdirSync(OUT, { recursive: true });
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8', windowsHide: true }).trim();
const ff = (a, what) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status) { console.log(what + ': ' + r.stderr.slice(0, 2000)); process.exit(1); } };
const lufsOf = (f, extra = []) => { const r = spawnSync('ffmpeg', ['-v', 'info', ...extra, '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); const m = r.stderr.slice(r.stderr.lastIndexOf('Integrated loudness')).match(/I:\s+(-?[\d.]+)/); return m ? +m[1] : NaN; };
// ---- the parts (lengths from the parts' own mixes / models)
export const PARTS = [
  { id: 'g1', name: 'Game 1: Red Light, Green Light', mix: 'out/long_squid_g1/sound/mix.wav' },
  { id: 's1', name: 'Scene: The Egg', scene: [0, 10] },
  { id: 'g2', name: 'Game 2: Tug of War', mix: 'out/long_squid_g2/sound/mix.wav' },
  { id: 's2', name: 'Scene: The Bunk Bed', scene: [10, 20] },
  { id: 'g3', name: 'Game 3: The Glass Bridge', mix: 'out/long_squid_g3/sound/mix.wav' },
  { id: 's3', name: 'Scene: Tea Time', scene: [20, 30] },
  { id: 'g4', name: 'Game 4: The Squid Game', mix: 'out/long_squid_g4/sound/mix.wav' },
  { id: 'aw', name: 'The Prize', scene: [30, 45] }];
let t = 0; for (const p of PARTS) { p.dur = p.mix ? dur(p.mix) : p.scene[1] - p.scene[0]; p.start = t; t += p.dur; }
const TOTAL = t;
const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tools/arena/sound_squid_final.mjs');
if (isMain) {
  const BED = 'music_lib/Matterhorn - Jeremy Black.mp3', AWM = 'music_lib/Deified - The Grey Room _ Density & Time.mp3', XIN = 1.2, XOUT = 1.5, AW_FADE = 1.5;
  // the beds, levelled to −30 LUFS (measured on the whole track, as the games do)
  const bed = join(OUT, 'bed_matterhorn.wav'), awm = join(OUT, 'bed_deified.wav');
  ff(['-i', BED, '-af', `volume=${(-30 - lufsOf(BED)).toFixed(2)}dB`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', bed], 'bed');
  // the award: Deified from 0:00, levelled on the 15 s actually used (the whole track is louder later: −33 LUFS here before); it starts AW_PRE s under g4's fade-out
  const AW_PRE = .6; ff(['-i', AWM, '-t', '15.6', '-af', `volume=${(-30 - lufsOf(AWM, ['-t', '15.6'])).toFixed(2)}dB`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', awm], 'award bed');
  const ins = [], fc = []; let n = 0;
  for (const p of PARTS) {
    // g1: Death Duel from 4.0 s opens very quietly (−63 dB RMS for 0.5 s, before the first line) → lift only that half second, back to ×1 by 0.6 s
    const lift = p.id === 'g1' ? ",volume='if(lt(t,0.5),6.3,if(lt(t,0.6),6.3-(t-0.5)*53,1))':eval=frame" : '';
    if (p.mix) { ins.push('-i', p.mix); fc.push(`[${n}]aresample=48000,aformat=channel_layouts=stereo${lift},adelay=${Math.round(p.start * 1000)}:all=1[a${n}]`); n++; continue; }
    if (p.id === 'aw') { ins.push('-i', awm); fc.push(`[${n}]atrim=0:${(p.dur + AW_PRE).toFixed(3)},afade=t=in:d=${AW_PRE},afade=t=out:st=${(p.dur + AW_PRE - AW_FADE).toFixed(3)}:d=${AW_FADE},adelay=${Math.round((p.start - AW_PRE) * 1000)}:all=1[a${n}]`); n++; continue; }
    // a scene bed: from (scene start − XIN) to (scene end + XOUT), the track running on: scene k plays Matterhorn from p.scene[0] s
    const a = Math.max(0, p.scene[0] - XIN), len = p.dur + XIN + XOUT; ins.push('-i', bed);
    fc.push(`[${n}]atrim=${a.toFixed(3)}:${(a + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${XIN},afade=t=out:st=${(len - XOUT).toFixed(3)}:d=${XOUT},adelay=${Math.round((p.start - XIN) * 1000)}:all=1[a${n}]`); n++; }
  fc.push(`${Array.from({ length: n }, (_, i) => `[a${i}]`).join('')}amix=inputs=${n}:normalize=0:duration=longest,atrim=0:${TOTAL.toFixed(3)}[o]`);
  const mix = join(OUT, 'mix.wav'); ff([...ins, '-filter_complex', fc.join(';'), '-map', '[o]', '-ar', '48000', '-c:a', 'pcm_s16le', mix], 'mix');
  // ---- checks: no hole without sound (−50 dB ≥ 0.5 s), loudness per part, the length table
  const sd = spawnSync('ffmpeg', ['-v', 'info', '-i', mix, '-af', 'silencedetect=n=-50dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }).stderr;
  const holes = [...sd.matchAll(/silence_start: (-?[\d.]+)[\s\S]*?silence_duration: ([\d.]+)/g)].map(m => [+m[1], +m[2]]);
  const rows = PARTS.map(p => { const L = lufsOf(mix, ['-ss', p.start.toFixed(3), '-t', p.dur.toFixed(3)]); return { ...p, lufs: L }; });
  const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  const total = dur(mix), red = [];
  if (holes.length) red.push(`ТИШИНА: ${holes.map(([a, d]) => `${a.toFixed(2)} s (${d.toFixed(2)} s)`).join(', ')}`);
  if (Math.abs(total - TOTAL) > .05) red.push(`ДЛИНА звука ${total.toFixed(2)} ≠ ${TOTAL.toFixed(2)}`);
  for (const r of rows) if (!r.mix && Math.abs(r.lufs - (-30)) > 2) red.push(`ГРОМКОСТЬ ${r.id}: ${r.lufs} LUFS (музыка −30 ±2)`);
  const rep = [`long_squid_final — sound of the whole video: ${fmt(TOTAL)} (${TOTAL.toFixed(2)} s), mix ${total.toFixed(2)} s`,
    'part | start | length | integrated LUFS (part of the mix)', ...rows.map(r => `${r.id.padEnd(3)} ${fmt(r.start)}  ${r.dur.toFixed(2).padStart(6)} s  ${r.lufs.toFixed(1)}  ${r.name}`),
    `beds: scenes Matterhorn −30 LUFS (fade-in ${XIN} s over the game's fade-out, fade-out ${XOUT} s over the next game), award Deified from 0:00 −30 LUFS, fade-out ${AW_FADE} s`,
    `holes without sound (< −50 dB, ≥ 0.5 s): ${holes.length ? holes.map(([a, d]) => `${a.toFixed(2)}(${d.toFixed(2)})`).join(' ') : 'none'}`,
    red.length ? 'КРАСНОЕ:\n' + red.join('\n') : 'звук: все проверки зелёные'];
  writeFileSync(join(OUT, 'report.txt'), rep.join('\n') + '\n'); writeFileSync(join(OUT, 'parts.json'), JSON.stringify({ total: TOTAL, parts: PARTS }, null, 1));
  console.log(rep.join('\n')); process.exit(red.length ? 1 : 0);
}
