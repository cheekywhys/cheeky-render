// tools/arena/squid_g2_check.mjs — honesty + timing of long_squid_g2 straight from the model (tools/arena/tug_model.js), no drawing:
//   node tools/arena/squid_g2_check.mjs   → one line per check, «OK / КРАСНОЕ — …»; exit 1 if any red.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url); require('./tug_model.js'); const T = globalThis.TUGM;
const res = []; const ok = (name, good, det) => res.push(`${good ? 'OK      ' : 'КРАСНОЕ '} ${name} — ${det}`);
const FPS = 60, N = Math.round(T.DUR * FPS);
// 1. the rope is cut only with the front loser at the edge
for (const m of T.M) { const id = T.TEAMS[m.lose][0], s = T.state(id, m.tc - .001), edge = T.s_(m.lose) > 0 ? T.EDGE_R : T.EDGE_L, d = Math.abs(s.x - edge);
  ok(`рубка ${m.n}: первый проигравший у края`, d <= T.R * 1.2, `${id} в ${(m.tc).toFixed(2)} с, центр ${s.x.toFixed(0)}, край ${edge}, ${d.toFixed(0)} px (≤${(T.R * 1.2).toFixed(0)}), режим ${s.mode}`); }
// 2. exactly the 9 losers fall; 3. nobody stands over the pit (centre between the edges unless falling)
const fell = new Set(), over = []; const firstFall = {}, gone = {};
for (let f = 0; f <= N; f++) { const v = f / FPS; for (const id of T.IDS) { const s = T.state(id, v); if (s.mode === 'off') continue;
  if (s.mode === 'fall') { fell.add(id); if (firstFall[id] == null) firstFall[id] = v; }
  if (s.mode === 'gone' && gone[id] == null) gone[id] = v;
  if (s.x > T.EDGE_L + T.R * .35 && s.x < T.EDGE_R - T.R * .35 && !/fall|gone|teeter/.test(s.mode)) over.push(`${id}@${v.toFixed(2)}(${s.mode})`); } }
