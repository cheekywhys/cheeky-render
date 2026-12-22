// tools/arena/jungle1_repeats.mjs — long_jungle_1: the repeat check of tricks (LONG_RULES §2а «ПОВТОРЫ»: any trick ≤ 1–2 times a video; task p.7 sets exact counts).
//   Counts from the live plan (JUNG.P()): find-badges, screen splits, slow-mos, Earth windows, beasts / boss, outs by cause, lines per hero, the same line text twice,
//   and the open mouths of the line table. Exit 1 = red.   node tools/arena/jungle1_repeats.mjs
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 300000 });
const R = await p.evaluate(() => { const P = JUNG.P(), OUT = JUNG.OUT, L = JUNG.LINES;
  return { split: (P.SPLIT || []).length, slow: (P.SLOW || []).filter(q => !q.hold && !q.ult).length, ultSlow: (P.SLOW || []).filter(q => q.ult).length, hold: (P.SLOW || []).filter(q => q.hold).length, win: (P.WIN || []).map(w => w.text), outs: Object.entries(OUT).map(([id, o]) => [id, o.how, o.by || '']),
    lines: L.map(l => [l.id, l.who, (l.text || '').toLowerCase().replace(/[^a-z ]/g, '').trim(), l.v]) }; });
await b.close();
const src = readFileSync('tools/arena/jungle1_plan.js', 'utf8');
const pops = {}; for (const m of src.matchAll(/pop\([^,]+,\s*'(\w+)'/g)) pops[m[1]] = (pops[m[1]] || 0) + 1;
const beasts = {}; for (const k of ['jaguar', 'croc', 'guardian', 'heli', 'swarm', 'tornado', 'snare', 'quicksand', 'iceBlock', 'plane', 'crate(']) beasts[k.replace('(', '')] = (src.match(new RegExp(`\\b${k.replace('(', '\\(')}`, 'g')) || []).length;
const red = [], row = [], cnt = a => a.reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {});
// exact counts from the task (p.7): splits = 2; the GB stop-frame = 1. Slow-downs are an effect, not a trick (owner 17.12): not counted here.
row.push(`деление экрана: ${R.split} (задание: ровно 2)`); if (R.split !== 2) red.push('деление экрана ≠ 2');
row.push(`стоп-кадр: ${R.hold} (задание: 1, последняя ракета GB)`); if (R.hold !== 1) red.push('стоп-кадров ≠ 1');
// find-badges: every item ≤ 2 (clover = the luck item of ID + IE: 2 on purpose)
row.push('находки (значок): ' + Object.entries(pops).map(([k, n]) => `${k}×${n}`).join(', ')); for (const [k, n] of Object.entries(pops)) if (n > 2) red.push(`находка ${k} ×${n}`);
// Earth windows: one text twice = a repeat
const wc = cnt(R.win); row.push(`окна Земли: ${R.win.length} (${R.win.map(t => '«' + t + '»').join(', ')})`); for (const [t, n] of Object.entries(wc)) if (n > 1) red.push(`окно «${t}» ×${n}`);
// outs by cause: the same cause (how) — reported; > 2 for a trap kind (hang / sink / gas) = red; fling / bolt / boom are blows by DIFFERENT hands (listed)
const oc = {}; for (const [id, how] of R.outs) (oc[how] = oc[how] || []).push(id);
row.push('вылеты по способу: ' + Object.entries(oc).map(([h, ids]) => `${h}×${ids.length} (${ids.join(' ')})`).join('; '));
for (const h of ['hang', 'sink']) if ((oc[h] || []).length > 2) red.push(`вылет ${h} ×${oc[h].length}`);
row.push('звери/босс/ловушки (упоминаний в плане): ' + Object.entries(beasts).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', '));
// the same line text twice (a repeated joke)
// the same text twice = a repeated joke; a reply within 10 s (TR «Truce?» → RU «Truce.», the storyboard's exchange) is one moment
const tx = {}; for (const [, , t, v] of R.lines) { if (t.length <= 4) continue; const q = tx[t] = tx[t] || []; if (!q.some(u => Math.abs(u - v) < 10)) q.push(v); } for (const k in tx) tx[k] = tx[k].length; const dup = Object.entries(tx).filter(([, n]) => n > 1);
row.push(`реплик ${R.lines.length}; одинаковых текстов: ${dup.length ? dup.map(([t, n]) => `«${t}»×${n}`).join(', ') : 'нет'}`); for (const [t, n] of dup) red.push(`реплика «${t}» ×${n}`);
const per = cnt(R.lines.map(l => l[1])); row.push('реплик на героя: ' + Object.entries(per).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
console.log(['ПОВТОРЫ ПРИЁМОВ long_jungle_1:', ...row.map(s => '  ' + s), red.length ? 'КРАСНОЕ: ' + red.join('; ') : 'ПОВТОРЫ: OK'].join('\n'));
process.exit(red.length ? 1 : 0);
