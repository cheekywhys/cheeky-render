// d2/faces_lib_shots.mjs — faces_lib_1: node d2/faces_lib_shots.mjs → out/faces_lib_1/sheet.png (the check sheet of d2/faces_lib.html)
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const D = 'out/faces_lib_1'; mkdirSync(D, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/faces_lib.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); await b.close(); process.exit(1); }
const STRIP = process.argv.includes('--strip'), OUTF = STRIP ? 'strip_fix_19_12.png' : 'sheet.png';   // --strip: the fixes of 19.12 only
const url = await p.evaluate(s => s ? window.strip() : window.sheet(), STRIP);
writeFileSync(join(D, OUTF), Buffer.from(url.split(',')[1], 'base64')); console.log('→', join(D, OUTF));
await b.close();
