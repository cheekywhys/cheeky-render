// d2/shot.mjs — screenshots of a d2 test page: node d2/shot.mjs <page.html> <outDir> '<json array of shot params>'
// Each item → window.shot(item) → <outDir>/<item.name || i>.png; prints the paint time per shot.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const [page = 'd2/world_test.html', outDir = 'out/tmp', js = '[]', query = ''] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 });
p.on('console', m => { if (m.type() === 'error' || /FAIL|LOG/.test(m.text())) console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve(page)).href + query, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 180000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
console.log('load ms', await p.evaluate('window.loadMs'));
const items = JSON.parse(js.startsWith('@') ? readFileSync(js.slice(1), 'utf8').replace(/^﻿/, '') : js);
for (const [i, it] of items.entries()) {
  const r = await p.evaluate(o => window.shot(o), it);
  writeFileSync(`${outDir}/${it.name || i}.png`, Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(it.name || i, Math.round(r.ms), 'ms');
}
await b.close();