const losers = new Set(T.M.flatMap(m => T.TEAMS[m.lose])), extra = [...fell].filter(id => !losers.has(id)), miss = [...losers].filter(id => !fell.has(id));
ok('падают ровно проигравшие (9 + 9)', !extra.length && !miss.length, `упали ${fell.size}; лишние: ${extra.join(' ') || 'нет'}; не упали: ${miss.join(' ') || 'нет'}`);
ok('никто не стоит над ямой', !over.length, over.length ? over.slice(0, 6).join(', ') : 'центр над ямой только у падающих');
// 4. timings
ok('топор падает ≥0,6 с', T.AXE.fall >= .6, `${T.AXE.fall} с (+ дрожь ${T.AXE.shake} с)`);
const fallD = [...losers].map(id => [id, (gone[id] ?? T.DUR) - firstFall[id]]), minF = fallD.reduce((a, b) => b[1] < a[1] ? b : a);
ok('каждое падение ≥1,5 с', minF[1] >= 1.5, `мин ${minF[0]} ${minF[1].toFixed(2)} с`);
const gaps = []; for (const m of T.M) { const o = T.CHAIN[m.n].map(q => q.over); for (let i = 1; i < o.length; i++) gaps.push(o[i] - o[i - 1]); }
ok('падения по одному с разбросом', Math.min(...gaps) >= .1 && Math.max(...gaps) - Math.min(...gaps) >= .1, `интервалы ${Math.min(...gaps).toFixed(2)}–${Math.max(...gaps).toFixed(2)} с`);
// fix1 (13.12): «Lean back!» + «Three steps!» must read at a glance
{ const m = T.M[1], deg = r => r * 180 / Math.PI, GR = T.TEAMS[4][0];
  const st = m.steps.map(([a, b]) => b - a), len = m.steps.map(([a, b]) => Math.abs(T.D(m, b) - T.D(m, a)));
  ok('три шага: каждый ≥0,8 с и ~полшара (24–36 px)', st.length === 3 && Math.min(...st) >= .8 && Math.min(...len) >= 24 && Math.max(...len) <= 36,
    st.map(x => x.toFixed(2)).join(' / ') + ' с; ' + len.map(x => x.toFixed(0)).join(' / ') + ' px (шар 54)');
  const g0 = T.state(GR, m.lean[0]), dB = (g0.feet[0] - T.EDGE_R) / (2 * T.R);
  ok('к «Lean back!» GR ~2 шара от края (1,6–2,4)', dB >= 1.6 && dB <= 2.4, `ноги GR ${g0.feet[0].toFixed(0)}, край ${T.EDGE_R}: ${dB.toFixed(2)} шара`);
  let minRot = 999, who = ''; for (let v = m.lean[1]; v < m.steps[0][0]; v += 1 / FPS) for (const id of T.TEAMS[4]) { const r = deg(T.state(id, v).rot); if (r < minRot) { minRot = r; who = `${id}@${v.toFixed(2)}`; } }
  const before = Math.max(...T.TEAMS[4].map(id => deg(T.state(id, m.lean[0] - .3).rot)));
  ok('наклон T4 ≥25° от наклона до шагов, движение ≥1,0 с', minRot >= 25 && m.lean[1] - m.lean[0] >= 1.0, `мин ${minRot.toFixed(0)}° (${who}); до крика ≤${before.toFixed(0)}°; движение ${(m.lean[1] - m.lean[0]).toFixed(1)} с`);
  let legs = 999; for (let v = m.lean[1]; v < m.yank[0]; v += 1 / FPS) for (const id of T.TEAMS[4]) { const q = T.state(id, v); legs = Math.min(legs, (q.x - q.feet[0]) * T.s_(4)); }
  ok('ноги впереди тела (ноги уходят вперёд)', legs >= 25, `тело позади ног на ≥${legs.toFixed(0)} px`);
  const g3 = T.state(GR, m.steps[2][1] - .001), fr = Math.min(g3.feet[0], ...g3.shoes.map(p => p[0]));
  ok('после 3-го шага GR над платформой', g3.x > T.EDGE_R && fr > T.EDGE_R, `центр ${g3.x.toFixed(0)}, передний ботинок ${fr.toFixed(0)}, край ${T.EDGE_R}`);
  const nods = m.steps.filter(([, b, c]) => c > b).map(([, b, c]) => { let mx = 0; for (let v = b; v < c; v += 1 / FPS) mx = Math.max(mx, deg(T.state(T.TEAMS[3][0], v).rot)); return [c - b, mx]; });
  ok('T3 клюёт вперёд после шагов 1 и 2 (≥0,5 с, ≥15°)', nods.length === 2 && nods.every(([d, a]) => d >= .5 && a >= 15), nods.map(([d, a]) => `${d.toFixed(2)} с, ${a.toFixed(0)}°`).join(' / ') + `; падение ${m.yank[0]}–${m.yank[1]}`);
  // fix2: «Lean back!» → the end of step 3: a medium shot of T4 only — balls ≥130 px, GR + ≥5 neighbours whole in the frame (feet too),
  // no T3, no mark, no cut, the camera ≤10 px/frame; then a cut at the end of step 3 to T3 falling (the front of T3 in the frame).
  const view = v => { const k = T.cam(v), z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = Math.min(Math.max(k.x, hw), 1920 - hw), cy = Math.min(Math.max(k.y, hh), 1080 - hh); return { z, x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh, cx, cy }; };
  const a0 = 89.2, a1 = m.steps[2][1], cutsIn = T.CUTS.filter(c => c > a0 && c < a1 - 1e-6); let bad = '', minPx = 1e9, mv = 0;
  for (let v = a0; v < a1; v += 1 / FPS) { const q = view(v); minPx = Math.min(minPx, 2 * T.R * q.z);
    const p = view(v + 1 / FPS); if (v + 1 / FPS < a1) mv = Math.max(mv, Math.hypot(p.cx - q.cx, p.cy - q.cy) * q.z, Math.abs(p.z - q.z) * 960);
    const six = T.TEAMS[4].slice(0, 6).map(id => T.state(id, v)), mk = T.CX + T.ropeD(v), f3 = T.state(T.TEAMS[3][0], v).x;
    const out = six.find(s => s.x - T.R < q.x0 || s.x + T.R > q.x1 || Math.min(s.feet[0], ...(s.shoes || []).map(p2 => p2[0])) - 8 < q.x0 || s.feet[1] + 4 > q.y1);
    if (out || (mk > q.x0 - 20 && mk < q.x1) || f3 + T.R > q.x0) { bad = `${v.toFixed(2)}: кадр ${q.x0.toFixed(0)}–${q.x1.toFixed(0)}${out ? ', T4 не влез' : ''}${mk > q.x0 - 20 ? ', метка в кадре' : ''}${f3 + T.R > q.x0 ? ', T3 в кадре' : ''}`; break; } }
  ok('средний план T4 (Lean back! → шаг 3): шары ≥130 px, GR+5 целиком, без T3 и метки', !cutsIn.length && !bad && minPx >= 130 && mv <= 10,
    `шар ${minPx.toFixed(0)} px; склеек внутри ${cutsIn.length}; камера ≤${mv.toFixed(1)} px/кадр; ${bad || 'T3 и метки нет'}`);
  const cutAt = T.CUTS.find(c => Math.abs(c - a1) < .06); let seen3 = 0;
  for (let v = m.yank[0]; v < m.yank[1] + 1; v += 1 / FPS) { const q = view(v), s = T.state(T.TEAMS[3][0], v); if (s.x > q.x0 && s.x < q.x1 && s.y > q.y0 && s.y < q.y1) seen3 += 1 / FPS; }
  ok('склейка после 3-го шага на падение T3', cutAt != null && seen3 >= 1.6, `склейка ${cutAt ?? 'нет'}; передний T3 в кадре ${seen3.toFixed(2)} с из ${(m.yank[1] + 1 - m.yank[0]).toFixed(2)}`); }
