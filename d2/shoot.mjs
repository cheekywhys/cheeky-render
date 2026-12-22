// d2/shoot.mjs — stills of distances_2 at given times, 1080×1920 PNG.
//   node d2/shoot.mjs <outDir> name=t[,name=t...]        e.g. node d2/shoot.mjs out/distances_2/keys k1=0,k2=2.0
// The terrain tiles (AWS Terrain Tiles, Terrarium) are downloaded ONCE into d2/cache/dem/z/x/y.png and served from there
// on every later render (request interception), as the task asks.
import puppeteer from 'puppeteer-core';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
const [outDir = 'out/distances_2/keys', list = 'k1=0'] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const DEM = /elevation-tiles-prod\/terrarium\/(\d+)\/(\d+)\/(\d+)\.png/;
let hits = 0, fetched = 0;
for (const item of list.split(',')) {
  const [name, t] = item.split('=');
  // a fresh browser per frame (NE II textures of the previous frame can otherwise exhaust the GPU)
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000,
    args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-web-security'] });
  const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await p.setRequestInterception(true);
  p.on('request', async rq => {
    const m = rq.url().match(DEM); if (!m) return rq.continue();
    const f = resolve(`d2/cache/dem/${m[1]}/${m[2]}/${m[3]}.png`);
    try {
      if (existsSync(f)) hits++;
      else { const r = await fetch(rq.url()); if (!r.ok) return rq.respond({ status: r.status, body: '' }); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, Buffer.from(await r.arrayBuffer())); fetched++; }
      rq.respond({ status: 200, contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(f) });
    } catch (e) { rq.respond({ status: 404, body: '' }); }
  });
  p.on('console', m => { if (m.type() !== 'log') console.log(`[${name}]`, m.text().slice(0, 300)); });
  p.on('pageerror', e => console.log(`[${name} err]`, e.message));
  const t0 = Date.now();
  await p.goto(pathToFileURL(resolve('d2/scene.html')).href + `?t=${t}`, { waitUntil: 'load' });
  await p.waitForFunction('window.done', { timeout: 230000 });
  const info = await p.evaluate(() => JSON.stringify({ info: window.info, map: Math.round(window.mapMs), total: Math.round(window.totalMs) }));
  await p.screenshot({ path: `${outDir}/${name}.png`, clip: { x: 0, y: 0, width: 1080, height: 1920 } });
  console.log(`${outDir}/${name}.png t=${t} ${info} with screenshot ${Date.now() - t0} ms`);
  await b.close();
}
console.log(`DEM tiles: ${fetched} downloaded, ${hits} from cache`);
