import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('d2/fusion.html')).href); await p.waitForFunction('window.ready');
const r = await p.evaluate(() => { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d'); const out = {};
  for (let i = 0; i * (1/30) < FU.END; i++) { const T = i / 30; window.FU_GEO = []; FU.draw(c, T, 1);
    for (const g of window.FU_GEO) if (g.face.length && g.face.every(([x, y]) => y > 1536 || x > 950)) { (out[g.id] = out[g.id] || []).push(+T.toFixed(2)); } }
  window.FU_GEO = null; return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { n: v.length, sec: +(v.length / 30).toFixed(2), from: v[0], to: v[v.length - 1] }])); });
console.log(JSON.stringify(r, null, 1)); await b.close();