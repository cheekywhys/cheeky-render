// d2/cg_shots.mjs — controlled_germany_1 stills: node d2/cg_shots.mjs <outDir> name=t [name=t …]  (1080×1920 PNG; prints load/draw ms)
//   --meta → also writes <outDir>/meta.json (scenes, cuts, shares); --tiles → tools/cloud/tiles_controlled_germany_1.txt (satellite tiles of the whole timeline)
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const [dir, ...items] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve(process.env.CG_PAGE || 'd2/cg.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
for (const it of items) {
  if (it === '--tiles') {   // every tile the timeline needs (60 fps) → tools/cloud/tiles_controlled_germany_1.txt
    await p.evaluate(() => Promise.all(['DE', 'SU', 'SE', 'FR', 'NL', 'GB', 'US'].map(SAT.api.flagImg)).then(() => window.CG.prepare ? CG.prepare(0) : 0));
    const set = await p.evaluate(() => { const s = new Set(); for (let f = 0; f <= Math.ceil(CG.DUR * 60); f++) CG.tilesAt(f / 60).forEach(k => s.add(k)); return [...s].sort(); });
    writeFileSync(process.env.CG_TILES || 'tools/cloud/tiles_controlled_germany_1.txt', set.map(k => `assets_big/satellite/tiles/${k}.jpg`).join('\n') + '\n'); console.log('tiles', set.length); continue; }
  if (it === '--speed') {   // camera speed: max screen shift of a 9×16 grid of points per 1/30 s, per scene (cuts excluded)
    await p.evaluate(() => Promise.all(['DE', 'SU', 'SE', 'FR', 'NL', 'GB', 'US'].map(SAT.api.flagImg)).then(() => window.CG.prepare ? CG.prepare(0) : 0));   // the S1 punch needs the picture size
    const r = await p.evaluate(() => CG.SC.map(s => { let mx = 0, at = 0; for (let t = s.t0 + .26; t < s.t1 - 1 / 30; t += 1 / 60) {
      const a = CG.camAt(s, t), b = CG.camAt(s, t + 1 / 30);
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 15; j++) { const x = i * 135, y = j * 128, wx = a.cx + (x - a.ox) / a.s, wy = a.cy + (y - a.oy) / a.s;
        const d = Math.hypot((wx - b.cx) * b.s + b.ox - x, (wy - b.cy) * b.s + b.oy - y); if (d > mx) { mx = d; at = t; } } }
      return `${s.id}: max ${mx.toFixed(1)} px/frame@30 at ${at.toFixed(2)} s`; }));
    console.log(r.join('\n')); continue; }
  if (it === '--meta') { writeFileSync(join(dir, 'meta.json'), JSON.stringify(await p.evaluate('window.meta()'), null, 1)); continue; }
  const [name, t] = it.split('=');
  const r = await p.evaluate(v => window.frameAt(v), +t);
  writeFileSync(join(dir, `${name}.png`), Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(`${name} t=${t}: load ${Math.round(r.load)} ms, draw ${Math.round(r.draw)} ms`);
}
await b.close();
