// tools/arena/arena1_sim.mjs — long_maze_1, the arena 4:30–10:50: runs the fight (battle_core + modules + arena1_plan.js) in node, no drawing.
//   node tools/arena/arena1_sim.mjs [all] [hp]     → errors, the main events (ult / artifact / egg / revive / ko / crit / stun / sheep / slam / beam / latch) in VIDEO time,
//   the KOs vs the task's times, hp of everyone every 10 s (hp).   Arena local time L = video − 270.
import { readFileSync, writeFileSync } from 'node:fs';
const A = process.argv.slice(2);
globalThis.window = globalThis;
const load = f => (0, eval)(readFileSync(f, 'utf8'));
globalThis.ART = { INK: '#1A1428' }; load('tools/arena/battle_art.js'); load('tools/arena/battle_core.js');
for (const m of ['w_staff', 'w_blaster', 'w_katana', 'w_gloves', 'w_hook', 'w_axe', 'w_bow', 'w_hammer', 'a_cloak', 'a_egg', 'a_sheep', 'a_egg_keep', 'arena_colosseum']) load(`tools/arena/battle_${m}.js`);
load('tools/arena/arena1_plan.js');
const P = window.ARENA1, t0 = Date.now();
const S = BCORE.run({ arena: 'colosseum', fighters: P.CAST, plan: P.PLAN, script: P.SCRIPT, T0: P.T0, T1: P.TEND });
const V0 = P.V0, vt = t => { const v = t + V0; return `${(v / 60 | 0)}:${(v % 60).toFixed(1).padStart(4, '0')}`; };
console.log(`sim ${Date.now() - t0} ms, frames ${S.frames.length}; errors ${S.errors.length}`); S.errors.forEach(e => console.log('  ERR', e));
const MAIN = new Set(['ult', 'artifact', 'egg', 'revive', 'ko', 'crit', 'stun', 'sheep', 'slam', 'beam', 'latch', 'throw', 'reveal']);
for (const e of S.log) if (A.includes('all') || MAIN.has(e.type)) console.log(`${e.t.toFixed(2).padStart(7)} ${vt(e.t).padStart(7)} ${e.type.padEnd(8)} ${Object.entries(e).filter(([k]) => !['t', 'type'].includes(k)).map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' ')}`);
const WANT = { EG: 375, US: 410, MX: 470, UA: 530, FR: 560, JP: 585 };
console.log('KO vs task (video s):'); for (const [id, w] of Object.entries(WANT)) { const k = S.log.find(e => e.type === 'ko' && e.who === id); console.log(`  ${id} want ${w} got ${k ? (k.t + V0).toFixed(1) + ' (' + ((k.t + V0) - w >= 0 ? '+' : '') + ((k.t + V0) - w).toFixed(1) + ')' : '—'} by ${k ? k.by + '/' + k.mod : ''}`); }
const egg = S.log.find(e => e.type === 'egg'), rv = S.log.find(e => e.type === 'revive'), kr = S.log.find(e => e.type === 'ko' && e.who === 'AU'); console.log(`  AU egg ${egg ? (egg.t + V0).toFixed(1) : '—'} revive ${rv ? (rv.t + V0).toFixed(1) : '—'} (want 510), AU KO ${kr ? (kr.t + V0).toFixed(1) + ' by ' + kr.by : '—'} (final, want ~625)`);
const alive = S.ids.filter(id => S.F[id].alive); console.log('  alive at the end:', alive.join(', '), alive.map(id => S.F[id].hp).join(', '));
if (A.includes('hp')) { const VW = BCORE.view(S); for (let t = 0; t <= P.TEND; t += 10) console.log(`${vt(t)} ` + S.ids.map(id => `${id} ${VW.at(id, t).hp}`).join('  ')); }
if (A.includes('dmg')) { const D = {}; for (const e of S.log) if ((e.type === 'hit' || e.type === 'crit') && e.src) { const k = `${e.src}→${e.dst}`; D[k] = (D[k] || 0) + e.dmg; } console.log(Object.entries(D).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')); }

if (A.includes('freeze')) { const D = { T0: S.T0, T1: S.T1, ids: S.ids, log: S.log, frames: S.frames, instFrames: S.instFrames }; const txt = 'window.ARENA1_SIM = ' + JSON.stringify(D) + ';\n'; writeFileSync('tools/arena/data/arena1_sim.js', txt); console.log('frozen → tools/arena/data/arena1_sim.js', (txt.length / 1e6).toFixed(1), 'MB'); }
