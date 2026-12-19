// tools/arena/maze1_speaker_check.mjs — long_maze_1: is the speaker's face on screen at each line (start+0.3, mid)? video seconds via maze1_cuts.js
import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { readFileSync } from 'node:fs';
globalThis.window = globalThis; (0, eval)(readFileSync('tools/arena/maze1_cuts.js', 'utf8')); (0, eval)(readFileSync('tools/arena/data/maze1_speech.js', 'utf8')); const C = window.MAZE_CUTS, SP = window.MAZE_SPEECH;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const pm = await b.newPage(), pa = await b.newPage(); await pm.goto(pathToFileURL(resolve('tools/arena/maze1.html')).href); await pa.goto(pathToFileURL(resolve('tools/arena/arena1.html')).href);
await pm.waitForFunction('window.ready', { timeout: 120000 }); await pa.waitForFunction('window.ready', { timeout: 120000 });
const bad = []; for (const L of SP) { if (L.who === 'E') continue; for (const v of [L.start + .3, (L.start + L.end) / 2]) {
  const ids = v < C.SPLIT ? await pm.evaluate(v => window.shot({ v, w: 480 }).faces.map(f => f.id), v) : await pa.evaluate(t => window.shot({ t, w: 480 }).faces.map(f => f.id), v - C.SPLIT);
  if (!ids.includes(L.who)) { bad.push(`${v.toFixed(1)} ${L.id}`); break; } } }
console.log(`говорящий в кадре: ${bad.length ? 'КРАСНОЕ — ' + bad.join('; ') : 'OK'} (${SP.filter(L => L.who !== 'E').length} реплик героев)`); await b.close(); process.exit(bad.length ? 1 : 0);
