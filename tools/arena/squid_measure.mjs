// tools/arena/squid_measure.mjs — long_squid_probe_fix1 measures (stills only, no video):
//   node tools/arena/squid_measure.mjs [positions.json]
// 1) falls of the normal shots: the tilt of the ball from the start to the end of the fall (SQUID.deathPose), must be ≥ 1.2 s;
// 2) the fire round BY PIXELS: a fixed close camera on Mexico, 30 fps: flame pixels (bright orange-yellow) → burning time (≥ 0.8 s);
//    the height of the dark/coloured ball silhouette above the ash line → crumbling time (from 95 % of the height down to the pile, ≥ 1.0 s);
//    the pile width / ball diameter (≈ 0.7) and the smoke still there 1.5 s after the crumble;
// 3) the guards in the wide/field shots: the share of each guard (body box + rifle muzzle) inside the frame, every 0.1 s;
//    partly cut (2..70 %) = red (fully in or fully out is fine).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const pos = JSON.parse(readFileSync(process.argv[2] || 'out/long_squid_probe/positions.json', 'utf8'));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/squid_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
await p.evaluate(q => window.setData(q), pos);
let red = 0;
// ---- 1) falls
const falls = await p.evaluate(() => { const S = SQUID, out = [];
  for (const e of window.__shots || []) {}
  return out; });
const shots = pos.events.filter(e => e.type === 'shot');
const fr = await p.evaluate(ids => ids.map(e => { const rot = []; for (let u = 0; u <= 2.5; u += 1 / 60) rot.push(Math.abs(SQUID.deathPose(e.id, e.t + u).rot));
  const fin = rot[rot.length - 1], a = rot.findIndex(x => x > .03), z = rot.findIndex((x, i) => i > a && Math.abs(x - fin) < .02 * fin && rot.slice(i).every(y => Math.abs(y - fin) < .02 * fin));
  return { id: e.id, start: a / 60, end: z / 60, dur: (z - a) / 60 }; }), shots.filter(e => e.kind !== 'fire'));
for (const f of fr) { const ok = f.dur >= 1.2; if (!ok) red++; console.log(`  падение ${f.id}: ${f.start.toFixed(2)} → ${f.end.toFixed(2)} с после выстрела = ${f.dur.toFixed(2)} с ${ok ? 'OK' : 'КРАСНОЕ (< 1,2)'}`); }
// ---- 2) the fire round by pixels
const mx = shots.find(e => e.kind === 'fire');
const fire = await p.evaluate(async (e) => {
  window.NO_OVERLAY = true; const z = 4, W = 960; window.CAM_FIX = { x: e.x, y: e.y, z };
  const cv = document.getElementById('out'), c = cv.getContext('2d'), rows = [];
  const hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(e.x, hw), 1920 - hw), cy = Math.min(Math.max(e.y, hh), 1080 - hh), k = W / 1920;
  const sx = (wx) => (960 + (wx - cx) * z) * k, sy = (wy) => (540 + (wy - cy) * z) * k, R = pos_r => pos_r * z * k;
  for (let u = -.1; u <= 3.6; u += 1 / 20) {
    const r = R(30), x0 = Math.round(sx(e.x) - 2.2 * r), y0 = Math.round(sy(e.y) - 3.2 * r), w = Math.round(4.4 * r), h = Math.round(4.4 * r);
    // smoke = the pixels that change when only the smoke is switched off
    window.NO_SMOKE = true; window.shot({ t: e.t + u, w: W }); const d0 = c.getImageData(x0, y0, w, h).data; window.NO_SMOKE = false;
    window.NO_FLAMES = true; window.shot({ t: e.t + u, w: W }); const d1 = c.getImageData(x0, y0, w, h).data; window.NO_FLAMES = false;   // flames = what changes without them
    window.shot({ t: e.t + u, w: W });
    const d = c.getImageData(x0, y0, w, h).data, gl = sy(e.y + 30) - y0 - .75 * r; let flame = 0, smoke = 0;   /* flames counted above the pile (its embers are not the fire) */ const col = new Array(h).fill(0), wid = new Array(h).fill(0);
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d0[i]) + Math.abs(d[i + 1] - d0[i + 1]) + Math.abs(d[i + 2] - d0[i + 2]) > 18) smoke++;
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const i = (yy * w + xx) * 4, R0 = d[i], G = d[i + 1], B = d[i + 2], lum = .3 * R0 + .59 * G + .11 * B;
      if (Math.abs(R0 - d1[i]) + Math.abs(G - d1[i + 1]) + Math.abs(B - d1[i + 2]) > 40) flame++;
      // the ball / ash silhouette: anything clearly NOT sand (sand ≈ (230,170,90)): dark, grey, green, white
      const sand = R0 > 170 && G > 110 && G < 215 && B < 150 && R0 - B > 60;
      if (!sand && Math.abs(xx - w / 2) < r * .45) col[yy]++;
      if (!sand) wid[yy]++; }
    // silhouette top: first row (from the top) where ≥ 30 % of the central strip is not sand, below the smoke zone
    const strip = r * .9; let top = h; for (let yy = Math.round(h * .25); yy < h; yy++) if (col[yy] > strip * .3) { top = yy; break; }
    const ground = sy(e.y + 30) - y0;   // the ball's ground line in the crop
    rows.push({ u: +u.toFixed(3), flame: flame / (w * h), height: Math.max(0, ground - top) / (2 * r), smoke: smoke / (w * h) });
  }
  window.CAM_FIX = null; window.NO_OVERLAY = false; return rows; }, mx);
