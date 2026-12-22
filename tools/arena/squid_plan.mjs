// tools/arena/squid_plan.mjs — long_squid_probe: the game «RED LIGHT, GREEN LIGHT» simulated ONCE → out/long_squid_probe/positions.json
//   node tools/arena/squid_plan.mjs [seed]
// The rule is in the engine (LONG_RULES (A)): on «green» every player walks left at its own speed (the crowd stretches); on «red» every player
// brakes in ≤ 0.3 s and its centre then stays EXACTLY still. Only the scripted slips (a stumble, a sneeze, a shiver, a late brake) move a centre
// during «red» — and every such move is answered by a shot (tools/arena/squid_red_check.mjs proves it frame by frame).
// Video time = game time, 60 fps, 0..DUR. The crowd leaves the start line at T0 = −4 s (≈ 15 % of the way walked at the first frame).
// Walking = a soft crowd: desired speed left + a weak lane spring + overlap resolution between MOVING balls only (a stopped / waiting / shot
// ball is a fixed obstacle) — nobody ever pushes a frozen ball, so «red» stays exact.
import { writeFileSync, mkdirSync } from 'node:fs';
const SEED = +(process.argv[2] || 7), FPS = 60, DUR = 45, T0 = -.6, R = 30, GAP = +(process.env.GAP || 64);
let s = SEED >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// the 60: the library without MC VA SK SI (task) and without TD (the 61st — its flag is Romania's twin; see the report) + the 10 of set5
const IDS = ['BR', 'AR', 'JP', 'MX', 'IN', 'EG', 'IT', 'CA', 'AU', 'NG', 'KR', 'NL', 'CH', 'GR', 'JM', 'US', 'CN', 'RU', 'UA', 'DE', 'FR', 'GB', 'ES', 'TR', 'PL', 'ID', 'PH', 'VN', 'SA', 'PT',
  'MA', 'RO', 'IE', 'CI', 'MY', 'LR', 'DK', 'NZ', 'NO', 'SE', 'NP', 'FI', 'BT', 'KE', 'LK', 'MN', 'LB', 'ZA', 'CY', 'PE', 'TH', 'CO', 'CL', 'BE', 'HR', 'CZ', 'KZ', 'PK', 'GH', 'AT'];
