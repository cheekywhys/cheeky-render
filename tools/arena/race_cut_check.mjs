// tools/arena/race_cut_check.mjs — faces cut by the top/bottom frame edge (stills, no video): node tools/arena/race_cut_check.mjs <t0> <t1> [step]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = 'C:/Users/PC/Documents/ClaudeAnimationBase';
const puppeteer = createRequire(resolve(root, 'package.json'))('puppeteer-core');
const [t0, t1, st] = [+process.argv[2], +process.argv[3], +(process.argv[4] || .1)];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve(root, (process.argv.includes('--full') ? 'tools/arena/race_full.html' : 'tools/arena/race_probe.html'))).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const bad = {};
for (let t = t0; t <= t1 + 1e-6; t += st) {
  const r = await p.evaluate(o => window.shot(o), { t, w: 1920 });
  for (const f of r.faces) { if (f.x < -f.r * .5 || f.x > 1920 + f.r * .5) continue;
    const cut = Math.max(f.y + f.r - 1080, -(f.y - f.r), -(f.x - f.r), f.x + f.r - 1920);
    if (cut > 0 && (f.y + f.r > 1080 || f.y - f.r < 0)) (bad[f.id] ||= []).push(`${t.toFixed(2)}:${cut.toFixed(0)}`); }
}
await b.close();
for (const [id, l] of Object.entries(bad)) console.log(id, l.length, l.join(' '));
if (!Object.keys(bad).length) console.log('no faces cut at top/bottom');