// fix2: the game is 138 s, the end card + the speaker in place, the music cut with a fade
{ const spk = T.SPEECH.find(L => L.text === 'Game two is over.'), card = T.EVENTS.find(e => e.name === 'LEFT: 18');
  ok('длина игры 138 с, конец: ведущий ~133, LEFT: 18 ~135', T.DUR === 138 && Math.abs(spk.start - 133) <= .5 && Math.abs(card.t - 135) <= .5 && T.MUSIC.to === T.DUR && T.MUSIC.fadeOut === 1.2,
    `DUR ${T.DUR}; «Game two is over.» ${spk.start}; LEFT: 18 ${card.t}; музыка 0–${T.MUSIC.to} с, затухание ${T.MUSIC.fadeOut} с`);
  const c1 = T.cam(T.DUR - 1 / 60), c0 = T.cam(T.DUR - 2 / 60);
  ok('без хвоста: камера движется до последнего кадра', Math.abs(c1.z - c0.z) > 0 || Math.abs(c1.x - c0.x) > 0, `z ${c0.z.toFixed(5)} → ${c1.z.toFixed(5)}`); }
// fix1: the pit view — every faller seen ≥0.8 s, never an empty frame >0.5 s
{ const seen = {}; let empty = 0, worst = 0, wat = 0;
  for (let v = T.PIT[0]; v < T.PIT[1]; v += 1 / FPS) { const L = T.pitFallers(v).filter(o => !o.lip && o.x + T.R * o.sc > 0 && o.x - T.R * o.sc < 1920 && o.y + T.R * o.sc > 0 && o.y - T.R * o.sc < 1080);
    for (const o of L) seen[o.q.id] = (seen[o.q.id] || 0) + 1 / FPS;
    const any = T.pitFallers(v).some(o => o.x > -200 && o.x < 2120); empty = any ? 0 : empty + 1 / FPS; if (empty > worst) { worst = empty; wat = v; } }
  const ids = T.TEAMS[3], minS = Math.min(...ids.map(id => seen[id] || 0)), who = ids.find(id => (seen[id] || 0) === minS);
  ok('яма: каждый падающий виден ≥0,8 с', minS >= .8, `мин ${who} ${minS.toFixed(2)} с`);
  ok('яма: пустых кадров ≤0,5 с', worst <= .5, `макс пусто ${worst.toFixed(2)} с${worst ? ' до ' + wat.toFixed(2) : ''}`); }