if (IDS.length !== 60 || new Set(IDS).size !== 60) throw new Error('need 60 distinct');
// the grid (field plan): 5 columns (x 1440..1712) × 12 rows (y 230..1000), Ø 60. Heroes placed by hand, the rest shuffled.
const COLX = [1440, 1508, 1576, 1644, 1712], ROWY = Array.from({ length: 12 }, (_, k) => 230 + k * 70);
const FIX = { JM: [0, 4], IT: [1, 7], NO: [2, 2], DE: [1, 2], MX: [0, 10], BR: [2, 9] };   // [col, row]
const cells = []; for (let c = 0; c < 5; c++) for (let r = 0; r < 12; r++) cells.push([c, r]);
const taken = new Set(Object.values(FIX).map(q => q.join(','))); const free = cells.filter(q => !taken.has(q.join(',')));
for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
const POS0 = {}; let fi = 0; for (const id of IDS) POS0[id] = FIX[id] || free[fi++];
// player numbers 001..060 scattered over the grid
const nums = Array.from({ length: 60 }, (_, i) => i + 1); for (let i = 59; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
const NUM = Object.fromEntries(IDS.map((id, i) => [id, nums[i]]));
// ---------------- the lights: the doll's head turns in 1.0 s; «red» watching starts 0.3 s after the turn to the face begins (the braking time)
// fix1 (13.12): more «green» (≈ 20 s of walking in 45 s) — the crowd really walks
// fix2: the first red at 3.2 (the loudspeaker line 0.5–3.1 fits before it), the first green back at 7.6 (after «Player 010, eliminated.»)
const TURNS = [{ to: 'face', t0: 3.2 }, { to: 'back', t0: 7.6 }, { to: 'face', t0: 10.4 }, { to: 'back', t0: 14.0 }, { to: 'face', t0: 17.5 }, { to: 'back', t0: 24.5 }, { to: 'face', t0: 28.4 }, { to: 'back', t0: 33.5 }, { to: 'face', t0: 40.0 }].map(q => ({ ...q, t1: q.t0 + 1.0 }));
const BRAKE = .3;
const lightAt = t => { let L = 'green', since = T0; for (const q of TURNS) if (t >= q.t0) { L = q.to === 'face' ? 'red' : 'green'; since = q.t0; } return { L, since }; };
const RED = []; TURNS.forEach((q, i) => { if (q.to !== 'face') return; const nx = TURNS[i + 1]; RED.push({ a: q.t0 + BRAKE, b: nx ? nx.t0 : DUR + 1, turn: q.t0 }); });
// ---------------- speeds (fix1): each its own, a wide spread SPLO..SPHI px/s, NOT sorted by the column — fast ones from the back overtake
// (the soft crowd slides them past), slow ones from the front fall behind; reaction 0.1..0.45 s. Tuned: leaders ≈ x 1000 at 45 s, laggards ≈ x 1300.
const SPLO = +(process.env.SPLO || 13), SPHI = +(process.env.SPHI || 34);
const SP = {}, REACT = {}; for (const id of IDS) { REACT[id] = .1 + .35 * rnd(); const u = rnd(); SP[id] = SPLO + (SPHI - SPLO) * u * u * (3 - 2 * u); }
SP.JM = 26; SP.IT = 24; SP.NO = 22; SP.MX = 27; SP.BR = 24;
// ---------------- the scripted slips during «red» (each moves the centre → the guard shoots within 0.8 s) and the shots
// move: [t0, t1, dx, dy] — the centre slides by (dx, dy) between t0 and t1 (ease in-out). MX: no slip, it brakes too late (brakeT 1.0 s).
const SLIPS = {
  JM: { why: 'lost balance and stepped', wob: [3.55, 3.85], move: [3.85, 4.05, -15, 3], shot: 4.2, tower: 1, kind: 'normal' },
  IT: { why: 'sneezed and jerked', ah: [11.65, 12.45], move: [12.5, 12.6, -11, 2], shot: 12.85, tower: 3, kind: 'normal' },
  NO: { why: 'shivered and twitched', shiver: [19.6, 22.0], move: [22.0, 22.1, -7, -3], shot: 22.26, tower: 0, kind: 'normal' },
  MX: { why: 'ran too fast, could not stop', fast: [24.5, 28.4], brakeT: 1.0, shot: 29.3, tower: 2, kind: 'fire' } };
const MXFAST = 80;   // px/s on the 4th green
// towers (world): the cabin balconies measured on squid_field_ai.png (×0.9375); the guard stands on the balcony floor
const TOWERS = [{ x: 694, y: 157.5, sym: 'tri' }, { x: 1245, y: 157.5, sym: 'circle' }, { x: 78, y: 954, sym: 'square' }, { x: 1843, y: 954, sym: 'circle' }];
// ---------------- the walk simulation (dt = 1/60), only centres
const PI_ = 0;
// fix2: wider spread of the places at 45 s (leaders ≈ 45 %, laggards ≈ 5 %) + a sideways drift of each lane as it walks (the rows dissolve)
const XF0 = +(process.env.XF0 || 930), XF1 = +(process.env.XF1 || 1370), DRIFT = +(process.env.DRIFT || 42);
const DR = IDS.map((id, i) => { const h = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return DRIFT * (2 * (h - Math.floor(h)) - 1); });   // own hash: the main rnd sequence stays the same
const JIT = IDS.map(() => (rnd() - .5) * 6);
const ease = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const dt = 1 / FPS, steps = Math.round((DUR - T0) * FPS);
const mxLate = since => since === SLIPS.MX.fast[1];
function simulate(SP) {
const N = IDS.length, X = IDS.map(id => COLX[POS0[id][0]]), Y = IDS.map((id, i) => ROWY[POS0[id][1]] + JIT[i]), LANE = Y.slice(), VX = new Array(N).fill(0), PH = new Array(N).fill(0);
const DEAD = {}, frames = [], EV = [], SDIR = {};
for (let n = 0; n <= steps; n++) {
  const t = T0 + n * dt, { L, since } = lightAt(t);
  const want = new Array(N).fill(0);
  for (let i = 0; i < N; i++) { const id = IDS[i]; if (DEAD[id] != null) continue;
    const v = id === 'MX' && t >= SLIPS.MX.fast[0] && t < SLIPS.MX.fast[1] + SLIPS.MX.brakeT ? MXFAST : SP[id];
    if (L === 'green') want[i] = v * ease(cl((t - since - REACT[id]) / .35));
    else { const bt = id === 'MX' && mxLate(since) ? SLIPS.MX.brakeT : BRAKE, u = cl((t - since) / bt); want[i] = u < 1 ? v * (1 - u) * (1 - u) : 0; } }
  const mov = want.map(w => w > 0), x0 = X.slice(), y0 = Y.slice();
  for (let i = 0; i < N; i++) { if (!mov[i]) { VX[i] = 0; continue; }
    // look ahead: an obstacle (shot / waiting ball) in my lane within 110 px → steer around it (to the freer side)
    let steer = 0; for (let j = 0; j < N; j++) { if (j === i || mov[j]) continue; const dx = x0[i] - x0[j], dy = y0[i] - y0[j];
      if (dx > 0 && dx < 110 && Math.abs(dy) < GAP) steer += (dy >= 0 ? 1 : -1) * (GAP - Math.abs(dy)) / GAP * (1 - dx / 110); }
    X[i] -= want[i] * dt; Y[i] += (steer * 60 + (LANE[i] + DR[i] * cl((COLX[POS0[IDS[i]][0]] - X[i]) / 300) - Y[i]) * (steer ? 0 : .5)) * dt * cl(want[i] / 20); }
  // overlap resolution: moving vs moving share, moving vs fixed takes it all; 3 passes
  for (let it = 0; it < 6; it++) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { if (!mov[i] && !mov[j]) continue;
    const dx = X[i] - X[j], dy = Y[i] - Y[j], d = Math.hypot(dx, dy); if (d >= GAP || d === 0) continue;
    const ov = GAP - d, nx = dx / d, ny = dy / d, wi = mov[i] ? (mov[j] ? .5 : 1) : 0, wj = mov[j] ? (mov[i] ? .5 : 1) : 0;
    X[i] += nx * ov * wi; Y[i] += ny * ov * wi; X[j] -= nx * ov * wj; Y[j] -= ny * ov * wj; }
  for (let i = 0; i < N; i++) { if (!mov[i]) continue; X[i] = Math.min(X[i], x0[i]); Y[i] = cl(Y[i], 228, 1006);   // never pushed backwards (to the right)
    VX[i] = (x0[i] - X[i]) / dt; PH[i] += Math.hypot(X[i] - x0[i], Y[i] - y0[i]) / 7; }
  // the scripted slips (exact, eased) — on top, during «red»
  const sx = new Array(N).fill(0), sy = new Array(N).fill(0);
  for (const [id, q] of Object.entries(SLIPS)) { if (!q.move) continue; const i = IDS.indexOf(id), u = ease(cl((t - q.move[0]) / (q.move[1] - q.move[0])));
    if (t >= q.move[0] && DEAD[id] == null) {
      // fix1: the slip goes into free space — forward (left), bent away from the nearest neighbour, length |move|
      // (24 directions × lengths from |move| down to 4 px: keep ≥ GAP to every other ball, prefer the longest, then the most «forward»)
      if (!SDIR[id]) { const M = Math.hypot(q.move[2], q.move[3]); let best = null;
        let far = null; for (let L = M; L >= 3 && !best; L -= 1) for (let k = 0; k < 24; k++) { const a = PI_ + k / 24 * 2 * Math.PI, nx = X[i] + Math.cos(a) * L, ny = Y[i] + Math.sin(a) * L;
          let md = 1e9; for (const fr of [.35, .7, 1]) { const px = X[i] + (nx - X[i]) * fr, py = Y[i] + (ny - Y[i]) * fr;   // fix2: the whole path, not only its end
            for (let j = 0; j < N; j++) { if (j === i) continue; md = Math.min(md, Math.hypot(X[j] - px, Y[j] - py)); } }
          if (!far || md > far.md) far = { md, v: [Math.cos(a) * L, Math.sin(a) * L] };
          if (md >= GAP) { const sc = -Math.cos(a); if (!best || sc > best.sc) best = { sc, v: [Math.cos(a) * L, Math.sin(a) * L] }; } }
        SDIR[id] = best ? best.v : far.v; if (!best) console.log(`slip ${id}: no free room, the freest direction (${far.md.toFixed(1)} px to a neighbour)`); }
      sx[i] = SDIR[id][0] * u; sy[i] = SDIR[id][1] * u; } }
  for (const [id, q] of Object.entries(SLIPS)) if (t >= q.shot - 1e-9 && DEAD[id] == null) { DEAD[id] = t; const i = IDS.indexOf(id);
    if (q.move) { X[i] += SDIR[id][0]; Y[i] += SDIR[id][1]; sx[i] = sy[i] = 0; }
    EV.push({ type: 'shot', id, t: +q.shot.toFixed(4), tower: q.tower, kind: q.kind, why: q.why, x: +X[i].toFixed(2), y: +Y[i].toFixed(2) }); }
  if (n >= -T0 * FPS) frames.push(IDS.map((id, i) => { const dead = DEAD[id] != null; const q = SLIPS[id];
    return [+(X[i] + sx[i]).toFixed(2), +(Y[i] + sy[i]).toFixed(2), dead ? (q && q.kind === 'fire' ? 2 : 1) : 0, +VX[i].toFixed(2), +PH[i].toFixed(3)]; }));
}
return { frames, EV };
}
// fix1: every player gets a TARGET place at 45 s (leaders ≈ x 1000 = 40 % of the path, laggards ≈ x 1300 = 10 %), drawn at random and NOT
// in the order of the start grid — so back-row runners overtake front-row strollers. The speed that gets there is found by 4 passes of the sim.
const XF = {}; { const order = IDS.slice(); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((id, k) => XF[id] = XF0 + (XF1 - XF0) * (k / (order.length - 1))); }
const greenT = (() => { let g = 0; for (let t = T0; t < DUR; t += .05) if (lightAt(t).L === 'green') g += .05; return g; })();
for (const id of IDS) if (!SLIPS[id]) SP[id] = (COLX[POS0[id][0]] - XF[id]) / (greenT - .5);
let run;
for (let pass = 0; pass < 4; pass++) { run = simulate(SP); const last = run.frames[run.frames.length - 1];
  IDS.forEach((id, i) => { if (SLIPS[id] || last[i][2]) return; const done = COLX[POS0[id][0]] - last[i][0], want = COLX[POS0[id][0]] - XF[id]; SP[id] = cl(SP[id] * want / Math.max(20, done), 6, 45); }); }
const { frames, EV } = run;
// fix2: the story needs Belgium right next to Norway («Don't move!» at 21 s): AFTER the simulation BE trades names (columns of the frames)
// with Norway's nearest living neighbour — the crowd's motion stays exactly the same, only two flags change places.
{ const F = frames[Math.round(21 * FPS)], k = IDS.indexOf('NO'), ib = IDS.indexOf('BE');
  const nb = IDS.map((id, i) => [i, Math.hypot(F[i][0] - F[k][0], F[i][1] - F[k][1])]).filter(([i]) => i !== k && !SLIPS[IDS[i]] && F[i][2] === 0).sort((a, b) => a[1] - b[1])[0][0];
  if (nb !== ib) { for (const Fr of frames) { const q = Fr[nb]; Fr[nb] = Fr[ib]; Fr[ib] = q; } const q = POS0.BE; POS0.BE = POS0[IDS[nb]]; POS0[IDS[nb]] = q; }
  console.log(`BE takes the place of ${IDS[nb]} (next to NO at 21 s)`); }
console.log(`green ${greenT.toFixed(1)} s; speeds ${Math.min(...Object.values(SP)).toFixed(1)}..${Math.max(...Object.values(SP)).toFixed(1)} px/s`);
for (const q of TURNS) EV.push({ type: 'turn', to: q.to, t: q.t0, t1: q.t1 });
for (const [id, q] of Object.entries(SLIPS)) { if (q.wob) EV.push({ type: 'wobble', id, t: q.wob[0], t1: q.wob[1] }); if (q.ah) EV.push({ type: 'ah', id, t: q.ah[0], t1: q.ah[1] }); if (q.shiver) EV.push({ type: 'shiver', id, t: q.shiver[0], t1: q.shiver[1] }); if (q.move) EV.push({ type: 'slip', id, t: q.move[0], t1: q.move[1] }); if (q.fast) EV.push({ type: 'fast', id, t: q.fast[0], t1: q.fast[1] + q.brakeT }); }
EV.sort((a, b) => a.t - b.t);
mkdirSync('out/long_squid_probe', { recursive: true });
const out = { seed: SEED, fps: FPS, dur: DUR, r: R, ids: IDS, num: NUM, grid: POS0, turns: TURNS, red: RED, brake: BRAKE, towers: TOWERS, slips: SLIPS, events: EV, frames };
writeFileSync('out/long_squid_probe/positions.json', JSON.stringify(out));
const fx = frames[0].map(q => q[0]), last = frames[frames.length - 1].map(q => q[0]);
console.log(`seed ${SEED}: ${frames.length} frames; front at 0 s x=${Math.min(...fx).toFixed(0)} (walked ${(1440 - Math.min(...fx)).toFixed(0)} px = ${((1440 - Math.min(...fx)) / 10.2).toFixed(0)} %), back x=${Math.max(...fx).toFixed(0)}; at end front x=${Math.min(...last).toFixed(0)}`);
console.log('shots', EV.filter(e => e.type === 'shot').map(e => `${e.id}@${e.t} (${e.x},${e.y}) #${NUM[e.id]}`).join('  '));
