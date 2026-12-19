// d2/gs_shots.mjs — shoot grew_shrank_remake_1 frames as PNG: node d2/gs_shots.mjs <outDir> <w> name=t name=t …   (+ sheet.png if more than one)
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir, w = '1080', ...items] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error' || m.text().startsWith('[mapv2]')) console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
if (process.env.GA_HV) await p.evaluateOnNewDocument(v => { window.GA_HV = v; }, process.env.GA_HV);   // hook variant trial (fix2)
await p.goto(pathToFileURL(resolve('d2/gs.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 }); if (process.env.GA_HIDE) await p.evaluate(h => { window.GA_HIDE = h.split(','); }, process.env.GA_HIDE);
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const files = [];
for (const it of items) {
  const [name, ts] = it.includes('=') ? it.split('=') : [`t${it}`, it];
  const lc = ts.endsWith('c');   // «name=2.75c» = with MAPSTYLE.landClouds on (antipodes_1_clouds trial)
  const { url, ms } = await p.evaluate(o => window.shot(o), { t: parseFloat(ts), w: +w, landClouds: lc });
  const f = join(dir, `${name}.png`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); files.push(f); console.log(`${f} t=${ts} ${Math.round(ms)} ms`);
}
await b.close();
if (files.length > 1) {
  const cols = Math.min(files.length, 6), rows = Math.ceil(files.length / cols), args = ['-y', '-loglevel', 'error']; files.forEach(f => args.push('-i', f));
  const pad = cols * rows - files.length; for (let i = 0; i < pad; i++) args.push('-f', 'lavfi', '-i', 'color=black:s=360x640');
  const n = cols * rows, sc = Array.from({ length: n }, (_, i) => `[${i}]scale=360:640[s${i}]`).join(';');
  const rowsF = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => `[s${r * cols + k}]`).join('') + `hstack=inputs=${cols}[r${r}]`).join(';');
  args.push('-filter_complex', `${sc};${rowsF};` + (rows > 1 ? Array.from({ length: rows }, (_, r) => `[r${r}]`).join('') + `vstack=inputs=${rows}` : '[r0]null'), '-frames:v', '1', join(dir, 'sheet.png'));
  execFileSync('ffmpeg', args); console.log('sheet →', join(dir, 'sheet.png'));
}
