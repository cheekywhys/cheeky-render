// tools/arena/squid_g1_plan.mjs — long_squid_g1: GAME 1 «RED LIGHT, GREEN LIGHT» whole (02:30 on the timer + the end), simulated ONCE
//   node tools/arena/squid_g1_plan.mjs            → out/long_squid_g1/positions.json
// 0–45 s = the accepted probe EXACTLY (the same code, seed, turns, slips; the speeds are tuned on 0–45 s first, as in squid_plan.mjs).
// 45 s → the end = phase 2: own speeds per player (tuned to a planned crossing time; 8 laggards to a planned place short of the line),
// 12 more players caught by the honest rule (each moves on «red» → shot within 0.8 s; squid_red_check.mjs proves it), players who are
// fully past the finish line (centre x ≤ 390) are SAFE: they walk to a free spot behind the line (never over the doll) and stop.
// At 150.0 (00:00) everybody alive and not safe is eliminated (the time-out volley from all 4 towers, 150.3 … 153.3).
// Frames: [x, y, state, vx, step phase]; state 0 alive, 1 shot (normal), 2 fire, 3 SAFE, 4 ice, 5 chem (the green runner), 6 chem neighbour.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
const SEED = 7, FPS = 60, T0 = -.6, R = 30, GAP = 64, DUR1 = 45, GAME = 150, VEND = 158.0, FIN = 420, SAFE_X = FIN - R;
let s = SEED >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// ======================= the probe part — VERBATIM order of every rnd() call (keeps 0–45 s identical) =======================
const IDS = ['BR', 'AR', 'JP', 'MX', 'IN', 'EG', 'IT', 'CA', 'AU', 'NG', 'KR', 'NL', 'CH', 'GR', 'JM', 'US', 'CN', 'RU', 'UA', 'DE', 'FR', 'GB', 'ES', 'TR', 'PL', 'ID', 'PH', 'VN', 'SA', 'PT',
  'MA', 'RO', 'IE', 'CI', 'MY', 'LR', 'DK', 'NZ', 'NO', 'SE', 'NP', 'FI', 'BT', 'KE', 'LK', 'MN', 'LB', 'ZA', 'CY', 'PE', 'TH', 'CO', 'CL', 'BE', 'HR', 'CZ', 'KZ', 'PK', 'GH', 'AT'];
