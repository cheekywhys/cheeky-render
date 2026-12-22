// d2/fu_check.mjs — fusion_1 checks over the whole timeline (30 samples/s):
//  1) flag share on every result ball (props/outfit/hands on top, the face not counted): min over the time the result is whole;
//  2) YouTube zone: no face (eyes/mouth points) and no ball (flag) below y 1536 or right of x 950;
//  3) the header (y 60–305) is not covered by anything of the world (drawn alone on a transparent canvas).
// node d2/fu_check.mjs  → prints a report + writes out/fusion_1/check.json
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/fusion.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
const res = await p.evaluate(() => {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d', { willReadFrequently: true });
  const share = {}, zone = [], head = [];
  for (let i = 0; i * (1 / 30) < FU.END; i++) {
    const T = i / 30, S = FU.sceneAt(T);
    // 1 + 2: full frame with geometry log and (when the result is whole) the flag share
    const whole = T >= S.f + .3;
    window.FU_GEO = []; window.FU_KEY = whole; window.FU_SHARE = {}; window.FU_WORLD = false;
    FU.draw(c, T, 1);
    if (whole) for (const [id, v] of Object.entries(window.FU_SHARE)) { const s = share[id] = share[id] || { min: 999, minNoHand: 999, at: 0 }; if (v.all < s.min) { s.min = v.all; s.at = +T.toFixed(2); } s.minNoHand = Math.min(s.minNoHand, v.noHand); }
    for (const g of window.FU_GEO) {
      const faceAll = g.face.length && g.face.every(([x, y]) => y > 1536 || x > 950), faceBad = g.face.some(([x, y]) => y > 1536 || x > 950 || x < 0), ballBad = g.c[1] + g.r * .98 > 1536 || g.c[0] + g.r * .98 > 950;
      if (faceBad || ballBad) zone.push({ T: +T.toFixed(2), id: g.id, face: faceBad, faceAll, ball: ballBad, cx: Math.round(g.c[0]), cy: Math.round(g.c[1]), r: Math.round(g.r) });
    }
    // 3: the world alone
    window.FU_GEO = null; window.FU_KEY = false; window.FU_WORLD = true;
    FU.draw(c, T, 1); c.setTransform(1, 0, 0, 1, 0, 0);
    const d = c.getImageData(0, 60, 1080, 245).data; let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 40) n++;
    const pct = n / (1080 * 245) * 100; if (pct > .05) head.push({ T: +T.toFixed(2), pct: +pct.toFixed(2) });
    window.FU_WORLD = false;
  }
  return { share, zone, head };
});
await b.close();
mkdirSync('out/fusion_1', { recursive: true }); writeFileSync('out/fusion_1/check.json', JSON.stringify(res, null, 1));
console.log('FLAG SHARE (min while whole, %):'); for (const [id, s] of Object.entries(res.share)) console.log(`  ${id}: ${s.min} (at ${s.at} s), without hands ${s.minNoHand}  ${s.min >= 70 ? 'OK' : 'LOW'}`);
const spans = a => { const out = []; for (const z of a) { const l = out[out.length - 1]; if (l && l.id === z.id && z.T - l.t1 < .05) { l.t1 = z.T; l.face ||= z.face; l.all ||= z.faceAll; } else out.push({ id: z.id, t0: z.T, t1: z.T, face: z.face, all: z.faceAll, ex: z }); } return out; };
console.log('YOUTUBE ZONE violations:', res.zone.length ? '' : 'none'); for (const s of spans(res.zone)) console.log(`  ${s.id} ${s.t0}–${s.t1} s ${s.all ? 'WHOLE FACE under UI' : s.face ? 'face partly' : 'ball edge'} e.g. c=(${s.ex.cx},${s.ex.cy}) r=${s.ex.r}`);
console.log('HEADER covered (>0.05 % of y 60–305):', res.head.length ? '' : 'never'); for (const h of res.head) console.log(`  ${h.T} s ${h.pct} %`);
