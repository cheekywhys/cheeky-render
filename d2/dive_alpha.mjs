// d2/dive_alpha.mjs — draft2 p.2 check: on every dive frame (and the first 0.35 s of each reaction) every ball must be painted
// with globalAlpha 1 (no see-through copies). Also prints the general-plan timings (arrow end, slam, dive start).
//   node d2/dive_alpha.mjs [fps]
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const fps = +(process.argv[2] || 30);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage();
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('d2/movie.html')).href + '?w=270', { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 300000 });
const R = await p.evaluate(fps => {
  const rec = []; const o = LIFE.ball; LIFE.ball = (cx, bb) => { rec.push({ id: bb.id, a: cx.globalAlpha, r: bb.r }); return o(cx, bb); };
  const out = [], plans = [];
  for (const q of STORY2.P) {
    const dv0 = q.rev - q.DIVE, aw = q.arw || [.95, 1.55];
    plans.push({ pair: q.A + '-' + q.B, arrow: [+(q.s + aw[0]).toFixed(3), +(q.s + aw[1]).toFixed(3)], slam: +(q.s + q.slam).toFixed(3), diveStart: +dv0.toFixed(3), rev: q.rev,
      general: +(dv0 - (q.s + .9)).toFixed(3), numberVisible: +(dv0 - (q.s + q.slam)).toFixed(3), reaction: +(q.e - q.rev).toFixed(3), pairLen: +(q.e - q.s).toFixed(3) });
    for (let T = Math.ceil(dv0 * fps) / fps; T < q.rev + .35; T += 1 / fps) {
      rec.length = 0; const c = document.getElementById('out').getContext('2d'); STORY2.frame(c, T, 270 / 1080);
      const bad = rec.filter(x => x.a < .999 && x.r > 1.5); out.push({ T: +T.toFixed(3), balls: rec.length, translucent: bad.length, minA: bad.length ? Math.min(...bad.map(x => x.a)) : 1 });
    }
  }
  return { plans, frames: out.length, translucentFrames: out.filter(x => x.translucent).length, list: out.filter(x => x.translucent).slice(0, 20), DUR: STORY2.DUR };
}, fps);
console.log(JSON.stringify(R, null, 1));
await b.close();
