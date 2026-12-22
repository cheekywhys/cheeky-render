// tools/arena/battle_mouths_dbg.mjs — which mouths the battle page really draws at given times (squid_mouths debug), 960 wide like the draft.
//   node tools/arena/battle_mouths_dbg.mjs 4.1,13.03,30.5 [width]
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const TS = process.argv[2].split(',').map(Number), W = +(process.argv[3] || 960);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/battle_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
for (const t of TS) console.log(t, await p.evaluate((t, W) => { window.SQ_MOUTHS_DEBUG = []; window.frame(t, W); return window.SQ_MOUTHS_DEBUG.join(' '); }, t, W));
await b.close();