if (process.env.DUMP) console.log(fire.filter((q, j) => j % 3 === 0).map(q => `:${(q.flame * 1000).toFixed(1)}/${q.height.toFixed(2)}`).join(' '));
const base = Math.max(...fire.filter(q => q.u < 0).map(q => q.flame)), burnOn = fire.filter(q => q.flame > base + .02).map(q => q.u), burn = burnOn.length ? [Math.min(...burnOn), Math.max(...burnOn)] : [0, 0];
const h0 = fire.find(q => q.u >= .2).height, hA = fire.find(q => q.u > .3 && q.height < .95 * h0), last = fire[fire.length - 1].height, hZ = fire.find(q => q.u > (hA ? hA.u : 0) && q.height <= last + .03);
const crumble = hA && hZ ? [hA.u, hZ.u] : [0, 0];
const smokeAt = fire.filter(q => q.u > crumble[1] + .1 && q.smoke > .002).map(q => q.u), smokeDur = smokeAt.length ? Math.max(...smokeAt) - crumble[1] : 0;
const okB = burn[1] - burn[0] >= .8, okC = crumble[1] - crumble[0] >= 1.0, okS = smokeDur >= 1.5 - 1e-6 || fire[fire.length - 1].u - crumble[1] < 1.5;
console.log(`  огонь MX (пиксели, шаг 0,05 с): пламя ${burn[0].toFixed(2)} → ${burn[1].toFixed(2)} с = ${(burn[1] - burn[0]).toFixed(2)} с ${okB ? 'OK' : 'КРАСНОЕ (< 0,8)'}`);
console.log(`  осыпание: высота силуэта ${h0.toFixed(2)} D → ${last.toFixed(2)} D (кучка), ${crumble[0].toFixed(2)} → ${crumble[1].toFixed(2)} с = ${(crumble[1] - crumble[0]).toFixed(2)} с ${okC ? 'OK' : 'КРАСНОЕ (< 1,0)'}`);
console.log(`  дымок после осыпания: ≥ ${smokeDur.toFixed(2)} с (до конца замера) ${okS ? 'OK' : 'КРАСНОЕ (< 1,5)'}`);
if (!okB) red++; if (!okC) red++; if (!okS) red++;
// pile width: a still 3 s after, the non-sand run on the pile's middle row
const pile = await p.evaluate(e => { window.NO_OVERLAY = true; const z = 6, W = 1920; window.CAM_FIX = { x: e.x, y: e.y + 20, z }; window.shot({ t: e.t + 3.2, w: W });
  const c = document.getElementById('out').getContext('2d'), hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(e.x, hw), 1920 - hw), cy = Math.min(Math.max(e.y + 20, hh), 1080 - hh);
  const gx = 960 + (e.x - cx) * z, gy = 540 + (e.y + 30 * .98 - cy) * z; let best = 0;
  for (let dy = 4; dy < 30 * .5 * z; dy += 2) { const y = Math.round(gy - dy), d = c.getImageData(0, y, 1920, 1).data; let a = Math.round(gx), b2 = Math.round(gx);
    const ns = x => { const i = x * 4, R0 = d[i], G = d[i + 1], B = d[i + 2]; return !(R0 > 170 && G > 110 && G < 215 && B < 150 && R0 - B > 60); };
    if (!ns(a)) continue; while (a > 0 && ns(a - 1)) a--; while (b2 < 1919 && ns(b2 + 1)) b2++; best = Math.max(best, (b2 - a) / z); if (dy > 12) break; }
  window.CAM_FIX = null; window.NO_OVERLAY = false; return best; }, mx);
