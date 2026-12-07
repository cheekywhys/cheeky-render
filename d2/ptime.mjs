// d2/ptime.mjs — paint time only (no PNG encode) of STORY2.frame at given moments: node d2/ptime.mjs "<query>" T1 T2 …
// each T painted 6 times, the median of the last 5 is printed (ms)
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [q, ...Ts] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage();
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/movie.html')).href + q, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 180000 });
const r = await p.evaluate(Ts => {
  const c = document.getElementById('out').getContext('2d'), ks = c.canvas.width / 1080, o = {};
  for (const T of Ts.map(Number)) { const t = []; for (let i = 0; i < 6; i++) { const a = performance.now(); STORY2.frame(c, T, ks); c.getImageData(0, 0, 1, 1); t.push(performance.now() - a); }
    t.shift(); t.sort((x, y) => x - y); o[T] = Math.round(t[2]); }
  return o;
}, Ts);
console.log(q, JSON.stringify(r));
await b.close();
