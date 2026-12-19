// tools/arena/jungle_sheet.mjs — long_jungle_1 step 1: render the sheets of jungle_sheet.html → out/long_jungle_1/sheet/pN.png + flag % per hero (red < 70 %).
//   node tools/arena/jungle_sheet.mjs [pages=1,2,3,4,5,6,7,8] [t=1.3]
import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const PG = (process.argv[2] || '1,2,3,4,5,6,7,8').split(',').map(Number), T = +(process.argv[3] || 1.3), D = 'out/long_jungle_1/sheet'; mkdirSync(D, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); }); p.on('console', m => { if (m.type() === 'error') { errs++; console.log('[console]', m.text()); } });
await p.goto(pathToFileURL(resolve('tools/arena/jungle_sheet.html')).href); await p.waitForFunction('window.ready', { timeout: 300000 });
let red = 0;
for (const n of PG) { const r = await p.evaluate((n, t) => window.page(n, t), n, T); writeFileSync(`${D}/p${n}.png`, Buffer.from(r.url.split(',')[1], 'base64'));
  const sh = Object.entries(r.share || {}); if (n <= 2) console.log(`p${n}: ` + sh.map(([id, s]) => { if (s.all < 70) red++; return `${id} ${s.all}%${s.all < 70 ? ' КРАСНОЕ' : ''}`; }).join('  ')); else console.log(`p${n}: ok`); }
console.log(red ? `ФЛАГ: КРАСНОЕ — ${red}` : 'ФЛАГ: OK — открыт ≥ 70 % у всех', `| ошибок страницы: ${errs}`);
await b.close();
