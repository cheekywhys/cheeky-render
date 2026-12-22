// d2/sim_check.mjs — similar_indonesia_1: the flag on every ball at the end of its transformation vs the INDONESIA reference
// (red #E70011 over white #FFFFFF, the border exactly at the middle). Renders the flag alone (no shading), clipped to the ball, 400 px.
//   node d2/sim_check.mjs [out.json]
// Per country: share of pixels = ID red / = white / other (tolerance 10 per channel, anti-aliased border row excluded),
// the border height per column (mean and worst deviation from the middle, px of 400), red share above / white share below.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('d2/sim.html')).href, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 60000 });
const res = await p.evaluate(() => {
  const S = 400, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d', { willReadFrequently: true });
  const REF = [[231, 0, 17], [255, 255, 255]], near = (d, i, q) => Math.abs(d[i] - q[0]) <= 10 && Math.abs(d[i + 1] - q[1]) <= 10 && Math.abs(d[i + 2] - q[2]) <= 10;
  const rows = [];
  const items = SIM.CS.map((C, i) => ({ code: C.code, s: i === 5 ? 0 : SIM.fin(i) - SIM.start(i) - .001, note: i === 5 ? 'Monaco: its own flag (not transformed)' : 'the end of its scene' }));
  items.push({ code: 'ID', s: 0, note: 'the INDONESIA ball (finale)' });
  // also: the frame just before the HIT (fix1: the braked transformation must already be exactly INDONESIA there)
  SIM.CS.forEach((C, i) => { if (SIM.MORPH[i]) items.push({ code: C.code, s: SIM.HIT(i) - 1 / 30, note: 'one frame before the hit' }); });
  for (const it of items) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S); SIM.flagOnly(c, it.code, it.s, S);
    const d = c.getImageData(0, 0, S, S).data; let red = 0, wh = 0, oth = 0, tot = 0, redTop = 0, top = 0, whBot = 0, bot = 0; const edges = [];
    for (let x = 0; x < S; x++) { let e = -1;
      for (let y = 0; y < S; y++) { const dx = x - S / 2 + .5, dy = y - S / 2 + .5; if (dx * dx + dy * dy > (S / 2 - 2) ** 2) continue; const i = (y * S + x) * 4;
        if (Math.abs(y - S / 2) < 1.5) continue;   // the anti-aliased border row
        tot++; const r = near(d, i, REF[0]), w = near(d, i, REF[1]); if (r) red++; else if (w) wh++; else oth++;
        if (y < S / 2) { top++; if (r) redTop++; } else { bot++; if (w) whBot++; }
        }
      for (let y = 3; y < S - 3; y++) { const dx = x - S / 2 + .5, dy = y - S / 2 + .5; if (dx * dx + dy * dy > (S / 2 - 3) ** 2) continue; const i = (y * S + x) * 4; if (d[i + 1] > 128) { e = y; break; } }
      if (e > 0) edges.push(e); }
    const dev = edges.map(e => Math.abs(e - S / 2));
    rows.push({ ...it, red: +(red / tot * 100).toFixed(2), white: +(wh / tot * 100).toFixed(2), other: +(oth / tot * 100).toFixed(2), redTop: +(redTop / top * 100).toFixed(2), whiteBottom: +(whBot / bot * 100).toFixed(2),
      edgeMean: edges.length ? +(edges.reduce((a, b) => a + b, 0) / edges.length - S / 2).toFixed(2) : null, edgeWorst: dev.length ? Math.max(...dev) : null });
  }
  return rows;
});
await b.close();
let ok = true;
for (const r of res) {
  const good = r.code === 'MC' ? r.other < 60 : r.redTop > 99.5 && r.whiteBottom > 99.5 && r.other < .5 && r.edgeWorst <= 1;
  if (r.code !== 'MC' && !good) ok = false;
  console.log(`${good ? 'OK    ' : 'КРАСНОЕ'} ${r.code} s=${r.s.toFixed(2)} (${r.note}): красный сверху ${r.redTop} %, белый снизу ${r.whiteBottom} %, прочие цвета ${r.other} %, граница ${r.edgeMean} px (худшая ${r.edgeWorst} px из 400)`);
}
console.log(ok ? 'ИНДОНЕЗИЯ: OK — итог на всех шарах = эталон' : 'ИНДОНЕЗИЯ: КРАСНОЕ');
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(res, null, 1));
