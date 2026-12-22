// tools/arena/squid_libcheck.mjs — which countries the library holds (all sets + set5), for the 60 of long_squid_probe
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/lifts_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
await p.addScriptTag({ path: resolve('tools/arena/lib/set5.js') });
const r = await p.evaluate(() => Object.keys(CLIB.NAME).map(id => `${id}:${CLIB.NAME[id]}:${CLIB.base[id].set}:${FUA.FLAG[id] ? 'f' : '-'}`));
console.log(r.length, r.join('  ')); await b.close();
