// tools/arena/music_long_fusion_1.mjs — фоновая музыка Fusion Show v2 (задание long_fusion_1_music, 10.12): node tools/arena/music_long_fusion_1.mjs
// На основе music_long_ring_1.mjs. Разделы начинаются на начале раунда (tools/arena/data/fusion_timing.json), смена трека —
// равномощный переход 1 с по центру начала раунда. Раздел длиннее трека — петля: переход 2 с из A в B, B рядом с нужной точкой
// по лучшему совпадению волны (держит такт). Каждый трек выровнен к −30 LUFS, под КАЖДОЙ репликой (Земля, страны, CROWD) ещё −6 дБ,
// спуск/подъём 0,3 с. Конец — затухание 2,5 с. Пишет out/long_fusion_1/final_v3/music.wav (48 кГц стерео) + music_cues.txt, затем
// final_v3.mp4: видео из final_v2.mp4 копией, звук = voice + sfx + music (amix normalize=0 + alimiter 0.891 как в цепочке), AAC 192k.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const SR = 48000, OUT = 'out/long_fusion_1/final_v3', V = 'out/long_fusion_1/voices', LUFS_BED = -30, DUCK = -6, RAMP = 0.3, FO = 2.5;
const SRC = 'out/long_fusion_1/final_v2/final_v2.mp4';
const TM = JSON.parse(readFileSync('tools/arena/data/fusion_timing.json', 'utf8'));
const END = TM.end, N = Math.round(END * SR);
const seg = (k, r) => TM.segs.find(s => s.kind === k && (r == null || s.round === r));
const LIB = n => `music_lib/${n}.mp3`;
// раздел: начало, трек, с какой секунды трека, петля [A, B нужная] если раздел длиннее остатка трека
const CH = JSON.parse(readFileSync('tools/arena/music_long_fusion_1.json', 'utf8')).map(c => ({ ...c, t: c.at === 'start' ? 0 : seg(c.at[0], c.at[1]).t0 }));
const XF = 1.0, LXF = 2.0;
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-nostdin', ...a], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 }); if (r.status) { console.error(r.stderr.slice(-800)); process.exit(1); } return r; };
const lufsOf = (f, extra = []) => { const s = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-nostdin', ...extra, '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 }).stderr;
  const m = [...s.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); return m ? +m[1] : NaN; };
