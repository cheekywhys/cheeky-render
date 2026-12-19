// tools/arena/race_flag_check.mjs — how much of each driver's flag is open (FUF measure: flag painted magenta, outfit + hands on top), long_race (fix1)
//   node tools/arena/race_flag_check.mjs [t ...]   → per country: % of the ball showing the flag (all layers / without the 'over' layer). Red if < 70 %.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const TS = process.argv.slice(2).map(Number); if (!TS.length) TS.push(2, 40, 58);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/race_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
let bad = 0;
for (const t of TS) { const share = await p.evaluate(t => { window.FU_KEY = true; window.FU_SHARE = {}; window.shot({ t, w: 960 }); window.FU_KEY = false; return window.FU_SHARE; }, t);
  console.log(`t=${t}: ` + Object.entries(share).map(([id, s]) => { const red = s.all < 70; if (red) bad++; return `${id} ${s.all}%${red ? ' КРАСНОЕ' : ''}`; }).join('  ')); }
console.log(bad ? `КРАСНОЕ — ${bad}` : 'OK — флаг открыт ≥ 70 % у всех');
await b.close(); if (bad) process.exitCode = 1;
