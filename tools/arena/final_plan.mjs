// tools/arena/final_plan.mjs — long_squid_g4 (tools/arena/final_model.js):
//   node tools/arena/final_plan.mjs --search [--write]   the first seeds whose shoves give the task's story (storyOk); --write puts the first into the model
//   node tools/arena/final_plan.mjs [--check]             the plan (shoves, margins, times) + the checks:
//     ЧЕСТНОСТЬ  every video frame (60 fps): a ball whose ground point is beyond the outer chalk edge of its field must be out within 0.1 s, and nobody is out
//                while inside; GB never leaves the triangle; KR never touches the circle
//     ТЕЛА       the two balls never overlap (centre distance ≥ 0.85·2R)
//     КАМЕРА     ≤ 40 px a frame outside the cuts; balls ≥ ~130 px (2R·z) outside the wide shots and the shot pull-out; slow motions ≤ 3 s; balancing ≥ 1.2 s
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url); require('./final_model.js'); const M = globalThis.FNM;
const A = process.argv.slice(2);
if (A.includes('--search')) {
  const ok = []; for (let s = 1; s <= 4000 && ok.length < 8; s++) { const why = M.storyOk(M.game(s)); if (!why.length) ok.push(s); }
  console.log('seeds with the story:', ok.join(', ') || 'none');
  if (!ok.length) { for (const s of [1, 2, 3]) console.log(s, M.storyOk(M.game(s)).join('; ')); process.exit(1); }
  if (A.includes('--write')) { const f = 'tools/arena/final_model.js', t = readFileSync(f, 'utf8').replace(/const SEED = \d+;/, `const SEED = ${ok[0]};`); writeFileSync(f, t); console.log('SEED =', ok[0], 'written'); }
  process.exit(0); }
// ---- the plan
console.log(`SEED ${M.SEED}; video ${M.DUR} s = game ${M.G_END.toFixed(2)} s; slow motion (video): ${M.SLOW_V.map(([a, b]) => `${a.toFixed(2)}–${b.toFixed(2)} (${(b - a).toFixed(1)} s)`).join(', ')}`);
for (const s of M.SHOVES) console.log(`  ${M.vOf(s.g).toFixed(2).padStart(6)} s  ${s.by} shoves ${s.victim} (${s.kind.padEnd(7)}) → (${s.to.map(x => x.toFixed(0)).join(', ')}), margin to the line ${M.endMargin(s).toFixed(1)} px (nominal ${(s.victim === 'KR' ? M.dKR : M.dGB)(...s.nominal).toFixed(1)})`);
console.log(`KR over the line at video ${M.vOf(M.G_OUT).toFixed(2)} s, lands ${M.vOf(M.G_LAND).toFixed(2)}, the shot ${M.SHOT.v.toFixed(2)} s (tower ${M.SHOT.tower}); KR's closest to the circle: ${M.GAME.circ.min.toFixed(1)} px`);
const why = M.storyOk(M.GAME); console.log('story:', why.length ? 'КРАСНОЕ — ' + why.join('; ') : 'OK');
// ---- honesty, bodies, camera
const FPS = 60, N = Math.round(M.DUR * FPS), isOut = st => !!st.out;
let deadCut = 0, deadCutT = null, deadIn = 0, deadOut = 0, offF = 0, offT = null, hon = [], minGap = 1e9, minGapT = 0, camBad = 0, camMax = 0, camMaxT = 0, small = 0, smallMin = 1e9, smallT = 0, prev = null;
const inCut = (v0, v1) => M.CUTS.some(c => c > v0 - 1e-6 && c <= v1 + 1e-6);
const camOf = k => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, cx: Math.min(Math.max(k.x, hw), 1920 - hw), cy: Math.min(Math.max(k.y, hh), 1080 - hh) }; };
const outSince = {};
for (let f = 0; f <= N; f++) { const v = f / FPS, S = Object.fromEntries(M.IDS.map(id => [id, M.state(id, v)]));
  for (const id of M.IDS) { const st = S[id], d = st.dOut;
    if (d < 0 && !isOut(st)) { outSince[id] ??= v; if (M.gOf(v) - M.gOf(outSince[id]) > .1 ) hon.push(`${v.toFixed(2)} ${id} beyond the line ${(-d).toFixed(1)} px, still playing`); }
    else if (d >= 0) outSince[id] = null;
    if (isOut(st) && d >= 0) hon.push(`${v.toFixed(2)} KR shot while inside`);
    if (id === 'KR' && !isOut(st) && M.dCircle(st.x, st.y) <= 0) hon.push(`${v.toFixed(2)} KR touches the circle`); }
  // KR beyond the line for more than 0.1 s of game without being out
  const kr = S.KR; if (kr.dOut < 0 && !isOut(kr) && M.gOf(v) > M.G_OUT + .1 && M.gOf(v) < M.G_LAND) { /* flying over: out is decided at G_OUT; caught from G_LAND */ }
  if (M.gOf(v) < M.G_SHOT && S.KR.mode !== 'dead') { const dd = Math.hypot(S.KR.x - S.GB.x, S.KR.y - S.GB.y); if (dd < minGap) { minGap = dd; minGapT = v; } }
  const k = M.cam(v), q = camOf(k);
  if (prev && !inCut(v - 1 / FPS, v)) { const sp = Math.hypot((q.cx - prev.cx) * q.z, (q.cy - prev.cy) * q.z) + Math.abs(q.z - prev.z) / q.z * 960;   /* the zoom: how far the frame's edge moves */ if (sp > camMax) { camMax = sp; camMaxT = v; } if (sp > 40) camBad++; }
  prev = q;
  const g = M.gOf(v), exempt = k.wide || v < M.CUT_INTRO || v >= M.vOf(M.G_LAND - .2) - .85;
  if (!exempt || v >= M.CUT_INTRO) for (const id of M.IDS) { const st = S[id]; if (st.mode === 'dead' && M.gOf(v) > M.G_SHOT + 1.6) continue; const sx = 960 + (st.x - q.cx) * q.z, sy = 540 + (st.y - M.R - st.h - q.cy) * q.z; if (sx < M.R * q.z * .6 || sx > 1920 - M.R * q.z * .6 || sy < 130 + M.R * q.z * .3 || sy > 1080 - M.R * q.z * .6) { offF++; offT ??= id + ' ' + v.toFixed(2); } }
  if (!exempt) { const px = 2 * M.R * q.z; if (px < smallMin) { smallMin = px; smallT = v; } if (px < 128) small++; }
  // fix1: the fallen grey KR — WHOLE in the frame or WHOLE out, never cut by the edge (shake ≤ 6 px is inside the 14 px margin)
  if (g >= M.G_SHOT) { const b = M.deadBox(v), X = x => 960 + (x - q.cx) * q.z, Y = y => 540 + (y - q.cy) * q.z, x0 = X(b.x0), x1 = X(b.x1), y0 = Y(b.y0), y1 = Y(b.y1);
    const inside = x0 >= 0 && x1 <= 1920 && y0 >= 0 && y1 <= 1080, outside = x1 <= 0 || x0 >= 1920 || y1 <= 0 || y0 >= 1080;
    if (!inside && !outside) { deadCut++; deadCutT ??= v.toFixed(2); } else if (inside) deadIn++; else deadOut++; } }
