// tools/arena/lifts1_jitter.mjs — the SHAKE check of long_lifts_1 (owner 12.12: «колбасит на месте» = fail). Consecutive frames, 60 fps,
// in 1920×1080 px, from the scene itself (LIFTS1.anchors: the screen point of every ball and of what holds it — platform / ledge / podium).
//   node tools/arena/lifts1_jitter.mjs <from s> <to s> [<from> <to> …] [--fps 60] [--json out.json]
// Per frame i, per ball: rel(i) = ball − support (on screen). SHAKE (judged) = how far rel(i) is from the smooth path through its 5 consecutive
// frames i−2…i+2 (Savitzky–Golay, quadratic): a ball riding its platform or standing gives ~0, a smooth start / stop of a slide stays small
// (a velocity step of v px gives 0.17·v), a ball trembling around its support gives 1.4× the tremble. The same for the camera: a fixed
// picture point (bg). For information also the raw 2nd difference |p(i) − 2p(i−1) + p(i−2)| (it also grows on wanted fast camera turns). Skipped: the frames of a hard cut (±2) and of a plop shake (sx/sy on purpose).
// Limit ≤ 0.5 px (owner 12.12). Exit 0 = OK.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const FPS = +(opt('--fps') || 60), jsonOut = opt('--json'), nums = argv.filter((a, i) => !a.startsWith('--') && !['--fps', '--json'].includes(argv[i - 1])).map(Number);
const wins = []; for (let i = 0; i + 1 < nums.length; i += 2) wins.push([nums[i], nums[i + 1]]);
if (!wins.length) { console.log('usage: node tools/arena/lifts1_jitter.mjs <from s> <to s> [...] [--fps 60] [--json out.json]'); process.exit(2); }
const LIM = .5;
const all = Object.fromEntries(['volcano', 'jungle', 'ice', 'space'].map(w => [w, JSON.parse(readFileSync(`tools/arena/data/lifts_1_${w}_positions.json`, 'utf8'))]));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/lifts_1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
await p.evaluate(q => window.setData(q), all);
const meta = await p.evaluate('LIFTS1.meta()'), mont = await p.evaluate('LIFTS1.cueTimes()').then(c => c.segs || []).catch(() => []);
const cuts = [...meta.cuts, ...(meta.camcuts || []), ...mont.map(s => s.v0).filter(v => v > 0)];   // 12.12 final: a scene boundary (game → recap → trans → award) is a hard cut too
const rep = []; let bad = 0;
for (const [a, z] of wins) {
  const F = await p.evaluate((a, z, fps) => { const o = []; for (let i = Math.round(a * fps); i <= Math.round(z * fps); i++) o.push(LIFTS1.anchors(i / fps)); return o; }, a, z, FPS);
  let worst = { d: 0 }, cam = { d: 0 }, n = 0, step = { d: 0 }, steps = 0; const all2 = [];
  const SG = [-3, 12, 17, 12, -3].map(x => x / 35), res = P => { const s = [0, 0]; P.forEach((p, j) => { s[0] += SG[j] * p[0]; s[1] += SG[j] * p[1]; }); return Math.hypot(P[2][0] - s[0], P[2][1] - s[1]); };
  let d2b = 0, d2c = 0;
  for (let i = 2; i + 2 < F.length; i++) { const t = a + i / FPS, W5 = F.slice(i - 2, i + 3);
    if (W5.some(x => !x || x.shake) || cuts.some(c => c > t - 3.5 / FPS && c < t + 3.5 / FPS)) continue;
    const dc = res(W5.map(x => x.bg)); if (dc > cam.d) cam = { d: dc, t }; const A = W5[2], B = W5[1], C = W5[0]; d2c = Math.max(d2c, Math.hypot(A.bg[0] - 2 * B.bg[0] + C.bg[0], A.bg[1] - 2 * B.bg[1] + C.bg[1]));
    for (const q of W5[2].out) { const qs = W5.map(x => x.out.find(y => y.id === q.id)); if (qs.some(x => !x)) continue;
      const rel = x => [x.b[0] - x.s[0], x.b[1] - x.s[1]], R5 = qs.map(rel), d = res(R5); n++; all2.push(d);
      d2b = Math.max(d2b, Math.hypot(R5[2][0] - 2 * R5[1][0] + R5[0][0], R5[2][1] - 2 * R5[1][1] + R5[0][1]));
      // 12.12 final: ONE velocity step (a shove / a landing — rest → slide in one frame) is an impact, not a tremble: the 2nd differences of the
      // 5 frames all push ONE way (every 2nd difference bigger than 1/4 of the largest has the same sign along it). A tremble flips them back
      // and forth. Steps are listed apart (справочно), not judged.
      const D2 = [1, 2, 3].map(j => [R5[j + 1][0] - 2 * R5[j][0] + R5[j - 1][0], R5[j + 1][1] - 2 * R5[j][1] + R5[j - 1][1]]), m2 = D2.map(v => Math.hypot(...v)), top = Math.max(...m2), U = D2[m2.indexOf(top)];
      if (d > LIM && D2.every((v, j) => m2[j] <= top / 4 || v[0] * U[0] + v[1] * U[1] > 0)) { if (d > step.d) step = { d, t, id: q.id }; steps++; continue; }
      if (d > worst.d) worst = { d, t, id: q.id }; } }
  all2.sort((x, y) => x - y); const p99 = all2.length ? all2[Math.floor(all2.length * .99)] : 0;
  const ok = worst.d <= LIM && cam.d <= LIM; if (!ok) bad++;
  const line = `${ok ? 'OK     ' : 'КРАСНОЕ'} ${a.toFixed(2)}–${z.toFixed(2)} с: шарик↔опора макс. ${worst.d.toFixed(3)} px${worst.id ? ` (${worst.id}, ${worst.t.toFixed(2)} с)` : ''}, p99 ${p99.toFixed(3)}; камера (точка фона) макс. ${cam.d.toFixed(3)} px${cam.t ? ` (${cam.t.toFixed(2)} с)` : ''}; ${n} замеров, порог ${LIM} (справочно 2-я разность: шарик↔опора ${d2b.toFixed(2)}, камера ${d2c.toFixed(2)})`;
  const line2 = line + (steps ? `; толчков (один скачок скорости, не дрожь) ${steps} замер., макс. ${step.d.toFixed(3)} px (${step.id}, ${step.t.toFixed(2)} с)` : '');
  console.log(line2); rep.push({ from: a, to: z, worst, cam, p99, n, ok, d2ball: d2b, d2cam: d2c, step, steps });
}
await b.close();
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(rep, null, 1));
process.exit(bad ? 1 : 0);
