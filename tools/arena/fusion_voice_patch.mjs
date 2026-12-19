// tools/arena/fusion_voice_patch.mjs — put ONE re-voiced line into the finished video's sound WITHOUT moving any timing (owner 10.12).
//   node tools/arena/fusion_voice_patch.mjs <line id> [--final out/long_fusion_1/final_v2/final_v2.mp4]
// voice.wav: the line's slot (its start … the next voice line − 20 ms) is cleared and the new take (lines/<id>.wav) is placed at the same start;
// a take longer than the slot is sped up (atempo ≤ 1.3, else error). Then the final's audio = voice + sfx (the chain's mix: amix + limiter, AAC 192k),
// the video stream copied. Backups: voices/voice_before_<id>.wav, <final>_before_<id>.mp4.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, copyFileSync, existsSync, renameSync } from 'node:fs';
const argv = process.argv.slice(2), ID = argv[0], FINAL = argv.includes('--final') ? argv[argv.indexOf('--final') + 1] : 'out/long_fusion_1/final_v2/final_v2.mp4';
const V = 'out/long_fusion_1/voices', SR = 48000, TM = JSON.parse(readFileSync('tools/arena/data/fusion_timing.json', 'utf8'));
const die = m => { console.log('ERROR ' + m); process.exit(1); };
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-nostdin', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 30 }); if (r.status) die('ffmpeg: ' + r.stderr.slice(0, 500)); return r; };
const pcm = (f, af = '') => { const r = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', f, ...(af ? ['-af', af] : []), '-f', 's16le', '-ar', String(SR), '-ac', '2', '-'], { windowsHide: true, maxBuffer: 1 << 30 }); if (r.status) die('decode ' + f); return new Int16Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length)); };
const lines = TM.segs.flatMap(s => s.phases.flatMap(p => p.lines)).sort((x, y) => x.a - y.a), i = lines.findIndex(l => l.id === ID);
if (i < 0) die('no line ' + ID); const L = lines[i], next = lines.slice(i + 1).find(l => l.a > L.a) || { a: TM.end };
const room = next.a - .02 - L.a, take = `${V}/lines/${ID}.wav`; if (!existsSync(take)) die('no take ' + take);
const dur = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', take], { encoding: 'utf8' }).stdout.trim();
const tempo = dur > room ? dur / room : 1; if (tempo > 1.3) die(`take ${dur.toFixed(2)} s does not fit the slot ${room.toFixed(2)} s even at ×1.3`);
const NEW = pcm(take, tempo > 1 ? `atempo=${tempo.toFixed(4)}` : '');
const vw = `${V}/voice.wav`, bakV = `${V}/voice_before_${ID}.wav`; if (!existsSync(bakV)) copyFileSync(vw, bakV);
const W = pcm(bakV), a0 = Math.round((L.a - .03) * SR) * 2, a1 = Math.round((next.a - .02) * SR) * 2, s0 = Math.round(L.a * SR) * 2;
for (let k = a0; k < a1 && k < W.length; k++) W[k] = 0;   // the old take out (nobody else speaks in the slot)
for (let k = 0; k < NEW.length && s0 + k < a1; k++) W[s0 + k] = Math.max(-32768, Math.min(32767, W[s0 + k] + NEW[k]));
const hdr = Buffer.alloc(44), n = W.length * 2; hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + n, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22);
hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(n, 40);
writeFileSync(vw, Buffer.concat([hdr, Buffer.from(W.buffer)]));
console.log(`voice.wav: ${ID} «${L.text}» at ${L.a.toFixed(2)} s, take ${dur.toFixed(2)} s, slot ${room.toFixed(2)} s${tempo > 1 ? `, sped up ×${tempo.toFixed(2)}` : ''}`);
// the final's audio again (the chain's mix), video copied
const bakF = FINAL.replace(/\.mp4$/, `_before_${ID}.mp4`); if (!existsSync(bakF)) copyFileSync(FINAL, bakF);
const frames = +spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', bakF], { encoding: 'utf8' }).stdout.trim();
const tmp = FINAL.replace(/\.mp4$/, '_tmp.mp4');
ff(['-i', bakF, '-i', vw, '-i', `${V}/sfx.wav`, '-filter_complex', '[1:a][2:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.891:level=0[a]',
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(frames / 60), '-movflags', '+faststart', tmp]);
renameSync(tmp, FINAL); console.log(`${FINAL}: audio rebuilt (voice + sfx), video copied from ${bakF}`);
