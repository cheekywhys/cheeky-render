// tools/arena/music_levels_fusion.mjs — levels.txt + check/*.mp3 для final_v3 (задание long_fusion_1_music): node tools/arena/music_levels_fusion.mjs
// 4 отрезка по 10 с: речь 0:12–0:22, стык A→B ±5 с, R8 без реплик (10 с с наименьшей речью в раунде 8, ближе к 5:00), награждение 11:43–11:53.
// Для каждого: интегральный LUFS голоса / музыки / эффектов / общего звука + разница голос−музыка; в конце Whisper по 0:12–0:22 (final_v2 и final_v3).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const OUT = 'out/long_fusion_1/final_v3', V = 'out/long_fusion_1/voices';
const TM = JSON.parse(readFileSync('tools/arena/data/fusion_timing.json', 'utf8'));
const cues = []; TM.segs.forEach(s => s.phases.forEach(p => p.lines.forEach(l => cues.push([l.a, l.b, l.who, l.text]))));
const speechIn = (a, b) => cues.reduce((s, [x, y]) => s + Math.max(0, Math.min(b, y) - Math.max(a, x)), 0);
const r8 = TM.segs.find(s => s.round === 8), r6 = TM.segs.find(s => s.round === 6);
let best = null; for (let a = r8.t0; a + 10 <= r8.t1; a += 0.05) { const sp = speechIn(a, a + 10), sc = sp * 100 + Math.abs(a + 5 - 300); if (!best || sc < best.sc) best = { a, sp, sc }; }
const W = [['speech_0012', 12, 'речь 0:12–0:22'], ['seam_AB', r6.t0 - 5, `стык A→B ${r6.t0.toFixed(2)} ±5 с`],
  ['r8_quiet', +best.a.toFixed(2), `R8 без реплик (меньше всего речи в раунде, речи ${best.sp.toFixed(2)} с)`], ['award_1143', 703, 'награждение 11:43–11:53']];
const lufs = (f, a, d) => { const s = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-nostdin', '-ss', String(a), '-t', String(d), '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }).stderr;
  const m = [...s.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); return m ? +m[1] : -70; };
const f = n => n.toFixed(1).padStart(6);
const out = ['levels final_v3 — интегральный LUFS каждого слоя в 10-с отрезке (ниже = тише; −70 = тишина)', 'отрезок\tголос\tмузыка\tэффекты\tвсё\tголос−музыка\tреплик в отрезке'];
for (const [id, a] of W) {
  const v = lufs(`${V}/voice.wav`, a, 10), m = lufs(`${OUT}/music.wav`, a, 10), x = lufs(`${V}/sfx.wav`, a, 10), all = lufs(`${OUT}/final_v3.mp4`, a, 10);
  const n = cues.filter(([p, q]) => q > a && p < a + 10).length;
  out.push(`${W.find(w => w[0] === id)[2]} (${a.toFixed(2)}–${(a + 10).toFixed(2)} с)\t${f(v)}\t${f(m)}\t${f(x)}\t${f(all)}\t${v > -70 ? f(v - m) : '   —'}\t${n}`);
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-nostdin', '-ss', String(a), '-t', '10', '-i', `${OUT}/final_v3.mp4`, '-vn', '-c:a', 'libmp3lame', '-b:a', '192k', `${OUT}/check/${id}.mp3`], { windowsHide: true });
}
// музыка в паузах и под репликами по всему ролику (насколько работает прогиб)
const all = lufs(`${OUT}/music.wav`, 0, TM.end); out.push('', `музыка по всему ролику: ${all.toFixed(1)} LUFS; голос по всему ролику: ${lufs(`${V}/voice.wav`, 0, TM.end).toFixed(1)} LUFS; эффекты: ${lufs(`${V}/sfx.wav`, 0, TM.end).toFixed(1)} LUFS; общий звук: ${lufs(`${OUT}/final_v3.mp4`, 0, TM.end).toFixed(1)} LUFS`);
const w = spawnSync('python', ['-I', 'tools/arena/whisper_cmp.py', '12', '10', 'out/long_fusion_1/final_v2/final_v2.mp4', `${OUT}/final_v3.mp4`], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
out.push('', 'Whisper small.en, 0:12–0:22:', 'ожидается: ' + cues.filter(([p, q]) => q > 12 && p < 22).map(c => `${(c[0] - 12).toFixed(1)}: ${c[2]} «${c[3]}»`).join(' | '));
for (const l of w.stdout.trim().split('\n')) { const [file, txt] = l.split('\t'); out.push(`${file.includes('final_v3') ? 'final_v3' : 'final_v2'}: ${txt}`); }
if (w.status) out.push('Whisper ошибка: ' + w.stderr.slice(-300));
writeFileSync(`${OUT}/levels.txt`, out.join('\n') + '\n'); console.log(out.join('\n'));
