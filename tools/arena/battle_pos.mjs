// tools/arena/battle_pos.mjs — positions of all fighters at given times (plan tuning).  node tools/arena/battle_pos.mjs 30.7,37
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const TS = (process.argv[2] || '30,37').split(',').map(Number);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/battle_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
for (const t of TS) console.log(t, await p.evaluate(t => BATTLE.VW.ids.map(id => { const f = BATTLE.VW.at(id, t); return `${id}(${f.x.toFixed(0)},${f.y.toFixed(0)}${f.alive ? '' : ' out'})`; }).join(' '), t));
await b.close();
