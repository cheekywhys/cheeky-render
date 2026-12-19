// tools/arena/glass_face_spot.mjs — long_squid_g3: the stop-list p.7 (faces and mouths) on a timeline.json, by ranges, without a video.
//   node tools/arena/glass_face_spot.mjs <timeline.json> [offsetSeconds]       → the frames where one mouth is on > 30 % of the visible faces,
//   open mouths without a line > 0.5 s — the same rules as tools/stoplist_long.mjs p.7 (copied, not imported: the stop-list stays untouched).
// Spot check (CLAUDE.md: only the changed segments): timelines of t−3 … t+3 s from tools/arena/render_squid_g3.mjs --timeline-only.
import { readFileSync } from 'node:fs';
const [file, offS = '0'] = process.argv.slice(2), TL = JSON.parse(readFileSync(file, 'utf8')), FPS = TL.fps, OFF = +offS, FL = TL.faceLog;
const N = Math.max(0, ...Object.values(FL).flatMap(rs => rs.map(r => r[1])));
const OPEN = /^(grinT|yellT|roarT|smirkT|biteT|gulpT|clenchP|laughP|wheeP|gaspP|ohP|tongueP|lickP|dizzyP|smileF|smirkF|laugh|grin|roar|bite|scream|chatter|o_big)$/;
const per = Array.from({ length: N }, () => []); for (const rs of Object.values(FL)) for (const [a, b, m] of rs) for (let f = a; f < Math.min(b, N); f++) per[f].push(m);
const bad = []; let worst = { s: 0 };
per.forEach((ms, f) => { if (ms.length < 4) return; const c = {}; for (const m of ms) c[m] = (c[m] || 0) + 1; const [m, n] = Object.entries(c).sort((x, y) => y[1] - x[1])[0], s = n / ms.length; if (s > worst.s) worst = { s, m, f }; if (s > .3 + 1e-9) bad.push([f, m, s]); });
const SP = TL.speech || [], speaks = (id, f) => { const t = OFF + f / FPS; return SP.some(l => (l.who === id || l.who === 'CROWD') && t >= l.start - .05 && t < l.end + .1); };
const openBad = []; for (const [id, rs] of Object.entries(FL)) { let a = -1, pe = -1; const fl = f => { if (a >= 0 && (f - a) / FPS > .5 + 1e-9) openBad.push(`${id} ${(OFF + a / FPS).toFixed(2)}–${(OFF + f / FPS).toFixed(2)}`); a = -1; };
  for (const [r0, r1, m] of rs) { if (r0 !== pe) fl(pe); for (let f = r0; f < Math.min(r1, N); f++) { if (OPEN.test(m) && !speaks(id, f)) { if (a < 0) a = f; } else fl(f); } pe = Math.min(r1, N); } fl(pe); }
const runs = []; for (const [f, m] of bad) { const r = runs.at(-1); if (r && f === r[1] + 1 && r[2] === m) r[1] = f; else runs.push([f, f, m]); }
console.log(`ЛИЦА ${OFF.toFixed(1)}–${(OFF + N / FPS).toFixed(1)} с: ${bad.length || openBad.length ? 'КРАСНОЕ' : 'OK'} — одинаковый рот > 30 %: ${bad.length} кадр. (макс. ${Math.round(worst.s * 100)} % «${worst.m || '-'}»)` +
  `${runs.length ? ' [' + runs.slice(0, 8).map(([a, b, m]) => `${(OFF + a / FPS).toFixed(2)}–${(OFF + (b + 1) / FPS).toFixed(2)} ${m}`).join('; ') + ']' : ''}; открытый рот без реплики > 0,5 с: ${openBad.length}${openBad.length ? ' (' + openBad.slice(0, 6).join('; ') + ')' : ''}`);
process.exit(bad.length || openBad.length ? 1 : 0);