const N = IDS.length;
const COLX = [1440, 1508, 1576, 1644, 1712], ROWY = Array.from({ length: 12 }, (_, k) => 230 + k * 70);
const FIX = { JM: [0, 4], IT: [1, 7], NO: [2, 2], DE: [1, 2], MX: [0, 10], BR: [2, 9] };
const cells = []; for (let c = 0; c < 5; c++) for (let r = 0; r < 12; r++) cells.push([c, r]);
const taken = new Set(Object.values(FIX).map(q => q.join(','))); const free = cells.filter(q => !taken.has(q.join(',')));
for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
const POS0 = {}; let fi = 0; for (const id of IDS) POS0[id] = FIX[id] || free[fi++];
const nums = Array.from({ length: 60 }, (_, i) => i + 1); for (let i = 59; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
const NUM = Object.fromEntries(IDS.map((id, i) => [id, nums[i]]));
// ---- the lights. Probe turns + phase 2 (the lengths vary: short greens, «quick» reds that come unexpectedly early)
const TURNS1 = [{ to: 'face', t0: 3.2 }, { to: 'back', t0: 7.6 }, { to: 'face', t0: 10.4 }, { to: 'back', t0: 14.0 }, { to: 'face', t0: 17.5 }, { to: 'back', t0: 24.5 }, { to: 'face', t0: 28.4 }, { to: 'back', t0: 33.5 }, { to: 'face', t0: 40.0 }];
const TURNS2 = [[45.2, 'back'], [50.0, 'face'], [54.5, 'back'], [57.0, 'face', 'quick'], [61.0, 'back'], [65.5, 'face'], [71.0, 'back'], [75.5, 'face'], [83.0, 'back'], [86.0, 'face'],
  [88.5, 'back'], [93.0, 'face'], [99.0, 'back'], [103.0, 'face'], [108.5, 'back'], [111.0, 'face', 'quick'], [116.0, 'back'], [120.5, 'face'], [125.5, 'back'], [129.5, 'face'],
  [134.5, 'back'], [137.5, 'face', 'quick'], [138.8, 'back', 'quick'], [148.6, 'face']].map(([t0, to, q]) => ({ to, t0, ...(q ? { quick: true } : {}) }));
const TURNS = [...TURNS1, ...TURNS2].map(q => ({ ...q, t1: q.t0 + 1.0 }));
const BRAKE = .3, SPRINT0 = 138.8, SPRINT = 1.8;   // the last green: everybody runs (×1.8)
const lightAt = t => { let L = 'green', since = T0; for (const q of TURNS) if (t >= q.t0) { L = q.to === 'face' ? 'red' : 'green'; since = q.t0; } return { L, since }; };
const RED = []; TURNS.forEach((q, i) => { if (q.to !== 'face') return; const nx = TURNS[i + 1]; RED.push({ a: q.t0 + BRAKE, b: nx ? nx.t0 : VEND + 1, turn: q.t0 }); });
const SPLO = 13, SPHI = 34;
const SP = {}, REACT = {}; for (const id of IDS) { REACT[id] = .1 + .35 * rnd(); const u = rnd(); SP[id] = SPLO + (SPHI - SPLO) * u * u * (3 - 2 * u); }
SP.JM = 26; SP.IT = 24; SP.NO = 22; SP.MX = 27; SP.BR = 24;
const SLIPS = {
  JM: { why: 'lost balance and stepped', wob: [3.55, 3.85], move: [3.85, 4.05, -15, 3], shot: 4.2, tower: 1, kind: 'normal' },
  IT: { why: 'sneezed and jerked', ah: [11.65, 12.45], move: [12.5, 12.6, -11, 2], shot: 12.85, tower: 3, kind: 'normal' },
  NO: { why: 'shivered and twitched', shiver: [19.6, 22.0], move: [22.0, 22.1, -7, -3], shot: 22.26, tower: 0, kind: 'normal' },
  MX: { why: 'ran too fast, could not stop', fast: [24.5, 28.4], brakeT: 1.0, shot: 29.3, tower: 2, kind: 'fire' } };
const MXFAST = 80;
const TOWERS = [{ x: 694, y: 157.5, sym: 'tri' }, { x: 1245, y: 157.5, sym: 'circle' }, { x: 78, y: 954, sym: 'square' }, { x: 1843, y: 954, sym: 'circle' }];
const XF0 = 930, XF1 = 1370, DRIFT = 42;
const DR = IDS.map((id, i) => { const h = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return DRIFT * (2 * (h - Math.floor(h)) - 1); });
const JIT = IDS.map(() => (rnd() - .5) * 6);
const ease = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const dt = 1 / FPS;
const mxLate = since => since === SLIPS.MX.fast[1];
const XF = {}; { const order = IDS.slice(); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((id, k) => XF[id] = XF0 + (XF1 - XF0) * (k / (order.length - 1))); }
// ======================= phase 2 data (all names are FINAL names, after the probe's BE swap — see NAME below) =======================
const LAG = { TH: 456, PK: 520, ZA: 565, BT: 610, KZ: 655, PT: 700, ID: 748, PH: 800 };   // the 8 laggards → x at 150 s (TH: just short — «Oh no…»; PH last — «Wait for me!»)
const FIRST = 'KE', FIRST_T = 100.4, LASTCH = 'CH', LASTCH_T = 147.4;                  // Kenya the runner crosses first; the calm Swiss at the last moment
const SAYS = new Set(['BR', 'BE', 'IT']);                                                  // the probe speakers stay alive (nobody is shot twice for a story)
// selection preferences (the idea of the country): ice → a hot country; chem → a light flag (the green reads)
const HOT = ['EG', 'SA', 'IN', 'NG', 'GH', 'LK', 'MY', 'CO', 'PE', 'VN', 'MA', 'CI', 'LR', 'AU'];
const LIGHTF = ['JP', 'KR', 'CY', 'FI', 'GR', 'AR', 'GB', 'PL', 'IE', 'CA'];
// E = phase-2 eliminations (12). reason ≤ 2× each: stumble, late, look, foot, pushed, flinch. Times inside «red» (watch = turn + 0.3 s).
const E2 = [
  { key: 'E5', hy: 420, reason: 'stumble', why: 'stumbled on the stop', kind: 'normal', sel: 50.3, wob: [50.35, 50.65], move: [50.65, 50.85], len: 14, ang: Math.PI, shot: 51.0 },
  { key: 'E6', hy: 820, reason: 'late', why: 'quick red: braked too late', kind: 'normal', sel: 57.0, brakeT: .95, shot: 58.0 },
  { key: 'E7', hy: 600, reason: 'look', why: 'looked back', kind: 'ice', sel: 65.8, pref: HOT, look: [65.9, 66.35], move: [66.3, 66.45], len: 7, ang: 0, shot: 66.6, buddy: 'brrr' },
  { key: 'E8', hy: 400, reason: 'foot', why: 'balanced on one foot, put it down', kind: 'normal', sel: 75.5, walking: true, oneFoot: [75.9, 79.9], move: [79.9, 80.0], len: 6, ang: Math.PI, shot: 80.15, scope: [77.6, 80.55] },
  { key: 'E9', hy: 760, reason: 'pushed', why: 'pushed from behind', kind: 'normal', sel: 86.0, pusher: true, lunge: [86.1, 86.35], move: [86.35, 86.55], len: 11, ang: Math.PI, shot: 86.8 },
  { key: 'E10', hy: 340, reason: 'look', why: 'looked back', kind: 'normal', sel: 94.8, look: [94.9, 95.35], move: [95.25, 95.4], len: 7, ang: 0, shot: 95.6, close: [93.7, 94.8], needFlinch: true },
  { key: 'E11', reason: 'flinch', why: 'flinched at the shot next to it', kind: 'normal', of: 'E10', move: [95.9, 96.0], len: 7, shot: 96.5 },
  { key: 'E12', hy: 640, reason: 'stumble', why: 'stumbled on the stop', kind: 'chem', sel: 103.3, pref: LIGHTF, wob: [103.35, 103.6], move: [103.6, 103.8], len: 12, ang: Math.PI, shot: 104.0, chem: true },
  { key: 'E13', reason: 'pushed', why: 'knocked by the green one', kind: 'chem2', of: 'E12', move: [105.7, 105.85], len: 12, shot: 106.0 },
  { key: 'E14', hy: 860, reason: 'late', why: 'quick red: braked too late', kind: 'normal', sel: 111.0, brakeT: .95, shot: 112.0, needFlinch: true },
  { key: 'E15', reason: 'flinch', why: 'flinched at the shot next to it', kind: 'normal', of: 'E14', move: [112.3, 112.4], len: 7, shot: 112.9 },
  { key: 'E16', hy: 480, reason: 'foot', why: 'balanced on one foot, put it down', kind: 'normal', sel: 129.5, walking: true, oneFoot: [129.9, 131.0], move: [131.0, 131.1], len: 6, ang: Math.PI, shot: 131.25 } ];
const CHEM = { green: .5, run: 1.7, pop: 2.0, popDur: .4 };   // after the chem shot: greening 0–0.5, panic run 0.5–1.7 → contact, both pop at 2.0
const ICE_GONE = 1.85;   // frost 0.8 + hold 0.05 + shatter 1.0 → no body after
const MASS0 = 150.3, MASSDT = 3.0 / 7;   // 8 shots 150.3 … 153.3
// ---- the safe spots behind the line (fix1, owner 13.12, variant A): the WHOLE zone x ≤ 390, top to bottom, a loose heap with scatter —
// L = left of the doll (two loose columns x ≈ 46 / 100, entered over the doll's head at y 232, filled bottom-up per column),
// U = under the doll's feet (hex rows, x 160..332, entered down the strip between the doll and the line, filled far-first),
// R = right of the doll in the strip (x ≈ 362) — only the very last ones, a slot that keeps the lanes of the walkers still coming open.
// Neighbours ≥ 48 px apart (overlap ≤ 20 % of the diameter); never on the doll (head / dress / legs), the bottom-left tower, the frame edge or under the board.
const DOLL_RECTS = [[141, 319, 258, 430], [148, 312, 430, 622], [178, 282, 622, 748]], TOWER_R = [0, 152, 852, 1080];
const SPOTS = (() => { const Q = { L: [], U: [], R: [] }, hsh = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hitR = (x, y, [a, b, c, d], m) => Math.hypot(x - Math.max(a, Math.min(x, b)), y - Math.max(c, Math.min(y, d))) < 30 + m;
  const ok = (x, y, m = 2) => !DOLL_RECTS.some(q => hitR(x, y, q, m)) && !hitR(x, y, TOWER_R, 0);
  const all = [], far = (x, y) => all.every(q => Math.hypot(q.x - x, q.y - y) >= 49);   // scatter ±3 px, then every two places ≥ 49 px apart
  // L: left of the doll, a loose zigzag heap (x ≈ 44 / 99 alternately, 28 px a step) from the tree (y 238) down to above the tower; filled top-down,
  //    entered from below along the passage y 800 under the doll's feet (between the legs and the tower)
  for (let k = 0; k < 21; k++) { const x = (k % 2 ? 99 : 44) + (hsh(k * 7.7) - .5) * 8, y = 244 + k * 28 + (hsh(k * 3.1) - .5) * 6; if (ok(x, y) && x >= 38 && far(x, y)) { const s = { x, y, g: 'L' }; Q.L.push(s); all.push(s); } }
  // U: under the doll, rows 50 px apart (a runner walks along its row past the rows above / below at ≥ 50 px), entered from the corridor x 392 at the line
  [[850, [193, 247, 301]], [900, [220, 274, 328]], [950, [193, 247, 301]], [1000, [220, 274, 328]]].forEach(([y, xs], r) =>
    xs.forEach((x0, k) => { const x = x0 + (hsh(r * 11 + k) - .5) * 5; if (ok(x, y) && far(x, y)) { const s = { x, y, g: 'U', row: r }; Q.U.push(s); all.push(s); } }));
  // R: right of the doll, by the dress and the legs (≥ 49 px from the corridor x 392, so the runners and the walkers at the line pass them)
  for (const [x, y] of [[343, 458], [343, 513], [343, 568], [326, 672], [326, 727]]) { if (ok(x, y, 0) && far(x, y)) { const s = { x, y, g: 'R' }; Q.R.push(s); all.push(s); } }  const lk = s => s.y < 752 ? s.y : 1000 + s.x;   // top-down: the path comes up from below, past empty places only; the lowest ones (by the passage y 800) — the far end of the passage first
  Q.L.sort((p, q) => lk(p) - lk(q));
  Q.U.sort((p, q) => Math.hypot(q.x - 366, q.y - 770) - Math.hypot(p.x - 366, p.y - 770));   // far-first from the entry
  return Q; })();
const SAFE_SP = 85;   // they RUN to their place (relief)
// ======================= the simulation =======================
// opt.until — last simulated time; opt.SP1 — phase-1 speeds (by sim index); opt.SP2 — phase-2 speeds (by sim index); opt.NAME — final names
function simulate(opt) {
  const { until, SP1, SP2, NAME, phase2, FB } = opt, steps = Math.round((until - T0) * FPS);
  const X = IDS.map(id => COLX[POS0[id][0]]), Y = IDS.map((id, i) => ROWY[POS0[id][1]] + JIT[i]), LANE = Y.slice(), VX = new Array(N).fill(0), PH = new Array(N).fill(0);
  const DEAD = {}, KIND = {}, GONE = new Array(N).fill(false), frames = [], EV = [], SDIR = {};
  const SAFE = new Array(N).fill(null), PATH = new Array(N).fill(null), ARR = new Array(N).fill(null); const FAST = new Array(N).fill(1), usedR = new Set(), TAKEN = new Set(), PEND = new Array(N).fill(null), PENDN = { L: 0, U: 0 };
  // the place is given at the GATE of its area (the head of a column / the entry under the doll): the farthest free one whose straight way there
  // passes no taken place (≥ 50 px) — so nobody walks through somebody sitting, and nobody overtakes into a place behind a sitting one
  const segD = (p, a, b) => { const ux = b.x - a.x, uy = b.y - a.y, L2 = ux * ux + uy * uy || 1, w = cl(((p.x - a.x) * ux + (p.y - a.y) * uy) / L2); return Math.hypot(p.x - a.x - ux * w, p.y - a.y - uy * w); };
  const clearWay = (a, s, me = -1, run = true) => { for (const q of TAKEN) if (q !== s && segD(q, a, s) < 50) return false;   // passes no taken place (sitting or promised) …
    if (run) for (let j = 0; j < N; j++) if (j !== me && SAFE[j] != null && ARR[j] == null && PATH[j] && PATH[j].length && !PEND[j]) { const T = PATH[j][PATH[j].length - 1]; if (segD(s, { x: X[j], y: Y[j] }, T) < 50) return false; }   // … and is not on the way of one still running to its place
    for (let k = 1; k < 12; k++) { const px = a.x + (s.x - a.x) * k / 12, py = a.y + (s.y - a.y) * k / 12; if (DOLL_RECTS.some(([x0, x1, y0, y1]) => Math.hypot(px - Math.max(x0, Math.min(px, x1)), py - Math.max(y0, Math.min(py, y1))) < 30)) return false; }   // … and never over the doll
    return true; };
  // U: the row nearest to the runner with a free place, its leftmost free place (a row fills from the far end: the way along it passes nobody)
  const pickU = i => { const F = SPOTS.U.filter(s => !TAKEN.has(s)); if (!F.length) return pickSpot(i, 'L');
    const busy = s => { for (let j = 0; j < N; j++) if (j !== i && SAFE[j] != null && ARR[j] == null && PATH[j] && PATH[j].length) { const T = PATH[j][PATH[j].length - 1]; if (T.g === 'U' && T.row === s.row && T.x < s.x) return true; } return false; };   // one still walking further along this row
    F.sort((p, q) => Math.abs(p.y - Y[i]) - Math.abs(q.y - Y[i]) || p.x - q.x); const rows = [...new Set(F.map(s => s.row))];
    for (const r of rows) { const s = F.filter(q => q.row === r).sort((p, q) => p.x - q.x)[0]; if (!busy(s)) { TAKEN.add(s); return s; } }
    const s = F.filter(q => q.row === F[0].row).sort((p, q) => p.x - q.x)[0]; TAKEN.add(s);   // never a place right of a free one in its row
    for (let j = 0; j < N; j++) if (j !== i && SAFE[j] != null && ARR[j] == null && PATH[j] && PATH[j].length) { const T = PATH[j][PATH[j].length - 1];   // one walking further along this row:
      if (T.g === 'U' && T.row === s.row && T.x < s.x && Math.abs(Y[i] - s.y) < Math.abs(Y[j] - s.y)) { PATH[j][PATH[j].length - 1] = s; return T; } }   // the nearer one takes the far place
    return s; };
  // at the gate (392, 800): L — the highest free place of the heap left of the doll (along the passage, then up); U — the deepest row, its leftmost free place
  const gateWay = g => { const free = s => !TAKEN.has(s); let sp = g === 'L' ? SPOTS.L.find(free) : null;
    if (sp) { TAKEN.add(sp); return [{ x: sp.x, y: 800 }, sp]; }
    const walking = new Set(); for (let j = 0; j < N; j++) if (SAFE[j] != null && ARR[j] == null && PATH[j] && PATH[j].length) { const T = PATH[j][PATH[j].length - 1]; if (T.g === 'U') walking.add(T.row); }
    const U = SPOTS.U.filter(free).sort((p, q) => (walking.has(p.row) - walking.has(q.row)) || q.y - p.y || p.x - q.x); sp = U[0] || /* a row nobody is walking along yet; the deepest; its leftmost */ SPOTS.L.find(free) || SPOTS.R.find(free); TAKEN.add(sp);
    return sp.g === 'L' ? [{ x: sp.x, y: 800 }, sp] : [{ x: 392, y: sp.y, exact: 1 }, sp]; };
  const freeN = g => SPOTS[g].filter(s => !TAKEN.has(s)).length - PENDN[g];
  const pickSpot = (i, g, col) => { const cur = { x: X[i], y: Y[i] }; let C = SPOTS[g].filter(s => !TAKEN.has(s) && (col == null || s.col === col));
    if (!C.length) C = SPOTS[g].filter(s => !TAKEN.has(s)); if (!C.length) C = [...SPOTS.L, ...SPOTS.U, ...SPOTS.R].filter(s => !TAKEN.has(s));
    C.sort(g === 'L' ? (p, q) => q.y - p.y : (p, q) => Math.hypot(q.x - 366, q.y - 770) - Math.hypot(p.x - 366, p.y - 770));   // U: far-first from its gate
    const from = s => g === 'L' ? { x: s.x, y: 232 } : cur, clear = s => clearWay(from(s), s, i, g !== 'L');
    const sp = C.find(clear) || C.find(s => clearWay(from(s), s, i, false)) || (process.env.DBG && console.log('fallback', nm(i))) || C.sort((p, q) => Math.hypot(p.x - cur.x, p.y - cur.y) - Math.hypot(q.x - cur.x, q.y - cur.y))[0]; TAKEN.add(sp); if (process.env.DBG) console.log('pick', nm(i), g, col, Math.round(cur.x), Math.round(cur.y), '->', Math.round(sp.x), Math.round(sp.y), 'cands', C.length); return sp; };
  const VD = new Array(N).fill(0);   // virtual walked distance in phase 2 (keeps counting after the crossing: the tuning measure)
  const CROSS = {}, LATE = {}, SEL = {}, reserved = new Set(), byName = {}; if (NAME) NAME.forEach((n, i) => byName[n] = i);
  const nm = i => NAME ? NAME[i] : IDS[i];
  if (phase2) { for (const n of [FIRST, LASTCH, ...Object.keys(LAG), ...SAYS]) reserved.add(byName[n]); }
  const SL = [];   // active scripted slips of phase 2: { i, move:[a,b], len, ang, shot, kind, why, key, tower }
  const nearSpot = k => { const P = PATH[k]; if (!P) return true; const w = P[P.length - 1]; return P.length === 1 && Math.hypot(w.x - X[k], w.y - Y[k]) < 75; };
  const isAlive = j => DEAD[IDS[j]] == null && SAFE[j] == null;
  const lastTower = { v: -1 };
  const pickTower = (x, y) => { let best = -1, bd = 1e9; TOWERS.forEach((T, k) => { if (k === lastTower.v) return; const d = Math.hypot(T.x - x, T.y - y); if (d < bd) { bd = d; best = k; } }); lastTower.v = best; return best; };
  const freeDir = (i, L0, ang) => {   // the slip goes into free room: the longest length ≤ L0, then the closest to the wished angle
    let best = null, far = null;
    for (let L = L0; L >= 3 && !best; L -= 1) for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * Math.PI, nx = X[i] + Math.cos(a) * L, ny = Y[i] + Math.sin(a) * L; let md = 1e9;
      for (const fr of [.35, .7, 1]) { const px = X[i] + (nx - X[i]) * fr, py = Y[i] + (ny - Y[i]) * fr; for (let j = 0; j < N; j++) { if (j === i || GONE[j]) continue; md = Math.min(md, Math.hypot(X[j] - px, Y[j] - py)); } }
      if (!far || md > far.md) far = { md, v: [Math.cos(a) * L, Math.sin(a) * L] };
      if (md >= GAP) { const sc = Math.cos(a - ang); if (!best || sc > best.sc) best = { sc, v: [Math.cos(a) * L, Math.sin(a) * L] }; } }
    return best ? best.v : far.v; };
  // candidates: alive, free, inside the field view, and ≥ 150 px from every body still lying there (no clusters of bodies = no jams, the events spread)
  const cand = (t, f) => { const out = []; for (let j = 0; j < N; j++) { if (!isAlive(j) || reserved.has(j) || IDS[j] in SLIPS) continue; if (X[j] < 500 || X[j] > 1480 || Y[j] < 290 || Y[j] > 960) continue;
    let near = false; for (let q = 0; q < N && !near; q++) if (DEAD[IDS[q]] != null && !GONE[q] && Math.hypot(X[q] - X[j], Y[q] - Y[j]) < 150) near = true; if (near) continue; if (f && !f(j)) continue; out.push(j); } return out; };
  const nearest = (i, f) => { let b = -1, bd = 1e9; for (let j = 0; j < N; j++) { if (j === i || !isAlive(j) || reserved.has(j) || IDS[j] in SLIPS) continue; const d = Math.hypot(X[j] - X[i], Y[j] - Y[i]); if (f && !f(j, d)) continue; if (d < bd) { bd = d; b = j; } } return b; };
  const choose = (list, pref, cx = 1000, cy = 620) => { if (!list.length) return -1; if (pref) { for (const n of pref) { const j = list.find(j => nm(j) === n); if (j != null) return j; } }
    return list.slice().sort((a, b) => Math.hypot(X[a] - cx, Y[a] - cy) - Math.hypot(X[b] - cx, Y[b] - cy))[0]; };
  let chemRun = null; const hx = () => { let s = 0, k = 0; for (let j = 0; j < N; j++) if (isAlive(j)) { s += X[j]; k++; } return k ? s / k : 1000; };   // the crowd's middle
  for (let n = 0; n <= steps; n++) {
    const t = T0 + n * dt, { L, since } = lightAt(t), P2 = phase2 && t >= DUR1;
    // ---- phase 2 selections (inside the sim: the state decides who)
    if (P2) for (const e of E2) { if (SEL[e.key] != null || t < (e.sel ?? e.move?.[0] ?? e.shot) - 1e-9) continue;
      let j = -1;
      if (e.of) { const o = SEL[e.of], oi = o.i;
        if (e.kind === 'chem2') j = o.partner; else j = nearest(oi, (k, d) => d < 140 && X[k] > 470); }
      else if (e.brakeT) j = choose(cand(t, k => VX[k] > 14 && X[k] > 560 && (!e.needFlinch || nearest(k, (q, d) => d < 105 && X[q] > 470) >= 0)), e.pref, hx(), e.hy);
      else if (e.pusher) { const L1 = cand(t, k => VX[k] > 6 && [...Array(N).keys()].some(p => p !== k && isAlive(p) && !reserved.has(p) && X[p] - X[k] > 48 && X[p] - X[k] < 86 && Math.abs(Y[p] - Y[k]) < 24)); j = choose(L1, e.pref, hx(), e.hy); }
      else if (e.chem) { const L1 = cand(t, k => chemPartner(k) >= 0); j = choose(L1, e.pref, hx(), e.hy); }
      else if (e.walking) j = choose(cand(t, k => VX[k] > 12), e.pref, hx(), e.hy);
      else if (e.needFlinch) j = choose(cand(t, k => nearest(k, (q, d) => d < 105 && X[q] > 470) >= 0), e.pref, hx(), e.hy);
      else j = choose(cand(t), e.pref, hx(), e.hy);
      if (j < 0) throw new Error(`no candidate for ${e.key} at ${t.toFixed(2)}`);
      if (e.needFlinch && e.brakeT == null) {}
      const rec = { i: j, key: e.key }; SEL[e.key] = rec; reserved.add(j);
      if (e.brakeT) LATE[j] = { since: lightAt(e.sel + .001).since, bt: e.brakeT };
      if (e.pusher) { let pb = -1, pd = 1e9; for (let p = 0; p < N; p++) { if (p === j || !isAlive(p)) continue; const dx = X[p] - X[j], dy = Y[p] - Y[j]; if (dx > 48 && dx < 86 && Math.abs(dy) < 24 && dx < pd) { pd = dx; pb = p; } } rec.pusher = pb; reserved.add(pb); }
      if (e.chem) { rec.partner = chemPartner(j); reserved.add(rec.partner); }
      if (e.buddy) { rec.buddy = nearest(j, (k, d) => d < 140); if (rec.buddy >= 0) reserved.add(rec.buddy); }
      if (e.needFlinch) { /* the flincher is chosen at its own time (nearest then) */ }
      if (e.move) SL.push({ i: j, e }); }
    function chemPartner(k) {   // a neighbour 110..230 px away with a clear straight path (nobody else within 58 px of it)
      let best = -1, bd = 1e9;
      for (let q = 0; q < N; q++) { if (q === k || !isAlive(q) || reserved.has(q) || IDS[q] in SLIPS) continue; const d = Math.hypot(X[q] - X[k], Y[q] - Y[k]); if (d < 110 || d > 230 || X[q] < 470) continue;
        let clear = true; for (let o = 0; o < N && clear; o++) { if (o === k || o === q || GONE[o]) continue; const ux = X[q] - X[k], uy = Y[q] - Y[k], w = cl(((X[o] - X[k]) * ux + (Y[o] - Y[k]) * uy) / (d * d)), px = X[k] + ux * w, py = Y[k] + uy * w; if (Math.hypot(X[o] - px, Y[o] - py) < 60) clear = false; }
        if (clear && d < bd) { bd = d; best = q; } }
      return best; }
    // ---- walking
    const want = new Array(N).fill(0);
    for (let i = 0; i < N; i++) { const id = IDS[i]; if (DEAD[id] != null || SAFE[i] != null) continue;
      let v = id === 'MX' && t >= SLIPS.MX.fast[0] && t < SLIPS.MX.fast[1] + SLIPS.MX.brakeT ? MXFAST : SP1[i];
      if (t >= DUR1 && SP2) { const gc = FB.GC[i], g = gc[Math.min(gc.length - 1, Math.round((t - DUR1) * FPS))], xd = FB.X0[i] - FB.NEED[i] * g / FB.GT[i];   // follow the planned progress (a soft rubber band)
        v = SP2[i] * (t >= SPRINT0 ? SPRINT : 1) * cl(1 + (X[i] - xd) / 40, .3, 2.2); }
      if (L === 'green') want[i] = v * ease(cl((t - since - REACT[id]) / .35));
      else { const bt = id === 'MX' && mxLate(since) ? SLIPS.MX.brakeT : LATE[i] && LATE[i].since === since ? LATE[i].bt : BRAKE, u = cl((t - since) / bt); want[i] = u < 1 ? v * (1 - u) * (1 - u) : 0; } }
    // the safe ones walk to their spot (any light)
    const sMove = new Array(N).fill(false);
    for (let i = 0; i < N; i++) { if (SAFE[i] == null || ARR[i] != null) continue; sMove[i] = true; }
    const mov = want.map((w, i) => w > 0 || sMove[i]), x0 = X.slice(), y0 = Y.slice();
    for (let i = 0; i < N; i++) { if (!mov[i] || sMove[i]) { if (!mov[i]) VX[i] = 0; continue; }
      if (t >= DUR1) {   // phase 2: look for a FREE lane past the standing obstacles ahead (bodies, the safe ones) — the nearest y with room
        const obst = j => j !== i && !GONE[j] && (!mov[j] || (SAFE[j] == null && want[j] < .75 * want[i]));   // standing ones + slower walkers ahead
        let blk = false; for (let j = 0; j < N; j++) { if (!obst(j)) continue; const dx = x0[i] - x0[j]; if (dx > -10 && dx < 125 && Math.abs(y0[i] - y0[j]) < GAP) { blk = true; break; } }
        const drf = DR[i] * cl((COLX[POS0[IDS[i]][0]] - X[i]) / 300); let ty = LANE[i] + drf;
        if (blk) { ty = null; for (let off = 0; off <= 260 && ty == null; off += 6) for (const sg of [1, -1]) { const yy = y0[i] + sg * off; if (yy < 228 || yy > 1006) continue; let ok = true;
            for (let j = 0; j < N && ok; j++) { if (!obst(j)) continue; const dx = x0[i] - x0[j]; if (dx > -10 && dx < 125 && Math.abs(yy - y0[j]) < GAP + 2) ok = false; }
            if (ok) { ty = yy; break; } }
          if (ty == null) ty = y0[i]; LANE[i] = ty - drf; }   // the new lane is kept (no spring back into the obstacle)
        X[i] -= want[i] * dt * (blk && Math.abs(ty - y0[i]) > 20 ? .35 : 1); Y[i] += cl(ty - Y[i], -70 * dt, 70 * dt) * cl(want[i] / 15 + (blk ? .5 : 0));
      } else {
      let steer = 0; for (let j = 0; j < N; j++) { if (j === i || mov[j] || GONE[j]) continue; const dx = x0[i] - x0[j], dy = y0[i] - y0[j];
        if (dx > 0 && dx < 110 && Math.abs(dy) < GAP) steer += (dy >= 0 ? 1 : -1) * (GAP - Math.abs(dy)) / GAP * (1 - dx / 110); }
      X[i] -= want[i] * dt; Y[i] += (steer * 60 + (LANE[i] + DR[i] * cl((COLX[POS0[IDS[i]][0]] - X[i]) / 300) - Y[i]) * (steer ? 0 : .5)) * dt * cl(want[i] / 20); }
      if (t >= DUR1) VD[i] += want[i] * dt; }
    for (let i = 0; i < N; i++) { if (!sMove[i]) continue; const P = PATH[i]; let w = P[0], dx = w.x - X[i], dy = w.y - Y[i], d = Math.hypot(dx, dy);
      if (d < (w.exact ? 1.5 : 10) && P.length > 1) { P.shift(); w = P[0]; dx = w.x - X[i]; dy = w.y - Y[i]; d = Math.hypot(dx, dy); }
      if (d < 1.5 && P.length === 1 && PEND[i]) { const q = PEND[i]; PENDN[q.g]--; PEND[i] = null; P.shift(); P.push(...gateWay(q.g)); w = P[0]; dx = w.x - X[i]; dy = w.y - Y[i]; d = Math.hypot(dx, dy); }   // at the gate: its place; from here all at one speed (the order holds)
      const sp = SAFE_SP * FAST[i] * (P.length === 1 && !PEND[i] ? cl(d / 30, .25, 1) : 1); if (d > .01) { const st = Math.min(d, sp * dt); X[i] += dx / d * st; Y[i] += dy / d * st; }
      VD[i] += (SP2 ? SP2[i] : 20) * (L === 'green' ? 1 : 0) * dt * (t >= SPRINT0 ? SPRINT : 1);
      if (t - SAFE[i] > 25) { ARR[i] = t; EV.push({ type: 'arrive', id: nm(i), t: +t.toFixed(4), spot: w.g, stuck: true }); continue; }   // blocked: stops where it is
      if (P.length === 1 && d < 1.5 && !PEND[i]) { ARR[i] = t; X[i] = w.x; Y[i] = w.y; EV.push({ type: 'arrive', id: nm(i), t: +t.toFixed(4), spot: w.g }); } }
    for (let it = 0; it < 6; it++) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { if (!mov[i] && !mov[j]) continue; if (GONE[i] || GONE[j]) continue; if (SAFE[i] != null && SAFE[j] != null) continue;
      if ((SAFE[i] != null) !== (SAFE[j] != null) && (t >= 136 && X[SAFE[i] != null ? j : i] < 450 || X[SAFE[i] != null ? i : j] > 380)) continue;   /* fix1: a finisher in the corridor at the line passes the walkers there front / behind (it is never pushed into the ones sitting by the doll) */   /* the last seconds: a walker at the line slips past a finisher in the strip (no wall at the line) */   /* 13.12: the safe ones never push each other (a choke point at the corner waypoint jammed them) */   // two runners push each other; a runner passes a standing one (front / behind)   // the safe ones pass each other (front / behind)
      const dx = X[i] - X[j], dy = Y[i] - Y[j], d = Math.hypot(dx, dy); if (d >= GAP || d === 0) continue;
      const gp = SAFE[i] != null || SAFE[j] != null ? 58 : GAP; if (d >= gp) continue; const ov = gp - d, nx = dx / d, ny = dy / d, wi0 = mov[i] ? (mov[j] ? .5 : 1) : 0, wj0 = mov[j] ? (mov[i] ? .5 : 1) : 0, mixd = (SAFE[i] != null) !== (SAFE[j] != null) && mov[i] && mov[j];
      const wi = mixd ? (SAFE[i] != null ? 0 : 1) : wi0, wj = mixd ? (SAFE[j] != null ? 0 : 1) : wj0;   // fix1: a walker makes way for a finisher running in the corridor at the line (the finisher is never pushed into the ones sitting by the doll)
      X[i] += nx * ov * wi; Y[i] += ny * ov * wi; X[j] -= nx * ov * wj; Y[j] -= ny * ov * wj; }
    for (let i = 0; i < N; i++) { if (!mov[i]) continue;
      if (!sMove[i]) { X[i] = Math.min(X[i], x0[i] + (t >= DUR1 ? 30 * dt : 0)); Y[i] = cl(Y[i], 228, 1006); }   // phase 2: a blocked walker may step back a little (it is green)
      else { Y[i] = cl(Y[i], 228, 1006); X[i] = Math.min(X[i], SAFE_X + 2); }   // a safe one never steps back over the line
      VX[i] = (x0[i] - X[i]) / dt; PH[i] += Math.hypot(X[i] - x0[i], Y[i] - y0[i]) / 7; }
    // ---- the crossing: fully past the line → SAFE, a spot behind the line (far spots first, the right column for the last ones)
    if (P2) for (let i = 0; i < N; i++) { if (!isAlive(i) || X[i] > SAFE_X) continue;
      SAFE[i] = t; CROSS[nm(i)] = t; EV.push({ type: 'cross', id: nm(i), t: +t.toFixed(4), x: +X[i].toFixed(1), y: +Y[i].toFixed(1) });
      // fix1: R (right of the doll) for the ones crossing right there; else L (left of the doll, top-down) — up the corridor x 392 at the line,
      // along the passage y 800 under the doll's feet, then up the heap; when L is full: U (under the doll, along its row); whatever is left last
      const P = [], free = s => !TAKEN.has(s); let sp = null; FAST[i] = t >= 134 ? 1.45 : 1;   // the late ones run faster to their place (sit down before the end)
      if (Y[i] >= 420 && Y[i] <= 770) sp = SPOTS.R.filter(free).sort((p, q) => Math.abs(p.y - Y[i]) - Math.abs(q.y - Y[i])).find(s => Math.abs(s.y - Y[i]) < 90) || null;
      if (sp) { TAKEN.add(sp); P.push({ x: 392, y: sp.y }, sp); }
      else { const g = freeN('L') > 0 ? 'L' : freeN('U') > 0 ? 'U' : null;   // L / U: the place itself is given at the gate (392, 800) — in the order they reach it, so nobody behind overtakes into a place
        if (g) { if (g === 'U' && Y[i] > 800) P.push({ x: 392, y: Y[i], exact: 1 }); else P.push({ x: 392, y: Y[i], exact: 1 }, { x: 392, y: 800, exact: 1 }); PEND[i] = { g }; PENDN[g]++; }   // below the gate: the U ones get their place right at the line
        else { sp = SPOTS.R.find(free); TAKEN.add(sp); P.push({ x: 392, y: sp.y }, sp); } }
      PATH[i] = P; }
    // ---- the scripted slips (probe + phase 2), during «red»
    const sx = new Array(N).fill(0), sy = new Array(N).fill(0);
    for (const [id, q] of Object.entries(SLIPS)) { if (!q.move) continue; const i = IDS.indexOf(id), u = ease(cl((t - q.move[0]) / (q.move[1] - q.move[0])));
      if (t >= q.move[0] && DEAD[id] == null) {
        if (!SDIR[id]) { const M = Math.hypot(q.move[2], q.move[3]); let best = null;
          let far = null; for (let L = M; L >= 3 && !best; L -= 1) for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * Math.PI, nx = X[i] + Math.cos(a) * L, ny = Y[i] + Math.sin(a) * L;
            let md = 1e9; for (const fr of [.35, .7, 1]) { const px = X[i] + (nx - X[i]) * fr, py = Y[i] + (ny - Y[i]) * fr;
              for (let j = 0; j < N; j++) { if (j === i) continue; md = Math.min(md, Math.hypot(X[j] - px, Y[j] - py)); } }
            if (!far || md > far.md) far = { md, v: [Math.cos(a) * L, Math.sin(a) * L] };
            if (md >= GAP) { const sc = -Math.cos(a); if (!best || sc > best.sc) best = { sc, v: [Math.cos(a) * L, Math.sin(a) * L] }; } }
          SDIR[id] = best ? best.v : far.v; }
        sx[i] = SDIR[id][0] * u; sy[i] = SDIR[id][1] * u; } }
    for (const { i, e } of SL) { const key = 'P2' + e.key; if (t < e.move[0] || DEAD[IDS[i]] != null) continue; const u = ease(cl((t - e.move[0]) / (e.move[1] - e.move[0])));
      if (!SDIR[key]) { let ang = e.ang;
        if (e.of) { const o = SEL[e.of].i; ang = Math.atan2(Y[i] - Y[o], X[i] - X[o]); if (e.kind === 'chem2') { const c = chemRun; ang = Math.atan2(Y[i] - c.cy, X[i] - c.cx); } }
        SDIR[key] = freeDir(i, e.len, ang); }
      sx[i] = SDIR[key][0] * u; sy[i] = SDIR[key][1] * u; }
    // ---- shots
    const shootAt = (i, q, extra) => { const id = IDS[i]; DEAD[id] = t; KIND[id] = q.kind; const key = q.key ? 'P2' + q.key : id;
      if (SDIR[key] && q.move) { X[i] += SDIR[key][0]; Y[i] += SDIR[key][1]; sx[i] = sy[i] = 0; }
      EV.push({ type: 'shot', id: nm(i), t: +q.shot.toFixed(4), tower: q.tower ?? pickTower(X[i], Y[i]), kind: q.kind, why: q.why, x: +X[i].toFixed(2), y: +Y[i].toFixed(2), ...extra }); };
    for (const [id, q] of Object.entries(SLIPS)) if (t >= q.shot - 1e-9 && DEAD[id] == null) shootAt(IDS.indexOf(id), q);
    if (P2) for (const e of E2) { const S = SEL[e.key]; if (!S || DEAD[IDS[S.i]] != null || t < e.shot - 1e-9) continue;
      const extra = { key: e.key, reason: e.reason };
      if (S.pusher != null && S.pusher >= 0) extra.pusher = nm(S.pusher);
      if (S.buddy != null && S.buddy >= 0) extra.buddy = nm(S.buddy);
      if (e.of) extra.of = nm(SEL[e.of].i);
      if (e.scope) extra.scope = e.scope; if (e.close) extra.close = e.close;
      for (const k of ['wob', 'look', 'oneFoot', 'lunge', 'move']) if (e[k]) extra[k] = e[k];
      if (e.brakeT) extra.late = [lightAt(e.sel + .001).since, e.brakeT];
      shootAt(S.i, { ...e }, extra);
      if (e.chem) { const p = S.partner, dx = X[p] - X[S.i], dy = Y[p] - Y[S.i], d = Math.hypot(dx, dy);
        chemRun = { i: S.i, t0: t, sx: X[S.i], sy: Y[S.i], cx: X[p] - dx / d * 58, cy: Y[p] - dy / d * 58, partner: p };
        EV[EV.length - 1].partner = nm(p); EV[EV.length - 1].contact = [+chemRun.cx.toFixed(2), +chemRun.cy.toFixed(2)]; } }
    // the chem runner: greening in place, then the panic run (zigzag) to the contact point; both pop at +2.0 s
    if (chemRun) { const u = t - chemRun.t0, c = chemRun, i = c.i;
      if (u >= CHEM.green && u <= CHEM.run + .3) { const w = ease(cl((u - CHEM.green) / (CHEM.run - CHEM.green))), dx = c.cx - c.sx, dy = c.cy - c.sy, d = Math.hypot(dx, dy) || 1, lat = 16 * Math.sin(w * Math.PI * 3) * (1 - w);
        X[i] = c.sx + dx * w - dy / d * lat; Y[i] = c.sy + dy * w + dx / d * lat; }
      if (u >= CHEM.pop + CHEM.popDur && !GONE[i]) { GONE[i] = true; GONE[c.partner] = true; } }
    // ice: the block shatters and is gone; the time-out volley
    for (let i = 0; i < N; i++) { const id = IDS[i]; if (KIND[id] === 'ice' && !GONE[i] && t >= DEAD[id] + ICE_GONE) GONE[i] = true; }
    if (P2 && t >= MASS0 - 1e-9 && !SEL.MASS) { const left = []; for (let i = 0; i < N; i++) if (isAlive(i)) left.push(i);
      // the furthest from the line first? No — tower by tower, nearest-tower order, alternating towers
      const cap = [2, 2, 2, 2], asg = left.map(i => ({ i, d: TOWERS.map(T => Math.hypot(T.x - X[i], T.y - Y[i])) }));
      asg.sort((a, b) => Math.min(...a.d) - Math.min(...b.d)); for (const a of asg) { const ord = [0, 1, 2, 3].sort((p, q) => a.d[p] - a.d[q]); a.tower = ord.find(k => cap[k] > 0) ?? ord[0]; if (cap[a.tower] > 0) cap[a.tower]--; }
      const seq = []; for (let k = 0; seq.length < asg.length && k < 20; k++) for (const tw of [1, 2, 0, 3]) { const a = asg.find(q => q.tower === tw && !q.done); if (a) { a.done = true; seq.push(a); } }
      SEL.MASS = seq.map((a, k) => ({ i: a.i, tower: a.tower, t: MASS0 + k * MASSDT })); }
    if (SEL.MASS) for (const m of SEL.MASS) if (t >= m.t - 1e-9 && DEAD[IDS[m.i]] == null) { DEAD[IDS[m.i]] = t; KIND[IDS[m.i]] = 'normal';
      EV.push({ type: 'shot', id: nm(m.i), t: +m.t.toFixed(4), tower: m.tower, kind: 'normal', why: 'time is up: not over the line', reason: 'timeout', key: 'MASS', x: +X[m.i].toFixed(2), y: +Y[m.i].toFixed(2) }); }
    if (n >= -T0 * FPS) frames.push(IDS.map((id, i) => { const dead = DEAD[id] != null; const k = KIND[id];
      const st = dead ? ({ normal: 1, fire: 2, ice: 4, chem: 5, chem2: 6 }[k] || 1) : SAFE[i] != null ? 3 : 0;
      return [+(X[i] + sx[i]).toFixed(2), +(Y[i] + sy[i]).toFixed(2), st, +VX[i].toFixed(2), +PH[i].toFixed(3)]; }));
  }
  return { frames, EV, VD, CROSS, SEL, X, Y };
}
// ======================= phase 1 tuning (= the probe) =======================
const greenT = (() => { let g = 0; for (let t = T0; t < DUR1; t += .05) if (lightAt(t).L === 'green') g += .05; return g; })();
for (const id of IDS) if (!SLIPS[id]) SP[id] = (COLX[POS0[id][0]] - XF[id]) / (greenT - .5);
let run;
const sp1 = () => IDS.map(id => SP[id]);
let SP1; for (let pass = 0; pass < 4; pass++) { SP1 = sp1(); run = simulate({ until: DUR1, SP1 }); const last = run.frames[run.frames.length - 1];
  IDS.forEach((id, i) => { if (SLIPS[id] || last[i][2]) return; const done = COLX[POS0[id][0]] - last[i][0], want = COLX[POS0[id][0]] - XF[id]; SP[id] = cl(SP[id] * want / Math.max(20, done), 6, 45); }); }
