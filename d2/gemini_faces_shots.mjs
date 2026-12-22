// d2/gemini_faces_shots.mjs — gemini_faces_probe_1 sheets: node d2/gemini_faces_shots.mjs [sheet] [best=shock2,laugh1,anger3,horror1]
//   reads out/gemini_faces_probe_1/cut/*.png → out/gemini_faces_probe_1/sheet_br_gb.png, best_vs_gosudarst.png
//   Gosudarst crops: notes/refs/gosudarst_faces_sheet.jpg (8×2 cells of 360×433): shock = Britain 6.6, horror = France 2.0, anger = Turkey 11.0, laugh = Peru 19.2
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const D = 'out/gemini_faces_probe_1', CUT = join(D, 'cut'), TMP = join(D, '_tmp'); mkdirSync(TMP, { recursive: true });
const args = process.argv.slice(2), want = a => !args.length || args.some(x => x.split('=')[0] === a);
const parts = {}; for (const f of readdirSync(CUT).filter(f => f.endsWith('.png'))) parts[f.replace('.png', '')] = 'data:image/png;base64,' + readFileSync(join(CUT, f)).toString('base64');
const GOS = { shock: 3, horror: 1, anger: 4, laugh: 6 }, gos = {};
for (const [emo, col] of Object.entries(GOS)) { const f = join(TMP, `gos_${emo}.png`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'notes/refs/gosudarst_faces_sheet.jpg', '-vf', `crop=360:433:${col * 360}:0`, '-frames:v', '1', f]);
  gos[emo] = 'data:image/png;base64,' + readFileSync(f).toString('base64'); }
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/gemini_faces.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const save = (f, url) => { writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log('→', f); };
if (want('sheet')) save(join(D, 'sheet_br_gb.png'), await p.evaluate(pp => window.sheet(pp), parts));
if (want('best')) { const pick = (args.find(a => a.startsWith('best=')) || 'best=shock1,laugh1,anger1,horror1').slice(5).split(',');
  const picks = Object.fromEntries(pick.map(s => [s.replace(/\d+$/, ''), +s.match(/\d+$/)[0]]));
  save(join(D, 'best_vs_gosudarst.png'), await p.evaluate((pp, pk, gg) => window.best(pp, pk, gg), parts, picks, gos)); }
await b.close();
