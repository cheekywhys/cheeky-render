// tools/arena/lifts_closeup.mjs — a full-size review still with the camera fixed on one platform (review only, not the video camera):
//   node tools/arena/lifts_closeup.mjs <positions.json> <out.png> <video t> <platform id k:i> [zoom=1.85] [dy=-40]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const [pos, out, t, id, z = '1.85', dy = '-40'] = process.argv.slice(2), P = JSON.parse(readFileSync(pos, 'utf8'));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/lifts_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const r = await p.evaluate((P, t, id, z, dy) => { window.setData(P); const g = LIFTS.gOf(t), R = { world: P.world, phase: P.phase, cracked: P.cracked, splash: P.splash, breaks: P.breaks }, q = LIFTS_CORE.plat(R, id, g);
  return window.shot({ t, w: 1920, cam: { x: q.x, y: q.y + dy, z, sx: 0, sy: 0 } }); }, P, +t, id, +z, +dy);
writeFileSync(out, Buffer.from(r.url.split(',')[1], 'base64')); await b.close(); console.log(out);
