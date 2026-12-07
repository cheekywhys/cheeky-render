// d2/fr_dbg.mjs — print the logged ball parameters at given times: node d2/fr_dbg.mjs 2.9 2.9333
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.goto(pathToFileURL(resolve('d2/flags_russia.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
const ts = process.argv.slice(2).map(Number);
console.log(JSON.stringify(await p.evaluate(ts => { const cv = document.createElement('canvas'); cv.width = 108; cv.height = 192; const c = cv.getContext('2d');
  return ts.map(t => { window.FR_LOG = []; FR.draw(c, t, .1); return { t, balls: window.FR_LOG }; }); }, ts), null, 1));
await b.close();
