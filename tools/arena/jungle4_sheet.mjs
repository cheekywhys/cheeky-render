// tools/arena/jungle4_sheet.mjs — long_jungle_1 REWORK stage 4: a frame sheet of the full video (jungle1.html) between two times, page errors counted.
//   node tools/arena/jungle4_sheet.mjs <from s> <to s> <step s> <out.jpg> [cols=6] [w=640]   (video time T; labels m:ss.s)
import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs';
const pp = createRequire(resolve('package.json'))('puppeteer-core');
const [a = 0, z = 90, st = 3, out = 'out/long_jungle_1/rework/stage4_sheet.jpg', cols = 6, W = 640] = process.argv.slice(2).map((v, i) => i === 3 ? v : +v);
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); }); p.on('console', m => { if (m.type() === 'error') { errs++; console.log('[console]', m.text()); } });
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const Ts = []; for (let t = a; t <= z + 1e-6; t += st) Ts.push(+t.toFixed(3));
const urls = []; for (const T of Ts) urls.push((await p.evaluate((T, W) => window.shot({ t: T, w: W }).url, T, W)));
const sheet = await p.evaluate(async (urls, Ts, cols, W) => { const H = Math.round(W * 9 / 16), rows = Math.ceil(urls.length / cols), cv = document.createElement('canvas'); cv.width = cols * W; cv.height = rows * (H + 4); const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
  for (const [i, u] of urls.entries()) { const im = await new Promise(r => { const q = new Image(); q.onload = () => r(q); q.src = u; }), x = (i % cols) * W, y = Math.floor(i / cols) * (H + 4); g.drawImage(im, x, y, W, H);
    const T = Ts[i], lab = `${Math.floor(T / 60)}:${(T % 60).toFixed(1).padStart(4, '0')}`; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(x + 4, y + H - 34, 96, 30); g.fillStyle = '#FFE680'; g.font = 'bold 22px Arial'; g.fillText(lab, x + 10, y + H - 11); }
  return cv.toDataURL('image/jpeg', .85); }, urls, Ts, cols, W);
writeFileSync(out, Buffer.from(sheet.split(',')[1], 'base64')); console.log('frames', Ts.length, 'page errors', errs, '→', out); await b.close();
