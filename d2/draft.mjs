// d2/draft.mjs — renders distances_2 frame by frame in ONE browser (d2/player.html) and writes the measurements.
//   node d2/draft.mjs <outDir> <width> <fps> [frames: all | a-b | i,j,k]
// → <outDir>/f0000.png …, <outDir>/metrics.json (per frame: balls painted alone vs previous frame), <outDir>/info.json.
// Terrain tiles come from the d2/cache/dem cache (downloaded once, as in shoot.mjs).
import puppeteer from 'puppeteer-core';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
const [outDir = 'out/distances_2/draft/frames', W = '540', FPSs = '30', list = 'all'] = process.argv.slice(2);
const FPS = +FPSs, N = Math.round(18.61 * FPS);
mkdirSync(outDir, { recursive: true });
const DEM = /elevation-tiles-prod\/terrarium\/(\d+)\/(\d+)\/(\d+)\.png/;
let b, p, fetched = 0;
async function open() {
  b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000,
    args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', ...(process.env.GL === 'sw' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11']), '--disable-web-security', '--disable-accelerated-2d-canvas'] });
  p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await p.setRequestInterception(true);
  p.on('request', async rq => {
    const m = rq.url().match(DEM); if (!m) return rq.continue();
    const f = resolve(`d2/cache/dem/${m[1]}/${m[2]}/${m[3]}.png`);
    try {
      if (!existsSync(f)) { const r = await fetch(rq.url()); if (!r.ok) return rq.respond({ status: r.status, body: '' }); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, Buffer.from(await r.arrayBuffer())); fetched++; }
      rq.respond({ status: 200, contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(f) });
    } catch (e) { rq.respond({ status: 404, body: '' }); }
  });
  p.on('console', m => { if (m.type() === 'error' || /LOST|FAIL/.test(m.text())) console.log('[page]', m.text().slice(0, 200)); });
  p.on('pageerror', e => console.log('[err]', e.message));
  const t0 = Date.now();
  await p.goto(pathToFileURL(resolve('d2/player.html')).href + `?w=${W}&skip=${process.env.SKIP || ''}`, { waitUntil: 'load' });
  await p.waitForFunction('window.ready', { timeout: 300000 });
  if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
  console.log(`player ready in ${Date.now() - t0} ms`);
}
await open();
writeFileSync(`${outDir}/info.json`, JSON.stringify({ ...(await p.evaluate(() => window.info())), FPS, N, W: +W }));let frames = [...Array(N).keys()];
if (list !== 'all') frames = list.includes('-') ? (([a, z]) => frames.filter(i => i >= a && i <= z))(list.split('-').map(Number)) : list.split(',').map(Number);
const metrics = [], t1 = Date.now();
let restarts = 0;
for (let n = 0; n < frames.length; n++) {
  const i = frames[n];
  const url = await p.evaluate(T => window.frame(T), i / FPS);
  const m = await p.evaluate(() => window.lastMeasure);
  if (m.lost) {   // the WebGL context was lost (flaky, GPU shared with Roblox Studio): restart the browser, redo this frame
    console.log('WebGL context lost at frame', i, '— restarting the browser'); restarts++;
    if (restarts > 30) { console.log('too many restarts'); break; }
    await b.close(); await open(); n--; continue;
  }
  writeFileSync(`${outDir}/f${String(i).padStart(4, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
  metrics.push({ i, ...m });
  if (i % 60 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t1) / 1000).toFixed(0)} s`);
}
console.log('browser restarts:', restarts);
writeFileSync(`${outDir}/metrics.json`, JSON.stringify(metrics));
console.log(`${frames.length} frames in ${((Date.now() - t1) / 1000).toFixed(1)} s, DEM downloaded ${fetched}`);
await b.close();
