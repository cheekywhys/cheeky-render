// tools/arena/battle_hero_try.mjs — quick look at single heroes (outfit + flag share), writes to out/long_arena_probe/_try
import puppeteer from 'puppeteer-core';
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('out/long_arena_probe/_try', { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto('file:///C:/Users/PC/Documents/ClaudeAnimationBase/tools/arena/battle_probe.html'); await p.waitForFunction('window.ready', { timeout: 120000 });
for (const id of ['JP', 'AU']) { const r = await p.evaluate(id => window.heroShot(id, 4, 960), id); console.log(id, JSON.stringify(r.share)); writeFileSync(`out/long_arena_probe/_try/h_${id}.png`, Buffer.from(r.url.split(',')[1], 'base64')); }
await b.close();
