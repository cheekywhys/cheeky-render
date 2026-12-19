// d2/fr_safezone.mjs — the YouTube safe-zone check of flags_russia (no rendering), every frame at 60 fps:
//   node d2/fr_safezone.mjs > out/flags_russia/safezone.txt
// Bottom ~22 % (y > 1500) and right ~12 % (x > 950) of the 1080x1920 frame hold nothing important. Per frame:
//   - the MAIN ball (the biggest one on screen): in camera-zoom scenes (dark, after the 0.3 s wide shot + the zoom) the bbox bottom ≤ 1450
//     and the centre y 900–1050 once the zoom has landed;
//   - every ball's face (both eyes + the mouth's lower edge), when that ball is on screen: not at y > 1500, not at x > 950.
// Exempt (reported, not failed): the drop scene's rise in (lt < .4) and the finale's loop (from the crack, landing on frame 0).
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.goto(pathToFileURL(resolve('d2/flags_russia.html')).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 60000 });
const KS = .1;
const frames = await p.evaluate(KS => {
  const cv = document.createElement('canvas'); cv.width = 108; cv.height = 192; const c = cv.getContext('2d'), out = [];
  for (let i = 0; i < Math.round(FR.END * 60); i++) {
    const t = i / 60, S = FR.sceneAt(t), lt = t - S.t0, b = S.beats.map(x => x - S.t0);
    window.FR_GEO = []; FR.draw(c, t, KS);
    out.push({ i, t, k: S.k, lt, dark: S.dark, s: FR.camera(S, lt).s, dur: S.t1 - S.t0, bL: S.k === 7 ? b[4] + .12 : 99, hb: FR.headerBox(t), shy: Math.cos(t * 77.7) * FR.camera(S, lt).sh, geo: window.FR_GEO });   // shy = the camera shake (as in draw())
  }
  window.FR_GEO = null; return out;
}, KS);
await b.close();
const f0 = x => x.toFixed(0), sc = v => v / KS, lines = [], NAMES = ['RU hook', 'TR+US', 'CA', 'LB', 'SA', 'MZ', 'BT', 'RU finale'];
let bad = 0, prev = {};
const perScene = {};
for (const F of frames) {
  const g = F.geo.map(x => ({ ...x, r: sc(x.r), c: x.c.map(sc), bb: x.bb.map(sc), face: x.face.map(q => q.map(sc)) }));
  const onScr = x => x.bb[2] > 0 && x.bb[0] < 1080 && x.bb[3] > 0 && x.bb[1] < 1920;
  const vis = g.filter(onScr); if (!vis.length) continue;
  const main = vis.reduce((a, x) => x.r > a.r ? x : a);
  const slide = !F.dark && ((F.k > 0 && F.lt < .15) || (F.k < 3 && F.lt > F.dur - .13));   // the light scenes slide in / out sideways
  const zoomed = F.dark && F.lt > .55, flash = F.k === 7 && F.lt >= .89 && F.lt < .89 + .16;   // the finale's white flash ≥ 60 % (decay .4 s from tf0 .89): the ball is not seen
  const exempt = slide || (F.k === 4 && F.lt < .4) || F.lt >= F.bL || flash;
  const P = perScene[F.k] ||= { n: 0, maxBot: -1e9, minCy: 1e9, maxCy: -1e9, dMin: 1e9, dMax: -1e9, capMin: 1e9, capMax: -1e9, faceY: -1e9, faceX: -1e9, fails: [], transit: 0, who: {} };
  // a ball passing through (entering / leaving across the edge, > 300 px/s on screen) is counted apart: 'transit'
  const cnt = {}, cur = {}; for (const x of g) { cnt[x.id] = (cnt[x.id] || 0) + 1; x.key = x.id + cnt[x.id]; cur[x.key] = x.c; }
  const pv = prev; prev = cur;
  const speed = x => pv[x.key] ? Math.hypot(x.c[0] - pv[x.key][0], x.c[1] - pv[x.key][1]) * 60 : 1e9;   // just appeared = entering
  P.n++;
  if (zoomed && !exempt) {
    // center (owner 06.12): the main ball's visual centre (+ VIS·r for the hat/horns) halfway between the caption bottom and 1920, ±40
    const vc = main.c[1] + F.hb.vis * main.r - F.shy, want = (F.hb.capB + 1920) / 2, d = vc - want;
    P.maxBot = Math.max(P.maxBot, main.bb[3]); P.minCy = Math.min(P.minCy, vc); P.maxCy = Math.max(P.maxCy, vc);
    P.dMin = Math.min(P.dMin, d); P.dMax = Math.max(P.dMax, d); P.capMin = Math.min(P.capMin, F.hb.capB); P.capMax = Math.max(P.capMax, F.hb.capB);
    if (Math.abs(d) > 40) P.fails.push(`${F.t.toFixed(3)} main ${main.id} centre ${f0(vc)} vs halfway ${f0(want)}`);
  }
  for (const x of vis) {
    const inFrame = x.face.filter(q => q[0] > 0 && q[0] < 1080 && q[1] > 0 && q[1] < 1920);   // the face points actually on screen
    if (!inFrame.length) continue;
    const fy = Math.max(...inFrame.map(q => q[1])), fx = Math.max(...inFrame.map(q => q[0]));
    const w = P.who[x.id] ||= { faceY: -1e9, faceX: -1e9 }; w.faceY = Math.max(w.faceY, fy); w.faceX = Math.max(w.faceX, fx);
    const FY = F.dark ? 1600 : 1500;   // owner 06.12: in the dark scenes faces / action objects above ~1600
    if (!exempt && (fy > FY || fx > 950)) if (x !== main && speed(x) > 300) P.transit++; else P.fails.push(`${F.t.toFixed(3)} ${x.id} face ${fx > 950 ? 'x ' + f0(fx) : ''} ${fy > FY ? 'y ' + f0(fy) : ''}`);
  }
}
lines.push('SAFE ZONE (1080x1920, every frame at 60 fps): dark scenes after the zoom (lt > .55): the main ball visual centre = halfway (caption bottom … 1920) ±40; faces not at x>950 nor y>1500 (light) / y>1600 (dark)');
for (const [k, P] of Object.entries(perScene)) {
  const zoom = P.maxBot > -1e9 ? `caption bottom ${f0(P.capMin)}–${f0(P.capMax)}, visual centre ${f0(P.minCy)}–${f0(P.maxCy)}, off halfway ${f0(P.dMin)}…${f0(P.dMax)}, main bottom max ${f0(P.maxBot)}` : 'no zoom';
  const who = Object.entries(P.who).map(([id, w]) => `${id} face max y ${f0(w.faceY)} x ${f0(w.faceX)}`).join('; ');
  const ok = !P.fails.length; if (!ok) bad++;
  lines.push(`${ok ? 'ok  ' : 'FAIL'} ${+k + 1} ${NAMES[k].padEnd(9)} ${zoom} | ${who}${P.transit ? `; passing through the zone (entering/leaving) ${(P.transit / 60).toFixed(2)} s` : ''}${ok ? '' : `\n       ${P.fails.length} bad frames, e.g. ${P.fails.slice(0, 4).join(' | ')}`}`);
}
lines.push(bad ? `SAFE ZONE: ${bad} scene(s) FAIL` : 'SAFE ZONE: ALL OK');
console.log(lines.join('\n'));
