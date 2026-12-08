// tools/arena/camera_check.mjs — how big the group is on screen: node tools/arena/camera_check.mjs <round.json> [--fps 30]
// For every frame: the bounding box of the balls still in play (not falling / popped) × camera zoom, as a share of the frame height.
// Counts the frames where it is under 40 %. Excluded: the round-change wide shots (tag 'wide' and the caption windows below),
// frames with < 2 balls in play (the victory: one ball cannot fill 40 %). Writes <outDir>/camera_check.json.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const a = process.argv.slice(2), fps = +(a[a.indexOf('--fps') + 1] || 30) || 30;
const cfg = JSON.parse(readFileSync(a[0], 'utf8')), pos = JSON.parse(readFileSync(join(cfg.outDir, 'positions.json'), 'utf8'));
const ROUND = [[206.2, 212.6], [331.0, 338.6], [428.2, 435.8], [492.6, 499.6]];   // round changes: the whole ring on purpose
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[page error]', e.message));
await p.goto(pathToFileURL(resolve(cfg.page || 'tools/arena/arena.html')).href); await p.waitForFunction('window.ready');
await p.evaluate((c, q) => window.setData(c, q), cfg, pos);
const R = await p.evaluate((dur, fps) => { const o = []; for (let i = 0; i < dur * fps; i++) o.push(window.SCENE.camDbg(i / fps)); return o; }, cfg.dur, fps);
await b.close();
const inRound = t => ROUND.some(([x, y]) => t >= x && t < y);
// main measure: the group's larger side on screen (height share of 1080 or width share of 1536) — the balls mostly lie in a row
// on the floor of the ring, so a group can fill the frame by width while its height is small; the strict height-only share is printed too
const cnt = R.filter(r => r.tag !== 'wide' && !inRound(r.t) && r.n >= 2), low = cnt.filter(r => Math.max(r.h, r.w) < .4), lowW = cnt.filter(r => r.h < .4);
const byTag = {}; for (const r of low) byTag[r.tag] = (byTag[r.tag] || 0) + 1;
// stretches under 40 % (merged, ≥ 0.5 s) to see where
const runs = []; for (const r of low) { const L = runs[runs.length - 1]; if (L && r.t - L[1] <= 1.5 / fps) L[1] = r.t; else runs.push([r.t, r.t]); }
const long = runs.filter(([x, y]) => y - x >= .5).map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)]);
const out = { fps, counted: cnt.length, under40: low.length, share: +(low.length / cnt.length * 100).toFixed(2), heightOnlyUnder40: lowW.length, heightOnlyShare: +(lowW.length / cnt.length * 100).toFixed(2), byTag, runs: long,
  medianSize: +cnt.map(r => Math.max(r.h, r.w)).sort((x, y) => x - y)[Math.floor(cnt.length / 2)].toFixed(3) };
writeFileSync(join(cfg.outDir, 'camera_check.json'), JSON.stringify(out, null, 1));
console.log(`group < 40 % of the frame (larger side): ${out.under40} / ${out.counted} frames = ${out.share} %; height only: ${out.heightOnlyShare} %; median ${out.medianSize}`);
console.log('by shot:', JSON.stringify(byTag)); console.log('stretches ≥ 0.5 s:', JSON.stringify(long));
