// tools/arena/maze1_sim.mjs — runs the long_maze_1 maze simulation in node (no browser): map, event log vs the script, timings.
//   node tools/arena/maze1_sim.mjs [map] [ev] [who=ID] [freeze]     map = ASCII map, ev = all events, freeze = write tools/arena/data/maze1_sim.js
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const A = process.argv.slice(2);
globalThis.window = globalThis;
const load = f => (0, eval)(readFileSync(f, 'utf8'));
if (!A.includes('noplans')) load('tools/arena/maze1_plans.js');
const t0 = Date.now(); load('tools/arena/maze1_model.js'); const M = window.MZM; const ms = Date.now() - t0;
const K = Object.fromEntries(Object.entries(M.KEYCELL).map(([c, v]) => [v.join(','), c[0].toUpperCase()]));
if (A.includes('map')) { const L = [];
  for (let j = 0; j < M.NR; j++) { let top = '', mid = '';
    for (let i = 0; i < M.NC; i++) { top += '+' + (j > 0 && M.isOpen([i, j], [i, j - 1]) ? '   ' : M.DOORS.find(d => d.side === 'N' && d.i === i && j === 0) ? ' D ' : '---');
      const c = i + ',' + j, tr = M.TRAPS.find(T => T.cell.join(',') === c), lab = tr ? tr.name[0].toUpperCase() + tr.name[1] : K[c] ? ' ' + K[c] : M.PLAT.some(p => p.join(',') === c) ? '::' : M.POCKET.has(c) ? ' .' : '  ';
      const F = M.FLOOD.get(c); mid += (i > 0 && M.isOpen([i, j], [i - 1, j]) ? ' ' : M.DOORS.find(d => d.side === 'W' && d.j === j && i === 0) ? 'D' : '|') + lab + (F ? String(Math.round(F.t0 / 10) % 10) : ' '); }
    L.push(top + '+'); L.push(mid + (M.DOORS.find(d => d.side === 'E' && d.j === j) ? 'D' : '|')); }
  L.push('+---'.repeat(M.NC) + '+'); console.log(L.join('\n')); }
const S = M.SIM; console.log(`sim ${ms} ms, frames ${M.N}`);
const fm = e => `${e.t.toFixed(2).padStart(7)} ${e.type.padEnd(11)} ${(e.who || '').padEnd(3)} ${Object.entries(e).filter(([k]) => !['t', 'type', 'who', 'x', 'y', 'ux', 'uy', 'power'].includes(k)).map(([k, v]) => `${k}=${Array.isArray(v) ? v.join('+') : v}`).join(' ')}`;
const who = (A.find(a => a.startsWith('who=')) || '').slice(4);
const MAIN = new Set(['pick', 'hit', 'door', 'exit', 'death', 'key used', 'artifact', 'stab', 'snatch', 'block', 'bolas', 'toss', 'raft', 'trap armed', 'trap fires', 'yield', 'dodge', 'junk', 'build', 'tag']);
for (const e of S.EV) if ((A.includes('ev') || MAIN.has(e.type)) && (!who || e.who === who || e.on === who)) console.log(fm(e));
if (who) { for (let t = 0; t <= M.TEND; t += 2) { const b = M.ball(who, t); console.log(`${who} ${t.toFixed(0).padStart(4)} ${M.cellOf(b.x, b.y).join(',').padEnd(6)} ${b.mode} ${b.act} ${b.keys.join('+')}`); } }
if (A.includes('freeze')) { writeFileSync('tools/arena/data/maze1_sim.js', 'window.MAZE_SIM_DATA = ' + M.dumpSim() + ';\n'); mkdirSync('out/long_maze_1', { recursive: true }); writeFileSync('out/long_maze_1/positions.json', JSON.stringify(M.exportJSON(1))); console.log('frozen → tools/arena/data/maze1_sim.js + out/long_maze_1/positions.json'); }