const F45 = run.frames[run.frames.length - 1];   // the probe kept the frames of the 4th pass (speeds BEFORE its last adjustment)
// the probe's BE swap (Belgium next to Norway at 21 s): sim ball nb is finally «BE», sim ball ib is finally IDS[nb]
const NAME = IDS.slice(); { const F = run.frames[Math.round(21 * FPS)], k = IDS.indexOf('NO'), ib = IDS.indexOf('BE');
  const nb = IDS.map((id, i) => [i, Math.hypot(F[i][0] - F[k][0], F[i][1] - F[k][1])]).filter(([i]) => i !== k && !SLIPS[IDS[i]] && F[i][2] === 0).sort((a, b) => a[1] - b[1])[0][0];
  if (nb !== ib) { NAME[nb] = 'BE'; NAME[ib] = IDS[nb]; } console.log(`BE swap: sim ${IDS[nb]} → BE, sim BE → ${IDS[nb]}`); }
const IX = Object.fromEntries(NAME.map((n, i) => [n, i]));
// ======================= phase 2 tuning =======================
// effective walking time of a unit-speed walker (with reaction + braking + the sprint), per player
const G = (id, a, b) => { let g = 0; for (let t = a; t < b; t += dt) { const { L, since } = lightAt(t), m = t >= SPRINT0 ? SPRINT : 1;
  if (L === 'green') g += m * ease(cl((t - since - REACT[id]) / .35)) * dt; else { const u = cl((t - since) / BRAKE); g += m * (u < 1 ? (1 - u) * (1 - u) : 0) * dt; } } return g; };
