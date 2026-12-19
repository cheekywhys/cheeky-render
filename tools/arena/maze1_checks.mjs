// tools/arena/maze1_checks.mjs — long_maze_1, the maze 0:00–4:00, checked frame by frame on out/long_maze_1/positions.json (maze1_sim.mjs freeze):
//   1 TRAPS (trap_check for live traps): every frame, a live ball touching an ACTIVE trap zone must be out within 0.1 s — and every trap death had a touch.
//     Active = spikes always (Indian floats: immune), pistons while up (immune: floats), the rock while still open = spikes, at its fall = kills anyone,
//     the volley from its fire to +dur (anyone). The states are recomputed HERE from the trap parameters + the arming times.
//   2 KEYS   a ball on its feet with room touching a grounded loose key holds it by the next frame (Brazil: also a bouncing one, longer reach)
//   3 HITS   a hit carrier drops ALL its keys at that moment (a block / dodge is not a hit)
//   4 DOORS  every exit = the key of that door used just before (by the ball or, «after you», by the one who opened); 1 key = 1 pass
//   5 SCENARIO only the scripted picks / exits / deaths (STORYBOARD_long_maze_1 + task long_maze_1)
//   6 FLOOD  the dry maze shrinks (cells under water at 0:10, 2:00, 3:30)
//   node tools/arena/maze1_checks.mjs [positions.json] [--selftest]
import { readFileSync } from 'node:fs';
const [pf = 'out/long_maze_1/positions.json'] = process.argv.slice(2).filter(a => !a.startsWith('--')), SELF = process.argv.includes('--selftest');
const P = JSON.parse(readFileSync(pf, 'utf8')), R = P.r, dt = 1 / P.fps, T = f => P.t0 + f * dt, ids = P.ids, N = P.balls[ids[0]].length, COL = Object.keys(P.keys), CAP = P.caps || { RU: 3 };
const out = [], pc = m => { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; }, live = m => m <= 2;
const touch = (x, y, z) => Math.hypot(x - Math.max(z.x0, Math.min(z.x1, x)), y - Math.max(z.y0, Math.min(z.y1, y))) < R;
// ---- 1 traps
{ const red = [], runs = Object.fromEntries((P.trapRuns || []).map(r => [r.name, r])), FL = new Set(P.floaters || []);
  const traps = P.traps.map(z => ({ ...z })); if (SELF) traps.push({ name: 'FAKE', kind: 'spikes', x0: -40, x1: 40, y0: -60, y1: 60 });   // across the platform: must go red
  const active = (z, t, id) => { const run = runs[z.name] || {};
    if (z.kind === 'spikes') return !FL.has(id);
    if (z.kind === 'pistons') { const u = ((t - z.ph) % z.per + z.per) % z.per; return u < z.up && !FL.has(id); }
    if (z.kind === 'rock') { if (run.trig == null || t < run.trig + z.delay - 1e-6) return !FL.has(id); return Math.abs(t - (run.trig + z.delay)) < dt * .6; }
    if (z.kind === 'volley') return run.trig != null && t >= run.trig + z.delay - 1e-6 && t <= run.trig + z.delay + z.dur; return false; };
  for (const id of ids) for (const z of traps) { const a = P.balls[id];
    for (let f = 0; f < N; f++) { const [x, y, m] = a[f]; if (!live(m) || !touch(x, y, z) || !active(z, T(f), id)) continue;
      const d = P.deaths.find(e => e.who === id && e.t >= T(f) - 1e-6 && e.t <= T(f) + .1 + 1e-6); if (!d) { red.push(`${T(f).toFixed(2)} ${id} «${z.name}»`); while (f < N && live(a[f][2]) && touch(a[f][0], a[f][1], z)) f++; } } }
  for (const d of P.deaths) { const a = P.balls[d.who], f = Math.round((d.t - P.t0) * P.fps), z = traps.find(q => q.name === d.by || (d.by === 'spikes' && q.kind === 'rock' && touch(a[f - 1][0], a[f - 1][1], q)) || (d.by === 'spikes' && q.kind === 'spikes'));
    if (!z || ![f - 1, f].some(g => touch(a[g][0], a[g][1], z))) red.push(`${d.t.toFixed(2)} ${d.who} выбыл «${d.by}» без касания`); }
  const crossings = ids.flatMap(id => traps.filter(z => P.balls[id].some(([x, y, m], f) => live(m) && touch(x, y, z) && !active(z, T(f), id))).map(z => `${id}/${z.name}`));
  out.push(`1. ЛОВУШКИ ЧЕСТНЫЕ: ${red.length ? 'КРАСНОЕ — ' + red.length + ' (' + red.slice(0, 6).join(', ') + ')' : 'OK'} (${traps.length} ловушк., смертей ${P.deaths.length}: ${P.deaths.map(d => `${d.who} ${d.by} ${d.t.toFixed(1)}`).join(', ')}; прошли неактивную: ${[...new Set(crossings)].join(', ') || '—'})`);
  if (SELF) { console.log(red.length ? 'SELFTEST OK (поддельная ловушка поймана)' : 'SELFTEST КРАСНОЕ (не поймана)'); process.exit(red.length ? 0 : 1); } }
