// tools/arena/jungle_positions.mjs — dumps the probe's positions (every frame: the gas circle, each hero's place, HP, out) from the page
// → tools/arena/data/jungle_positions.json (for tools/arena/jungle_gas_check.mjs and as SQUID_POS of the renderer). node tools/arena/jungle_positions.mjs [fps]
import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs';
const fps = +(process.argv[2] || 30), b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => { if (/FAIL/.test(m.text())) console.log(m.text()); });
await p.goto(pathToFileURL(resolve('tools/arena/jungle.html')).href); await p.waitForFunction('window.ready', { timeout: 300000 });
const P = await p.evaluate(f => JUNG.positions(f), fps); P.dur = P.len; P.lines = await p.evaluate('JUNG.LINES'); await b.close();
writeFileSync('tools/arena/data/jungle_positions.json', JSON.stringify(P)); console.log(`positions: ${P.frames.length} frames @${fps}, len ${P.len}`);