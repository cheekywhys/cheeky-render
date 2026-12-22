// tools/arena/battle_dbg.mjs — quick look at the battle probe: page errors, the fight log (main events), health at key times, and stills.
//   node tools/arena/battle_dbg.mjs [outDir] [t1,t2,…] [w]
import puppeteer from 'puppeteer-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const [dir = 'out/long_arena_probe/try', TS = '', W = '960'] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 600)); });
await p.goto(pathToFileURL(resolve('tools/arena/battle_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const info = await p.evaluate(() => ({ T: BATTLE.T, err: BATTLE.S.errors, log: BATTLE.LOG.filter(e => !['shot', 'root'].includes(e.type)),
  hp: [6, 10, 12, 16, 20, 22, 24.5, 25.5, 30, 35, 40, 45].map(t => [t, Object.fromEntries(BATTLE.VW.ids.map(id => [id, BATTLE.VW.at(id, t).hp]))]) }));
console.log('T', JSON.stringify(info.T)); console.log('errors', JSON.stringify(info.err));
for (const e of info.log) if (e.type !== 'hit' || e.kind !== 'attack') console.log(JSON.stringify(e));
console.log('basic hits:', info.log.filter(e => e.type === 'hit' && e.kind === 'attack').length);
for (const [t, h] of info.hp) console.log(t, JSON.stringify(h));
writeFileSync(join(dir, 'log.json'), JSON.stringify(info, null, 1));
for (const t of TS.split(',').filter(Boolean).map(Number)) { const r = await p.evaluate((t, w) => window.shot({ t, w }), t, +W); writeFileSync(join(dir, `f_${t.toFixed(2)}.png`), Buffer.from(r.url.split(',')[1], 'base64')); console.log(`f ${t} ${r.ms.toFixed(0)} ms`); }
await b.close();
