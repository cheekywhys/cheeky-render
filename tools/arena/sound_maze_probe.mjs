// tools/arena/sound_maze_probe.mjs — long_maze_probe sound: music bed only (no voices, no SFX in the probe task).
//   Music «Toys Are Us — Blue Deer Studio» (music_lib) from 0 s, −30 LUFS, fade-in .3 s, fade-out 1.5 s → out/long_maze_probe/sound/mix.wav + mix_report.txt
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const MU = { file: 'music_lib/Toys Are Us - Blue Deer Studio.mp3', from: 0, lufs: -30, fadeIn: .3, fadeOut: 1.5 }, DUR = 45.0;
const OUT = 'out/long_maze_probe/sound'; mkdirSync(OUT, { recursive: true });
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true }); if (r.status) throw new Error(r.stderr); };
const lufs = f => { const r = spawnSync('ffmpeg', ['-v', 'info', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true }); return +r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)/)[1]; };
if (!existsSync(MU.file)) throw new Error('no ' + MU.file);
const raw = join(OUT, 'music_raw.wav'), mix = join(OUT, 'mix.wav');
ff(['-ss', String(MU.from), '-t', String(DUR), '-i', MU.file, '-ar', '48000', '-ac', '2', '-af', `afade=t=in:d=${MU.fadeIn},afade=t=out:st=${DUR - MU.fadeOut}:d=${MU.fadeOut}`, '-c:a', 'pcm_s16le', raw]);
ff(['-i', raw, '-af', `volume=${(MU.lufs - lufs(raw)).toFixed(2)}dB`, '-c:a', 'pcm_s16le', mix]);
const L = lufs(mix), rep = `music: ${MU.file} from ${MU.from} s, ${DUR} s, bed ${L} LUFS (target ${MU.lufs}), fade-in ${MU.fadeIn} s, fade-out ${MU.fadeOut} s; no voices, no SFX\n`;
writeFileSync(join(OUT, 'mix_report.txt'), rep); console.log(rep.trim());
