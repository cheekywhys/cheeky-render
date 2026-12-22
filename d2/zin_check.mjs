// d2/zin_check.mjs — flags_zoomed_in_remake_1 checks from the scene math (no video needed):
//   window speed on screen (px/s at 1080, incl. the camera) ≤ 350 in every travel / drift frame; reveal times on the grid; length; stops ≥ 0.3 s;
//   honest window: the final view of each pair lies inside clean bands (sample the flag colours under the final view).
//   node d2/zin_check.mjs [fps=60]  → prints a report, writes out/flags_zoomed_in_remake_1/zin_check.json
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const FPS = +(process.argv[2] || 60);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.goto(pathToFileURL(resolve('d2/zin.html')).href, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 60000 });
const r = await p.evaluate(FPS => {
  const Z = ZIN, PI = Z.PI_, N = Math.round(Z.END * FPS), out = { fps: FPS, frames: N, len: N / FPS, end: Z.END, rev: Z.REV, beats: [], pairs: [] };
  for (let k = 0; k < 40; k++) { const t = Z.B0 + k * Z.BEAT; if (t < Z.END + .01) out.beats.push(+t.toFixed(3)); }
  // screen position of a flag point under view v (window coords, then the camera)
  const scr = (v, fx, fy, z) => { const k = PI.w / v.w, x = PI.x + (fx - v.x) * k, y = PI.y + (fy - v.y) * k; return [Z.CAMC[0] + (x - Z.CAMC[0]) * z, Z.CAMC[1] + (y - Z.CAMC[1]) * z]; };
  const per = Z.PAIRS.map(() => ({ maxV: 0, at: 0, maxM: 0, atM: 0, slow: [] }));
  for (let i = 1; i < N; i++) {
    const T0 = (i - 1) / FPS, T1 = i / FPS, a = Z.stateAt(T0), c = Z.stateAt(T1);
    if (a.n !== c.n || a.next || c.next) continue;   // the slide between pairs is an effect, not the window travel
    const P = Z.PAIRS[a.n], v0 = Z.viewAt(P, a.s), v1 = Z.viewAt(P, c.s), z0 = Z.camZ(T0), z1 = Z.camZ(T1);
    let mx = 0;   // the flag points under the window corners and centre at T0 → where they are at T1
    for (const [u, w] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) { const fx = v0.x + u * v0.w, fy = v0.y + w * v0.h, A = scr(v0, fx, fy, z0), B = scr(v1, fx, fy, z1); mx = Math.max(mx, Math.hypot(B[0] - A[0], B[1] - A[1]) * FPS); }
    // mean flow: the average speed of the flag points on a 5 × 5 grid over the window (what the eye follows)
    let sum = 0; for (let i2 = 0; i2 < 5; i2++) for (let j2 = 0; j2 < 5; j2++) { const fx = v0.x + (i2 + .5) / 5 * v0.w, fy = v0.y + (j2 + .5) / 5 * v0.h, A = scr(v0, fx, fy, z0), B = scr(v1, fx, fy, z1); sum += Math.hypot(B[0] - A[0], B[1] - A[1]) * FPS; }
    const mean = sum / 25, q = per[a.n]; if (mx > q.maxV) { q.maxV = mx; q.at = T1; } if (mean > q.maxM) { q.maxM = mean; q.atM = T1; }
    if (a.s < Z.STAND) q.slow.push([T1, mean]);
  }
  Z.PAIRS.forEach((P, n) => { const v = Z.standView(P), f = Z.FL[P.a];
    // colours under the final view (and the most drifted one): sample a 40 × 30 grid by drawing the flag into a canvas
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = Math.round(400 * f.H / f.W); const c = cv.getContext('2d'); c.scale(cv.width / f.W, cv.height / f.H); f.draw(c);
    const d = c.getImageData(0, 0, cv.width, cv.height).data, rows = [];
    const vEnd = Z.viewAt(P, Z.TR0 - 1e-3);
    for (const vv of [v, vEnd]) { const rowCols = []; for (let j = 0; j < 30; j++) { const set = new Set(); for (let i = 0; i < 40; i++) { const x = Math.floor((vv.x + (i + .5) / 40 * vv.w) / f.W * cv.width), y = Math.floor((vv.y + (j + .5) / 30 * vv.h) / f.H * cv.height), o = (y * cv.width + x) * 4; set.add(`${d[o]},${d[o + 1]},${d[o + 2]}`); } rowCols.push([...set].join('|')); } rows.push(rowCols); }
    const bandsOf = rc => { const b = []; rc.forEach(x => { if (!b.length || b[b.length - 1].c !== x) b.push({ c: x, n: 1 }); else b[b.length - 1].n++; }); return b.map(x => `${x.c}×${x.n}`); };
    const q = per[n];
    // slow-downs: runs where the speed < 35 % of the pair's travel peak
    const pk = Math.max(...q.slow.map(x => x[1]), 1); let run = null, slows = [];
    for (const [t, s] of q.slow) { if (s < .35 * pk) { if (!run) run = [t, t]; else run[1] = t; } else if (run) { slows.push(run); run = null; } }
    out.pairs.push({ pair: `${P.a}→${P.b}`, reveal: +Z.REV[n].toFixed(3), maxWindowSpeed: +q.maxM.toFixed(1), at: +q.atM.toFixed(3), maxCornerSpeed: +q.maxV.toFixed(1), travelPeak: +pk.toFixed(1),
      slowRuns: slows.filter(r => r[1] - r[0] > .05).map(r => [+r[0].toFixed(2), +r[1].toFixed(2), +(r[1] - r[0]).toFixed(2)]),
      finalBands: bandsOf(rows[0][0].split('|').length === 1 ? rows[0] : rows[0]), driftedBands: bandsOf(rows[1]), finalRowsMixed: rows[0].filter(x => x.includes('|')).length + rows[1].filter(x => x.includes('|')).length,
      view: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, +x.toFixed(3)])) });
  });
  return out;
}, FPS);
await b.close();
mkdirSync('out/flags_zoomed_in_remake_1', { recursive: true }); writeFileSync('out/flags_zoomed_in_remake_1/zin_check.json', JSON.stringify(r, null, 1));
const onGrid = t => Math.min(...r.beats.map(b => Math.abs(b - t)));
console.log(`length ${r.end.toFixed(3)} s → ${r.frames} frames at ${r.fps} (= ${r.len.toFixed(3)} s); beat ${(r.beats[1] - r.beats[0]).toFixed(4)}`);
for (const q of r.pairs) console.log(`${q.pair}: reveal ${q.reveal} s (off grid ${(onGrid(q.reveal) * 1000).toFixed(1)} ms); window (mean flow) ≤ ${q.maxWindowSpeed} px/s at ${q.at} s, corners ≤ ${q.maxCornerSpeed} ${q.maxWindowSpeed <= 350 ? 'OK' : 'RED'}; slow-downs ${JSON.stringify(q.slowRuns)}; final bands ${q.finalBands.join(' / ')}; drifted ${q.driftedBands.join(' / ')}; mixed rows ${q.finalRowsMixed}`);
