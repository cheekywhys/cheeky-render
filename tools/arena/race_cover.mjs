// tools/arena/race_cover.mjs — long_race_cover (14.12): saves the cover base (tools/arena/race_cover.html, NO text)
//   → out/long_race_1/cover_base.png (1280×720) + cover_base_2x.png (2560×1440, drawn at that size, not upscaled)
//   + out/long_race_1/cover_base_check.png (self-review only: the text zone, the face circles with their % of the height).
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const dir = 'out/long_race_1'; mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); }); p.on('console', m => { if (m.type() === 'error') { errs++; console.log('[page]', m.text().slice(0, 300)); } });
await p.goto(pathToFileURL(resolve('tools/arena/race_cover.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const save = (url, f) => writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
save(await p.evaluate(() => window.draw(2560)), join(dir, 'cover_base_2x.png'));
save(await p.evaluate(() => window.draw(1280)), join(dir, 'cover_base.png'));
const chk = await p.evaluate(() => { const c = document.getElementById('out').getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const [x0, y0, x1, y1] = window.COVER_TEXT; c.strokeStyle = '#00E0FF'; c.lineWidth = 3; c.setLineDash([12, 8]); c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = 'rgba(0,224,255,.15)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.setLineDash([]); for (const [id, q] of Object.entries(window.COVER_PL)) { c.strokeStyle = '#FF00FF'; c.beginPath(); c.arc(q.x, q.y, 54, 0, 7); c.stroke(); c.fillStyle = '#FF00FF'; c.font = 'bold 18px Arial'; c.fillText(`${id} ⌀108 (15%)`, q.x - 50, q.y + 76); }
  c.restore(); return document.getElementById('out').toDataURL('image/png'); });
save(chk, join(dir, 'cover_base_check.png'));
console.log(`cover_base.png 1280×720, cover_base_2x.png 2560×1440, cover_base_check.png → ${dir}; page errors ${errs}`); await b.close();
