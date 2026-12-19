// tools/arena/glass_gap_check.mjs — long_squid_g3, without a video: the stop-list p.9 (pauses without a voice) and p.10 (events) on the model
// + tools/arena/data/squid_g3_speech.js (the real take lengths, written by sound_squid_g3.mjs). Limits of the task fix2: ≤ ~8 s each, first event ≤ ~8 s.
//   node tools/arena/glass_gap_check.mjs [limit=8]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); require('./glass_model.js'); const M = globalThis.GLM, LIM = +(process.argv[2] || 8);
const js = readFileSync('tools/arena/data/squid_g3_speech.js', 'utf8'), SP = JSON.parse(js.slice(js.indexOf('SQUID_SPEECH =') + 14).trim().replace(/;$/, '')).sort((a, b) => a.start - b.start);
const gaps = []; let p = 0, who = 'start'; for (const l of SP) { if (l.start > p) gaps.push([p, l.start, who]); if (l.end > p) { p = l.end; who = `${l.who} «${l.text}»`; } } gaps.push([p, M.DUR, who]);
const bad = gaps.filter(([a, b]) => b - a > LIM + .05), mx = gaps.reduce((m, g) => g[1] - g[0] > m[1] - m[0] ? g : m);
console.log(`ПАУЗЫ без голоса: ${bad.length ? 'КРАСНОЕ' : 'OK'} — самая длинная ${(mx[1] - mx[0]).toFixed(2)} с (${mx[0].toFixed(2)}–${mx[1].toFixed(2)}, после ${mx[2]}); > ${LIM} с: ${bad.map(g => `${g[0].toFixed(1)}–${g[1].toFixed(1)}`).join(', ') || 'нет'}`);
console.log('  длиннее 7 с: ' + (gaps.filter(g => g[1] - g[0] > 7).map(g => `${g[0].toFixed(1)}–${g[1].toFixed(1)} (${(g[1] - g[0]).toFixed(1)})`).join(', ') || 'нет'));
const ev = M.EVENTS.map(e => e.t).sort((a, b) => a - b), eg = []; for (let i = 1; i < ev.length; i++) eg.push([ev[i - 1], ev[i]]); eg.push([ev.at(-1), M.DUR]);
const ebad = eg.filter(([a, b]) => b - a > LIM + .05), emx = eg.reduce((m, g) => g[1] - g[0] > m[1] - m[0] ? g : m);
console.log(`СОБЫТИЯ: ${ebad.length || ev[0] > LIM ? 'КРАСНОЕ' : 'OK'} — первое ${ev[0].toFixed(2)} с; событий ${ev.length}; самый долгий промежуток ${(emx[1] - emx[0]).toFixed(2)} с (${emx[0].toFixed(2)}–${emx[1].toFixed(2)})`);
console.log(`ТАЙМЕР: ${M.timerLeft(0).toFixed(0)} с до ${M.T_STEP0.toFixed(2)} с (первый шаг LR), стоп на ${M.T_FINISH.toFixed(2)} с, в конце ${M.timerLeft(M.DUR).toFixed(1)} с; длина игры ${M.DUR} с`);
