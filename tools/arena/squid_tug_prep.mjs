// tools/arena/squid_tug_prep.mjs — long_squid_g2 (tug of war): cuts the AXE (blade + bracket, NOT the two rods: they stay on the wall and
// become pistons that slide out when the axe drops) out of notes/refs/squid/squid_tug_ai.png into its own layer, and paints the wall behind it.
//   node tools/arena/squid_tug_prep.mjs  → tools/arena/data/squid/tug_bg.png (2048×1152, the axe and its painted shadow removed),
//                                          tug_axe.png (the axe rect, alpha from «how blue» a pixel is), tug_meta.json (rects in source px)
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const SRC = 'notes/refs/squid/squid_tug_ai.png', OUT = 'tools/arena/data/squid'; mkdirSync(OUT, { recursive: true });
// source px (2048×1152): the bracket 812..1236 × 310..392, the blade 812..1236 × 386..528; the painted shadow reaches x 1290, y 600
const AXE = [806, 306, 1242, 532], PATCH = [800, 312, 1296, 604];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage();
await p.goto(pathToFileURL(resolve(SRC)).href);
const res = await p.evaluate(async ({ src, AXE, PATCH }) => {
  const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const W = im.width, H = im.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0);
  const all = c.getImageData(0, 0, W, H), d = all.data, px = (x, y) => (y * W + x) * 4;
  // ---- the axe layer: alpha = 1 − blueness (the wall is saturated blue, the metal is grey)
  const [ax0, ay0, ax1, ay1] = AXE, aw = ax1 - ax0, ah = ay1 - ay0, ac = document.createElement('canvas'); ac.width = aw; ac.height = ah; const a2 = ac.getContext('2d'), A = a2.createImageData(aw, ah);
  for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const i = px(ax0 + x, ay0 + y), R = d[i], G = d[i + 1], B = d[i + 2], j = (y * aw + x) * 4;
    const blue = (B - Math.max(R, G * .92)) / 255, a = Math.max(0, Math.min(1, 1 - (blue - .16) / .16));   // blue ≥ .32 → wall (0), ≤ .16 → metal (1)
    A.data[j] = R; A.data[j + 1] = G; A.data[j + 2] = B; A.data[j + 3] = Math.round(255 * a); }
  // keep only the axe: drop the rod stubs above y 312 except the bolt plates, and any blue-ish island outside the blade/bracket outline
  for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const sx = ax0 + x, sy = ay0 + y, j = (y * aw + x) * 4;
    if (sy < 310) A.data[j + 3] = 0; }
  a2.putImageData(A, 0, 0);
  // ---- the wall behind: per row a blend of the wall just left (x 794..798) and right (x 1298..1302) of the patch + the vertical panel seams
  const [px0, py0, px1, py1] = PATCH, avg = (x0, y) => { let s = [0, 0, 0]; for (let x = x0; x < x0 + 5; x++) { const i = px(x, y); s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } return s.map(v => v / 5); };
  const noise = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return (s - Math.floor(s)) - .5; };
  // the patch follows the axe: above the blade (y < 386) only as wide as the bracket + its shadow (x ≤ 1186: the cloud on the right stays whole)
  for (let y = py0; y < py1; y++) { const xr = y < 330 ? 1200 : px1, L = avg(px0 - 6, y), R = y < 330 ? L : avg(px1 + 6, y);   // above y 330 the right sample would hit the cloud
    for (let x = px0; x < xr; x++) { const u = (x - px0) / (xr - px0), i = px(x, y), n = 3 * noise(x, y);
      let col = [0, 1, 2].map(k => L[k] + (R[k] - L[k]) * u + n);
      // soft blend into the original over the outer 8 px of the patch
      const e = Math.min(x - px0, xr - 1 - x, y - py0, py1 - 1 - y), k = Math.max(0, Math.min(1, e / 8));
      for (let q = 0; q < 3; q++) d[i + q] = Math.round(d[i + q] + (col[q] - d[i + q]) * k); } }
  c.putImageData(all, 0, 0);
  // the panel seams that the painting has on the wall (every ~318 px: 832, 1150 cross the patch) — thin darker + lighter lines
  for (const sx of [834, 1152]) { c.fillStyle = 'rgba(10,40,110,.35)'; c.fillRect(sx, py0 + 4, 2, py1 - py0 - 8); c.fillStyle = 'rgba(150,200,255,.18)'; c.fillRect(sx + 2, py0 + 4, 1, py1 - py0 - 8); }
  return { bg: cv.toDataURL('image/png'), axe: ac.toDataURL('image/png'), W, H };
}, { src: pathToFileURL(resolve(SRC)).href, AXE, PATCH });
await b.close();
writeFileSync(`${OUT}/tug_bg.png`, Buffer.from(res.bg.split(',')[1], 'base64'));
writeFileSync(`${OUT}/tug_axe.png`, Buffer.from(res.axe.split(',')[1], 'base64'));
writeFileSync(`${OUT}/tug_meta.json`, JSON.stringify({ src: [res.W, res.H], axe: AXE, patch: PATCH }, null, 1));
console.log('tug_bg.png, tug_axe.png, tug_meta.json →', OUT);
