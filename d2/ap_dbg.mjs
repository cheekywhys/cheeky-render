// d2/ap_dbg.mjs — evaluate an expression in d2/ap.html (debug): node d2/ap_dbg.mjs "<js>"
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('console', m => console.log('[page]', m.text().slice(0, 400))); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/ap.html')).href, { waitUntil: 'load' }); await p.waitForFunction('window.ready', { timeout: 60000 });
try { console.log(JSON.stringify(await p.evaluate(process.argv[2]))); } catch (e) { console.log('EXC', e.message); }
await b.close();