console.log(`  кучка пепла: ширина ${pile.toFixed(0)} px = ${(pile / 60).toFixed(2)} диаметра шарика (цель ≈0,7; с кроссовками по бокам)`);
// ---- 3) guards in the field shots
const G = await p.evaluate(() => { const S = SQUID, res = [[], [], [], []], c2 = document.createElement('canvas').getContext('2d');
  for (let v = 0; v <= 45; v += .1) { if (v >= S.CLOSE0 && v < S.SCOPE1) continue; const k = S.camField(v), z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(k.x, hw), 1920 - hw), cy = Math.min(Math.max(k.y, hh), 1080 - hh);
    const V = [cx - hw, cy - hh, cx + hw, cy + hh], gs = S.guardsState(v);
    gs.forEach((g, i) => { const m = SQA.guard(c2, g.x, g.y, 28, { sym: g.sym, aim: g.a, recoil: g.rec, t: v }); const B = [Math.min(g.x - 30, m[0]), Math.min(g.y - 58, m[1]), Math.max(g.x + 30, m[0]), Math.max(g.y + 4, m[1])];
      const ix = Math.max(0, Math.min(B[2], V[2]) - Math.max(B[0], V[0])), iy = Math.max(0, Math.min(B[3], V[3]) - Math.max(B[1], V[1])); res[i].push([+v.toFixed(1), ix * iy / ((B[2] - B[0]) * (B[3] - B[1]))]); }); }
  return res; });
// a guard passing the frame edge during a camera move (≤ 0.6 s) is normal; partly cut for longer (a hold) = red
G.forEach((L, i) => { const runs = []; let a = null; L.forEach((q, j) => { const pc = q[1] > .02 && q[1] < .7; if (pc && a == null) a = j; if ((!pc || j === L.length - 1) && a != null) { runs.push([L[a][0], L[pc ? j : j - 1][0]]); a = null; } });
  const long = runs.filter(([x, y]) => y - x > .6 - 1e-6);
  console.log(`  охранник вышки ${i + 1} (${pos.towers[i].sym}): в общем плане ${(L[0][1] * 100).toFixed(0)} %; проход края кадра в движении камеры ${runs.length - long.length}×; срезан дольше 0,6 с: ${long.length ? long.map(([x, y]) => `${x}–${y} с`).join(', ') + ' КРАСНОЕ' : 'нет — OK'}`);
  if (long.length) red++; });
await b.close();
console.log(`SQUID_MEASURE: ${red ? 'КРАСНОЕ — ' + red : 'OK'}`);
process.exit(red ? 1 : 0);
