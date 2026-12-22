// tools/arena/jungle1_objects.mjs — long_jungle_1 fix1 step 1: shoot the new-object panels (jungle1_objects.html) → out/long_jungle_1/fix1/objects/<name>.png
//   node tools/arena/jungle1_objects.mjs [names…]   (default: crypt skeleton sarc chest cave traps)
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync } from 'node:fs';
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['crypt', 'stuck', 'skeleton', 'sarc', 'chest', 'cave', 'traps'], D = 'out/long_jungle_1/fix1/objects'; mkdirSync(D, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1_objects.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
for (const n of names) { const url = await p.evaluate(n => window.panel(n), n); writeFileSync(join(D, n + '.png'), Buffer.from(url.split(',')[1], 'base64')); console.log(join(D, n + '.png')); }
await b.close();
