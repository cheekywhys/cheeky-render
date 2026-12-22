// d2/hide_check.mjs — flags_hiding_remake_1: lens checks from the scene's own math (no video needed).
//   node d2/hide_check.mjs [outJson]
// Per pair at 60 fps: lens speed relative to the flag (max, px/s), how long flag B alone fills the glass before the pop (analytic: the glass
// content circle in flag units must lie inside B's two bands with the wave margin, clear of emblems), the rim clearance from emblems at the
// stop (px), pop times vs the grid.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const out = process.argv[2] || 'out/flags_hiding_remake_1/hide_check.json';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('d2/hide.html')).href, { waitUntil: 'load' }); await p.waitForFunction('window.ready');
const res = await p.evaluate(() => {
  const H = HIDE, FT = 372, RIM = 24, rows = [];
  // B's two bands (flag-A units) and emblem tests per pair
  const spec = [
    { y1: 1.5, y2: 4.5 }, { y1: 0, y2: 4 }, { y1: 0, y2: 15, x1: 0, x2: 30 }, { y1: 0, y2: 10 }, { y1: 0, y2: 12 }];
  const emb = [
    () => [], () => [],
    (p) => [[15, 22.5, 4.5], [37.5, 12.6, 2.14], [45, 5.2, 2.14], [48.8, 16.3, 1.25]],
    (p) => [[8.66, 5, 0], [7.35, 5, .55]],
    (p) => [[4.1, 3, 2.25], ...[0, 1, 2, 3, 4].map(k => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; return [5.45 + Math.cos(a), 3.05 + Math.sin(a), .36]; })]];
  H.PAIRS.forEach((pr, n) => {
    const f = H.FL[pr.a], r = pr.crop[2], marg = 6 / pr.pu, sp = spec[n], P = H.POPL(n);
    let vmax = 0, vAt = 0, onB = null, prev = null, minClear = 1e9, honestBreak = [], plen = 0, vs = [];
    const L0 = H.lensAt(pr, n, H.LA(n));
    for (let i = 0; ; i++) {
      const s = H.LA(n) + i / 60; if (s > P) break;
      const L = H.lensAt(pr, n, s), cx = (L[0] - pr.x0) / pr.pu, cy = (L[1] - FT) / pr.pu;
      if (prev) { const d = Math.hypot(L[0] - prev[0], L[1] - prev[1]), v = d * 60; plen += d; vs.push([s, v]); if (v > vmax) { vmax = v; vAt = s; } }
      prev = L;
      const inBands = cy - r >= sp.y1 + (sp.y1 > 0 ? marg : 0) && cy + r <= sp.y2 - marg && cx - r >= (sp.x1 ?? 0) && cx + r <= (sp.x2 ?? f.W);
      const clear = emb[n](pr).every(([ex, ey, er]) => Math.hypot(cx - ex, cy - ey) > r + er);
      const ok = inBands && clear;
      if (ok && onB === null) onB = s; if (!ok) { onB = null; if (s > -0.3) honestBreak.push(+s.toFixed(3)); }
      if (s >= H.LL(n)) for (const [ex, ey, er] of emb[n](pr)) minClear = Math.min(minClear, Math.hypot(L[0] - (pr.x0 + ex * pr.pu), L[1] - (FT + ey * pr.pu)) - er * pr.pu - (pr.RR + RIM));
    }
    const vis0 = n === 0 ? Math.max(onB, -H.B0) : onB;   // pair 1 is seen from its local −B0 (frame 0)
    rows.push({ pair: `${pr.a}->${pr.b}`, pop_video_s: +H.POPT[n].toFixed(3), pop_beat: +((H.POPT[n] - H.B0) / H.BEAT).toFixed(3),
      path_px: Math.round(plen), path_pct_width: Math.round(plen / pr.W * 100), start_to_target_px: Math.round(Math.hypot(pr.tgt[0] - L0[0], pr.tgt[1] - L0[1])),
      // the doubt: the lowest speed between the first 0.15 s and the moment flag B fills the glass; landing: how long the speed falls before the stop
      doubt: (() => { const w = vs.filter(([s]) => s > H.LA(n) + .15 && s < (onB ?? P) && s < H.LL(n) - .3); if (!w.length) return null; const m = w.reduce((a, b) => b[1] < a[1] ? b : a); return { at_local_s: +m[0].toFixed(2), px_s: Math.round(m[1]) }; })(),
      landing_decel_s: (() => { const pk = vs.filter(([s]) => s < H.LL(n)).reduce((a, b) => b[0] > (onB ?? -9) && b[1] > a[1] ? b : a, [0, 0]); return +(H.LL(n) - pk[0]).toFixed(2); })(),
      last_step_px: (() => { const w = vs.filter(([s]) => s <= H.LL(n) + 1e-6); return w.length ? +(w[w.length - 1][1] / 60).toFixed(2) : null; })(),
      lens_max_px_s: Math.round(vmax), at_local_s: +vAt.toFixed(2), flagB_alone_before_pop_s: onB === null ? 0 : +(P - vis0).toFixed(3),
      glass_breaks_before_pop: honestBreak.slice(0, 5), rim_clear_px: minClear === 1e9 ? null : Math.round(minClear), magnification: +pr.m.toFixed(2) });
  });
  return { end: H.END, frames60: Math.round(H.END * 60), rows };
});
await b.close();
writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1));
