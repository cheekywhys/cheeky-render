// tools/arena/maze_freeze.mjs — physics once (LONG_RULES §3): runs the maze simulation in Chrome (maze_probe.html?live) and freezes it
// → tools/arena/data/maze_sim.js (window.MAZE_SIM_DATA; the page and the cloud renderer read it, so every machine shows the same film)
// → out/long_maze_probe/positions.json (for trap_check.mjs / maze_rules_check.mjs) + prints the event log.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/maze_probe.html')).href + '?live'); await p.waitForFunction('window.ready', { timeout: 120000 });
const sim = await p.evaluate(() => MZM.dumpSim()), pos = await p.evaluate(() => JSON.stringify(MZM.exportJSON(1))), ev = await p.evaluate(() => MZM.SIM.EV);
mkdirSync('tools/arena/data', { recursive: true }); writeFileSync('tools/arena/data/maze_sim.js', `// frozen by tools/arena/maze_freeze.mjs — do not edit by hand\nwindow.MAZE_SIM_DATA = ${sim};\n`);
mkdirSync('out/long_maze_probe', { recursive: true }); writeFileSync('out/long_maze_probe/positions.json', pos);
for (const e of ev) console.log(e.t.toFixed(2).padStart(6), e.type.padEnd(9), e.who, e.on || e.key || e.door || e.by || '');
console.log('→ tools/arena/data/maze_sim.js', (sim.length / 1e6).toFixed(2), 'MB; → out/long_maze_probe/positions.json');
await b.close();
