// tools/arena/maze_sim_dump.mjs — runs tools/arena/maze_model.js in Node (no browser) and prints the maze, the key cells and the event log.
//   node tools/arena/maze_sim_dump.mjs [--json out/long_maze_probe/positions.json]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import vm from 'node:vm';
const ctx = { window: {}, console, Math, Float32Array, Uint8Array, Int8Array, Map, Set, Array, Object, JSON };
vm.createContext(ctx); vm.runInContext(readFileSync('tools/arena/maze_model.js', 'utf8'), ctx);
const M = ctx.window.MZM;
// ASCII of the maze
const rows = []; for (let b = 0; b < M.FH; b++) { let s = ''; for (let a = 0; a < M.FW; a++) { const d = M.doorAtTile(a, b); s += d ? d.col[0].toUpperCase() : M.hedge(a, b) ? '#' : ' '; } rows.push(s); }
const put = (c, ch) => { const r = rows[2 * c[1] + 1].split(''); r[2 * c[0] + 1] = ch; rows[2 * c[1] + 1] = r.join(''); };
for (const [col, c] of Object.entries(M.KEYCELL)) put(c, col[0]); put(M.SPIKE.cell, 'X');
console.log(rows.join('\n'));
console.log('keys', JSON.stringify(M.KEYCELL), 'spike', JSON.stringify(M.SPIKE.cell), 'spots', JSON.stringify(M.SPOTS), 'amb', JSON.stringify(M.info.amb && { t: M.info.amb.t, cell: M.info.amb.cell, side: M.info.amb.sideCell }));
for (const e of M.SIM.EV) console.log(e.t.toFixed(2).padStart(6), e.type.padEnd(9), e.who, e.on || e.key || e.door || e.by || '');
const i = process.argv.indexOf('--json'); if (i > 0) { mkdirSync(dirname(process.argv[i + 1]), { recursive: true }); writeFileSync(process.argv[i + 1], JSON.stringify(M.exportJSON(1))); console.log('→', process.argv[i + 1]); }
if (process.env.TRACE) for (const id of process.env.TRACE.split(',')) { const o = []; for (let t = +(process.env.TA || 0); t <= +(process.env.TB || 45); t += +(process.env.TS || 1)) { const b = M.ball(id, t), c = M.cellOf(b.x, b.y); o.push(`${t.toFixed(1)}:${c}${b.mode[0]}${b.act.slice(0, 3)}${b.keys.map(k => k[0]).join('')}`); } console.log(id, o.join(' ')); }