// fix1: «We did it!» only GR (no chorus)
{ const w = T.SPEECH.filter(L => L.text === 'We did it!'); ok('«We did it!» — только GR в 126,5 с', w.length === 1 && w[0].who === 'GR', w.map(L => `${L.who}@${L.start}`).join(', ')); }
// drag of T4 toward the edge before «Lean back!» (D falling = the rope goes to T3)
let drag = 0; { const m = T.M[1]; for (let v = m.start; v < m.lean[0]; v += 1 / FPS) if (T.Dvel(m, v) < -.3 || (T.D(m, v) < -2 && T.Dvel(m, v) <= 0)) drag += 1 / FPS; }
ok('команду 4 тащат к краю ≥10 с', drag >= 10, `${drag.toFixed(1)} с (${T.M[1].start}–${T.M[1].lean[0]})`);
{ const m = T.M[0]; let sg = 0, ch = 0; for (let v = m.start; v < m.tc; v += 1 / FPS) { const d = T.D(m, v), s = Math.abs(d) < 4 ? 0 : Math.sign(d); if (s && sg && s !== sg) ch++; if (s) sg = s; }
  ok('матч 1: перевес меняется ≥2 раз', ch >= 2, `${ch} смен`); }
// 5. camera ≤40 px per 1/60-s frame (corners of the screen), outside cuts and the chop jolt
{ let worst = 0, at = 0; const cuts = T.CUTS, chop = T.M.map(m => m.tc);
  const cl = (k, ymax) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z; return { z, x: Math.min(Math.max(k.x, hw), 1920 - hw), y: Math.min(Math.max(k.y, hh), ymax - hh) }; };
  const ym = v => v >= 63.6 && v < 68.6 ? 1980 : 1080;
  for (let f = 1; f <= N; f++) { const a = (f - 1) / FPS, b = f / FPS; if (cuts.some(c => a < c && b >= c) || T.cam(a).pit || T.cam(b).pit) continue;
    const p = cl(T.cam(a), ym(a)), q = cl(T.cam(b), ym(b)); let mx = 0;
    for (const [sx, sy] of [[0, 0], [1920, 0], [0, 1080], [1920, 1080], [960, 540]]) { const wx = p.x + (sx - 960) / p.z, wy = p.y + (sy - 540) / p.z; mx = Math.max(mx, Math.hypot(960 + (wx - q.x) * q.z - sx, 540 + (wy - q.y) * q.z - sy)); }
    if (mx > worst) { worst = mx; at = b; } }
  ok('камера ≤40 px/кадр вне склеек', worst <= 40, `макс ${worst.toFixed(1)} px в ${at.toFixed(2)} с (толчок рубки ${chop.map(x => x.toFixed(2)).join(', ')} не считается — это эффект)`); }
// 6. shouts: ≤6 different, none from game 1
const g1 = new Set([...readFileSync('tools/arena/data/squid_g1_speech.js', 'utf8').matchAll(/"text":"([^"]*)"/g)].map(x => x[1]));
const shouts = [...new Set(T.SPEECH.filter(L => L.who !== 'SPK' && !L.cry).map(L => L.text))], rep = shouts.filter(x => g1.has(x));
ok('реплик стран ≤6, без повторов из игры 1', shouts.length <= 6 && !rep.length, `${shouts.length}: ${shouts.join(' | ')}${rep.length ? '; повтор: ' + rep.join(', ') : ''}`);
const spk = T.SPEECH.filter(L => L.who === 'SPK').map(L => L.text); ok('ведущий: только объявления', spk.length === 3, spk.join(' | '));
// 7. pauses: voices ≤8 s apart, events ≤10 s apart
const sp = T.SPEECH.slice().sort((a, b) => a.start - b.start); let gap = 0, gat = 0, end = 0; for (const L of sp) { if (L.start - end > gap) { gap = L.start - end; gat = end; } end = Math.max(end, L.end); }
if (T.DUR - end > gap) { gap = T.DUR - end; gat = end; }
ok('пауза без голоса ≤8 с', gap <= 8, `макс ${gap.toFixed(1)} с с ${gat.toFixed(1)}`);
const ev = T.EVENTS.map(e => e.t).sort((a, b) => a - b); let eg = 0, eat = 0; for (let i = 1; i < ev.length; i++) if (ev[i] - ev[i - 1] > eg) { eg = ev[i] - ev[i - 1]; eat = ev[i - 1]; }
ok('события ≤10 с друг от друга', eg <= 10 && T.DUR - ev[ev.length - 1] <= 10, `макс ${eg.toFixed(1)} с с ${eat.toFixed(1)}; после последнего ${(T.DUR - ev[ev.length - 1]).toFixed(1)} с`);
console.log(res.join('\n')); process.exit(res.some(r => r.startsWith('КРАСНОЕ')) ? 1 : 0);
