// tools/arena/hazard_check.mjs — ОПАСНОСТИ ЧЕСТНЫЕ (решение владельца 16.12, long_jungle_1 и все следующие): по ВСЕМ опасным объектам карты,
// не только по сценарным. Источник — positions.json движка (кадр за кадром): haz[] — реестр опасностей (карта JISL.HAZ + план P.HAZ), h[id] — герои.
//   haz: { id, kind: quicksand|snare|croc|cliff|spikes|bees|..., circle [x,y,r] | rect [x0,y0,x1,y1] | poly [[x,y]...] | path [[x,y]...] + w,
//          on: [[a,b]...] (видео-время; нет — весь ролик), off: [[a,b,how]...] (опасность ВИДИМО выключена: how ∈ OFF_HOW) }
//          min: секунды — свой порог касания для п.1 вместо 0,2 с; min: 0 ставят давящие сверху (пресс, падающий груз): проход сквозь шар виден и за 0,1 с (22.12)
//   h[id]: { x, y (точка на земле), out, air (высота над землёй), hide, trap (id опасности, которая держит героя сейчас) }
// КРАСНОЕ:
//   1) герой на земле в зоне ВКЛЮЧЁННОЙ опасности ≥ 0,2 с, и она его не взяла (trap ≠ её id, не выбыл, и поимка не начинается в ближайшие 0,25 с);
//   2) поимка издалека: trap = опасность, а герой в момент поимки не в её зоне (допуск 60 px);
//   3) опасность выключена без видимой причины (how не из списка) или не описана форма / вид;
//   4) в файле нет реестра опасностей (haz) — проверять нечего = красное, а не «OK».
// Газ — отдельной проверкой tools/arena/jungle_gas_check.mjs (урон по кругу); здесь газ запускается ею же, если в кадрах есть газ.
//   node tools/arena/hazard_check.mjs <positions.json>     exit 1 = красное
import { readFileSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const file = process.argv[2]; if (!file) { console.log('usage: node tools/arena/hazard_check.mjs <positions.json>'); process.exit(2); }
const P = JSON.parse(readFileSync(file, 'utf8')), F = P.frames, H = P.haz, red = [];
const KINDS = ['quicksand', 'snare', 'croc', 'cliff', 'spikes', 'bees', 'pit', 'fire', 'gas'];
const OFF_HOW = ['sunk', 'disarmed', 'sprung', 'closed', 'asleep', 'fed', 'covered', 'gone', 'frozen'];   // шипы ушли в землю / ловушка разряжена / пасть закрыта, крокодил спит…
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
if (!Array.isArray(H)) { console.log('ОПАСНОСТИ: КРАСНОЕ — в positions.json нет реестра опасностей (haz): проверять нечего'); process.exit(1); }
const segD = (x, y, L) => { let b = 1e9; for (let i = 0; i < L.length - 1; i++) { const [ax, ay] = L[i], [bx, by] = L[i + 1], dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); b = Math.min(b, Math.hypot(x - ax - u * dx, y - ay - u * dy)); } return b; };
const inPoly = (x, y, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [xi, yi] = Q[i], [xj, yj] = Q[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
// d(z, x, y) ≤ 0 — внутри (поле расстояния, для допуска «издалека»)
const dist = (z, x, y) => z.circle ? Math.hypot(x - z.circle[0], y - z.circle[1]) - z.circle[2] : z.path ? segD(x, y, z.path) - z.w
  : z.rect ? Math.max(z.rect[0] - x, x - z.rect[2], z.rect[1] - y, y - z.rect[3]) : z.poly ? (inPoly(x, y, z.poly) ? -1 : segD(x, y, [...z.poly, z.poly[0]])) : 1e9;
// safe: [{ path, w } | { rect } | { circle } | { poly }] — a SAFE way over the danger (a bridge over the croc): a hero on it is not «through the danger» (owner 18.12)
const onSafe = (z, x, y) => (z.safe || []).some(q => dist(q, x, y) <= 0);
const inI = (L, t) => L.some(([a, b]) => t >= a && t < b);
const live = (z, t) => (!z.on || inI(z.on, t)) && !(z.off && inI(z.off, t));
for (const z of H) { if (!KINDS.includes(z.kind)) red.push(`${z.id}: вид «${z.kind}» неизвестен`); if (z.kind !== 'gas' && !(z.circle || z.rect || z.poly || (z.path && z.w))) red.push(`${z.id}: нет формы`);
  for (const o of z.off || []) if (!OFF_HOW.includes(o[2])) red.push(`${z.id}: выключена ${fmt(o[0])}–${fmt(o[1])} без видимой причины (how «${o[2] ?? ''}»; нужно: ${OFF_HOW.join('/')})`); }
const GROUND = 25, MIN = .2, REACT = .25, ids = Object.keys(F[0].h), run = {}, touched = {}, bad = [];
const trapSoon = (i, id, hid) => { for (let k = i; k < F.length && F[k].T - F[i].T <= REACT; k++) { const h = F[k].h[id]; if (h.trap === hid || h.out) return true; } return false; };
for (let i = 0; i < F.length; i++) { const f = F[i];
  for (const id of ids) { const h = f.h[id];
    for (const z of H) { if (z.kind === 'gas') continue; const key = id + '|' + z.id;
      const free = !h.out && !h.hide && (h.air || 0) < GROUND && live(z, f.T) && dist(z, h.x, h.y) <= 0 && !onSafe(z, h.x, h.y) && h.trap !== z.id && !trapSoon(i, id, z.id);
      if (free) { (run[key] = run[key] || { a: f.T, n: 0 }).n++; run[key].b = f.T; if (run[key].b - run[key].a >= (Number.isFinite(z.min) ? z.min : MIN) &&!run[key].rep) { run[key].rep = 1; bad.push(`${fmt(run[key].a)} ${id} прошёл через «${z.id}» (${z.kind}) — ничего не случилось`); } }
      else delete run[key];
      if (dist(z, h.x, h.y) <= 0 && !h.out) touched[z.id] = (touched[z.id] || 0) + 1; }
    // поимка издалека: первый кадр trap
    if (h.trap && (!i || F[i - 1].h[id].trap !== h.trap)) { const z = H.find(q => q.id === h.trap); if (!z) red.push(`${fmt(f.T)} ${id}: trap «${h.trap}» — такой опасности нет в реестре`);
      else if (dist(z, h.x, h.y) > 60) red.push(`${fmt(f.T)} ${id}: «${z.id}» поймала издалека (${Math.round(dist(z, h.x, h.y))} px от зоны)`);
      else if (!live(z, f.T)) red.push(`${fmt(f.T)} ${id}: «${z.id}» поймала, будучи выключенной`); } } }
red.push(...bad);
let gasLine = ''; if (F.some(f => f.gas)) { const g = spawnSync(process.execPath, ['tools/arena/jungle_gas_check.mjs', file], { encoding: 'utf8' }); gasLine = g.stdout.trim().split('\n').pop(); if (g.status) red.push('газ: ' + gasLine); }
const list = H.map(z => `${z.id}(${z.kind})`).join(', ');
console.log(`ОПАСНОСТИ: ${red.length ? 'КРАСНОЕ' : 'OK'} — опасностей ${H.length}: ${list}; через опасность без последствий: ${bad.length}${gasLine ? '; ' + gasLine : ''}` + (red.length ? `; где (${red.length}): ${red.slice(0, 6).join('; ')}` : ''));
process.exit(red.length ? 1 : 0);