const alive45 = NAME.filter((n, i) => F45[i][2] === 0);
const plan = {};   // name → { tc } (crossing time) or { xe } (x at 150)
for (const [n, x] of Object.entries(LAG)) plan[n] = { xe: x };
plan[FIRST] = { tc: FIRST_T }; plan[LASTCH] = { tc: LASTCH_T };
{ const rest = alive45.filter(n => !plan[n]).map(n => ({ n, k: F45[IX[n]][0] + (rnd() - .5) * 140 })).sort((a, b) => a.k - b.k).map(q => q.n);
  // crossing slots inside the greens after the first: 4 / 5 / 6 / 6 / 5 / rest in the sprint
  const W = [[102.3, 102.9, 3], [109.0, 110.8, 8], [116.6, 120.3, 7], [126.0, 129.3, 7], [135.0, 137.3, 6], [140.0, 146.5, 99]], slots = [];
  for (const [a, b, k] of W) { const m = Math.min(k, rest.length - slots.length); for (let j = 0; j < m; j++) slots.push(m > 1 ? a + (b - a) * j / (m - 1) : (a + b) / 2); }
  rest.forEach((n, j) => plan[n] = { tc: slots[j] }); }
// every player follows its planned progress curve x(t) = x45 − need · G(45→t) / G(45→target) (feedback in the sim, no passes)
const SP2 = new Array(N).fill(0), FB = { GC: [], X0: [], NEED: [], GT: [] };
for (let i = 0; i < N; i++) { FB.GC[i] = [0]; FB.X0[i] = F45[i][0]; FB.NEED[i] = 0; FB.GT[i] = 1; }
for (const n of alive45) { const i = IX[n], x = F45[i][0], id = IDS[i], q = plan[n], gc = [0]; let g = 0;
  for (let t = DUR1; t < VEND; t += dt) { const { L, since } = lightAt(t), m = t >= SPRINT0 ? SPRINT : 1;
    g += L === 'green' ? m * ease(cl((t - since - REACT[id]) / .35)) * dt : m * (cl((t - since) / BRAKE) < 1 ? (1 - cl((t - since) / BRAKE)) ** 2 : 0) * dt; gc.push(g); }
  const tt = q.tc ?? GAME, GT = gc[Math.round((tt - DUR1) * FPS)];
  FB.GC[i] = gc; FB.NEED[i] = q.tc != null ? x - SAFE_X + 3 : x - q.xe; FB.GT[i] = GT; SP2[i] = cl(FB.NEED[i] / GT, 4, 50); }