// ---- 2 keys
{ const bad = [], CT = new Set(P.catchers || []); for (let f = 0; f < N - 1; f++) for (const c of COL) { const k = P.keys[c][f]; if (k[3] !== -1 || k[4]) continue;
    for (const id of ids) { const b = P.balls[id][f]; if (b[2] !== 0 || pc(b[3]) >= (CAP[id] || 1)) continue; const ct = CT.has(id);
      if (!(k[2] < 6 || (ct && k[2] < 30))) continue; if (Math.hypot(b[0] - k[0], b[1] - k[1]) < R + (ct ? 18 : 12) - .5 && P.keys[c][f + 1][3] === -1 && !P.keys[c][f + 1][4]) bad.push(`${T(f).toFixed(2)} ${id}×${c}`); } }
  out.push(`2. КЛЮЧИ (коснулся — взял): ${bad.length ? 'КРАСНОЕ — ' + bad.length + ' (' + bad.slice(0, 5).join(', ') + ')' : 'OK'} (подборов ${P.events.filter(e => e.type === 'pick').length})`); }
// ---- 3 hits
{ const bad = []; for (const h of P.events.filter(e => e.type === 'hit')) { const f = Math.round((h.t - P.t0) * P.fps), before = P.balls[h.on][f - 1][3], drops = P.events.filter(e => e.type === 'drop' && e.who === h.on && Math.abs(e.t - h.t) < 1e-6).length;
    if (pc(before) !== drops || P.balls[h.on][f + 1][3] !== 0) bad.push(`${h.t.toFixed(2)} ${h.who}→${h.on}`); }
  const blocks = P.events.filter(e => e.type === 'block' || e.type === 'dodge').map(e => `${e.who} ${e.type} ${e.t.toFixed(1)}`);
  out.push(`3. УДАРЫ (ключи всегда выпадают): ${bad.length ? 'КРАСНОЕ — ' + bad.join(', ') : 'OK'} (ударов ${P.events.filter(e => e.type === 'hit').length}, уколов ${P.events.filter(e => e.type === 'stab').length}, захватов ${P.events.filter(e => e.type === 'snatch').length}; щит/уворот: ${blocks.join(', ') || '—'})`); }
// ---- 4 doors
{ const bad = []; for (const x of P.events.filter(e => e.type === 'exit')) { const u = P.events.filter(e => e.type === 'key used' && e.key === x.door && e.t <= x.t).pop();
    if (!u || (u.who !== x.who && !x.pass)) bad.push(`${x.t.toFixed(2)} ${x.who}`); if (x.pass && P.events.filter(e => e.type === 'exit' && e.door === x.door).length > 1) bad.push(`${x.door}: два прохода`); }
  const used = P.events.filter(e => e.type === 'key used').map(e => e.key); if (new Set(used).size !== used.length) bad.push('ключ использован дважды');
  out.push(`4. ДВЕРИ (1 ключ = 1 проход): ${bad.length ? 'КРАСНОЕ — ' + bad.join(', ') : 'OK'} (выходов ${P.events.filter(e => e.type === 'exit').length}: ${P.events.filter(e => e.type === 'exit').map(e => `${e.who} ${(e.t / 60 | 0)}:${String(Math.round(e.t % 60)).padStart(2, '0')}`).join(', ')})`); }
// ---- 5 scenario
{ const OK = { pick: ['RU yellow', 'BR yellow', 'AR yellow', 'US yellow', 'EG orange', 'KR cyan', 'RU red', 'RU green', 'RU purple', 'JP purple', 'UA red', 'CA green', 'IT red', 'MX red', 'AU pink', 'UA blue', 'CA blue'],
    exit: ['EG orange', 'US yellow', 'KR cyan', 'MX red', 'FR green', 'JP purple', 'AU pink', 'UA blue'], death: ['NG spikes', 'IN rock'],
    artifact: ['JP cloak', 'AU egg', 'FR sheep'] }, bad = [];
  for (const e of P.events) { const key = e.type === 'pick' ? `${e.who} ${e.key}` : e.type === 'exit' ? `${e.who} ${e.door}` : e.type === 'death' ? `${e.who} ${e.by}` : e.type === 'artifact' ? `${e.who} ${e.art}` : null;
    if (key && !OK[e.type].includes(key)) bad.push(`${e.t.toFixed(2)} ${e.type} ${key}`); }
  const ex = new Set(P.events.filter(e => e.type === 'exit').map(e => e.who)); for (const k of OK.exit) if (!ex.has(k.split(' ')[0])) bad.push(`нет выхода ${k}`);
  out.push(`5. СЦЕНАРИЙ (лишних подборов/выходов нет, все 8 вышли): ${bad.length ? 'КРАСНОЕ — ' + bad.join(', ') : 'OK'}`); }
// ---- 6 flood
{ const W = P.water, n = t => W.cells.filter(F => t >= F.t0 + W.dur).length; out.push(`6. ВОДА ЗАХОДИТ: затоплено клеток к 0:10 — ${n(10)}, к 2:00 — ${n(120)}, к 3:30 — ${n(210)}, к 4:00 — ${n(240)} из 120 (сухо к 3:30: ${120 - n(210)})`); }
console.log(out.join('\n')); process.exitCode = out.some(s => s.includes('КРАСНОЕ')) ? 1 : 0;