console.log(`СЕРЫЙ KR в конце: ${deadCut ? 'КРАСНОЕ — обрезан краем ' + deadCut + ' кадр. (первый ' + deadCutT + ' с)' : 'OK'} — целиком в кадре ${deadIn} кадр., целиком за кадром ${deadOut} (с выстрела до конца)`);
// KR's own out: the model sets it at the first frame beyond the line (G_OUT) — check the 0.1 s: KR is «caught» from the landing, the rule decides at G_OUT
console.log(`ЧЕСТНОСТЬ: ${hon.length ? 'КРАСНОЕ — ' + hon.length + ': ' + hon.slice(0, 5).join('; ') : 'OK'} (${N + 1} кадров × 2; KR выбыл по правилу на ${M.vOf(M.G_OUT).toFixed(2)} с — первый кадр за линией)`);
console.log(`ТЕЛА: ${minGap >= .85 * 2 * M.R ? 'OK' : 'КРАСНОЕ'} — ближе всего ${minGap.toFixed(1)} px на ${minGapT.toFixed(2)} с (≥ ${(.85 * 2 * M.R).toFixed(0)})`);
console.log(`КАМЕРА: ${camBad ? 'КРАСНОЕ — ' + camBad + ' кадр.' : 'OK'} (макс ${camMax.toFixed(1)} px/кадр на ${camMaxT.toFixed(2)} с, лимит 40)`);
console.log(`В КАДРЕ: ${offF ? 'КРАСНОЕ — ' + offF + ' кадр. (первый ' + offT + ')' : 'OK'} — оба шарика целиком в кадре и ниже табло`);
console.log(`РАЗМЕР: ${small ? 'КРАСНОЕ — ' + small + ' кадр.' : 'OK'} — шарик мин. ${smallMin.toFixed(0)} px на ${smallT.toFixed(2)} с (≥ ~130; без общих планов и отъезда на выстрел)`);
const bal = []; for (const id of M.IDS) for (const s of M.S[id]) if (s.kind === 'hold' && s.mode === 'balance') bal.push(`${id} ${(M.vOf(s.g1) - M.vOf(s.g0)).toFixed(2)}`);
const slowOk = M.SLOW_V.every(([a, b]) => b - a <= 3.0001);
console.log(`ЗАМЕДЛЕНИЯ: ${slowOk && M.SLOW_V.length === 3 ? 'OK' : 'КРАСНОЕ'} — ${M.SLOW_V.map(([a, b]) => (b - a).toFixed(2)).join(', ')} с; БАЛАНС (≥1,2 с): ${bal.every(b => +b.split(' ')[1] >= 1.2) ? 'OK' : 'КРАСНОЕ'} — ${bal.join(', ')}`);
const ev = M.EVENTS.map(e => e.t).sort((a, b) => a - b); let eg = [0, 0]; for (let i = 1; i < ev.length; i++) if (ev[i] - ev[i - 1] > eg[1] - eg[0]) eg = [ev[i - 1], ev[i]]; if (M.DUR - ev.at(-1) > eg[1] - eg[0]) eg = [ev.at(-1), M.DUR];
console.log(`СОБЫТИЯ: ${eg[1] - eg[0] <= 8.05 ? 'OK' : 'КРАСНОЕ'} — первое ${ev[0].toFixed(2)} с, самый долгий промежуток ${(eg[1] - eg[0]).toFixed(2)} с (${eg[0].toFixed(1)}–${eg[1].toFixed(1)})`);
const sp = M.SPEECH.slice().sort((a, b) => a.start - b.start); let pg = [0, sp[0].start], pe = sp[0].end; for (const l of sp.slice(1)) { if (l.start - pe > pg[1] - pg[0]) pg = [pe, l.start]; pe = Math.max(pe, l.end); } if (M.DUR - pe > pg[1] - pg[0]) pg = [pe, M.DUR];
console.log(`ПАУЗЫ без голоса: ${pg[1] - pg[0] <= 8.05 ? 'OK' : 'КРАСНОЕ'} — самая длинная ${(pg[1] - pg[0]).toFixed(1)} с (${pg[0].toFixed(1)}–${pg[1].toFixed(1)}) (реплики по заданию, план)`);
