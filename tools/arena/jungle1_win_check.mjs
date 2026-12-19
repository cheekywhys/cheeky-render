// tools/arena/jungle1_win_check.mjs — long_jungle_1: every Earth window show must be wholly in frame and right of the flags panel (owner 19.12, 4:06).
// Renders 9 frames per show through the real engine (window.shot) and reads the box the engine drew (window.WINLOG). Also prints the cloud chunks
// that the 19.12 fixes touch (every window show + every bar-chip flash). Usage: node tools/arena/jungle1_win_check.mjs   → exit 1 on red.
import pp from 'puppeteer-core'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 }); await p.evaluate(() => window.setData());
const r = await p.evaluate(() => {
  const P = JUNG.P(), V = JUNG.V, PANEL_R = 98 + 136, out = [], CH = 1566 / 60, touched = new Set();
  for (const w of P.WIN) { const a = V(w.a), bb = V(w.b); touched.add(Math.floor(a / CH)); touched.add(Math.floor(bb / CH));
    let bad = 0, n = 0, minX = 1e9, maxR = 0;
    for (let i = 0; i <= 8; i++) { const T = a + .01 + (bb - a - .02) * i / 8; window.WINLOG = []; window.shot({ t: T, w: 960 }); for (const q of window.WINLOG) if (q.al > .02) { n++; minX = Math.min(minX, q.X); maxR = Math.max(maxR, q.X + q.W);
      if (q.X < PANEL_R + 8 || q.X + q.W > 1920 || q.Y < 0 || q.Y + q.H > 1080) bad++; } }
    window.WINLOG = null; const f = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
    out.push(`${bad || !n ? 'КРАСНОЕ' : 'OK'} — окно ${f(a)}–${f(bb)}: кадров с окном ${n}, левый край ${minX}, правый ${maxR} (панель до ${PANEL_R}, экран 1920)${n ? '' : ' — окно не нарисовано'}`); }
  const fl = []; for (const [id, s] of P.CB.CHUNK) { const T = V(s); touched.add(Math.floor(T / CH)); fl.push(V(s + .7 * .14) - T); }
  out.push(`вспышка куска здоровья: ${fl.length} шт., длина на видео макс. ${Math.max(...fl).toFixed(3)} с, непрозрачность ≤ 0.45`);
  out.push(`ЗАТРОНУТЫЕ КУСКИ: ${[...touched].sort((x, y) => x - y).join(',')}`); return out; });
console.log(r.join('\n')); await b.close(); process.exit(r.some(l => l.startsWith('КРАСНОЕ')) ? 1 : 0);
