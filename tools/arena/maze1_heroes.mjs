// tools/arena/maze1_heroes.mjs — heroes_sheet of long_maze_1: all 16 heroes big (theme 'heroes'), flag share under each.
//   node tools/arena/maze1_heroes.mjs [outPng] [ids]   default out/long_maze_1/keys/heroes_sheet.png, all 16 (4 × 4, 960 × 540 each)
import puppeteer from 'puppeteer-core';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const OUTP = process.argv[2] || 'out/long_maze_1/keys/heroes_sheet.png', IDS = (process.argv[3] || 'EG,RU,US,NG,JP,MX,FR,AU,KR,UA,BR,AR,IT,CA,SE,IN').split(',');
mkdirSync(dirname(OUTP), { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 300)); });
await p.goto(pathToFileURL(resolve('tools/arena/wear_try.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const r = await p.evaluate(IDS => { const W = 960, H = 540, cols = Math.min(4, IDS.length), S = document.createElement('canvas'); S.width = W * cols; S.height = H * Math.ceil(IDS.length / cols);
  const g = S.getContext('2d'), out = document.getElementById('out'), share = {};
  IDS.forEach((id, i) => { const q = window.heroShot(id, 2.1 + i * .37, W, { mouth: ['hmP', 'smugP', 'pressP', 'tightT'][i % 4], brow: ['angry', 'sly', 'up', 'flat'][i % 4] }); share[id] = q.share;
    g.drawImage(out, (i % cols) * W, Math.floor(i / cols) * H); g.font = '900 34px "Arial Black"'; g.lineWidth = 7; g.strokeStyle = '#000'; g.fillStyle = '#FFF';
    const lab = `${id}  flag ${q.share ? q.share.all.toFixed(1) : '?'} %`; g.strokeText(lab, (i % cols) * W + 20, Math.floor(i / cols) * H + 48); g.fillText(lab, (i % cols) * W + 20, Math.floor(i / cols) * H + 48); });
  return { url: S.toDataURL('image/png'), share }; }, IDS);
writeFileSync(OUTP, Buffer.from(r.url.split(',')[1], 'base64'));
console.log(Object.entries(r.share).map(([k, v]) => `${k} ${v ? v.all.toFixed(1) : '?'}`).join(' · '));
await b.close();
