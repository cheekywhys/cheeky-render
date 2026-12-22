import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const pp = createRequire(resolve('package.json'))('puppeteer-core');
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/maze_probe.html')).href); await p.waitForFunction('window.ready');
let bad = 0, n = 0; for (const [a, z] of [[0.15, 3.0], [5.6, 8.2]]) for (let t = a; t <= z; t += 0.1) { const r = await p.evaluate(o => { const q = window.shot(o); return { faces: q.faces, text: q.text }; }, { t, w: 480 }); n++;
  for (const q of r.faces) for (const bx of r.text) if (q.x * 4 + q.r * 4 > bx.x0 && q.x * 4 - q.r * 4 < bx.x1 && q.y * 4 + q.r * 4 > bx.y0 && q.y * 4 - q.r * 4 < bx.y1) { bad++; console.log(t.toFixed(2), q.id); } }
console.log('text-vs-face frames', n, 'hits', bad); await b.close();
