// d2/painted_base.mjs — painted_map_test step 1: node d2/painted_base.mjs [outDir=out/painted_map/base]
// Renders d2/painted_base.html headless and writes base_color.png, mask_water.png, mask_coast.png, mask_borders.png, georef.json.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const [outDir = 'out/painted_map/base'] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error' || /FAIL|LOG/.test(m.text())) console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/painted_base.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 180000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log('load ms', Math.round(await p.evaluate('window.loadMs')));
const r = await p.evaluate(() => window.make());
const png = u => Buffer.from(u.split(',')[1], 'base64');
writeFileSync(`${outDir}/base_color.png`, png(r.base));
writeFileSync(`${outDir}/mask_water.png`, png(r.water));
writeFileSync(`${outDir}/mask_coast.png`, png(r.coast));
writeFileSync(`${outDir}/mask_borders.png`, png(r.borders));
writeFileSync(`${outDir}/georef.json`, JSON.stringify(r.georef, null, 2));
console.log(JSON.stringify(r.georef.corners_lonlat));
await b.close();
