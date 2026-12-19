// d2/alive.mjs — renders the balls_alive_test frames in ONE browser (map once, then frame by frame).
//   node d2/alive.mjs <outDir> <width> <frames: all | 36,93,...> [--measure]
// Frames → <outDir>/f0000.png …; with --measure also <outDir>/metrics.json (each ball painted alone, frame-to-frame diff).
// Terrain tiles come from the d2/cache/dem cache (same interception as shoot.mjs).
import puppeteer from 'puppeteer-core';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
const [outDir = 'out/balls_test/frames', W = '540', list = 'all', flag = ''] = process.argv.slice(2);
const FPS = 60, N = Math.round(3.5 * FPS);
mkdirSync(outDir, { recursive: true });
const DEM = /elevation-tiles-prod\/terrarium\/(\d+)\/(\d+)\/(\d+)\.png/;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000,
  args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-web-security'] });
const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await p.setRequestInterception(true);
let fetched = 0;
p.on('request', async rq => {
  const m = rq.url().match(DEM); if (!m) return rq.continue();
  const f = resolve(`d2/cache/dem/${m[1]}/${m[2]}/${m[3]}.png`);
  try {
    if (!existsSync(f)) { const r = await fetch(rq.url()); if (!r.ok) return rq.respond({ status: r.status, body: '' }); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, Buffer.from(await r.arrayBuffer())); fetched++; }
    rq.respond({ status: 200, contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(f) });
  } catch (e) { rq.respond({ status: 404, body: '' }); }
});
p.on('console', m => { if (m.type() !== 'log') console.log('[page]', m.text().slice(0, 300)); });
p.on('pageerror', e => console.log('[err]', e.message));
const t0 = Date.now();
await p.goto(pathToFileURL(resolve('d2/alive.html')).href + `?w=${W}&fps=${FPS}`, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 240000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log(`map ready in ${Date.now() - t0} ms (DEM downloaded: ${fetched})`);
const frames = list === 'all' ? [...Array(N).keys()] : list.split(',').map(Number);
const t1 = Date.now();
for (const i of frames) {
  const url = await p.evaluate(i => window.frame(i), i);
  writeFileSync(`${outDir}/f${String(i).padStart(4, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
console.log(`${frames.length} frames in ${Date.now() - t1} ms`);
if (flag === '--measure') {
  const t2 = Date.now();
  for (let i = 0; i < N; i++) await p.evaluate(i => window.measure(i), i);
  writeFileSync(`${outDir}/metrics.json`, JSON.stringify(await p.evaluate(() => window.metrics())));
  console.log(`measured ${N} frames in ${Date.now() - t2} ms`);
}
await b.close();