function decode(f) {   // стерео f32 48 кГц, выровнено к LUFS_BED
  const lufs = lufsOf(f), g = 10 ** ((LUFS_BED - lufs) / 20);
  const b = execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', f, '-af', `aresample=${SR}`, '-ac', '2', '-f', 'f32le', '-'], { maxBuffer: 1 << 30, windowsHide: true });
  const x = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4).map(v => v * g); return { x, lufs, n: x.length / 2 };
}
function bestB(x, A, B0) {   // B рядом с B0: 3 с после B больше всего похожи на 3 с после A
  const W = 3 * SR, a0 = Math.round(A * SR); let best = B0, bs = -1e9;
  for (let B = B0 - 2; B <= B0 + 2; B += 1 / 200) { const b0 = Math.round(B * SR); let s = 0, na = 0, nb = 0;
    for (let i = 0; i < W; i += 8) { const p = x[2 * (a0 + i)] + x[2 * (a0 + i) + 1], q = x[2 * (b0 + i)] + x[2 * (b0 + i) + 1]; s += p * q; na += p * p; nb += q * q; }
    const c = s / Math.sqrt(na * nb + 1e-12); if (c > bs) { bs = c; best = B; } }
  return { B: best, corr: bs };
}
function stream(tr, ch, len) {
  const out = new Float32Array(2 * Math.ceil(len * SR)); const pos = ch.off * SR; let info = '', loops = 0;
  let loopA = Infinity, loopB = 0; if (ch.loop) { const cand = [].concat(ch.loop[1]).map(b0 => bestB(tr.x, ch.loop[0], b0)), { B, corr } = cand.sort((p, q) => q.corr - p.corr)[0]; loopA = ch.loop[0]; loopB = B; info = `петля ${loopA.toFixed(2)} → ${B.toFixed(3)} с (совпадение ${corr.toFixed(2)}, переход ${LXF} с)`; }
  const L = LXF * SR, per = (loopA - loopB) * SR;
  for (let i = 0; i < out.length / 2; i++) {
    let p = pos + i, k = 0;
    while (isFinite(loopA) && p > loopA * SR + L / 2) { p -= per; k++; } loops = Math.max(loops, k + (isFinite(loopA) && p >= loopA * SR - L / 2 ? 1 : 0));
    const pA = loopA * SR - L / 2; let l, r;
    if (isFinite(loopA) && p >= pA) { const u = (p - pA) / L, ga = Math.cos(u * Math.PI / 2), gb = Math.sin(u * Math.PI / 2), q = Math.round(p - per), j = Math.round(p);
      l = (tr.x[2 * j] || 0) * ga + (tr.x[2 * q] || 0) * gb; r = (tr.x[2 * j + 1] || 0) * ga + (tr.x[2 * q + 1] || 0) * gb; }
    else { const j = Math.round(p); l = tr.x[2 * j] || 0; r = tr.x[2 * j + 1] || 0; }
    out[2 * i] = l; out[2 * i + 1] = r;
  }
  return { out, info, loops };
}
const mix = new Float32Array(2 * N), lines = [];
CH.forEach((ch, k) => {
  const t0 = Math.max(0, ch.t - XF / 2), t1 = k + 1 < CH.length ? CH[k + 1].t + XF / 2 : END, tr = decode(LIB(ch.file));
  const off0 = Math.max(0, ch.off - (ch.t - t0)), st = stream(tr, { ...ch, off: off0 }, t1 - t0);
  const need = off0 + (t1 - t0); if (!ch.loop && need > tr.n / SR) { console.error(`!! ${ch.name}: трек ${(tr.n / SR).toFixed(1)} с короче нужного ${need.toFixed(1)} с — нужна петля`); process.exit(1); }
  for (let i = 0; i < st.out.length / 2; i++) { const t = t0 + i / SR, s = Math.round(t * SR); if (s >= N) break;
    let g = 1; if (k > 0 && t < ch.t + XF / 2) { const u = (t - (ch.t - XF / 2)) / XF; g = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI / 2); }
    if (k + 1 < CH.length && t > CH[k + 1].t - XF / 2) { const u = (t - (CH[k + 1].t - XF / 2)) / XF; g *= Math.cos(Math.max(0, Math.min(1, u)) * Math.PI / 2); }
    mix[2 * s] += st.out[2 * i] * g; mix[2 * s + 1] += st.out[2 * i + 1] * g; }
  ch.tr = tr; ch.t1 = k + 1 < CH.length ? CH[k + 1].t : END;
  lines.push(`${ch.sec}\t${ch.t.toFixed(3)}–${ch.t1.toFixed(3)} с\t${ch.name}\t${ch.file}\tс ${ch.off} с трека\tLUFS ${tr.lufs.toFixed(1)} → ${LUFS_BED}\t${st.info || 'без петли'}`);
});
// под каждой репликой −6 дБ, спуск 0,3 с до начала, подъём 0,3 с после конца; затухание 2,5 с в конце
const cues = []; TM.segs.forEach(s => s.phases.forEach(p => p.lines.forEach(l => cues.push([l.a, l.b, l.who]))));
const dk = 10 ** (DUCK / 20), env = new Float32Array(N).fill(1);
for (const [a, b] of cues) for (let s = Math.max(0, Math.floor((a - RAMP) * SR)); s < Math.min(N, Math.ceil((b + RAMP) * SR)); s++) { const t = s / SR;
  const u = t < a ? (t - (a - RAMP)) / RAMP : t > b ? 1 - (t - b) / RAMP : 1, g = 1 - (1 - dk) * Math.max(0, Math.min(1, u)); env[s] = Math.min(env[s], g); }
for (let s = Math.floor((END - FO) * SR); s < N; s++) { const u = Math.max(0, (END - s / SR) / FO); env[s] *= Math.sin(u * Math.PI / 2); }
for (let s = 0; s < N; s++) { mix[2 * s] *= env[s]; mix[2 * s + 1] *= env[s]; }
let peak = 0; for (const v of mix) peak = Math.max(peak, Math.abs(v));
const pcm = Buffer.alloc(N * 4); for (let s = 0; s < N; s++) { pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[2 * s])) * 32767), s * 4); pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[2 * s + 1])) * 32767), s * 4 + 2); }
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
writeFileSync(`${OUT}/music.wav`, Buffer.concat([h, pcm]));
// LUFS музыки по разделам после сведения (с прогибами под репликами)
CH.forEach((ch, k) => { const a = ch.t + (k ? XF : 0), b = ch.t1 - (k + 1 < CH.length ? XF : FO); ch.after = lufsOf(`${OUT}/music.wav`, ['-ss', a.toFixed(3), '-t', (b - a).toFixed(3)]);
  lines[k] += `\tпосле сведения (с прогибами) ${ch.after.toFixed(1)} LUFS`; });
const head = ['# раздел\tвремя в ролике\tчто\tтрек\tс какой секунды трека\tLUFS до → после выравнивания\tпетли\tLUFS раздела в music.wav',
  `# реплик ${cues.length}, под каждой −6 дБ (спуск/подъём ${RAMP} с); переход между треками ${XF} с равномощный; затухание ${FO} с; пик ${(20 * Math.log10(peak)).toFixed(1)} dBFS`];
writeFileSync(`${OUT}/music_cues.txt`, head.concat(lines).join('\n') + '\n');
console.log(lines.join('\n')); console.log(`peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS; ${cues.length} реплик; ${OUT}/music.wav`);
// финал: видео копией, звук = voice + sfx + music
ff(['-i', SRC, '-i', `${V}/voice.wav`, '-i', `${V}/sfx.wav`, '-i', `${OUT}/music.wav`, '-filter_complex',
  '[1:a][2:a][3:a]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.891:level=0[a]', '-map', '0:v', '-map', '[a]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', `${OUT}/final_v3.mp4`]);
console.log('→', `${OUT}/final_v3.mp4`);
