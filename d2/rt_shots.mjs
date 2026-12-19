// d2/rt_shots.mjs — map_style_v2 (was map_relief_test): shoot every place × variant at 1080×1920 + draw-time per frame.
//   node d2/rt_shots.mjs <outDir> [places=na,sa,cn,eu] [variants=old,v2]   → <outDir>/<place>_<V>.png + times.json
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const [dir = 'out/map_style_v2', pls = 'na,sa,cn,eu', vars = 'old,v2'] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error' || m.text().startsWith('[fix1]')) console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/rt.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const times = {};
for (const place of pls.split(',')) for (const variant of vars.split(',')) {
  await p.evaluate(o => window.shot(o), { place, variant, w: 1080 });   // warm-up
  const { url, ms } = await p.evaluate(o => window.shot(o), { place, variant, w: 1080, n: 3 });
  writeFileSync(join(dir, `${place}_${variant}.png`), Buffer.from(url.split(',')[1], 'base64')); times[`${place}_${variant}`] = Math.round(ms);
  console.log(place, variant, Math.round(ms), 'ms');
}
writeFileSync(join(dir, 'times.json'), JSON.stringify(times, null, 1));
await b.close();
