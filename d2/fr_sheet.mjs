// d2/fr_sheet.mjs — self-check sheet of flags_russia (no video): node d2/fr_sheet.mjs <outDir> <w> <cols> t1 t2 …
// Shoots each time as a PNG (frame_NN.png, labelled in names.txt) and tiles them into sheet.png with ffmpeg.
// Also prints the loop seam: mean/peak luma difference (0..255) between the last frame (END - 1/60) and frame 0.
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir, w = '540', cols = '6', ...ts] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.goto(pathToFileURL(resolve('d2/flags_russia.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
const names = [];
for (let i = 0; i < ts.length; i++) {
  const t = +ts[i], { url } = await p.evaluate(o => window.shot(o), { t, w: +w });
  const f = `frame_${String(i).padStart(2, '0')}.png`; writeFileSync(join(dir, f), Buffer.from(url.split(',')[1], 'base64')); names.push(`${f} t=${t}`);
}
const seam = await p.evaluate(() => {
  const g = (t) => { const cv = document.createElement('canvas'); cv.width = 270; cv.height = 480; const c = cv.getContext('2d', { willReadFrequently: true }); FR.draw(c, t, .25); return c.getImageData(0, 0, 270, 480).data; };
  const E = FR.plan().end, a = g(E - 1 / 60), z = g(0), n = 270 * 480; let s = 0, pk = 0;
  for (let i = 0; i < n; i++) { const la = .2126 * a[i * 4] + .7152 * a[i * 4 + 1] + .0722 * a[i * 4 + 2], lz = .2126 * z[i * 4] + .7152 * z[i * 4 + 1] + .0722 * z[i * 4 + 2], x = Math.abs(la - lz); s += x; if (x > pk) pk = x; }
  return { mean: +(s / n).toFixed(2), peak: +pk.toFixed(1) };
});
await b.close();
writeFileSync(join(dir, 'names.txt'), names.join('\n') + `\nloop seam (END-1/60 vs 0): mean ${seam.mean}, peak ${seam.peak}\n`);
const rows = Math.ceil(ts.length / +cols);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(dir, 'frame_%02d.png'), '-vf', `scale=270:-1,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', join(dir, 'sheet.png')]);
console.log(`ok ${ts.length} frames → ${join(dir, 'sheet.png')}; loop seam mean ${seam.mean}, peak ${seam.peak}`);
