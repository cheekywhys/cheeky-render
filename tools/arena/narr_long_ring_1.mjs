// tools/arena/narr_long_ring_1.mjs — the narrator track of long_ring_1: node tools/arena/narr_long_ring_1.mjs <adam|callum|liam> [--dry]
// Phrases + start times = the table in NARRATOR_long_ring_1.md (column «Начало» m:ss.s, column «Фраза»). Each phrase → ElevenLabs eleven_v3
// (tools/tts_gen.mjs, cached in tasks/long_ring_1_narr/<voice>/), leading/trailing silence trimmed, levelled to −15 LUFS, placed at its time.
// Checks: a phrase must end ≥ 0.15 s before the next starts; reports phrases that cover an exit / pop / bonk cue (sfx_cues.txt) at its start.
// Writes out/long_ring_1/sound/narrator.wav (voice only, 44.1 kHz stereo) + narrator_cues.txt. --dry: parse + list only.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const VOICES = { adam: 'pNInz6obpgDQGcFmaJgB', callum: 'N2lVS1w4EtoT3dr4eOWO', liam: 'TX3LPaxmHKxFdv7VOQHJ' };
const [key, flag] = process.argv.slice(2), voice = VOICES[key]; if (!voice) { console.log('voice: adam | callum | liam'); process.exit(1); }
const SR = 44100, OUT = 'out/long_ring_1/sound', DIR = `tasks/long_ring_1_narr/${key}`;
const rows = readFileSync('NARRATOR_long_ring_1.md', 'utf8').split('\n').filter(l => /^\|\s*\d+[a-z]?\s*\|/.test(l)).map(l => l.split('|').map(s => s.trim()))
  .map(c => { const [m, s] = c[2].split(':'); return { n: c[1], t: +m * 60 + +s, ev: c[3], text: c[4] }; }).sort((a, b) => a.t - b.t);
console.log(rows.length, 'phrases'); if (flag === '--dry') { for (const r of rows) console.log(r.t.toFixed(1), r.text); process.exit(0); }
mkdirSync(DIR, { recursive: true }); mkdirSync(OUT, { recursive: true });
const jobs = rows.map(r => ({ name: `n${r.n.padStart(3, '0')}`, voice, text: r.text, stability: .5 }));
writeFileSync(`${DIR}/jobs.json`, JSON.stringify(jobs, null, 1));
execFileSync(process.execPath, ['tools/tts_gen.mjs', 'say', `${DIR}/jobs.json`, DIR], { stdio: 'inherit' });
const load = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=44100', '-ac', '1', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 });
  return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); };
const sfx = existsSync(`${OUT}/sfx_cues.txt`) ? readFileSync(`${OUT}/sfx_cues.txt`, 'utf8').trim().split('\n').map(l => l.split('\t')).map(([t, s]) => ({ t: +t, s })).filter(c => /^(out|pssh|bonk|bam|drop)/.test(c.s)) : [];
const end = JSON.parse(readFileSync('tools/arena/rounds/long_ring_1.json', 'utf8')).dur, mix = new Float32Array(end * SR), lines = [];
rows.forEach((r, i) => { const x = load(`${DIR}/${jobs[i].name}.mp3`), d = x.length / SR, o = Math.round(r.t * SR);
  for (let k = 0; k < x.length && o + k < mix.length; k++) mix[o + k] += x[k];
  const next = rows[i + 1], warn = [];
  if (next && r.t + d > next.t - .15) warn.push(`OVERLAP next by ${(r.t + d - next.t + .15).toFixed(2)} s`);
  for (const c of sfx) if (c.t > r.t - .1 && c.t < r.t + Math.min(d, .8)) warn.push(`covers ${c.s} @${c.t.toFixed(2)}`);
  lines.push(`${r.t.toFixed(2)}\t${(r.t + d).toFixed(2)}\t${d.toFixed(2)} s\t${r.text}${warn.length ? '\t!! ' + warn.join('; ') : ''}`); });
const pcm = Buffer.alloc(mix.length * 4); for (let i = 0; i < mix.length; i++) { const s = Math.max(-1, Math.min(1, mix[i])) * 32767 | 0; pcm.writeInt16LE(s, i * 4); pcm.writeInt16LE(s, i * 4 + 2); }
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
writeFileSync(`${OUT}/narrator.wav`, Buffer.concat([h, pcm])); writeFileSync(`${OUT}/narrator_cues.txt`, lines.join('\n') + '\n');
console.log(lines.filter(l => l.includes('!!')).join('\n') || 'no overlaps, no covered hits'); console.log(`${OUT}/narrator.wav`);
