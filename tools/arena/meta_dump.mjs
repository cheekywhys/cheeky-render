// tools/arena/meta_dump.mjs — the scene's event list without rendering: node tools/arena/meta_dump.mjs <round.json>
// Loads the round page, feeds positions.json, writes (window.SCENE || SCN).meta() → <outDir>/meta.json (exits, stages, actions, clashes, near-misses, peeks).
// Used by the sound mixers (cue times = the same events the picture shows).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const cfg = JSON.parse(readFileSync(process.argv[2], 'utf8')), pos = JSON.parse(readFileSync(join(cfg.outDir, 'positions.json'), 'utf8'));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[page error]', e.message));
await p.goto(pathToFileURL(resolve(cfg.page || 'tools/arena/arena.html')).href); await p.waitForFunction('window.ready');
await p.evaluate((c, q) => window.setData(c, q), cfg, pos);
const M = await p.evaluate(() => JSON.parse(JSON.stringify((window.SCENE || window.SCN).meta())));
await b.close();
M.tiles = pos.tiles || null;
writeFileSync(join(cfg.outDir, 'meta.json'), JSON.stringify(M));
console.log(`${join(cfg.outDir, 'meta.json')}: ${M.actions.length} actions, ${(M.clashes || []).length} clashes, ${(M.nearMiss || []).length} near-misses, ${(M.peeks || []).length} peeks`);
