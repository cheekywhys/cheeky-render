// tools/arena/squid_prep.mjs - long_squid_probe: the doll cut out of notes/refs/squid/squid_doll_ai.png (#00FF00 chroma key, despill, no green rim)
// -> tools/arena/data/squid/doll_body.png (the LEFT figure without its head), doll_head_front.png (left figure's head), doll_head_back.png
// (right figure's head, aligned to the front one on the neck point), doll_meta.json (crop boxes + the neck anchor in each png),
// + a check sheet doll_check.png (each part on grey and on magenta: a green rim would show). Run: node tools/arena/squid_prep.mjs
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const OUT = 'tools/arena/data/squid'; mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('console', m => console.log('[page]', m.text()));
await p.goto(pathToFileURL(resolve('notes/refs/squid/squid_doll_ai.png')).href);
const res = await p.evaluate(async () => {
  const im = document.querySelector('img'); await im.decode();
  const W = im.naturalWidth, H = im.naturalHeight, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0); const D = c.getImageData(0, 0, W, H), d = D.data;
  // key: g dominance over max(r, b); soft edge 25..90; despill: g в‰¤ max(r, b) + small where there was green
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], bl = d[i + 2], m = Math.max(r, bl), dom = g - m;
    let a = 1 - Math.min(1, Math.max(0, (dom - 25) / 65)); if (dom > 25 && g > 150 && m < 90) a = 0;
    if (dom > 0) { d[i + 1] = Math.min(g, m + 6); }   // despill everywhere green dominates (the rim)
    d[i + 3] = Math.round(255 * a); }
  // kill the semi-transparent halo: pixels with a < 0.35 -> 0; edge pixels darken toward the ink outline (the art has a dark outline)
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 90) d[i + 3] = 0; }
  c.putImageData(D, 0, 0);
  const bbox = (x0, x1) => { let a = [1e9, 1e9, -1, -1]; for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) if (d[(y * W + x) * 4 + 3] > 0) { a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); } return a; };
  const L = bbox(0, W / 2), R = bbox(W / 2, W);
  // row widths around the neck for each figure (where the head can be cut cleanly)
  const rowSpan = (x0, x1, y) => { let a = -1, z = -1, n = 0; for (let x = x0; x < x1; x++) if (d[(y * W + x) * 4 + 3] > 0) { if (a < 0) a = x; z = x; n++; } return [a, z, n]; };
  const prof = f => { const o = []; for (let y = 280; y <= 400; y += 4) o.push([y, ...rowSpan(f[0], f[2] + 1, y)]); return o; };
  // neck: the narrowest opaque run between the pigtails around the figure's centre, y 290..330
  const neck = (f) => { const cx = (f[0] + f[2]) / 2; let best = null; for (let y = 290; y <= 335; y++) { let a = cx, z = cx; while (a > f[0] && d[(y * W + Math.round(a)) * 4 + 3] > 0) a--; while (z < f[2] && d[(y * W + Math.round(z)) * 4 + 3] > 0) z++; const w = z - a; if (!best || w < best.w) best = { y, w, a, z }; } return best; };
  const nL = neck(L), nR = neck(R);
  const cut = (f, nk, part) => { // part 'head': above the cut line (y < nk.y + 14 in the middle, y < 351 outside the pigtail gates); 'body' = the rest
    const cy = nk.y + 14, gate = 66; const cx = (nk.a + nk.z) / 2, o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d');
    q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'destination-in'; q.beginPath();
    if (part === 'head') { q.moveTo(f[0] - 5, 0); q.lineTo(f[2] + 5, 0); q.lineTo(f[2] + 5, 351); q.lineTo(cx + gate + 22, 351); q.lineTo(cx + gate, cy); q.lineTo(cx - gate, cy); q.lineTo(cx - gate - 22, 351); q.lineTo(f[0] - 5, 351); q.closePath(); }
    else { q.rect(f[0] - 5, 0, f[2] - f[0] + 10, H); q.moveTo(f[0] - 5, 0); q.lineTo(f[0] - 5, 351); q.lineTo(cx - gate - 22, 351); q.lineTo(cx - gate, cy); q.lineTo(cx + gate, cy); q.lineTo(cx + gate + 22, 351); q.lineTo(f[2] + 5, 351); q.lineTo(f[2] + 5, 0); q.closePath(); }
    // fix1: the pigtail tips hang to y ≈ 356 — the strips under the pigtails (outside the sleeves, |x − cx| > 112) go to the head too
    q.rect(f[0] - 5, 351, cx - 112 - (f[0] - 5), 8); q.rect(cx + 112, 351, f[2] + 5 - (cx + 112), 8);
    q.fill('evenodd'); return o; };
  const crop = (src, x, y, w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(src, x, y, w, h, 0, 0, w, h); return o; };
  const bodyC = cut(L, nL, 'body'), headF = cut(L, nL, 'head'), headB = cut(R, nR, 'head');
  const pad = 6, bx = L[0] - pad, by = L[1] - pad, bw = L[2] - L[0] + 2 * pad, bh = L[3] - L[1] + 2 * pad;
  // both heads cropped in a box of the same size, the neck centre at the same point of the box
  const cxL = (nL.a + nL.z) / 2, cxR = (nR.a + nR.z) / 2, hw = 420, hh = 390, hx = Math.round(cxL - hw / 2), hy = L[1] - pad, hxR = Math.round(cxR - hw / 2), hyR = hy + (nR.y - nL.y);
  const toURL = cv2 => cv2.toDataURL('image/png');
  return { W, H, L, R, nL, nR, profL: prof(L), profR: prof(R),
    body: { url: toURL(crop(bodyC, bx, by, bw, bh)), x: bx, y: by, w: bw, h: bh },
    headF: { url: toURL(crop(headF, hx, hy, hw, hh)), x: hx, y: hy, w: hw, h: hh },
    headB: { url: toURL(crop(headB, hxR, hyR, hw, hh)), x: hxR, y: hyR, w: hw, h: hh } };
});
await b.close();
const save = (n, u) => writeFileSync(`${OUT}/${n}`, Buffer.from(u.split(',')[1], 'base64'));
save('doll_body.png', res.body.url); save('doll_head_front.png', res.headF.url); save('doll_head_back.png', res.headB.url);
const meta = { src: [res.W, res.H], figL: res.L, figR: res.R, neckL: res.nL, neckR: res.nR,
  body: { x: res.body.x, y: res.body.y, w: res.body.w, h: res.body.h }, head: { x: res.headF.x, y: res.headF.y, w: res.headF.w, h: res.headF.h },
  headBackSrc: { x: res.headB.x, y: res.headB.y } };
writeFileSync(`${OUT}/doll_meta.json`, JSON.stringify(meta, null, 1));
console.log(JSON.stringify({ L: res.L, R: res.R, nL: res.nL, nR: res.nR }));
console.log('profL', res.profL.map(q => q.join(':')).join(' '));
console.log('profR', res.profR.map(q => q.join(':')).join(' '));
