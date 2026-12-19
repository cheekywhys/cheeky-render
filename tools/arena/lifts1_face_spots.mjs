// tools/arena/lifts1_face_spots.mjs — long_lifts_1: stop-list p.7 ЛИЦА on SPOTS only (no video): the page draws the frames of each window with the
// same timeline recorder as tools/arena/render_lifts1.mjs (d2/tl_rec.mjs), and the three ЛИЦА rules of tools/stoplist_long.mjs are applied.
//   node tools/arena/lifts1_face_spots.mjs <from> <to> [<from> <to> …] [--fps 30]
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { tlRecorder } from '../../d2/tl_rec.mjs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const A = process.argv.slice(2), fi = A.indexOf('--fps'), FPS = fi >= 0 ? +A.splice(fi, 2)[1] : 30, wins = [];
for (let k = 0; k + 1 < A.length; k += 2) wins.push([+A[k], +A[k + 1]]);
const all = Object.fromEntries(['volcano', 'jungle', 'ice', 'space'].map(w => [w, JSON.parse(readFileSync(`out/long_lifts_1/physics_${w}/positions.json`, 'utf8'))]));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
await p.goto(pathToFileURL(resolve('tools/arena/lifts_1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
await p.evaluate(q => window.setData(q), all);
const OPEN = /^(grinT|yellT|roarT|smirkT|biteT|gulpT|clenchP|laughP|wheeP|gaspP|ohP|tongueP|lickP|dizzyP|smileF|smirkF|laugh|grin|roar|bite|scream|chatter|o_big)$/;
const dir = mkdtempSync(join(tmpdir(), 'll1faces_')); let bad = 0;
for (const [a, z] of wins) {
  const tl = tlRecorder(FPS, { w: 1920, h: 1080 });
  for (let i = Math.round(a * FPS); i < Math.round(z * FPS); i++) { await tl.begin(p, .5); await p.evaluate(T => window.frame(T, 960), i / FPS); await tl.take(p); }
  const f = join(dir, `${a}.json`); tl.write(f, await p.evaluate('TL.meta()')); const T = JSON.parse(readFileSync(f, 'utf8')), FL = T.faceLog || {}, N = T.frames, SP = T.speech || [];
  const vt = fr => (a + fr / FPS).toFixed(2);
  const per = Array.from({ length: N }, () => []); for (const rs of Object.values(FL)) for (const [x, y, m] of rs) for (let q = x; q < Math.min(y, N); q++) per[q].push(m);
  const same = []; per.forEach((ms, q) => { if (ms.length < 4) return; const c = {}; for (const m of ms) c[m] = (c[m] || 0) + 1; const [m, n] = Object.entries(c).sort((x, y) => y[1] - x[1])[0]; if (n / ms.length > .3 + 1e-9) same.push(`${vt(q)} ${m} ${n}/${ms.length}`); });
  const speaks = (id, q) => { const t = a + q / FPS; return SP.some(l => (l.who === id || l.who === 'CROWD') && t >= l.start - .05 && t < l.end + .1); };
  const openBad = []; for (const [id, rs] of Object.entries(FL)) { let s0 = -1, pe = -1; const fl = q => { if (s0 >= 0 && (q - s0) / FPS > .5 + 1e-9) openBad.push(`${id} ${vt(s0)}–${vt(q)}`); s0 = -1; };
    for (const [r0, r1, m] of rs) { if (r0 !== pe) fl(pe); for (let q = r0; q < Math.min(r1, N); q++) { if (OPEN.test(m) && !speaks(id, q)) { if (s0 < 0) s0 = q; } else fl(q); } pe = Math.min(r1, N); } fl(pe); }
  const emo = []; for (const [id, rs] of Object.entries(FL)) { const mg = []; for (const r of rs) { const pr = mg.at(-1); if (pr && pr[1] === r[0] && pr[2] === r[2] && pr[3] === r[3]) pr[1] = r[1]; else mg.push([...r]); }
    for (const [x, y, m] of mg) if ((y - x) / FPS > 8 + 1e-9 && x > 0 && (y < N || a + N / FPS >= (T.end ?? 1e9) - .05)) emo.push(`${id} «${m}» ${vt(x)}–${vt(y)}`); }   // a run cut by the window edge is not judged
  const ok = !same.length && !openBad.length && !emo.length; if (!ok) bad++;
  console.log(`${ok ? 'OK     ' : 'КРАСНОЕ'} ${a.toFixed(2)}–${z.toFixed(2)} с: одинаковый рот ${same.length} кадр.${same.length ? ' (' + same.slice(0, 3).join('; ') + ')' : ''}; открытый без реплики ${openBad.length}${openBad.length ? ' (' + openBad.join('; ') + ')' : ''}; эмоция > 8 с ${emo.length}${emo.length ? ' (' + emo.join('; ') + ')' : ''}`);
}
await b.close(); process.exit(bad ? 1 : 0);
