// tools/arena/race_stages_probe.mjs — long_race_1 tuning aid: the stage table (starts, lengths, lines), the order + offsets (x − V·u) at given times
//   node tools/arena/race_stages_probe.mjs [t ...]   (no t: the end of every stage + the line layout)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(readFileSync('tools/arena/race_model.js', 'utf8'));
vm.runInThisContext(readFileSync('tools/arena/race_stages_model.js', 'utf8'));
const M = globalThis.RMODEL, R = globalThis.RSTM;
const row = t => { const s = R.stageAt(t), u = s ? t - s.t0 : 0; return `${t.toFixed(2)} ${s ? s.world : 'LON'} u=${u.toFixed(2)}  ` + M.order(t).map(id => `${id} ${Math.round(M.xOf(id, t) - (s && s.world !== 'CAN' ? R.V * u : 0))}/${M.laneOf(id, t).toFixed(2)}`).join('  '); };
const ts = process.argv.slice(2).map(Number).filter(x => !isNaN(x));
if (ts.length) ts.forEach(t => console.log(row(t)));
else { for (const s of R.STAGES) console.log(`${s.world} ${s.t0.toFixed(2)}–${s.t1.toFixed(2)} (${s.len.toFixed(2)} s)`); console.log(`END ${R.S.END.toFixed(2)} = ${Math.floor(R.S.END / 60)}:${(R.S.END % 60).toFixed(1).padStart(4, '0')}`);
  for (const s of R.STAGES) console.log(row(s.t1 - .05));
  let prev = 64.0; for (const L of R.LINES) { const g = L.start - prev; console.log(`${L.start.toFixed(2)}–${L.end.toFixed(2)} ${g > 5 ? '!!' : '  '}gap ${g.toFixed(2)}  ${L.id}`); prev = L.end; } }
