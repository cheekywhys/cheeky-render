// tools/arena/battle_crop.mjs — a strip of frames for a quick self-check, written to out/long_arena_probe/_try.
//   node tools/arena/battle_crop.mjs <t1,t2,...> [heroId|full] [name]   heroId → a crop around that hero's face; full → the whole frame at 960 wide
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const TS = process.argv[2].split(',').map(Number), WHO = process.argv[3] || 'full', NAME = process.argv[4] || 'crop';
mkdirSync('out/long_arena_probe/_try', { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/battle_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
const url = await p.evaluate((TS, WHO) => {
  const out = document.getElementById('out'), C = WHO === 'full' ? 960 : 400, H = WHO === 'full' ? 540 : 400, cols = Math.min(TS.length, WHO === 'full' ? 3 : 5);
  const S = document.createElement('canvas'); S.width = C * cols; S.height = H * Math.ceil(TS.length / cols); const g = S.getContext('2d');
  TS.forEach((t, i) => { const r = window.shot({ t, w: 1920 }); const x = (i % cols) * C, y = Math.floor(i / cols) * H;
    if (WHO === 'full') g.drawImage(out, 0, 0, 1920, 1080, x, y, C, H);
    else { const f = r.faces.find(q => q.id === WHO); if (f) { const s = f.r * 2.6; g.drawImage(out, f.x - s / 2, f.y - s / 2, s, s, x, y, C, C); } }
    g.font = '900 22px "Arial Black"'; g.lineWidth = 5; g.strokeStyle = '#000'; g.fillStyle = '#FFF'; g.strokeText(t.toFixed(2), x + 8, y + H - 10); g.fillText(t.toFixed(2), x + 8, y + H - 10); });
  return S.toDataURL('image/png'); }, TS, WHO);
writeFileSync(`out/long_arena_probe/_try/${NAME}.png`, Buffer.from(url.split(',')[1], 'base64'));
await b.close();
