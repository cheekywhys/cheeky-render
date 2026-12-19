// d2/sat_shots.mjs — satellite_probe_1 frames as PNG: node d2/sat_shots.mjs <outDir> K1 K2 K3 K4 K1full K1raw [K2mask=K2:mask] …
//   item = name or file=FRAME[:mask]  (mask → the territory mask only, for the K2/K3 overlay check); prints load/draw ms per frame.
//   --measure f1,f2,… → the share of Finland covered by the growth window for each radius factor (tuning SAT.GROW).
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const [dir, ...items] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files', '--enable-precise-memory-info'] });
const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
const T0 = Date.now();
await p.goto(pathToFileURL(resolve('d2/sat.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log(`page ready ${Date.now() - T0} ms (texture + relief prep ${Math.round(await p.evaluate('window.prepMs'))} ms)`);
for (let i = 0; i < items.length; i++) {
  const it = items[i];
  if (it === '--measure') { for (const f of items[++i].split(',')) console.log(`grow f=${f}: Finland covered ${(await p.evaluate(v => window.measure(v), +f) * 100).toFixed(1)} %`); continue; }
  const [file, spec] = it.includes('=') ? it.split('=') : [it, it]; const [name, flag] = spec.split(':');
  const r = await p.evaluate(o => window.shot(o), { name, maskOnly: flag === 'mask' });
  const f = join(dir, `${file}.png`); writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(`${f}: tiles ${r.tiles} (z${r.level}), load ${Math.round(r.load)} ms, draw ${Math.round(r.draw)} ms, cache ${r.cached} tiles ≈ ${Math.round(r.bytes / 1048576)} MB decoded, JS heap ${Math.round(r.heap / 1048576)} MB`);
}
const m = await p.metrics(); console.log(`page metrics: JSHeapUsed ${Math.round(m.JSHeapUsedSize / 1048576)} MB`);
await b.close();
