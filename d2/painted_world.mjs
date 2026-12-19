// d2/painted_world.mjs — painted_world step 1: node d2/painted_world.mjs [outDir=out/painted_world/base]
// Renders d2/painted_world.html headless in 2048² chunks → <outDir>/chunks/<kind>_<cx>_<cy>.png + info.json.
// Then: python tools/kaggle/world_stitch.py (joins the chunks, writes the 4 full images, georef.json, tiles.json).
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const [outDir = 'out/painted_world/base'] = process.argv.slice(2);
mkdirSync(outDir + '/chunks', { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error' || /FAIL|LOG/.test(m.text())) console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/painted_world.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 300000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const info = await p.evaluate('window.info'); console.log('load ms', Math.round(await p.evaluate('window.loadMs')), 'size', info.W, info.H);
const C = 2048, nx = Math.ceil(info.W / C), ny = Math.ceil(info.H / C);
for (const kind of ['base', 'water', 'coast', 'borders'])
  for (let cy = 0; cy < ny; cy++) for (let cx = 0; cx < nx; cx++) {
    const t = Date.now(), w = Math.min(C, info.W - cx * C), h = Math.min(C, info.H - cy * C);
    const u = await p.evaluate((k, x, y, w, h) => window.chunk(k, x, y, w, h), kind, cx * C, cy * C, w, h);
    writeFileSync(`${outDir}/chunks/${kind}_${cx}_${cy}.png`, Buffer.from(u.split(',')[1], 'base64'));
    console.log(kind, cx, cy, Date.now() - t, 'ms');
  }
writeFileSync(`${outDir}/chunks/info.json`, JSON.stringify({ ...info, chunk: C, nx, ny }, null, 2));
await b.close();
