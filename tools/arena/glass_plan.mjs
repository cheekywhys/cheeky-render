// tools/arena/glass_plan.mjs — long_squid_g3: picks the random game for the glass bridge and checks its honesty.
//   node tools/arena/glass_plan.mjs          → searches seeds 1…, the FIRST seed whose random game gives the task's story (GLM.storyOk) is written
//                                              into tools/arena/glass_model.js (const SEED) and the game is printed
//   node tools/arena/glass_plan.mjs --check  → only the honesty check of the current SEED (exit 1 on red)
// Honesty (the task, like squid_red_check): the layout and every choice come from the PRNG only; a fragile pane always breaks, a tempered one
// always holds; a known row is never missed (every move of the players behind lands on the safe pane of a known row).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const FILE = 'tools/arena/glass_model.js';
require('./glass_model.js'); let M = globalThis.GLM;
if (!process.argv.includes('--check')) {
  let seed = 0, tried = 0; for (let s = 1; s < 5e6; s++) { tried++; if (M.storyOk(M.game(s))) { seed = s; break; } }
  if (!seed) { console.log('no seed found'); process.exit(1); }
  writeFileSync(FILE, readFileSync(FILE, 'utf8').replace(/const SEED = \d+;/, `const SEED = ${seed};`));
  console.log(`seed ${seed} (tried ${tried})`);
  delete require.cache[require.resolve('./glass_model.js')]; require('./glass_model.js'); M = globalThis.GLM;
}
let red = 0; const bad = s => { red++; console.log('  КРАСНОЕ:', s); };
// 1) the game re-simulated from the PRNG = the game in the model
const g = M.game(M.SEED);
if (JSON.stringify(g.att.map(a => [a.who, a.row, a.lane, a.ok])) !== JSON.stringify(M.ATT.map(a => [a.who, a.row, a.lane, a.ok]))) bad('the attempts differ from the PRNG');
if (!M.storyOk(g)) bad('the seed does not give the story');
// 2) every attempt: holds ⇔ the chosen pane is the safe one
for (const a of M.ATT) if (a.ok !== (a.lane === M.SAFE[a.row])) bad(`${a.who} row ${a.row + 1}: holds=${a.ok} but safe lane is ${M.SAFE[a.row]}`);
// 3) every player at every frame (30 fps): standing on a pane = a pane of a known row that is the safe one, or the leader on his chosen pane
//    (then: fragile → must be cracking/broken within 1 s); never standing on a broken pane
const known = v => { let k = -1; for (const a of M.ATT) if (v >= a.tl) k = Math.max(k, a.row); return k; };
let frames = 0;
for (let f = 0; f <= M.DUR * 30; f++) { const v = f / 30, P = M.panes(v);
  for (const id of M.IDS) { const s = M.state(id, v); if (!/idle|lead|land|crack|push|cheer/.test(s.mode)) continue;
    const [x, y] = s.feet; if (x < M.xL(y) + 4 || x > M.xR(y) - 4) continue;   // on a ledge
    const r = Math.round((x - M.xL(y)) / ((M.xR(y) - M.xL(y)) / M.ROWS) - .5), lane = Math.abs(y - M.LANE_Y[0]) < Math.abs(y - M.LANE_Y[1]) ? 0 : 1; frames++;
    if (P[r][lane].st === 'broken') bad(`${v.toFixed(2)} ${id} stands on a broken pane (row ${r + 1})`);
    if (lane !== M.SAFE[r] && !(s.att && s.att.row === r && !s.att.ok)) bad(`${v.toFixed(2)} ${id} on the fragile pane of row ${r + 1} and it does not break`);
    if (lane === M.SAFE[r] && r > known(v) && !(s.att && s.att.row === r)) bad(`${v.toFixed(2)} ${id} on row ${r + 1} before it is known`); } }
console.log(`order: ${M.ORDER.map((id, i) => `${i + 1}.${id}`).join(' ')}`);
console.log(`layout (safe pane per row, F = far, N = near): ${M.SAFE.map(s => s ? 'N' : 'F').join('')}`);
for (const a of M.ATT) console.log(`  ${a.t0.toFixed(1).padStart(6)} s  ${String(a.n + 1).padStart(2)}. ${a.who}  row ${String(a.row + 1).padStart(2)} ${a.lane ? 'near' : 'far '}  ${a.ok ? 'HOLDS     ' : 'BREAKS    '} ${a.kind.padEnd(7)} jump ${a.tj.toFixed(2)}${a.ok ? '' : `  crack ${a.tc.toFixed(2)}  fall ${a.ts.toFixed(2)}`}`);
console.log(`push: ${M.PUSH ? `${M.PUSH.pusher} shoves ${M.PUSH.who} at ${M.PUSH.tShove.toFixed(1)} s` : '—'};  rush: ${M.RUSH ? `${M.RUSH.who} at ${M.RUSH.tj.toFixed(1)} s (timer ${Math.ceil(M.timerLeft(M.RUSH.tj))} s left)` : '—'}`);
console.log(`the last two step onto the right ledge at ${M.FIN.t.toFixed(1)}–${M.T_FINISH.toFixed(1)} s; wide shots: ${M.WIDE.map(w => w.map(x => x.toFixed(1)).join('–')).join(', ')}`);
console.log(`ЧЕСТНОСТЬ: ${red ? `КРАСНОЕ — ${red}` : 'OK'} (${frames} player-frames on panes checked)`);
process.exit(red ? 1 : 0);
