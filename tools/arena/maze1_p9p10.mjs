// tools/arena/maze1_p9p10.mjs — long_maze_fix1: stop-list points 9 (ПАУЗЫ, game ≤ 8 s) and 10 (СОБЫТИЯ, gap ≤ 10 s, first ≤ 15 s) BEFORE a render,
// on the meta both pages give today (render_maze1.mjs --timeline-only with no frames), the same formulas as tools/stoplist_long.mjs.
//   node tools/arena/maze1_p9p10.mjs   (exit 1 = red)
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
globalThis.window = globalThis; (0, eval)(readFileSync('tools/arena/maze1_cuts.js', 'utf8')); const C = window.MAZE_CUTS;
const D = 'out/long_maze_1/_meta'; mkdirSync(D, { recursive: true });
const meta = (start, dir) => { const r = spawnSync(process.execPath, ['tools/arena/render_maze1.mjs', '--timeline-only', dir, '480', '30'], { encoding: 'utf8', env: { ...process.env, START_SECONDS: String(start), MAX_SECONDS: '0', TL_SPANS: '0-0' } });
  if (r.status) throw new Error(r.stdout + r.stderr); return JSON.parse(readFileSync(join(dir, 'timeline.json'), 'utf8')); };
const M = meta(0, join(D, 'maze')), A = meta(C.SPLIT, join(D, 'arena')), VEND = C.END;
const SP = M.speech, EV = [...M.events, ...A.events];
const sp = SP.slice().sort((a, b) => a.start - b.start), gaps = []; let p = 0;
for (const l of sp) { if (l.start > p) gaps.push([p, l.start]); p = Math.max(p, l.end); } gaps.push([p, VEND]);
const bad9 = gaps.filter(([a, b]) => b - a > 8 + 1e-9), mx9 = gaps.reduce((m, g) => g[1] - g[0] > m[1] - m[0] ? g : m, [0, 0]);
const ev = [...EV.map(e => e.t), ...SP.map(l => l.start)].sort((a, b) => a - b), g10 = []; for (let i = 1; i < ev.length; i++) g10.push([ev[i - 1], ev[i]]); g10.push([ev.at(-1), VEND]);
const bad10 = g10.filter(([a, b]) => b - a > 10 + 1e-9), mx10 = g10.reduce((m, g) => g[1] - g[0] > m[1] - m[0] ? g : m, [0, 0]);
const f = ([a, b]) => `${a.toFixed(1)}–${b.toFixed(1)} = ${(b - a).toFixed(1)} с`;
console.log(`длина ${VEND.toFixed(1)} с; реплик ${SP.length}, событий ${ev.length}`);
console.log(`9. ПАУЗЫ ${bad9.length ? 'КРАСНОЕ' : 'OK'} — самая длинная ${f(mx9)}${bad9.length ? '; где: ' + bad9.map(f).join('; ') : ''}`);
console.log(`10. СОБЫТИЯ ${bad10.length || ev[0] > 15 ? 'КРАСНОЕ' : 'OK'} — первое ${ev[0].toFixed(2)} с; самый долгий промежуток ${f(mx10)}${bad10.length ? '; где: ' + bad10.map(f).join('; ') : ''}`);
process.exit(bad9.length || bad10.length ? 1 : 0);
