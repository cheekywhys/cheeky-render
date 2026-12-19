// tools/arena/jungle4_chute_check.mjs — long_jungle_1 stage 4 (owner 18.12): «КУПОЛА» of the air-drop, scene s 26.6–37, every 0.05 s:
//   1. two open canopies never overlap more than 20 % (of the smaller one's box);
//   2. between a canopy and its own ball nobody else (another ball inside the lines' column: |dx| < 0.9 r, between the canopy's bottom and the ball's top).
//   The canopy box is the ballChute geometry (jungle2_art.js): W = r·4.8·(.16+.84e), T = r·1.7·(.6+.4e), centre r·(1.1+3.3·(.55+.45e)) + T/2 above the ball top.
//   node tools/arena/jungle4_chute_check.mjs → «КУПОЛА: OK / КРАСНОЕ — …»   exit 1 = red
import { createRequire } from 'node:module'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const pp = createRequire(resolve('package.json'))('puppeteer-core'); const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const r = await p.evaluate(() => { const J = window.JUNG, ids = J.IDS, R = 55, bad = {}, col = {};
  for (let s = 26.6; s <= 37; s += .05) { const L = ids.map(id => [id, J.pos(id, s)]).filter(([, q]) => q.chute > 0 && !q.inPlane);
    const box = L.map(([id, q]) => { const e = 1 - (1 - Math.min(1, Math.max(0, (q.chute - .2) / .8))) ** 3, r = R * (q.sc || 1), W = r * 4.8 * (.16 + .84 * e), T = r * 1.7 * (.6 + .4 * e), by = q.y + 4 - (q.air || 0) - r, cy = by - r * 1.1 - r * 3.3 * (.55 + .45 * e) - T / 2;
      return { id, x: q.x, cy, W, T, by, r }; });
    for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) { const a = box[i], c = box[j]; const ix = Math.max(0, Math.min(a.x + a.W / 2, c.x + c.W / 2) - Math.max(a.x - a.W / 2, c.x - c.W / 2)), iy = Math.max(0, Math.min(a.cy + a.T / 2, c.cy + c.T / 2) - Math.max(a.cy - a.T / 2, c.cy - c.T / 2));
      const f = ix * iy / Math.min(a.W * a.T, c.W * c.T); if (f > .2) { const k = a.id + '-' + c.id; bad[k] = bad[k] || [s, s, 0]; bad[k][1] = s; bad[k][2] = Math.max(bad[k][2], f); } }
    for (const a of box) for (const c of box) if (a !== c && Math.abs(c.x - a.x) < a.r * .9 && c.by < a.by - a.r && c.by > a.cy + a.T / 2) { const k = c.id + ' под куполом ' + a.id; col[k] = col[k] || [s, s]; col[k][1] = s; } }
  return { bad: Object.entries(bad).map(([k, v]) => `${k} ${v[0].toFixed(1)}–${v[1].toFixed(1)} (до ${Math.round(v[2] * 100)} %)`), col: Object.entries(col).map(([k, v]) => `${k} ${v[0].toFixed(1)}–${v[1].toFixed(1)}`) }; });
await b.close();
const red = [...r.bad.map(x => 'перекрытие > 20 %: ' + x), ...r.col.map(x => 'чужой между куполом и шариком: ' + x)];
console.log(red.length ? `КУПОЛА: КРАСНОЕ — ${red.join('; ')}` : 'КУПОЛА: OK — перекрытие ≤ 20 %, между куполом и шариком никого');
process.exit(red.length ? 1 : 0);