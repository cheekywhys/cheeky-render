// tools/arena/squid_red_check.mjs — the honesty check of «RED LIGHT, GREEN LIGHT» (task long_squid_probe §3), on positions.json, every frame:
//   node tools/arena/squid_red_check.mjs [out/long_squid_probe/positions.json] [--selftest]
// RED (each «red» window = turn to the face + 0.3 s braking … the next turn to the back):
//   • a ball alive in the window whose centre moved > 2 px from where it stood at the window start and is NOT shot within 0.8 s → КРАСНОЕ;
//   • a shot at a ball that did not move > 2 px before it (in this window) → КРАСНОЕ; a shot outside «red» (on «green») → КРАСНОЕ.
// Also: every doll turn lasts 1.0 s. --selftest: breaks a copy on purpose (a mover without a shot, a shot without a move, a shot on green)
// and requires all three to be caught.
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2), file = args.find(a => !a.startsWith('--')) || 'out/long_squid_probe/positions.json';
const P0 = JSON.parse(readFileSync(file, 'utf8'));
function check(P) {
  const bad = [], info = [], fps = P.fps, all = P.events.filter(e => e.type === 'shot'), shots = all.filter(e => e.reason !== 'timeout');
  const inRed = t => P.red.find(w => t >= w.a && t < w.b);
  for (const s of shots) if (!inRed(s.t)) bad.push(`выстрел на «green»: ${s.id} ${s.t.toFixed(2)} с`);
  // long_squid_g1: SAFE (state 3) = fully past the finish line (centre x ≤ safeX) and never back over it; the time-out at P.game:
  // every player still in play (state 0) is shot within 3.5 s, nobody safe is shot
  if (P.game) { const fg = Math.round(P.game * fps), F = P.frames[fg], out = all.filter(e => e.reason === 'timeout');
    P.ids.forEach((id, i) => { const sh = out.find(e => e.id === id);
      if (F[i][2] === 0 && !(sh && sh.t >= P.game - 1e-6 && sh.t <= P.game + 3.5)) bad.push(`тайм-аут: ${id} не за линией в ${P.game} с, но не выбыл`);
      if (F[i][2] === 3 && sh) bad.push(`тайм-аут: выстрел в ${id}, а он за линией`); });
    for (const e of out) if (e.t < P.game - 1e-6) bad.push(`тайм-аут раньше времени: ${e.id} ${e.t}`);
    let safeBad = 0; P.ids.forEach((id, i) => { let was = false; for (let f = 0; f < P.frames.length; f++) { const q = P.frames[f][i];
      if (q[2] === 3) { if (!was && q[0] > P.safeX + .01) { bad.push(`за линией не целиком: ${id} ${(f / fps).toFixed(2)} с x ${q[0]}`); safeBad++; } was = true; if (q[0] > P.safeX + 3) { safeBad++; if (safeBad < 4) bad.push(`вернулся через линию: ${id} ${(f / fps).toFixed(2)} с`); } }
      else if (was && q[2] !== 3) { bad.push(`из «за линией» обратно в игру: ${id}`); break; } } });
    info.push(`тайм-аут ${P.game} с: выбыли ${out.length} (все не за линией), за линией ${F.filter(q => q[2] === 3).length}`); }
  for (const w of P.red) {
    const f0 = Math.ceil(w.a * fps), f1 = Math.min(P.frames.length - 1, Math.ceil(w.b * fps) - 1); if (f0 > f1) continue;
    const ref = P.frames[f0]; let still = 0;
    P.ids.forEach((id, i) => { if (ref[i][2] !== 0) return;
      let tv = null, maxd = 0;
      for (let f = f0; f <= f1; f++) { const q = P.frames[f][i]; if (q[2] !== 0) break; const d = Math.hypot(q[0] - ref[i][0], q[1] - ref[i][1]); maxd = Math.max(maxd, d); if (d > 2 && tv == null) tv = f / fps; }
      const sh = shots.find(s => s.id === id && s.t >= w.a && s.t < w.b);
      if (tv != null) { if (!sh || sh.t < tv - 1e-6 || sh.t > tv + .8 + 1e-6) bad.push(`сдвиг без выстрела: ${id} сдвинулся в ${tv.toFixed(2)} с (окно ${w.a.toFixed(1)}–${Math.min(w.b, P.dur).toFixed(1)}), выстрел ${sh ? sh.t.toFixed(2) : 'нет'}`);
        else info.push(`${id}: сдвиг ${tv.toFixed(2)} с → выстрел ${sh.t.toFixed(2)} с (+${(sh.t - tv).toFixed(2)} с)`); }
      else { still++; if (sh) bad.push(`выстрел без сдвига: ${id} ${sh.t.toFixed(2)} с (сдвиг макс. ${maxd.toFixed(2)} px)`); } });
    info.push(`окно ${w.a.toFixed(1)}–${Math.min(w.b, P.dur).toFixed(1)} с: неподвижны ${still}`);
  }
  for (const q of P.turns) if (Math.abs(q.t1 - q.t0 - 1) > 1e-6) bad.push(`поворот куклы ${q.t0} с длится ${(q.t1 - q.t0).toFixed(2)} с`);
  return { bad, info, shots: shots.length };
}
if (args.includes('--selftest')) {
  const P = JSON.parse(JSON.stringify(P0)), w = P.red[2], f = Math.ceil((w.a + 2) * P.fps), i = P.ids.indexOf('SE');
  for (let k = f; k < P.frames.length; k++) P.frames[k][i][0] -= 5;                                   // SE moves on «red», nobody shoots
  P.events.push({ type: 'shot', id: 'FI', t: w.a + 3, tower: 0, kind: 'normal' });                    // FI shot without moving
  P.events.push({ type: 'shot', id: 'KE', t: 27.5, tower: 0, kind: 'normal' });                       // a shot on «green»
  const r = check(P), need = [/сдвиг без выстрела: SE/, /выстрел без сдвига: FI/, /выстрел на «green»: KE/];
  const ok = need.every(re => r.bad.some(b => re.test(b)));
  console.log('SELFTEST', ok ? 'OK — все 3 подложенные ошибки найдены' : 'КРАСНОЕ — проверка не нашла: ' + need.filter(re => !r.bad.some(b => re.test(b))).join(' '));
  if (!ok) process.exit(1);
}
const r = check(P0);
r.info.forEach(s => console.log('  ' + s));
if (r.bad.length) { console.log(`SQUID_RED_CHECK: КРАСНОЕ — ${r.bad.length}`); r.bad.forEach(s => console.log('  ✗ ' + s)); process.exit(1); }
console.log(`SQUID_RED_CHECK: OK — выстрелов ${r.shots}, все по правилу; поворотов куклы ${P0.turns.length}, каждый 1.00 с`);