run = simulate({ until: VEND, SP1, SP2, NAME, phase2: true, FB });
{ let err = 0, k = 0; for (const n of alive45) { const q = plan[n]; if (q.tc != null && run.CROSS[n] != null) { err += Math.abs(run.CROSS[n] - q.tc); k++; } } console.log(`crossing time vs plan: mean |error| ${(err / k).toFixed(2)} s over ${k}`); }
const { frames, EV } = run;
// swap the columns (the probe's BE trick) so that column k = IDS[k] by name
{ const nb = NAME.indexOf('BE'), ib = IDS.indexOf('BE'); if (nb !== ib) for (const Fr of frames) { const q = Fr[nb]; Fr[nb] = Fr[ib]; Fr[ib] = q; } }
// ---- 0–45 s must be the accepted probe
const P1 = (() => { try { return JSON.parse(readFileSync('out/long_squid_probe/positions.json', 'utf8')); } catch { return null; } })();
if (P1) { let md = 0; const nf = Math.min(P1.frames.length, Math.round(DUR1 * FPS) + 1);
  for (let f = 0; f < nf; f++) for (let k = 0; k < N; k++) { const a = P1.frames[f][k], b = frames[f][k]; md = Math.max(md, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), a[2] !== b[2] ? 999 : 0); }
  console.log(`0–45 s vs the accepted probe: max difference ${md.toFixed(3)} px ${md < .01 ? 'OK (identical)' : 'DIFFERENT'}`); }
