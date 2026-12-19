// tools/arena/squid_cover.mjs — long_squid_cover: saves the cover base (tools/arena/squid_cover.html) → out/long_squid_cover/base.png (1280×720, no text)
//   + check.png (the free top-right zone and the 1/4-height guide drawn over, for self-review only).
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const PAGE = process.argv[2] || 'tools/arena/squid_cover.html', NAME = process.argv[3] || 'base.png', dir = 'out/long_squid_cover'; mkdirSync(dir, { recursive: true });   // base2: squid_cover2.html base2.png
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); }); p.on('console', m => { if (m.type() === 'error') { errs++; console.log('[page]', m.text().slice(0, 300)); } });
await p.goto(pathToFileURL(resolve(PAGE)).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const url = await p.evaluate(() => window.draw()); writeFileSync(join(dir, NAME), Buffer.from(url.split(',')[1], 'base64'));
const chk = await p.evaluate(() => { const c = document.getElementById('out').getContext('2d'); c.save(); c.strokeStyle = '#00E0FF'; c.lineWidth = 3; c.setLineDash([12, 8]);
  c.strokeRect(700, 4, 576, 176); c.fillStyle = 'rgba(0,224,255,.12)'; c.fillRect(700, 4, 576, 176);
  for (const [id, q] of Object.entries(window.COVER_PL)) { c.strokeStyle = '#FF00FF'; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.stroke(); c.fillStyle = '#FF00FF'; c.font = '20px Arial'; c.fillText(`${id} ⌀${2 * q.r} (${(2 * q.r / 720 * 100).toFixed(0)}%)`, q.x - 60, q.y + q.r + 22); }
  c.restore(); return document.getElementById('out').toDataURL('image/png'); });
writeFileSync(join(dir, NAME.replace('.png', '_check.png')), Buffer.from(chk.split(',')[1], 'base64'));
console.log(`${NAME} 1280×720 → ${join(dir, NAME)}; page errors ${errs}`); await b.close();