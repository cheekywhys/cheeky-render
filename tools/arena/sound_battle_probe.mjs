// tools/arena/sound_battle_probe.mjs — long_arena_probe sound: music «Rotator — The Grey Room / Density & Time» from 16.0 s at −30 LUFS
// + battle effects from the SHARED library sfx_lib/battle (hit, crit, stun, shot, explosion, freeze, teleport — nothing else), placed at the fight-log events.
// usage: node tools/arena/sound_battle_probe.mjs [--lib]   (--lib: (re)build sfx_lib/battle/<name>.wav from the chosen raw variants first)
// → out/long_arena_probe/sound/{sfx.wav, music.wav, mix.wav, events.json}
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
const LIB = 'sfx_lib/battle', OUT = 'out/long_arena_probe/sound', SR = 44100; mkdirSync(OUT, { recursive: true });
const MUSIC = 'music_lib/Rotator - The Grey Room _ Density & Time.mp3', MUSIC_AT = 16.0, MUSIC_LUFS = -30;
// the library: chosen take of each sound (by measurement: the other take was quieter / cut short), levelled to mean −16 dB
const PICK = { hit: 'hit_v2', crit: 'crit_v2', stun: 'stun_v1', shot: 'shot_v2', explosion: 'explosion_v1', freeze: 'freeze_v2', teleport: 'teleport_v2' };
const ff = a => execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', ...a], { stdio: ['ignore', 'pipe', 'pipe'] });
if (process.argv.includes('--lib') || Object.keys(PICK).some(n => !existsSync(join(LIB, n + '.wav')))) {
  for (const [n, raw] of Object.entries(PICK)) { const src = join(LIB, 'raw', raw + '.mp3');
    const txt = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const mv = +(/mean_volume: (-?[\d.]+)/.exec(txt) || [0, -16])[1], mx = +(/max_volume: (-?[\d.]+)/.exec(txt) || [0, 0])[1];
    const gain = Math.min(-16 - mv, -0.5 - mx);   // to mean −16 dB, never over −0.5 dB peak
    ff(['-y', '-i', src, '-af', `volume=${gain.toFixed(2)}dB`, '-ar', String(SR), '-ac', '1', join(LIB, n + '.wav')]);
    console.log(`lib ${n} ← ${raw}: mean ${mv} max ${mx} gain ${gain.toFixed(1)} dB`); } }
// read the fight log from the page
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/battle_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const { LOG, END } = await p.evaluate(() => ({ LOG: BATTLE.LOG, END: BATTLE.T.END })); await b.close();
// log → sounds (dB relative to the levelled library file)
const EV = []; const add = (t, n, db) => { if (t < 0 || t > END) return; if (EV.some(e => e.n === n && Math.abs(e.t - t) < (n === 'hit' ? .09 : .05))) return; EV.push({ t: +t.toFixed(3), n, db }); };
for (const e of LOG) {
  if (e.type === 'crit') add(e.t, 'crit', 0);
  else if (e.type === 'hit' && e.kind === 'attack') add(e.t, 'hit', -9);
  else if (e.type === 'hit' && e.kind === 'ult' && !['hammer', 'blaster'].includes(e.mod)) add(e.t, 'hit', -2);
  else if (e.type === 'stun') add(e.t + .05, 'stun', e.mod === 'bow' ? 0 : -3);
  else if (e.type === 'shot') add(e.t, 'shot', -10);
  else if (e.type === 'ult' && e.mod === 'bow') add(e.t, 'shot', 0);
  else if (e.type === 'slam' || e.type === 'beam') add(e.t, 'explosion', 0);
  else if (e.type === 'ult' && e.mod === 'staff') add(e.t, 'freeze', -2);
  else if ((e.type === 'artifact' && e.mod === 'cloak') || e.type === 'reveal' || (e.type === 'ult' && e.mod === 'katana') || e.type === 'revive' || (e.type === 'artifact' && e.mod === 'sheep')) add(e.t, 'teleport', -3);
}
EV.sort((a, b) => a.t - b.t); writeFileSync(join(OUT, 'events.json'), JSON.stringify(EV, null, 0));
const count = {}; for (const e of EV) count[e.n] = (count[e.n] || 0) + 1; console.log('events', JSON.stringify(count));
// sum the effects into one mono track (JS), write WAV
const pcm = n => { const buf = execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-i', join(LIB, n + '.wav'), '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 26 }); return new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4); };
const S = {}; for (const n of Object.keys(PICK)) S[n] = pcm(n);
const N = Math.ceil((END + .5) * SR), mix = new Float32Array(N);
for (const e of EV) { const s = S[e.n], g = 10 ** (e.db / 20), o = Math.round(e.t * SR); for (let i = 0; i < s.length && o + i < N; i++) mix[o + i] += s[i] * g; }
let pk = 0; for (const v of mix) pk = Math.max(pk, Math.abs(v)); const lim = pk > .89 ? .89 / pk : 1; for (let i = 0; i < N; i++) mix[i] *= lim;
const wav = (f, data) => { const h = Buffer.alloc(44), d = Buffer.alloc(data.length * 2); for (let i = 0; i < data.length; i++) d.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(data[i] * 32767))), i * 2);
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(f, Buffer.concat([h, d])); };
wav(join(OUT, 'sfx.wav'), mix); console.log(`sfx peak ${pk.toFixed(2)} → scale ${lim.toFixed(2)}`);
// music: 16.0 s on, −30 LUFS, fade in .3 / out 1.5; then the mix
ff(['-y', '-ss', String(MUSIC_AT), '-t', String(END), '-i', MUSIC, '-af', `loudnorm=I=${MUSIC_LUFS}:TP=-2:LRA=11,afade=t=in:st=0:d=0.3,afade=t=out:st=${END - 1.5}:d=1.5`, '-ar', String(SR), '-ac', '2', join(OUT, 'music.wav')]);
ff(['-y', '-i', join(OUT, 'music.wav'), '-i', join(OUT, 'sfx.wav'), '-filter_complex', '[1:a]aformat=channel_layouts=stereo[s];[0:a][s]amix=inputs=2:normalize=0:duration=first[m]', '-map', '[m]', '-ar', String(SR), join(OUT, 'mix.wav')]);
console.log('mix →', join(OUT, 'mix.wav'));
