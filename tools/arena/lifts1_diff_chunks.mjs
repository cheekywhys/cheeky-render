// tools/arena/lifts1_diff_chunks.mjs — long_lifts_1: which cloud chunks of the final does a code fix touch? Draws the same frames with the code that
// rendered the final (out/cloud_repo = what was pushed; OLD_CODE=<dir> for a copy with the fonts) and with the current code, compares the pixels
// (960 px wide), lists the touched chunks.
//   node tools/arena/lifts1_diff_chunks.mjs [--chunks 24] [--step 0.25]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : d; };
const K = arg('--chunks', 24), STEP = arg('--step', .25), FPS = 60;
const all = Object.fromEntries(['volcano', 'jungle', 'ice', 'space'].map(w => [w, JSON.parse(readFileSync(`out/long_lifts_1/physics_${w}/positions.json`, 'utf8'))]));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const open = async root => { const p = await b.newPage(); await p.goto(pathToFileURL(resolve(root, 'tools/arena/lifts_1.html')).href); await p.waitForFunction('window.ready', { timeout: 120000 }); const end = await p.evaluate(q => window.setData(q), all); return [p, end]; };
const [A, END] = await open(process.env.OLD_CODE || 'out/cloud_repo'), [B] = await open('.');
const frames = Math.round(END * FPS), per = Math.ceil(frames / K), hit = new Map();
for (let t = 0; t < END; t += STEP) { const T = Math.round(t * FPS) / FPS;
  const [x, y] = await Promise.all([A, B].map(p => p.evaluate(T => window.frame(T, 960), T)));
  if (x !== y) { const k = Math.floor(Math.round(T * FPS) / per); if (!hit.has(k)) hit.set(k, []); hit.get(k).push(T.toFixed(2)); } }
await b.close();
const ks = [...hit.keys()].sort((p, q) => p - q);
console.log(`${END.toFixed(2)} s, ${K} chunks of ${per} frames, sampled every ${STEP} s`);
console.log(`touched chunks: ${ks.length ? ks.join(',') : 'none'}`);
for (const k of ks) console.log(`  c${String(k).padStart(2, '0')} ${(k * per / FPS).toFixed(1)}–${(Math.min(frames, (k + 1) * per) / FPS).toFixed(1)} s: ${hit.get(k).length} differing samples, first ${hit.get(k).slice(0, 4).join(' ')}`);
