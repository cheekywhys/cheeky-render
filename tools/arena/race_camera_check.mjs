// tools/arena/race_camera_check.mjs — long_race_1 (race_full.html): the COMPOSITION of the stages (task long_race_fix3 p.3, «как в Лондоне»):
//   every 0.1 s from the Sahara to the podium (the podium and the photo freeze excluded):
//   (1) GROUP: on shots with ≥ 2 cars in the frame, the box of the visible cars (from their faces: x ± 2.4 r, y − 1.3 r … y + 3.2 r) must fill ≥ 40 %
//       of the frame by its larger side (width share of 1920 or height share of 1080);
//   (2) NO EMPTY BOTTOM: the near kerb of the road (world y 1035) must be on screen no higher than 80 % of the frame height (≤ 20 % below it).
//       set pieces the scene reports in window.RACE_PROPS (the Vegas slot machine) count as part of the subject box;
//   node tools/arena/race_camera_check.mjs [t0] [t1]   → prints the stretches under the limits; exit 1 if any ≥ 0.5 s.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/race_full.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const [a0, a1] = [+(process.argv[2] || 0), +(process.argv[3] || 0)];
const R = await p.evaluate((a0, a1) => { const S = RSTM.S, F = RSTM.EVA.CAN.FREEZE, out = []; const T0 = a0 || S.SAH, T1 = a1 || S.POD - .05;
  const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270; const c = cv.getContext('2d');
  for (let t = T0; t <= T1; t += .1) { if (t >= F[0] - .1 && t < S.POD) { if (t >= F[0] - .1 && t < F[1] + 2.5) continue; }
    window.RACE_FACES = []; window.RACE_PROPS = []; RACE.draw(c, t, 1); const props = window.RACE_PROPS.filter(q => q.x1 > 0 && q.x0 < 1920); window.RACE_PROPS = null; const fs = (window.RACE_FACES || []).filter(f => f.x > -f.r && f.x < 1920 + f.r && f.y > -f.r && f.y < 1080 + f.r && f.id.length === 2); window.RACE_FACES = null;
    const cam = RACE.camAt(t), kerb = 540 + (1035 - cam.y) * cam.z;
    let share = null; if (fs.length >= 2) { const x0 = Math.max(0, Math.min(...fs.map(f => f.x - 2.4 * f.r), ...props.map(q => q.x0))), x1 = Math.min(1920, Math.max(...fs.map(f => f.x + 2.4 * f.r), ...props.map(q => q.x1))),
      y0 = Math.max(0, Math.min(...fs.map(f => f.y - 1.3 * f.r), ...props.map(q => q.y0))), y1 = Math.min(1080, Math.max(...fs.map(f => f.y + 3.2 * f.r), ...props.map(q => q.y1))); share = Math.max((x1 - x0) / 1920, (y1 - y0) / 1080); }
    out.push({ t: +t.toFixed(2), n: fs.length, share, kerb: kerb / 1080, z: cam.z, free: !!cam.free }); }
  return out; }, a0, a1);
await b.close();
const runs = (bad) => { const r = []; for (const q of R) { if (!bad(q)) continue; const L = r[r.length - 1]; if (L && q.t - L[1] <= .15) L[1] = q.t; else r.push([q.t, q.t]); } return r.filter(([x, y]) => y - x >= .5); };
// fix4: a shot the scene marks free (cam.free: the owner-ordered canyon pull-back, «over a kilometre deep» — the drop under the road IS the subject) is skipped and listed
const freeRuns = runs(q => q.free); console.log(`free shots (not judged): ${freeRuns.length ? freeRuns.map(([x, y]) => `${x.toFixed(1)}–${y.toFixed(1)}`).join(', ') : 'нет'}`);
const g = R.filter(q => q.share !== null && !q.free), gLow = runs(q => !q.free && q.share !== null && q.share < .4), kLow = runs(q => !q.free && q.kerb < .8);
const med = g.map(q => q.share).sort((x, y) => x - y)[Math.floor(g.length / 2)];
console.log(`frames ${R.length}; group frames ${g.length}, under 40 %: ${g.filter(q => q.share < .4).length}; median group share ${med?.toFixed(2)}`);
console.log(`group < 40 % stretches ≥ 0.5 s: ${gLow.length ? gLow.map(([x, y]) => `${x.toFixed(1)}–${y.toFixed(1)}`).join(', ') : 'нет'}`);
console.log(`empty bottom (kerb above 80 %) stretches ≥ 0.5 s: ${kLow.length ? kLow.map(([x, y]) => `${x.toFixed(1)}–${y.toFixed(1)}`).join(', ') : 'нет'}`);
console.log(gLow.length || kLow.length ? 'КРАСНОЕ — компоновка' : 'OK — группа ≥ 40 % кадра, пустой полосы внизу нет');
if (gLow.length || kLow.length) process.exitCode = 1;
