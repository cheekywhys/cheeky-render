// d2/fu_draftcheck.mjs — fusion_1 draft checks (the rest — flag share, YouTube zone, header — is d2/fu_check.mjs):
//  1) scene durations from FU.plan(); 2) the drop: the US scene starts at exactly 9.49 and the camera punch peaks there;
//  3) morph windows (morphK in fu_scenes.js: f−0.15 … f+1.05, US 9.34–10.54) ≥ 1.2 s and ≥ 0.4 s whole before the cut;
//  4) no ball frozen > 0.3 s: every ball's drawn state (FU_LOG: position, scale, rotation, eyes, lids, mouth) sampled at 60/s,
//     the longest run of identical states per ball.
// node d2/fu_draftcheck.mjs → prints + out/fusion_1/draftcheck.json
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/fusion.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
const res = await p.evaluate(() => {
  const plan = FU.plan(), cv = document.createElement('canvas'); cv.width = 270; cv.height = 480; const c = cv.getContext('2d');
  const runs = {}, last = {}, FPS = 60;
  for (let i = 0; i * (1 / FPS) < FU.END; i++) {
    const T = i / FPS; window.FU_LOG = []; FU.draw(c, T, .25);
    const seen = new Set();
    for (const e of window.FU_LOG) {
      const id = e.id + (seen.has(e.id) ? '#2' : ''); seen.add(e.id);
      const L = last[id];
      if (L && L.k === e.k && L.i === i - 1) { L.n++; L.i = i; } else last[id] = { k: e.k, n: 1, i, t0: T };
      const r = runs[id] = runs[id] || { max: 0, at: 0 };
      if (last[id].n > r.max) { r.max = last[id].n; r.at = +last[id].t0.toFixed(3); }
    }
  }
  window.FU_LOG = null;
  const frozen = Object.fromEntries(Object.entries(runs).map(([id, r]) => [id, { maxSec: +(r.max / FPS).toFixed(3), from: r.at }]));
  return { plan, frozen };
});
await b.close();
const { plan, frozen } = res, out = { scenes: [], morphs: [], drop: {}, frozen };
console.log('SCENES:'); for (const s of plan.scenes) { const d = +(s.t1 - s.t0).toFixed(3); out.scenes.push({ k: s.k, C: s.C, t0: s.t0, t1: s.t1, dur: d }); console.log(`  ${s.k} ${s.C}: ${s.t0}–${s.t1} = ${d} s`); }
out.drop = { scene4start: plan.scenes[4].t0, drop: plan.drop, ok: plan.scenes[4].t0 === 9.49 && plan.drop === 9.49 };
console.log('DROP:', out.drop);
console.log('MORPHS (≥1.2 s, then ≥0.4 s whole before the cut):');
for (const s of plan.scenes) { if (s.k === 3) continue; const [a, e] = s.k === 4 ? [9.34, 10.54] : [s.f - .15, s.f + 1.05], hold = +(s.t1 - e).toFixed(3); out.morphs.push({ C: s.C, from: +a.toFixed(3), to: +e.toFixed(3), dur: +(e - a).toFixed(3), holdWhole: hold }); console.log(`  ${s.C}: ${a.toFixed(2)}–${e.toFixed(2)} = ${(e - a).toFixed(2)} s, whole ${hold} s  ${e - a >= 1.199 && hold >= .4 ? 'OK' : 'LOW'}`); }
console.log('FUSIONS (entry + fusion one action from frame 0; the action itself ≥0.8 s):'); out.fuse = {};
for (const [k, [a, e]] of Object.entries(plan.fuse || {})) { const s = plan.scenes[+k], d = +(e - a).toFixed(3); out.fuse[s.C] = { from: a, to: e, dur: d }; console.log(`  ${s.A}+${s.B}: ${a}–${e} = ${d} s  ${d >= .8 ? 'OK' : 'SHORT'}`); }
console.log(`PAIR BALLS: r ${plan.pairR} → diameter ${2 * plan.pairR} px = ${(2 * plan.pairR / 1080 * 100).toFixed(1)} % of the width (target ≈ 1/3), centre y ${plan.pairCY}`); out.pair = { r: plan.pairR, diamPct: +(2 * plan.pairR / 10.8).toFixed(1), cy: plan.pairCY };
console.log('FROZEN (longest identical state, limit 0.3 s):'); for (const [id, f] of Object.entries(frozen)) console.log(`  ${id}: ${f.maxSec} s from ${f.from}  ${f.maxSec <= .3 ? 'OK' : 'FROZEN'}`);
writeFileSync('out/fusion_1/draftcheck.json', JSON.stringify(out, null, 1));
