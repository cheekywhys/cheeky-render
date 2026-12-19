// tools/arena/jungle1_ult_cam.mjs — long_jungle_1: the camera on each of the 14 ultimates (owner 17.12): at the moment the ult hits (the effect start + 0.4 s)
// the caster must be in the frame and ≥ 12 % of the frame height, the fight (the caster + the targets: their faces, the Guardian's body) ≥ 40 % of the frame
// (its larger side: width / 1920 or height / 1080). Table → out/long_jungle_1/ult_cam.txt; exit 1 on RED.   node tools/arena/jungle1_ult_cam.mjs
import puppeteer from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const rows = await p.evaluate(() => { const J = window.JUNG, P = J.P(), CB = P.CB, out = [];
  for (const U of CB.ULT) { const s = U.s + .4, T = J.V(s), r = window.shot({ t: T, w: 1920, noImg: 1 }), F = r.faces || [], tg = U.hits.map(h => h[0]);
    const me = F.find(f => f.id === U.a); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const add = (a, b2, c, d) => { x0 = Math.min(x0, a); x1 = Math.max(x1, b2); y0 = Math.min(y0, c); y1 = Math.max(y1, d); };
    for (const f of F) if (f.id === U.a || tg.includes(f.id)) add(f.x - f.r, f.x + f.r, f.y - f.r, f.y + f.r);
    if (tg.includes('BOSS') && !P.SPLIT.some(q => s >= q.a && s < q.b)) { const cm = J.cam(T), g = P.GAT(s), sx = x => (x - cm.x) * cm.z + 960, sy = y => (y - cm.y) * cm.z + 540; add(sx(g.x - 190), sx(g.x + 190), sy(g.y - 430), sy(g.y)); }
    if (U.o && U.o.box) { const q = U.o.box(s), cm = J.cam(T), sx = x => (x - cm.x) * cm.z + 960, sy = y => (y - cm.y) * cm.z + 540; add(sx(q.x0), sx(q.x1), sy(q.y0), sy(q.y1)); }   // the ult's own creature / volcano belongs to the fight
    const sp = P.SPLIT.find(q => s >= q.a && s < q.b), side = sp ? (sp.R && sp.R.only && sp.R.only.includes(U.a) ? 1 : -1) : 0, cut = y => 960 + 60 - 120 * y / 1080;   // a split: the frame is the hero's half (cut ~±60 px)
    const cx0 = Math.max(side > 0 ? cut(me ? me.y : 540) : 0, x0), cx1 = Math.min(side < 0 ? cut(me ? me.y : 540) : 1920, x1), cy0 = Math.max(0, y0), cy1 = Math.min(1080, y1), FW = side ? 960 : 1920;
    out.push({ a: U.a, kind: U.kind, T, hero: me ? 2 * me.r / 1080 : 0, inFrame: !!me && me.y > 0 && me.y < 1080 && (side > 0 ? me.x - me.r * .5 > cut(me.y) && me.x < 1920 : side < 0 ? me.x + me.r * .5 < cut(me.y) && me.x > 0 : me.x > 0 && me.x < 1920), split: !!side, fight: x1 > x0 ? Math.max((cx1 - cx0) / FW, (cy1 - cy0) / 1080) : 0, seen: tg.filter(t => t === 'BOSS' || F.some(f => f.id === t)).length + '/' + tg.length }); }
  return out; });
await b.close();
const red = [], L = ['герой  ульта      время   герой%  схватка%  цели в кадре  итог'];
for (const r of rows) { const bad = []; if (!r.inFrame) bad.push('герой вне кадра'); if (r.hero < .12) bad.push('герой < 12 %'); if (r.fight < .4) bad.push('схватка < 40 %');
  const mm = `${Math.floor(r.T / 60)}:${(r.T % 60).toFixed(1).padStart(4, '0')}`; L.push(`${r.a.padEnd(5)}  ${r.kind.padEnd(9)}  ${mm}  ${(r.hero * 100).toFixed(1).padStart(5)}  ${(r.fight * 100).toFixed(0).padStart(7)}   ${r.seen.padStart(5)}        ${bad.length ? 'КРАСНОЕ: ' + bad.join(', ') : 'ok'}`);
  if (bad.length) red.push(`${r.a} ${mm}: ${bad.join(', ')}`); }
const txt = `КАМЕРА НА УЛЬТАХ: ${red.length ? 'КРАСНОЕ — ' + red.length : 'OK'}\n${L.join('\n')}\n* — деление экрана: кадр = половина героя (960 px), герой целиком по свою сторону линии деления\n`; writeFileSync('out/long_jungle_1/ult_cam.txt', txt); console.log(txt); process.exit(red.length ? 1 : 0);
