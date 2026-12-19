// tools/arena/jungle1_positions.mjs — long_jungle_1: dumps from the page (tools/arena/jungle1.html) everything the checks and the sound need, in VIDEO time:
//   out/long_jungle_1/positions.json — every frame: the gas circle, each hero (x, y, hp, out, air, hide, trap) + haz[] (the dangers) → jungle_gas_check, hazard_check, SQUID_POS
//   out/long_jungle_1/audio_plan.json — lines (start/end), sfx [t, lib/name, dB, rate, maxDur], music sections, END, the low-zoom windows (for --allow-low)
//   prints: the outs (who, when, how), the longest pause without a voice, line overlaps.     node tools/arena/jungle1_positions.mjs [fps]
import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync } from 'node:fs';
const fps = +(process.argv[2] || 30), OUT = 'out/long_jungle_1'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); let err = 0; p.on('pageerror', e => { err++; console.log('PAGE ERROR', e.message); }); p.on('console', m => { if (/FAIL|Error/.test(m.text())) { err++; console.log(m.text()); } });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
if ((await p.evaluate('window.ready')) !== true) { console.log('page failed'); process.exit(1); }
const P = await p.evaluate(f => JUNG.positions(f), fps); P.dur = P.len;
const A = await p.evaluate(() => { const Q = JUNG.P(), V = JUNG.V, L = JUNG.LINES;
  return { END: JUNG.LEN, lines: L.map(l => ({ id: l.id, who: l.who, start: +l.v.toFixed(3), end: +l.e.toFixed(3), s: l.s })),
    sfx: [...Q.SFX.map(([s, n, db, r, d]) => [+V(s).toFixed(3), n, +(db || 0).toFixed(2), r || 1, d || 0]), ...(Q.CUT || []).flatMap(q => (q.sfx || []).map(([t, n, db]) => [+(q.v0 + t).toFixed(3), n, +(db || 0).toFixed(2), 1, 0]))].sort((a, b) => a[0] - b[0]), music: Q.MUSIC.map(([s, n]) => [+V(s).toFixed(3), n]),
    low: Q.LOW.map(([a, b]) => [+V(a).toFixed(2), +V(b).toFixed(2)]), outs: JUNG.IDS.filter(id => JUNG.OUT[id]).map(id => ({ id, t: +V(JUNG.OUT[id].s).toFixed(2), s: +JUNG.OUT[id].s.toFixed(2), how: JUNG.OUT[id].how })).sort((a, b) => a.t - b.t),
    missingLT: J1.LINES.filter(l => !(Q.LT && Q.LT[l.id] != null)).map(l => l.id), lenLines: L.length }; });
P.lines = A.lines; await b.close();
writeFileSync(join(OUT, 'positions.json'), JSON.stringify(P)); writeFileSync(join(OUT, 'audio_plan.json'), JSON.stringify(A, null, 1));
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
console.log(`positions: ${P.frames.length} frames @${fps}, len ${P.len.toFixed(2)} s (${fmt(P.len)}), page errors ${err}`);
console.log('outs: ' + A.outs.map(o => `${o.id} ${fmt(o.t)} ${o.how}`).join(', ') + ` — ${A.outs.length}/23`);
const L = [...A.lines].sort((a, b) => a.start - b.start); let gap = [0, 0], pe = 0; const ov = [];
for (let i = 0; i < L.length; i++) { const l = L[i]; if (l.start - pe > gap[1] - gap[0]) gap = [pe, l.start]; if (i && l.start < pe - .02) ov.push(`${L[i - 1].id}×${l.id} ${fmt(l.start)}`); pe = Math.max(pe, l.end); }
const long = []; pe = 0; for (const l of L) { if (l.start - pe > 7.5) long.push(`${fmt(pe)}–${fmt(l.start)} (${(l.start - pe).toFixed(1)} s)`); pe = Math.max(pe, l.end); }
console.log(`longest pause without a voice: ${(gap[1] - gap[0]).toFixed(1)} s (${fmt(gap[0])}–${fmt(gap[1])}); pauses > 7.5 s: ${long.join(', ') || 'none'}`);
console.log(`line overlaps: ${ov.join(', ') || 'none'}; lines without a time in the plan: ${A.missingLT.join(', ') || 'none'}; low-zoom windows: ${A.low.map(([a, b]) => `${a}-${b}`).join(' ')}`);
function join(a, b) { return a + '/' + b; }