for (const q of TURNS) EV.push({ type: 'turn', to: q.to, t: q.t0, t1: q.t1, ...(q.quick ? { quick: true } : {}) });
for (const [id, q] of Object.entries(SLIPS)) { if (q.wob) EV.push({ type: 'wobble', id, t: q.wob[0], t1: q.wob[1] }); if (q.ah) EV.push({ type: 'ah', id, t: q.ah[0], t1: q.ah[1] }); if (q.shiver) EV.push({ type: 'shiver', id, t: q.shiver[0], t1: q.shiver[1] }); if (q.move) EV.push({ type: 'slip', id, t: q.move[0], t1: q.move[1] }); if (q.fast) EV.push({ type: 'fast', id, t: q.fast[0], t1: q.fast[1] + q.brakeT }); }
EV.sort((a, b) => a.t - b.t);
const shots = EV.filter(e => e.type === 'shot'), cross = EV.filter(e => e.type === 'cross');
const Fend = frames[frames.length - 1], safeN = Fend.filter(q => q[2] === 3).length, aliveEnd = Fend.filter(q => q[2] === 0).length;
mkdirSync('out/long_squid_g1', { recursive: true });
const POSF = {}; IDS.forEach(id => POSF[id] = POS0[id]); { const nb = NAME.indexOf('BE'), ib = IDS.indexOf('BE'); if (nb !== ib) { const q = POSF.BE; POSF.BE = POSF[IDS[nb]]; POSF[IDS[nb]] = q; } }
const out = { seed: SEED, fps: FPS, dur: VEND, game: GAME, r: R, finish: FIN, safeX: SAFE_X, ids: IDS, num: NUM, grid: POSF, turns: TURNS, red: RED, brake: BRAKE, sprint: [SPRINT0, SPRINT], towers: TOWERS,
  slips: SLIPS, chem: CHEM, iceGone: ICE_GONE, events: EV, frames, plan };
writeFileSync('out/long_squid_g1/positions.json', JSON.stringify(out));
console.log(`frames ${frames.length} (${VEND} s); shots ${shots.length} (${shots.filter(e => e.key === 'MASS').length} in the time-out volley); crossed ${cross.length}; at the end: safe ${safeN}, alive not safe ${aliveEnd}`);
console.log('phase-2 shots:', shots.filter(e => e.t > DUR1).map(e => `${e.key} ${e.id}@${e.t} ${e.kind}/${e.reason}${e.pusher ? ' pusher ' + e.pusher : ''}${e.buddy ? ' buddy ' + e.buddy : ''}${e.partner ? ' partner ' + e.partner : ''}${e.of ? ' of ' + e.of : ''} T${e.tower} (${e.x | 0},${e.y | 0})`).join('\n  '));
console.log('crossings:', cross.map(e => `${e.id}@${e.t.toFixed(1)}`).join(' '));
const lagAt = Object.keys(LAG).map(n => `${n}:${frames[Math.round(150 * FPS)][IDS.indexOf(n)][0].toFixed(0)}`).join(' '); console.log('laggards at 150 s:', lagAt);
