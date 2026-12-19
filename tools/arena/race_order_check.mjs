// tools/arena/race_order_check.mjs — the race card's check «таблица честная» + the model's sanity (long_race_probe):
//   node tools/arena/race_order_check.mjs [table.json]
// 1) MODEL (tools/arena/race_model.js, every 1/60 s): same-lane collisions (two cars in one lane closer than their half-lengths + 20 px),
//    speeds (reverse only where planned: Nigeria's run-up back), every change of the order with its time (= the overtakes the viewer sees).
// 2) TABLE (optional table.json = [[t, 'GB,BR,…'], …] written by the page while rendering): the order shown in the table must equal the
//    order by x of that frame; any mismatch = КРАСНОЕ with the time.
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(readFileSync('tools/arena/race_model.js', 'utf8'));
const FULL = process.argv.includes('--full'); if (FULL) vm.runInThisContext(readFileSync('tools/arena/race_stages_model.js', 'utf8'));   // long_race_1: stages 2–5 + finish
const M = globalThis.RMODEL, L = { GB: 330, BR: 320, IN: 240, JP: 340, IT: 210, MX: 330, DE: 350, NG: 330 }, S = [1.15, 1.3, 1.45];
const red = [], info = [];
const scaleOf = ln => S[Math.round(Math.min(2, Math.max(0, ln)))];
let prev = M.order(0).join(','), changes = [], coll = {}, back = {};
for (let f = 0; f <= Math.round(M.T.END * 60); f++) { const t = f / 60, st = M.IDS.map(id => M.state(id, t));
  for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) { const a = st[i], b = st[j]; if (Math.abs(a.lane - b.lane) > .4) continue;
    const need = (L[a.id] * scaleOf(a.lane) + L[b.id] * scaleOf(b.lane)) / 2 + 20, d = Math.abs(a.x - b.x); const push = FULL && globalThis.RSTM && ((a.id === 'DE' && b.id === 'IN') || (a.id === 'IN' && b.id === 'DE')) && t >= RSTM.EVA.CAN.DE_ARR - .3 && t <= RSTM.S.END + .1;
    if (d < need && !(a.air || b.air) && !push) { const k0 = `${a.id}-${b.id}`; let k = k0; for (let n = 0; coll[k] && t - coll[k][1] > .2; n++) k = k0 + '#' + (n + 1); if (!coll[k]) coll[k] = [t, t, d]; coll[k][1] = t; coll[k][2] = Math.min(coll[k][2], d); } }
  const nearCut = FULL && RSTM.STAGES.some(S2 => Math.abs(t - S2.t0) < .02);
  for (const s of st) if (!nearCut && s.v < -5 && !(s.id === 'NG' && t >= M.T.NG_BACK[0] - .3 && t <= M.T.NG_BACK[1] + .3)) { back[s.id] = back[s.id] || [t, t, s.v]; back[s.id][1] = t; back[s.id][2] = Math.min(back[s.id][2], s.v); }
  const o = M.order(t).join(','); if (o !== prev) { const A = prev.split(','), B = o.split(','); const moved = B.filter((id, k) => A[k] !== id); changes.push(`${t.toFixed(2)}  ${o}   (${moved.join('/')})`); prev = o; } }
for (const [k, [a, b, d]] of Object.entries(coll)) red.push(`столкновение в полосе ${k.split('#')[0]}: ${a.toFixed(2)}–${b.toFixed(2)} с, мин. расстояние ${d.toFixed(0)} px`);
for (const [k, [a, b, v]] of Object.entries(back)) red.push(`${k} едет назад ${a.toFixed(2)}–${b.toFixed(2)} с (v ${v.toFixed(0)})`);
// max speeds per car, the jumps' air time
for (const id of M.IDS) { let mx = 0, at = 0; for (let f = 0; f <= M.T.END * 60; f++) { const v = M.state(id, f / 60).v; if (v > mx) { mx = v; at = f / 60; } } info.push(`${id} max ${mx.toFixed(0)} px/s at ${at.toFixed(2)}`); }
if (!FULL) for (const id of ['NG', 'IT']) { const J = M.JUMP[id]; info.push(`jump ${id}: run ${J.t0.toFixed(2)}→hinge ${J.hinge.toFixed(2)}→launch ${J.tL.toFixed(2)}→land ${J.tLand.toFixed(2)} (air ${(J.tLand - J.tL).toFixed(2)} s) at x ${J.xLand.toFixed(0)}`); }
info.push(`leaves up ${M.T.LEAF_UP.join('–')} (${(M.T.LEAF_UP[1] - M.T.LEAF_UP[0]).toFixed(2)} s), down ${M.T.LEAF_DOWN.join('–')}`);
let tab = 'table.json: not given';
const tj = process.argv.slice(2).find(a => !a.startsWith('--'));
if (tj && existsSync(tj)) { const rows = JSON.parse(readFileSync(tj, 'utf8')); let bad = 0;
  for (const [t, shown] of rows) { const truth = M.order(t).join(','); if (shown !== truth) { bad++; if (bad <= 10) red.push(`ТАБЛИЦА ${(+t).toFixed(3)} с: показано ${shown}, по x ${truth}`); } }
  tab = `table.json: ${rows.length} frames, mismatches ${bad}`; }
console.log(`ORDER CHANGES (${changes.length}):\n${changes.join('\n')}\n\n${info.join('\n')}\n${tab}\n\n${red.length ? 'КРАСНОЕ:\n' + red.join('\n') : 'OK — нет столкновений, нет езды назад' + (tab.includes('mismatches 0') ? ', таблица = порядок по x' : '')}`);
process.exit(red.length ? 1 : 0);
