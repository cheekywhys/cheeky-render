// d2/fu_shots.mjs — shoot fusion_1 frames as PNG: node d2/fu_shots.mjs <outDir> <w> name=t name=t …   (+ sheet.png if more than one)
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir, w = '1080', ...items] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/fusion.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const files = [];
for (const it of items) {
  const [name, ts] = it.includes('=') ? it.split('=') : [`t${it}`, it];
  const { url, ms } = await p.evaluate(o => window.shot(o), { t: +ts, w: +w });
  const f = join(dir, `${name}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); files.push(f); console.log(`${f} t=${ts} ${Math.round(ms)} ms`);
}
await b.close();
if (files.length > 1) {
  const args = ['-y', '-loglevel', 'error']; files.forEach(f => args.push('-i', f));
  args.push('-filter_complex', files.map((_, i) => `[${i}]scale=360:-1[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${files.length}`, join(dir, 'sheet.png'));
  execFileSync('ffmpeg', args); console.log('sheet →', join(dir, 'sheet.png'));
}
