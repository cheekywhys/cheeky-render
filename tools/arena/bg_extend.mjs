// tools/arena/bg_extend.mjs — long_fusion_1: the stands of notes/bg/bg_studio.png get more seats. The painted seat rows end before the
// benches (ramps) do; the LAST seat of each row is cut out (feathered ellipse) and pasted further down its ramp — the same seat, a bit bigger
// and turned as the arc turns, with a contact shadow and the warm rim light of its neighbours. Right stand = the same on its own pixels, mirrored.
//   node tools/arena/bg_extend.mjs [out=notes/bg/bg_studio_ext.png]   → also out/long_fusion_1/measure/bg_ext_compare.png (before | after)
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, readFileSync } from 'node:fs';

const OUT = process.argv[2] || 'notes/bg/bg_studio_ext.png';
// left stand, 1920×1080 space. src = last seat box [x, y, w, h]; ell = feather ellipse inside the box [cx, cy, rx, ry] (box-local);
// dst = new seats [cx, cy, scale, rotDeg] (cx, cy = where the box centre goes)
const ROWS = [
  { src: [36, 478, 80, 76], ell: [40, 38, 38, 36], dst: [[57, 622, .86, 6], [88, 704, .9, 14], [128, 782, .95, 24]] },
  { src: [104, 562, 90, 94], ell: [45, 47, 43, 45], dst: [[169, 724, .64, 10], [204, 794, .68, 20]] },
  { src: [212, 630, 86, 94], ell: [43, 47, 41, 45], dst: [[274, 790, .7, 10]] },
];
const MIRROR = 1915;   // the right stand mirrors the left at x' = 1915 − x (measured for the seat rows)

const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
  args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage();
await p.goto('about:blank');
const src = 'data:image/png;base64,' + readFileSync('notes/bg/bg_studio.png').toString('base64');
const res = await p.evaluate(async (src, ROWS, MIRROR) => {
  const im = new Image(); im.src = src; await im.decode();
  const W = 1920, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.drawImage(im, 0, 0, W, H);
  const base = document.createElement('canvas'); base.width = W; base.height = H; base.getContext('2d').drawImage(cv, 0, 0);
  // one feathered seat sprite from the ORIGINAL picture
  function sprite(box, ell, flip) {
    const [x, y, w, h] = box, s = document.createElement('canvas'); s.width = w; s.height = h; const g = s.getContext('2d');
    const sx = flip ? MIRROR - x - w : x;
    g.save(); if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(base, sx, y, w, h, 0, 0, w, h); g.restore();   // flip → the right stand's seat, turned to look like a left one
    const m = document.createElement('canvas'); m.width = w; m.height = h; const mg = m.getContext('2d');
    const [ex, ey, rx, ry] = ell; mg.translate(ex, ey); mg.scale(rx, ry);
    const rg = mg.createRadialGradient(0, 0, 0, 0, 0, 1); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(.78, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    mg.fillStyle = rg; mg.beginPath(); mg.arc(0, 0, 1, 0, Math.PI * 2); mg.fill();
    g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); return s;
  }
  for (const flip of [false, true]) for (const R of ROWS) {
    const sp = sprite(R.src, R.ell, flip), [, , w, h] = R.src;
    for (const [cx, cy, sc, rot] of R.dst) {
      c.save(); if (flip) { c.translate(MIRROR, 0); c.scale(-1, 1); }
      // contact shadow on the ramp
      c.save(); c.translate(cx + 4, cy + h * sc * .36); c.scale(w * sc * .46, h * sc * .12); c.fillStyle = 'rgba(20,0,40,.45)';
      c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill(); c.restore();
      c.translate(cx, cy); c.rotate(rot * Math.PI / 180); c.scale(sc, sc); c.drawImage(sp, -w / 2, -h / 2);
      c.restore();
    }
  }
  // the gold rails and their lamps stay IN FRONT of the new seats: original pixels that are gold/bright are put back (ramp zones only)
  const od = base.getContext('2d').getImageData(0, 0, W, H).data, cd = c.getImageData(0, 0, W, H), d = cd.data;
  for (let y = 560; y < 900; y++) for (let x = 0; x < W; x++) {
    if (!(x < 360 || x > MIRROR - 360)) continue;
    const i = (y * W + x) * 4, r = od[i], g = od[i + 1], bl = od[i + 2];
    const q = v => v < 0 ? 0 : v > 1 ? 1 : v;   // soft weight: rails/lamps put back with a smooth edge (no rings, no jaggies)
    const wg = q((r - bl - 45) / 55) * q((r - 140) / 50) * q((g - 70) / 50), wb = q((r - 215) / 30) * q((g - 180) / 40) * q((200 - bl) / 40);
    const w = Math.max(wg, wb); if (w > 0) { d[i] = d[i] + (r - d[i]) * w; d[i + 1] = d[i + 1] + (g - d[i + 1]) * w; d[i + 2] = d[i + 2] + (bl - d[i + 2]) * w; }
  }  c.putImageData(cd, 0, 0);
  const before = cv.toDataURL('image/png');
  const cmp = document.createElement('canvas'); cmp.width = 1400; cmp.height = 560; const k = cmp.getContext('2d');
  k.drawImage(base, 0, 380, 700, 700, 0, 0, 560, 560); k.drawImage(cv, 0, 380, 700, 700, 580, 0, 560, 560);
  k.fillStyle = '#fff'; k.font = 'bold 28px sans-serif'; k.fillText('BEFORE', 10, 34); k.fillText('AFTER', 590, 34);
  return { png: before, cmp: cmp.toDataURL('image/png') };
}, src, ROWS, MIRROR);
writeFileSync(OUT, Buffer.from(res.png.split(',')[1], 'base64'));
writeFileSync('out/long_fusion_1/measure/bg_ext_compare.png', Buffer.from(res.cmp.split(',')[1], 'base64'));
await b.close(); console.log('→', OUT, '+ out/long_fusion_1/measure/bg_ext_compare.png');
