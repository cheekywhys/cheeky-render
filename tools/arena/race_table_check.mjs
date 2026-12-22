// tools/arena/race_table_check.mjs — the table of places never overlaps (long_race fix1): every frame at 60 fps, every pair of row boxes must not intersect.
//   node tools/arena/race_table_check.mjs   → overlaps (must be 0), the moves (queue), the longest lag of the shown order behind the true order.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve((process.argv.includes('--full') ? 'tools/arena/race_full.html' : 'tools/arena/race_probe.html'))).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const R = await p.evaluate(() => { const M = RMODEL, END = M.T.END, out = { frames: 0, overl: [], lag: 0, lagAt: 0, moves: RACE.TQ.A.map(a => [+a.t0.toFixed(2), a.e, a.from + 1, a.to + 1]) };
  let behind = null;
  for (let f = 0; f <= END * 60; f++) { const t = f / 60, rs = RACE.tableRects(t); out.frames++;
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const A = rs[i], B = rs[j];
      if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) out.overl.push(`${t.toFixed(3)} ${A.id}/${B.id}`); }
    const shown = rs.slice().sort((a, b) => a.y - b.y).map(r => r.id).join(), tru = M.order(t).join();
    if (shown !== tru) { if (behind === null) behind = t; const lag = t - behind; if (lag > out.lag) { out.lag = lag; out.lagAt = behind; } } else behind = null; }
  return out; });
await b.close();
console.log(`frames checked: ${R.frames} (60 fps, 0–END)`);
console.log(`moves (${R.moves.length}): ` + R.moves.map(([t, e, a, z]) => `${t} ${e} ${a}→${z}`).join('; '));
console.log(`longest time the shown order differs from the true one: ${R.lag.toFixed(2)} s (from ${R.lagAt.toFixed(2)})`);
console.log(R.overl.length ? `КРАСНОЕ — ${R.overl.length} кадров с наложением строк: ${R.overl.slice(0, 12).join(', ')}` : 'OK — ни одного кадра с наложением строк');
if (R.overl.length) process.exitCode = 1;
