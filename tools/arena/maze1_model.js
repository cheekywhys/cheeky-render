// tools/arena/maze1_model.js — world of long_maze_1 «ЛАБИРИНТ → АРЕНА» (0:00–4:00): the probe's engine (maze_model.js, accepted 14.12) EXTENDED for the full story.
// The probe's files stay untouched: this module builds the full film's maze and exposes the same window.MZM API (maze_art.js draws it unchanged) + the extras.
// RULES (the same for every ball — LONG_RULES (А)); the probe's rules unchanged:
//   • a ball on its feet touching a grounded loose key picks it up (room: 1 key, Russia 3); a ball flying from a hit grabs nothing;
//   • a hit carrier ALWAYS drops all its keys (they pop and roll on in its direction of travel); 1 key = 1 pass (the key is gone);
//   • the water rises from the edges, ring 0 then ring 1 (not lethal; balls flee it; carriers going to their door and Canada wade);
//   • traps work on ANY ball: spikes (always), pistons (up/down cycle), a pressure plate «volley» (fires 0.7 s after a step, once), a rock over spikes
//     (falls 0.55 s after someone enters, crushes whoever is under it, then covers the spikes);
// + the heroes' traits (task long_maze_1), each a rule, not a script:
//   US strong push · UA gets up twice as fast · IT's shield holds the first hit · KR dodges the first hit · BR catches rolling / bouncing keys ·
//   AR's bolas knock down from afar (flight 0.35 s) · FR's stab knocks ONE key out (no knock-down) · MX's jump-grab takes the keys straight from the hands ·
//   CA slides on the water · IN floats over spikes and pistons (not over a rock) · AU senses a trap (a flash; the scene draws it) · SE builds a raft from junk (≥1.4 s);
// + the door «after you»: a carrier may insert the key and step aside — the open door lets ONE ball through (the first to step in), then closes.
window.MZM = (() => {
  const NC = 15, NR = 8, CW = 80, WT = 34, P = CW + WT, R = 16, HB = 20, FPS = 60, DT = 1 / FPS, T0 = -0.6, TEND = 241;
  const Wd = NC * P + WT, Hd = NR * P + WT, X0 = -Wd / 2, Y0 = -Hd / 2, X1 = -X0, Y1 = -Y0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
  const cx = i => X0 + WT + i * P + CW / 2, cy = j => Y0 + WT + j * P + CW / 2;
  const ck = c => c[0] + ',' + c[1];
  const cellOf = (x, y) => [clamp(Math.floor((x - X0 - WT / 2) / P), 0, NC - 1), clamp(Math.floor((y - Y0 - WT / 2) / P), 0, NR - 1)];
  const edgeDist = (x, y) => Math.min(x - X0, X1 - x, y - Y0, Y1 - y);
  const ringOf = c => Math.min(c[0], NC - 1 - c[0], c[1], NR - 1 - c[1]);
  const FLDUR = 3.5;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const COLORS = { red: '#FF3B3B', orange: '#FF8A1E', yellow: '#FFD21E', green: '#35D94F', cyan: '#22E0E8', blue: '#3D7BFF', purple: '#A44BFF', pink: '#FF4FC8' };
  const CORDER = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink'];
  const DOORS = [['red', 2, 0, 'N'], ['yellow', 7, 0, 'N'], ['green', 12, 0, 'N'], ['cyan', 14, 4, 'E'], ['blue', 12, 7, 'S'], ['purple', 7, 7, 'S'], ['pink', 2, 7, 'S'], ['orange', 0, 3, 'W']]
    .map(([col, i, j, side]) => { const dv = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[side];
      return { col, i, j, side, dv, hex: COLORS[col], front: [cx(i) + dv[0] * (CW / 2 - R - 2), cy(j) + dv[1] * (CW / 2 - R - 2)], gate: [cx(i) + dv[0] * (CW / 2 + WT / 2), cy(j) + dv[1] * (CW / 2 + WT / 2)],
        outside: [cx(i) + dv[0] * (CW / 2 + WT + 46), cy(j) + dv[1] * (CW / 2 + WT + 46)] }; });
  const doorOf = col => DOORS.find(d => d.col === col);
  const IDS = ['RU', 'US', 'BR', 'EG', 'NG', 'AR', 'KR', 'MX', 'FR', 'JP', 'IT', 'CA', 'SE', 'IN', 'AU', 'UA'];
  const CAP = { RU: 3 }, PUSH = { US: 560 }, PUSH0 = 360, BOLAS = 300;
  const GETUP = { UA: .5 }, SHIELD = { IT: 1 }, DODGE = { KR: 1 }, CATCHER = { BR: 1 }, SKATER = { CA: 1 }, FLOAT = { IN: 1 };
  // ================= the maze
  const E = Array.from({ length: NC }, () => Array(NR).fill(false)), S = Array.from({ length: NC }, () => Array(NR).fill(false));
  const keep = new Set(), FEAT = new Set(), POCKET = new Set();
  const wk = (a, b) => a[0] === b[0] ? `S${a[0]},${Math.min(a[1], b[1])}` : `E${Math.min(a[0], b[0])},${a[1]}`;
  const setOpen = (a, b, v = true) => { if (a[0] === b[0]) S[a[0]][Math.min(a[1], b[1])] = v; else E[Math.min(a[0], b[0])][a[1]] = v; };
  const isOpen = (a, b) => a[0] === b[0] ? S[a[0]][Math.min(a[1], b[1])] : E[Math.min(a[0], b[0])][a[1]];
  const nb = ([i, j]) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < NC && b < NR);
  const links = c => nb(c).filter(n => isOpen(c, n));
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const chain = cells => { cells.forEach(c => FEAT.add(ck(c))); for (let k = 1; k < cells.length; k++) setOpen(cells[k - 1], cells[k]); };
  // a dead-end pocket: entered from `from`, the cells in a row; every other wall of the pocket protected
  const pocket = (from, cells) => { const all = [from, ...cells]; for (let k = 1; k < all.length; k++) setOpen(all[k - 1], all[k]);
    cells.forEach((c, q) => { FEAT.add(ck(c)); POCKET.add(ck(c)); nb(c).forEach(n => { if (!same(n, all[q]) && !(cells[q + 1] && same(n, cells[q + 1]))) keep.add(wk(c, n)); }); }); };
  // --- the platform (the start) and its 9 exits: as in the probe
  const PLAT = []; for (let i = 6; i <= 8; i++) for (let j = 3; j <= 4; j++) PLAT.push([i, j]);
  PLAT.forEach(c => { FEAT.add(ck(c)); nb(c).forEach(n => { if (PLAT.some(q => same(q, n))) setOpen(c, n); else keep.add(wk(c, n)); }); });
  const EXITS = [[[7, 3], [7, 2]], [[6, 3], [6, 2]], [[8, 3], [9, 3]], [[8, 4], [9, 4]], [[6, 4], [6, 5]], [[7, 4], [7, 5]], [[8, 4], [8, 5]], [[6, 3], [5, 3]], [[6, 4], [5, 4]]];
  EXITS.forEach(([a, b]) => { keep.delete(wk(a, b)); setOpen(a, b); FEAT.add(ck(b)); });
  // --- the hook corridor (row 3 west): the yellow key in (4,3); Brazil comes round by row 4 → (3,4) → (3,3)
  chain([[6, 3], [5, 3], [4, 3], [3, 3], [2, 3], [1, 3], [0, 3]]); chain([[5, 4], [4, 4], [3, 4], [3, 3]]);
  keep.add(wk([4, 3], [4, 2])); keep.add(wk([4, 3], [4, 4])); keep.add(wk([5, 3], [5, 4])); keep.add(wk([3, 3], [3, 2])); keep.add(wk([4, 4], [4, 5])); keep.add(wk([3, 4], [2, 4]));
  // --- the trap pockets (3 cells; the trap in the middle one) and the key dead ends (1 cell)
  const PK = { IN: { from: [5, 2], cells: [[4, 2], [3, 2], [2, 2]] }, AU: { from: [5, 5], cells: [[4, 5], [3, 5], [2, 5]] },
    JP: { from: [9, 2], cells: [[10, 2], [11, 2], [12, 2]] }, NG: { from: [9, 5], cells: [[10, 5], [11, 5], [12, 5]] } };
  Object.values(PK).forEach(p => pocket(p.from, p.cells));
  const KEYCELL = { yellow: [4, 3], orange: [4, 6], cyan: [12, 3], green: [8, 1], purple: [5, 1], red: [3, 1], blue: [13, 6], pink: [2, 5] };
  const KEYFROM = { orange: [5, 6], cyan: [11, 3], green: [8, 2], purple: [5, 2], red: [4, 1], blue: [12, 6] };
  Object.entries(KEYFROM).forEach(([col, f]) => pocket(f, [KEYCELL[col]]));
  // --- every door cell opens inward (ring 1)
  DOORS.forEach(d => { const c = [d.i, d.j], n = [d.i - d.dv[0], d.j - d.dv[1]]; setOpen(c, n); nb(c).forEach(q => { if (!same(q, n)) keep.add(wk(c, q)); }); });
  const isDoorCell = c => DOORS.some(d => d.i === c[0] && d.j === c[1]);
  // --- growing tree for the rest (newest 75 % / random 25 %), never through a protected wall
  const R0 = rng(20261215);
  { const vis = new Set(FEAT), act = [...FEAT].map(s => s.split(',').map(Number)).filter(c => !POCKET.has(ck(c)));
    DOORS.forEach(d => { vis.add(ck([d.i, d.j])); });
    while (act.length) { const k = R0() < .75 ? act.length - 1 : Math.floor(R0() * act.length), c = act[k];
      const opts = nb(c).filter(n => !vis.has(ck(n)) && !keep.has(wk(c, n))); if (!opts.length) { act.splice(k, 1); continue; }
      const n = opts[Math.floor(R0() * opts.length)]; setOpen(c, n); vis.add(ck(n)); act.push(n); }
    for (let g = 0; g < 80; g++) { const seen = new Set([ck([7, 3])]), q = [[7, 3]]; while (q.length) { const c = q.shift(); for (const n of links(c)) if (!seen.has(ck(n))) { seen.add(ck(n)); q.push(n); } }
      let done = true; for (let i = 0; i < NC && done; i++) for (let j = 0; j < NR && done; j++) if (!seen.has(ck([i, j]))) { const n = nb([i, j]).find(q2 => seen.has(ck(q2)) && !keep.has(wk([i, j], q2)) && !isDoorCell(q2)); if (n) { setOpen([i, j], n); done = false; } }
      if (done) break; } }
  // --- loops: open 18 walls (prefer next to a dead end), never protected, never at a pocket / door cell
  { let n = 0, guard = 0; while (n < 18 && guard++ < 5000) { const i = Math.floor(R0() * NC), j = Math.floor(R0() * NR), c = [i, j], o = nb(c)[Math.floor(R0() * nb(c).length)];
      if (isOpen(c, o) || keep.has(wk(c, o)) || isDoorCell(c) || isDoorCell(o) || POCKET.has(ck(c)) || POCKET.has(ck(o))) continue;
      if (links(c).length !== 1 && links(o).length !== 1 && R0() < .7) continue; setOpen(c, o); n++; } }
  // ================= the flood: ring 0 (1 s … ~140 s) then ring 1 (~150 … ~222 s), from the corners inward along each side; door daises stay dry
  const FLOOD = new Map();
  for (let i = 0; i < NC; i++) for (let j = 0; j < NR; j++) { const c = [i, j], rg = ringOf(c); if (rg > 1 || isDoorCell(c)) continue;
    const dirs = []; if (j === rg) dirs.push('N'); if (j === NR - 1 - rg) dirs.push('S'); if (i === rg) dirs.push('W'); if (i === NC - 1 - rg) dirs.push('E');
    const row = j === rg || j === NR - 1 - rg, d = row ? Math.min(i - rg, NC - 1 - rg - i) : Math.min(j - rg, NR - 1 - rg - j), dMax = row ? (NC - 1 - 2 * rg) / 2 : (NR - 1 - 2 * rg) / 2;
    const h = ((Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1 + 1) % 1, span = rg ? 66 : 130, base = rg ? 152 : 1;
    const t0 = base + d / dMax * span * (.9 + .1 * h) + (j === NR - 1 - rg ? 2.5 : 0) + (i === NC - 1 - rg && !row ? 1.5 : 0);
    FLOOD.set(ck(c), { i, j, t0, dirs, ring: rg }); }
  const fl = (c, t) => { const F = FLOOD.get(ck(c)); return F ? clamp((t - F.t0) / FLDUR, 0, 1) : 0; };
  const cellX0 = i => X0 + WT + i * P, cellY0 = j => Y0 + WT + j * P, EXT = WT / 2 + 1;
  function bands(F, t) { const f = clamp((t - F.t0) / FLDUR, 0, 1); if (f <= 0) return []; const wl = WT + (F.ring || 0) * P + f * (CW + 2), o = [];
    for (const d of F.dirs) { if (d === 'N') o.push({ d, f, x0: cellX0(F.i) - EXT, x1: cellX0(F.i) + CW + EXT, y0: Y0 - 60, y1: Y0 + wl });
      if (d === 'S') o.push({ d, f, x0: cellX0(F.i) - EXT, x1: cellX0(F.i) + CW + EXT, y0: Y1 - wl, y1: Y1 + 60 });
      if (d === 'W') o.push({ d, f, x0: X0 - 60, x1: X0 + wl, y0: cellY0(F.j) - EXT, y1: cellY0(F.j) + CW + EXT });
      if (d === 'E') o.push({ d, f, x0: X1 - wl, x1: X1 + 60, y0: cellY0(F.j) - EXT, y1: cellY0(F.j) + CW + EXT }); } return o; }
  const allBands = t => { const o = []; for (const F of FLOOD.values()) o.push(...bands(F, t)); return o; };
  function waterDist(x, y, t) { const c = [Math.floor((x - X0 - WT / 2) / P), Math.floor((y - Y0 - WT / 2) / P)]; let m = 1e9;
    for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) { const F = FLOOD.get(ck([c[0] + di, c[1] + dj])); if (!F) continue;
      for (const B of bands(F, t)) { const nx = clamp(x, B.x0, B.x1), ny = clamp(y, B.y0, B.y1); m = Math.min(m, hyp(x - nx, y - ny)); } } return m; }
  const inWater = (x, y, t) => waterDist(x, y, t) < 1;
  // ================= the traps
  const zoneMid = (c, dir) => { const x = cellX0(c[0]), y = cellY0(c[1]); return dir[0] ? { x0: x + 8, x1: x + CW - 8, y0: y, y1: y + CW } : { x0: x, x1: x + CW, y0: y + 8, y1: y + CW - 8 }; };
  const dirOf = p => [p.cells[1][0] - p.cells[0][0], p.cells[1][1] - p.cells[0][1]];
  const TRAPS = [
    { name: 'spikes', kind: 'spikes', who: 'NG', cell: PK.NG.cells[2], dir: dirOf(PK.NG) },
    { name: 'pistons', kind: 'pistons', who: 'JP', cell: PK.JP.cells[1], dir: dirOf(PK.JP), per: 2.6, up: 1.1, ph: .3 },
    { name: 'rock', kind: 'rock', who: 'IN', cell: PK.IN.cells[1], dir: dirOf(PK.IN), delay: .55 },
    { name: 'volley', kind: 'volley', who: 'AU', cell: PK.AU.cells[1], dir: dirOf(PK.AU), delay: .7, dur: .55 }];
  TRAPS.forEach(T => { if (T.kind === 'spikes') { const d = T.dir, x = cx(T.cell[0]), y = cy(T.cell[1]), h = CW / 2;   // the far 46 % of the end cell (as the probe)
      T.zone = d[0] ? { x0: d[0] > 0 ? x - h + CW * .54 : x - h, x1: d[0] > 0 ? x + h : x - h + CW * .46, y0: y - h, y1: y + h } : { x0: x - h, x1: x + h, y0: d[1] > 0 ? y - h + CW * .54 : y - h, y1: d[1] > 0 ? y + h : y - h + CW * .46 };
      T.end = [x + d[0] * (h - R - CW * .08), y + d[1] * (h - R - CW * .08)]; } else T.zone = zoneMid(T.cell, T.dir); });
  const SPIKE = TRAPS[0];   // maze_art.spikes draws the static spikes (NG's dead end)
  const trapOf = name => TRAPS.find(T => T.name === name);
  const pistonUp = (T, t) => { const u = ((t - T.ph) % T.per + T.per) % T.per; return u < T.up; };
  const pistonH = (T, t) => { const u = ((t - T.ph) % T.per + T.per) % T.per; return u < .12 ? u / .12 : u < T.up - .15 ? 1 : u < T.up ? (T.up - u) / .15 : 0; };
  // ================= the artifacts (dead ends of the pockets) and the junk (Sweden's raft)
  const ARTS = { cloak: { cell: PK.JP.cells[2], hex: '#6B4BD6' }, sheep: { cell: PK.IN.cells[2], hex: '#FFFFFF' }, egg: { cell: PK.AU.cells[2], hex: '#FFD86B' } };
  Object.values(ARTS).forEach(a => { a.x = cx(a.cell[0]) + 14; a.y = cy(a.cell[1]) - 4; });
  ARTS.egg.x -= 30;
  const JUNKCELL = [9, 6], JUNK = [{ kind: 'board', dx: -22, dy: -14 }, { kind: 'box', dx: 18, dy: -6 }, { kind: 'barrel', dx: -4, dy: 18 }].map(j => ({ ...j, x: cx(JUNKCELL[0]) + j.dx, y: cy(JUNKCELL[1]) + j.dy }));
  // ================= graph helpers
  function bfs(from, blocked) { const D = new Map([[ck(from), 0]]), prev = new Map(), q = [from];
    while (q.length) { const c = q.shift(); for (const n of links(c)) { const k = ck(n); if (D.has(k) || (blocked && blocked(n))) continue; D.set(k, D.get(ck(c)) + 1); prev.set(k, c); q.push(n); } }
    return { D, prev }; }
  function path(from, to, blocked) { if (ck(from) === ck(to)) return [from]; const b = blocked ? n => ck(n) !== ck(to) && blocked(n) : null, { D, prev } = bfs(from, b); if (!D.has(ck(to))) return null;
    const o = [to]; let c = to; while (ck(c) !== ck(from)) { c = prev.get(ck(c)); o.unshift(c); } return o; }
  const dist = (a, b) => { const p = path(a, b); return p ? p.length - 1 : 99; };
  // ================= the simulation
  const N = Math.round((TEND - T0) * FPS) + 1, tOf = f => T0 + f * DT, fOf = t => clamp(Math.round((t - T0) * FPS), 0, N - 1);
  const ACTS = ['run', 'wait', 'celebrate', 'smug', 'ambush', 'panic', 'knock', 'dizzy', 'door', 'dead', 'out', 'carry', 'chase', 'flee', 'idle', 'calm', 'sprint', 'angry', 'grab',
    'sneak', 'float', 'sense', 'build', 'raft', 'talk', 'block', 'stab', 'leap', 'polite', 'skate', 'proud', 'sad', 'scared', 'cheer'];
  const MODES = ['run', 'knock', 'dizzy', 'door', 'dead', 'out', 'leap'];
  const START = { RU: [-100, -40], US: [-20, -62], BR: [-60, 62], EG: [-150, 40], NG: [100, 60], AR: [20, 30], KR: [160, 48], MX: [150, -62], FR: [110, 20], JP: [60, -62],
    IT: [80, -24], CA: [-130, -8], SE: [-30, -4], IN: [40, 60], AU: [200, -30], UA: [-200, 64] };
  const PLANS = window.MAZE1_PLANS || (() => Object.fromEntries(IDS.map(id => [id, [['wander', 999, 140]]])));
  const onDais = (x, y) => DOORS.some(d => Math.abs(x - cx(d.i)) <= 40 && Math.abs(y - cy(d.j)) <= 40);
  const safeCell = (c, t) => { const F = FLOOD.get(ck(c)); return !F || F.t0 > t; };
  const trapCell = c => TRAPS.some(T => same(T.cell, c));
  const H = { pistonUp, cx, cy, ck, same, cellOf, PK, KEYCELL, KEYFROM, DOORS, doorOf, TRAPS, trapOf, ARTS, JUNK, JUNKCELL, FLOOD, safeCell, links, path, dist, R, CW, P };
  function run(info) {
    const PL = PLANS(H, info), B = {}, K = {}, D = {}, EV = [], PEND = [];
    const TS = TRAPS.map(T => ({ T, trig: null, fired: false, done: false }));
    const AS = Object.fromEntries(Object.keys(ARTS).map(k => [k, { holder: null, t: null }])), JS = JUNK.map(() => ({ taken: null })), RAFT = { t: null, x: 0, y: 0 };
    IDS.forEach((id, n) => { const [x, y] = START[id]; B[id] = { id, n, x, y, vx: 0, vy: 0, mode: 'run', act: 'run', keys: [], cap: CAP[id] || 1, steps: (PL[id] || [['wander', 999, 140]]).map(s => s.slice()), si: 0, st: null, path: null, pi: 0, tgt: null, rnd: rng(1000 + n * 77),
      repath: 0, mt: 0, lastV: [1, 0], spin: 0, deadT: null, outT: null, door: null, panic: false, hitBy: null, shield: SHIELD[id] || 0, dodge: DODGE[id] || 0, art: null, actUntil: 0, actTmp: null }; });
    CORDER.forEach(col => { const c = KEYCELL[col]; K[col] = { col, x: cx(c[0]), y: cy(c[1]), vx: 0, vy: 0, z: 0, vz: 0, holder: null, used: false, usedT: null, rot: 0, tossBy: null }; });
    DOORS.forEach(d => { D[d.col] = { open: 0, user: null, t0: null, tIns: null, closeAt: null, wait: null }; });
    const rec = {}; IDS.forEach(id => rec[id] = { x: new Float32Array(N), y: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), m: new Uint8Array(N), a: new Uint8Array(N), k: new Uint8Array(N), spin: new Float32Array(N) });
    const krec = {}; CORDER.forEach(c => krec[c] = { x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), h: new Int8Array(N), rot: new Float32Array(N), u: new Uint8Array(N) });
    const drec = {}; CORDER.forEach(c => drec[c] = new Float32Array(N));
    const active = b => b.mode === 'run' || b.mode === 'knock' || b.mode === 'dizzy' || b.mode === 'leap';
    const loose = k => !k.used && k.holder == null;
    const keyCellBlocked = (c, me) => CORDER.some(col => { const k = K[col]; if (!loose(k)) return false; const kc = cellOf(k.x, k.y); return same(kc, c) && !(me && me.want === col); });
    function blockedFor(b, t, opt = {}) { return c => { const s = ck(c);
      if (POCKET.has(s) && !(opt.pocket && opt.pocket.includes(s))) return true; if (isDoorCell(c) && !(opt.door && c[0] === opt.door.i && c[1] === opt.door.j)) return true;
      if (keyCellBlocked(c, b)) return true;
      const wet = opt.wet || SKATER[b.id]; if (!wet && !safeCell(c, t + 2)) return true; return false; }; }
    const optsOf = s => { const l = s[s.length - 1]; return s.length >= 3 && l && typeof l === 'object' && !Array.isArray(l) ? l : {}; };
    const pocketOpt = o => o.pocket ? (o.pocket === true ? [...POCKET] : o.pocket.map(ck)) : null;
    function steer(b, tx, ty, spd, t, opt) {
      const tc = cellOf(tx, ty), mc = cellOf(b.x, b.y), po = { ...opt, pocket: pocketOpt(opt) };
      if (!b.path || b.repath <= t || ck(b.path[b.path.length - 1]) !== ck(tc)) { b.path = path(mc, tc, blockedFor(b, t, po)) || path(mc, tc, c2 => keyCellBlocked(c2, b)) || [mc, mc]; b.pi = 0; b.repath = t + .35; }
      let pi = b.path.findIndex(c => same(c, mc)); if (pi < 0) pi = 0;
      let wx, wy; if (pi >= b.path.length - 1) { wx = tx; wy = ty; } else { const nx = b.path[pi + 1]; wx = cx(nx[0]); wy = cy(nx[1]);
        const dx = nx[0] - mc[0], dy = nx[1] - mc[1]; const lane = opt.lane ?? ((opt.wet || SKATER[b.id]) ? 0 : 13);
        if (dx) { wx = b.x + dx * 60; wy = cy(mc[1]) + dx * lane; } if (dy) { wy = b.y + dy * 60; wx = cx(mc[0]) - dy * lane; } }
      const dx = wx - b.x, dy = wy - b.y, d = hyp(dx, dy), rem = hyp(tx - b.x, ty - b.y);
      let sp = pi >= b.path.length - 1 ? Math.min(spd, rem * 5) : spd; if (SKATER[b.id] && inWater(b.x, b.y, t)) sp *= 1.3;
      b.dvx = d > 1 ? dx / d * sp : 0; b.dvy = d > 1 ? dy / d * sp : 0; return rem; }
    function pathLen(b, tx, ty, t, opt) { const p = path(cellOf(b.x, b.y), cellOf(tx, ty), blockedFor(b, t, { ...opt, pocket: pocketOpt(opt) })) || []; let L = 0, px = b.x, py = b.y;
      for (let k = 1; k < p.length; k++) { const x = cx(p[k][0]), y = cy(p[k][1]); L += hyp(x - px, y - py); px = x; py = y; } return L + hyp(tx - px, ty - py); }
    const dropStep = v => { if (v.st && ['go', 'grab', 'follow', 'hit', 'stab', 'snatch', 'toss', 'door'].includes(v.st.s[0])) { v.si++; v.st = null; } v.tgt = null; };
    const popKey = (v, col, mvx, mvy, sa, sp = 440) => { const k = K[col], c = Math.cos(sa), s = Math.sin(sa); k.holder = null; k.x = v.x; k.y = v.y; k.z = 2 * R; k.vz = 160; k.vx = (mvx * c - mvy * s) * sp; k.vy = (mvx * s + mvy * c) * sp; };
    function hit(a, v, t, kind = 'hit') {
      const dx = v.x - a.x, dy = v.y - a.y, d = hyp(dx, dy) || 1, ux = dx / d, uy = dy / d, pw = kind === 'bolas' ? BOLAS : (PUSH[a.id] || PUSH0);
      if (v.dodge > 0) { v.dodge--; v.vx = -uy * 260; v.vy = ux * 260; EV.push({ t, type: 'dodge', who: v.id, by: a.id, x: v.x, y: v.y }); return; }
      if (v.shield > 0) { v.shield--; a.vx = -ux * 300; a.vy = -uy * 300; v.vx *= .2; v.vy *= .2; v.actTmp = 'block'; v.actUntil = t + 1.2; EV.push({ t, type: 'block', who: v.id, by: a.id, x: v.x, y: v.y, ux, uy }); return; }
      const sp = hyp(v.vx, v.vy), mvx = sp > 25 ? v.vx / sp : ux, mvy = sp > 25 ? v.vy / sp : uy;
      v.keys.forEach((col, q) => { popKey(v, col, mvx, mvy, (q - (v.keys.length - 1) / 2) * .5); EV.push({ t, type: 'drop', who: v.id, key: col, by: a.id }); });
      v.keys = []; v.mode = 'knock'; v.act = 'knock'; v.mt = t; v.vx = ux * pw; v.vy = uy * pw; v.spin = (ux >= 0 ? 1 : -1) * 9; v.path = null; v.hitBy = a.id; dropStep(v);
      a.vx *= .2; a.vy *= .2; EV.push({ t, type: kind === 'bolas' ? 'hit' : 'hit', via: kind, who: a.id, on: v.id, x: v.x, y: v.y, ux, uy, power: pw }); }
    function stab(a, v, t) { const dx = v.x - a.x, dy = v.y - a.y, d = hyp(dx, dy) || 1, ux = dx / d, uy = dy / d;
      const col = v.keys.pop(); if (col) { popKey(v, col, ux, uy, 0, 300); EV.push({ t, type: 'drop', who: v.id, key: col, by: a.id }); }
      v.actTmp = 'knock'; v.actUntil = t + .5; EV.push({ t, type: 'stab', who: a.id, on: v.id, key: col || null, x: v.x, y: v.y, ux, uy }); }
    for (let f = 0; f < N; f++) {
      const t = tOf(f);
      // ---- pending (bolas in flight)
      for (let q = PEND.length - 1; q >= 0; q--) { const p = PEND[q]; if (t < p.t) continue; PEND.splice(q, 1); const v = B[p.on]; if (active(v) && v.mode !== 'knock' && v.mode !== 'leap') hit(B[p.who], v, t, 'bolas'); }
      // ---- intentions
      for (const id of IDS) { const b = B[id]; if (b.mode !== 'run') continue; b.dvx = 0; b.dvy = 0;
        const cs = b.st ? b.st.s : b.steps[b.si];
        if (!b.panic && !SKATER[id] && waterDist(b.x, b.y, t) < R + 26 && !onDais(b.x, b.y) && !(cs && (cs[0] === 'door' || optsOf(cs).wet || optsOf(cs).noPanic))) { const { D: dd } = bfs(cellOf(b.x, b.y)); let best = null;
          for (const [s, n] of dd) { const c = s.split(',').map(Number); if (safeCell(c, t + 8) && !isDoorCell(c) && !POCKET.has(s) && !keyCellBlocked(c, null) && (!best || n < best.n)) best = { c, n }; }
          if (best) { if (b.st && b.st.s[0] === 'go') b.si++; b.steps.splice(b.si, 0, ['go', { x: cx(best.c[0]), y: cy(best.c[1]) }, 230, 'panic', { wet: true, panicStep: true }]); b.st = null; b.panic = true; b.path = null; EV.push({ t, type: 'panic', who: id }); } }
        let guard = 0;
        while (guard++ < 5) {
          if (!b.st) { if (!b.steps[b.si]) b.steps.push(['wander', 999, 140]); b.st = { s: b.steps[b.si], t0: t }; const s = b.st.s, o = optsOf(s);
            if ((s[0] === 'go' || s[0] === 'door') && o.arrive) { const tgt = s[0] === 'door' ? doorOf(s[1]).front : [s[1].x, s[1].y], L = pathLen(b, tgt[0], tgt[1], t, { ...o, door: s[0] === 'door' ? doorOf(s[1]) : null });
              b.st.spd = clamp(L / Math.max(.5, o.arrive - t), o.min || 90, o.max || 230); } else b.st.spd = s[2];
            if (o.from0) EV.push({ t, type: 'step', who: id, step: s[0], tag: o.tag }); }
          const s = b.st.s, o = optsOf(s), kind = s[0];
          if (o.arrive && (s[0] === 'go' || s[0] === 'door') && (!b.st.re || t >= b.st.re)) { const tgt = s[0] === 'door' ? doorOf(s[1]).front : [s[1].x, s[1].y]; b.st.re = t + .5;
            const L = pathLen(b, tgt[0], tgt[1], t, { ...o, door: s[0] === 'door' ? doorOf(s[1]) : null }); b.st.spd = clamp(L / Math.max(.4, o.arrive - t), o.min || 90, o.max || 230); }
          b.act = o.act || s[3] || (kind === 'wait' || kind === 'waitUntil' ? s[2] || 'wait' : 'run'); if (typeof b.act !== 'string') b.act = 'run';
          if (o.tag && !b.st.tagged) { b.st.tagged = true; EV.push({ t, type: 'tag', who: id, tag: o.tag }); }
          if (kind === 'wait') { b.act = s[2] || 'wait'; if (o.until != null ? t >= o.until : t - b.st.t0 >= s[1]) { b.si++; b.st = null; continue; } if (o.face) { const v = B[o.face]; b.face = [v.x - b.x, v.y - b.y]; } break; }
          if (kind === 'waitUntil') { b.act = s[2] || 'wait'; if (s[1](B, t, K, D)) { b.si++; b.st = null; continue; } if (o.face) { const v = B[o.face]; b.face = [v.x - b.x, v.y - b.y]; } break; }
          if (kind === 'go') { const tg = typeof s[1] === 'function' ? s[1](B, t, K) : s[1]; const rem = steer(b, tg.x, tg.y, b.st.spd, t, o); if (rem < (o.near || 6) || (o.panicStep && rem < 10) || (o.until != null && t >= o.until)) { if (o.panicStep) b.panic = false; b.si++; b.st = null; b.path = null; continue; } break; }
          if (kind === 'door') { const d = doorOf(s[1]); if (!b.keys.includes(s[1])) { b.si++; b.st = null; continue; } steer(b, d.front[0], d.front[1], b.st.spd, t, { ...o, door: d }); break; }
          if (kind === 'pass') { const d = doorOf(s[1]), Dd = D[s[1]]; if (Dd.closeAt != null && t > Dd.closeAt) { b.si++; b.st = null; continue; } steer(b, d.front[0], d.front[1], s[2], t, { ...o, door: d }); break; }
          if (kind === 'hit' || kind === 'stab' || kind === 'snatch') { const v = B[s[1]]; if (!active(v) || (kind !== 'hit' && !v.keys.length) || (o.until != null && t > o.until)) { b.si++; b.st = null; continue; }
            const dd = hyp(v.x - b.x, v.y - b.y);
            if (o.range && dd < o.range) { PEND.push({ t: t + .35, who: id, on: v.id }); EV.push({ t, type: 'bolas', who: id, on: v.id, x: b.x, y: b.y }); b.actTmp = 'grab'; b.actUntil = t + .6; b.si++; b.st = null; break; }
            steer(b, v.x, v.y, s[2], t, o); b.act = o.act || 'chase';
            if (kind === 'snatch' && dd < 2 * R + 46) { b.mode = 'leap'; b.leap = { t0: t, sx: b.x, sy: b.y, on: v.id }; EV.push({ t, type: 'leap', who: id, on: v.id }); b.si++; b.st = null; break; }
            if (dd < 2 * R + 4 + (kind === 'stab' ? 14 : 0)) { if (kind === 'stab') stab(b, v, t); else hit(b, v, t); b.si++; b.st = null; } break; }
          if (kind === 'grab') { const k = K[s[1]]; b.want = s[1]; if (k.used || (k.holder && k.holder !== id) || (o.until != null && t > o.until)) { b.want = null; b.si++; b.st = null; continue; } if (k.holder === id) { b.want = null; b.si++; b.st = null; continue; }
            steer(b, k.x, k.y, s[2], t, { ...o, pocket: o.pocket || [cellOf(k.x, k.y)] }); break; }
          if (kind === 'art') { const A = ARTS[s[1]], st2 = AS[s[1]]; if (st2.holder) { b.si++; b.st = null; continue; } steer(b, A.x, A.y, s[2], t, { ...o, pocket: true }); break; }
          if (kind === 'junk') { const q = s[1], J = JUNK[q]; if (JS[q].taken) { b.si++; b.st = null; continue; } const rem = steer(b, J.x, J.y, s[2], t, o); if (rem < 14) { JS[q].taken = t; EV.push({ t, type: 'junk', who: id, item: J.kind }); b.si++; b.st = null; } break; }
          if (kind === 'build') { b.act = 'build'; if (!b.st.ev) { b.st.ev = 1; EV.push({ t, type: 'build', who: id, x: b.x, y: b.y }); } if (t - b.st.t0 >= s[1]) { RAFT.t = t; RAFT.x = b.x; RAFT.y = b.y; EV.push({ t, type: 'raft', who: id, x: b.x, y: b.y }); b.si++; b.st = null; continue; } break; }
          if (kind === 'toss') { const v = B[s[1]]; if (!b.keys.length || !active(v)) { b.si++; b.st = null; continue; } const col = b.keys.pop(), dx = v.x - b.x, dy = v.y - b.y, d = hyp(dx, dy) || 1, sp = clamp(d / .8, 120, 440);
            const k = K[col]; k.holder = null; k.x = b.x + dx / d * 24; k.y = b.y + dy / d * 24; k.z = 2 * R; k.vz = 160; k.vx = dx / d * sp; k.vy = dy / d * sp; k.tossBy = id; b.vx = b.vy = b.dvx = b.dvy = 0; EV.push({ t, type: 'toss', who: id, to: v.id, key: col }); b.actTmp = 'polite'; b.actUntil = t + 1; b.si++; b.st = null; break; }
          if (kind === 'follow') { const v = B[s[1]]; if ((o.until != null && t > o.until) || t > s[4] || !active(v)) { b.si++; b.st = null; continue; } const rem = steer(b, v.x, v.y, s[3], t, o); if (rem < 2 * R + (o.gap ?? 30)) { b.dvx *= .3; b.dvy *= .3; } b.act = o.act || 'chase'; break; }
          if (kind === 'wander') { if (t > s[1]) { b.si++; b.st = null; b.tgt = null; continue; }
            if (!b.tgt || hyp(b.tgt.x - b.x, b.tgt.y - b.y) < 8 || (b.tgtT && t > b.tgtT)) { const bl = blockedFor(b, t, {}), { D: dd } = bfs(cellOf(b.x, b.y), bl), cand = [];
              const area = o.area ? c => c[0] >= o.area[0] && c[0] <= o.area[2] && c[1] >= o.area[1] && c[1] <= o.area[3] : () => true;
              for (const [s2, n] of dd) if (n >= (o.nmin ?? 2) && n <= (o.nmax ?? 7)) { const c = s2.split(',').map(Number); if (area(c) && safeCell(c, t + n * P / s[2] + 6)) cand.push({ c, n }); }
              if (o.from) { const f2 = cellOf(B[o.from].x, B[o.from].y), { D: df } = bfs(f2); cand.sort((a, b2) => (df.get(ck(b2.c)) || 0) - (df.get(ck(a.c)) || 0)); cand.splice(3); }
              const pk = cand.length ? cand[Math.floor(b.rnd() * cand.length)].c : cellOf(b.x, b.y); b.tgt = { x: cx(pk[0]), y: cy(pk[1]) }; b.tgtT = t + (cand.length ? 9 : .5); b.path = null; }
            steer(b, b.tgt.x, b.tgt.y, s[2], t, o); b.act = o.act || (typeof s[3] === 'string' ? s[3] : null) || (b.keys.length ? 'carry' : 'run'); break; }
          break; }
        if (b.actTmp && t < b.actUntil) b.act = b.actTmp; }
      // ---- passing: someone right ahead in the way → sidestep to the right
      for (const id of IDS) { const b = B[id]; if (b.mode !== 'run') continue; const sp = hyp(b.dvx, b.dvy); if (sp < 20) continue; const ux = b.dvx / sp, uy = b.dvy / sp;
        for (const id2 of IDS) { if (id2 === id) continue; const o = B[id2]; if (!active(o)) continue; const dx = o.x - b.x, dy = o.y - b.y, ah = dx * ux + dy * uy, sd = -dx * uy + dy * ux;
          if (ah > 0 && ah < 2 * R + 18 && Math.abs(sd) < 2 * R + 2) { const side = sd >= 0 ? -1 : 1; b.dvx += -uy * side * sp * .9; b.dvy += ux * side * sp * .9; break; } } }
      // ---- dynamics
      for (const id of IDS) { const b = B[id];
        if (b.mode === 'run') { const k = 1 - Math.exp(-DT / .12); b.vx += (b.dvx - b.vx) * k; b.vy += (b.dvy - b.vy) * k; b.stuckT = hyp(b.dvx, b.dvy) > 60 && hyp(b.x - (b.px ?? b.x), b.y - (b.py ?? b.y)) < 15 * DT ? (b.stuckT || 0) + DT : Math.max(0, (b.stuckT || 0) - 2 * DT); b.px = b.x; b.py = b.y; }
        else if (b.mode === 'knock') { const k = Math.exp(-2.9 * DT); b.vx *= k; b.vy *= k; b.spin *= Math.exp(-1.6 * DT); if (t - b.mt > 1.3 * (GETUP[id] || 1)) { b.mode = 'dizzy'; b.act = 'dizzy'; b.mt = t; } }
        else if (b.mode === 'dizzy') { b.vx *= .85; b.vy *= .85; if (t - b.mt > .9 * (GETUP[id] || 1)) { b.mode = 'run'; b.st = null; b.path = null; } }
        else if (b.mode === 'leap') { const L = b.leap, v = B[L.on], u = (t - L.t0) / .45; b.act = 'leap';
          if (u < 1) { b.x = L.sx + (v.x - L.sx) * u * .92; b.y = L.sy + (v.y - L.sy) * u * .92; b.vx = (v.x - L.sx) / .45; b.vy = (v.y - L.sy) / .45; }
          else { const got = v.keys.splice(0, b.cap - b.keys.length); got.forEach(col => { K[col].holder = id; b.keys.push(col); EV.push({ t, type: 'pick', who: id, key: col, via: 'snatch', from: v.id }); });
            EV.push({ t, type: 'snatch', who: id, on: v.id, keys: got }); v.mode = 'knock'; v.act = 'knock'; v.mt = t; const dx = v.x - L.sx, dy = v.y - L.sy, d = hyp(dx, dy) || 1; v.vx = dx / d * 220; v.vy = dy / d * 220; v.spin = 6; dropStep(v);
            b.mode = 'run'; b.vx *= .1; b.vy *= .1; b.st = null; b.path = null; }
          continue; }
        else if (b.mode === 'door') { const d = b.door, u = t - d.t0, Dd = D[d.col];
          if (d.pass) { if (u < .45) { const q = u / .45; b.x = d.sx + (d.front[0] - d.sx) * q; b.y = d.sy + (d.front[1] - d.sy) * q; } else if (u < 1.65) { const q = (u - .45) / 1.2; b.x = d.front[0] + (d.outside[0] - d.front[0]) * q; b.y = d.front[1] + (d.outside[1] - d.front[1]) * q; }
            else { b.mode = 'out'; b.outT = t; Dd.closeAt = t + .2; EV.push({ t, type: 'exit', who: id, door: d.col, pass: true }); } b.act = 'door'; b.vx = b.vy = 0; continue; }
          if (u < .45) { const q = u / .45; b.x = d.sx + (d.front[0] - d.sx) * q; b.y = d.sy + (d.front[1] - d.sy) * q; }
          else if (u < 2.35) { b.x = d.front[0]; b.y = d.front[1]; }
          else if (d.yield) { const side = d.dv[0] ? [0, 1] : [1, 0]; b.mode = 'run'; b.x = d.front[0] - d.dv[0] * 6 + side[0] * 26; b.y = d.front[1] - d.dv[1] * 6 + side[1] * 26; b.st = null; b.path = null; b.si++; Dd.wait = t + 4; b.vx = b.vy = 0; EV.push({ t, type: 'yield', who: id, door: d.col }); continue; }
          else if (u < 3.55) { const q = (u - 2.35) / 1.2; b.x = d.front[0] + (d.outside[0] - d.front[0]) * q; b.y = d.front[1] + (d.outside[1] - d.front[1]) * q; }
          else { b.mode = 'out'; b.outT = t; Dd.closeAt = t + .2; EV.push({ t, type: 'exit', who: id, door: d.col }); }
          if (u >= .95 && !K[d.col].used) { K[d.col].used = true; K[d.col].usedT = t; Dd.tIns = t; b.keys = b.keys.filter(c => c !== d.col); EV.push({ t, type: 'key used', who: id, key: d.col }); }
          b.act = 'door'; b.vx = 0; b.vy = 0; continue; }
        else { b.vx = 0; b.vy = 0; continue; }
        b.x += b.vx * DT; b.y += b.vy * DT; if (hyp(b.vx, b.vy) > 25) b.lastV = [b.vx, b.vy]; }
      // separation
      const AL = IDS.map(id => B[id]).filter(b => active(b) && b.mode !== 'leap');
      for (let p = 0; p < AL.length; p++) for (let q = p + 1; q < AL.length; q++) { const a = AL[p], b = AL[q], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), m = 2 * R + 2;
        if (d < m && d > 1e-6) { const ma = (a.stuckT > .4 ? 30 : 1) * (a.st && optsOf(a.st.s).heavy || a.mode === 'knock' ? 5 : 1), mb = (b.stuckT > .4 ? 30 : 1) * (b.st && optsOf(b.st.s).heavy || b.mode === 'knock' ? 5 : 1), o = m - d, ux = dx / d, uy = dy / d;
          a.x -= ux * o * mb / (ma + mb); a.y -= uy * o * mb / (ma + mb); b.x += ux * o * ma / (ma + mb); b.y += uy * o * ma / (ma + mb); } }
      for (const b of AL) collide(b, D, b.mode === 'knock' ? .45 : 0);
      // ---- traps (any ball)
      const over = (b, z) => { const nx = clamp(b.x, z.x0, z.x1), ny = clamp(b.y, z.y0, z.y1); return hyp(b.x - nx, b.y - ny) < R; };
      const kill = (b, by) => { b.keys.forEach(col => { const k = K[col]; k.holder = null; k.x = b.x; k.y = b.y; k.z = 2 * R; k.vz = 120; k.vx = 0; k.vy = 0; }); b.keys = [];
        b.mode = 'dead'; b.act = 'dead'; b.deadT = t; b.vx = b.vy = 0; EV.push({ t, type: 'death', who: b.id, by, x: b.x, y: b.y }); };
      for (const S2 of TS) { const T = S2.T;
        if (T.kind === 'rock' || T.kind === 'volley') { if (S2.trig == null) { const b = AL.find(q => over(q, T.zone)); if (b) { S2.trig = t; S2.by = b.id; EV.push({ t, type: 'trap armed', trap: T.name, by: b.id }); } }
          if (S2.trig != null && !S2.fired && t >= S2.trig + T.delay) { S2.fired = true; EV.push({ t, type: 'trap fires', trap: T.name }); }
          if (S2.fired && !S2.done) { for (const b of AL) if (b.mode !== 'dead' && over(b, T.zone)) kill(b, T.name); if (T.kind === 'rock' || t >= S2.trig + T.delay + T.dur) S2.done = true; } }
        if (T.kind === 'rock' && !S2.fired) for (const b of AL) if (b.mode !== 'dead' && !FLOAT[b.id] && over(b, T.zone)) kill(b, 'spikes');
        if (T.kind === 'spikes') for (const b of AL) if (b.mode !== 'dead' && !FLOAT[b.id] && over(b, T.zone)) kill(b, 'spikes');
        if (T.kind === 'pistons' && pistonUp(T, t)) for (const b of AL) if (b.mode !== 'dead' && !FLOAT[b.id] && over(b, T.zone)) kill(b, 'pistons'); }
      // ---- artifacts: picked by touch (one each)
      for (const [name, A] of Object.entries(ARTS)) { const st2 = AS[name]; if (st2.holder) continue; for (const b of AL) { if (b.mode !== 'run' || b.art) continue; if (hyp(b.x - A.x, b.y - A.y) < R + 10) { st2.holder = b.id; st2.t = t; b.art = name; EV.push({ t, type: 'artifact', who: b.id, art: name }); break; } } }
      // ---- keys: loose ones roll; grounded ones are picked up by touch (Brazil catches them in the air too)
      for (const col of CORDER) { const k = K[col]; if (k.used) continue; if (k.holder) { const h = B[k.holder]; k.x = h.x; k.y = h.y; continue; }
        if (k.z > 0 || k.vz > 0) { k.vz -= 900 * DT; k.z = Math.max(0, k.z + k.vz * DT); if (k.z === 0 && k.vz < 0) k.vz = 0; }
        const fr = Math.exp(-(inWater(k.x, k.y, t) ? 4 : 2.2) * DT); k.vx *= fr; k.vy *= fr; k.x += k.vx * DT; k.y += k.vy * DT; k.rot += hyp(k.vx, k.vy) * DT / 9;
        const kb = { x: k.x, y: k.y, vx: k.vx, vy: k.vy }; collide(kb, D, .5, 10); k.x = kb.x; k.y = kb.y; k.vx = kb.vx; k.vy = kb.vy;
        for (const b of AL) { if (b.mode !== 'run' && b.mode !== 'dizzy' || b.keys.length >= b.cap) continue; if (b.mode === 'dizzy') continue; const catcher = CATCHER[b.id];
          if ((k.z < 6 || (catcher && k.z < 30)) && hyp(b.x - k.x, b.y - k.y) < R + (catcher ? 18 : 12)) { k.holder = b.id; k.vx = k.vy = 0; k.z = 0; k.vz = 0; b.keys.push(col); b.want = null; EV.push({ t, type: 'pick', who: b.id, key: col, rolling: hyp(kb.vx, kb.vy) > 40 || k.z > 0 }); break; } } }
      // ---- doors: a carrier at the matching door goes in; an open «after you» door lets the first ball through
      for (const d of DOORS) { const Dd = D[d.col];
        if (!Dd.user) for (const b of AL) { if (b.mode !== 'run' || !b.keys.includes(d.col)) continue;
          if (hyp(b.x - d.front[0], b.y - d.front[1]) < 14) { const st = b.st && b.st.s, o = st ? optsOf(st) : {}; Dd.user = b.id; Dd.t0 = t; b.mode = 'door'; b.door = { ...d, t0: t, sx: b.x, sy: b.y, yield: !!(st && st[0] === 'door' && o.yield) }; EV.push({ t, type: 'door', who: b.id, door: d.col }); break; } }
        if (Dd.wait && t < Dd.wait && Dd.closeAt == null) for (const b of AL) { if (b.mode !== 'run' || b.id === Dd.user) continue;
          if (hyp(b.x - d.front[0], b.y - d.front[1]) < 16) { b.mode = 'door'; b.door = { ...d, t0: t, sx: b.x, sy: b.y, pass: true }; Dd.passer = b.id; EV.push({ t, type: 'door', who: b.id, door: d.col, pass: true }); break; } }
        if (Dd.wait && t >= Dd.wait && Dd.closeAt == null && !Dd.passer) Dd.closeAt = t;
        Dd.open = Dd.tIns == null ? 0 : t < Dd.tIns + 1.4 ? (t - Dd.tIns) / 1.4 : (Dd.closeAt == null || t < Dd.closeAt) ? 1 : Math.max(0, 1 - (t - Dd.closeAt) / .8); }
      // ---- record
      for (const id of IDS) { const b = B[id], r = rec[id]; r.x[f] = b.x; r.y[f] = b.y; r.vx[f] = b.vx; r.vy[f] = b.vy; r.m[f] = MODES.indexOf(b.mode); r.a[f] = Math.max(0, ACTS.indexOf(b.act)); r.spin[f] = b.spin;
        let km = 0; b.keys.forEach(c => km |= 1 << CORDER.indexOf(c)); r.k[f] = km; }
      for (const col of CORDER) { const k = K[col], r = krec[col]; r.x[f] = k.x; r.y[f] = k.y; r.z[f] = k.z; r.h[f] = k.holder ? IDS.indexOf(k.holder) : -1; r.rot[f] = k.rot; r.u[f] = k.used ? 1 : 0; }
      for (const col of CORDER) drec[col][f] = D[col].open;
    }
    return { rec, krec, drec, EV, deadT: Object.fromEntries(IDS.map(id => [id, B[id].deadT])), outT: Object.fromEntries(IDS.map(id => [id, B[id].outT])),
      traps: TS.map(S2 => ({ name: S2.T.name, trig: S2.trig, by: S2.by || null })), arts: AS, junk: JS.map(j => j.taken), raft: RAFT };
  }
  // ================= fine grid (hedge tiles) — as the probe
  const FW = 2 * NC + 1, FH = 2 * NR + 1;
  const tileX = a => a % 2 === 0 ? X0 + (a / 2) * P : X0 + ((a - 1) / 2) * P + WT, tileW = a => a % 2 === 0 ? WT : CW;
  const tileY = b => b % 2 === 0 ? Y0 + (b / 2) * P : Y0 + ((b - 1) / 2) * P + WT, tileH = b => b % 2 === 0 ? WT : CW;
  const doorAtTile = (a, b) => DOORS.find(d => (d.side === 'N' && b === 0 && a === 2 * d.i + 1) || (d.side === 'S' && b === FH - 1 && a === 2 * d.i + 1) || (d.side === 'W' && a === 0 && b === 2 * d.j + 1) || (d.side === 'E' && a === FW - 1 && b === 2 * d.j + 1));
  function hedge(a, b) {
    if (a < 0 || b < 0 || a >= FW || b >= FH) return false;
    if (a % 2 === 0 && b % 2 === 0) return [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].some(([p, q]) => p >= 0 && q >= 0 && p < FW && q < FH && hedge(p, q));
    if (a % 2 === 1 && b % 2 === 1) return false;
    if (doorAtTile(a, b)) return false;
    if (a % 2 === 0) { if (a === 0 || a === FW - 1) return true; return !E[a / 2 - 1][(b - 1) / 2]; }
    if (b === 0 || b === FH - 1) return true; return !S[(a - 1) / 2][b / 2 - 1]; }
  const fineCol = x => { const k = Math.floor((x - X0) / P), rem = x - X0 - k * P; return clamp(rem < WT ? 2 * k : 2 * k + 1, 0, FW - 1); };
  const fineRow = y => { const k = Math.floor((y - Y0) / P), rem = y - Y0 - k * P; return clamp(rem < WT ? 2 * k : 2 * k + 1, 0, FH - 1); };
  function collide(b, D, bounce = 0, rr = R) {
    const a0 = fineCol(b.x), b0 = fineRow(b.y);
    for (let it = 0; it < 2; it++) for (let a = a0 - 2; a <= a0 + 2; a++) for (let q = b0 - 2; q <= b0 + 2; q++) {
      const dr = doorAtTile(a, q), solid = hedge(a, q) || (dr && (!D || D[dr.col].open < .6)); if (!solid) continue;
      const x0 = tileX(a), y0 = tileY(q), x1 = x0 + tileW(a), y1 = y0 + tileH(q), nx = clamp(b.x, x0, x1), ny = clamp(b.y, y0, y1), dx = b.x - nx, dy = b.y - ny, d = hyp(dx, dy);
      if (d < rr) { let ux, uy; if (d > 1e-6) { ux = dx / d; uy = dy / d; } else { const l = b.x - x0, r = x1 - b.x, t = b.y - y0, bt = y1 - b.y, m = Math.min(l, r, t, bt); ux = m === l ? -1 : m === r ? 1 : 0; uy = m === t ? -1 : m === bt ? 1 : 0; }
        b.x += ux * (rr - d); b.y += uy * (rr - d); const vn = b.vx * ux + b.vy * uy; if (vn < 0) { b.vx -= (1 + bounce) * vn * ux; b.vy -= (1 + bounce) * vn * uy; } } } }
  // ================= the film: one honest run (or the frozen one)
  const info = {};
  const DATA = window.MAZE_SIM_DATA;
  let SIM = null;
  if (DATA) { const F = a => Float32Array.from(a), U8 = a => Uint8Array.from(a); SIM = { ...DATA, rec: {}, krec: {}, drec: {} };
    for (const id of IDS) { const r = DATA.rec[id]; SIM.rec[id] = { x: F(r.x), y: F(r.y), vx: F(r.vx), vy: F(r.vy), m: U8(r.m), a: U8(r.a), k: U8(r.k), spin: F(r.spin) }; }
    for (const c of CORDER) { const r = DATA.krec[c]; SIM.krec[c] = { x: F(r.x), y: F(r.y), z: F(r.z), h: Int8Array.from(r.h), rot: F(r.rot), u: U8(r.u) }; SIM.drec[c] = F(DATA.drec[c]); } }
  else if (!window.MAZE1_NO_RUN) SIM = run(info);
  // ================= queries for the scene
  const at = (arr, t) => { const u = (t - T0) * FPS, f = clamp(Math.floor(u), 0, N - 1), g = Math.min(N - 1, f + 1), w = clamp(u - f, 0, 1); return arr[f] + (arr[g] - arr[f]) * w; };
  function ball(id, t) { const r = SIM.rec[id], f = fOf(t); return { id, x: at(r.x, t), y: at(r.y, t), vx: at(r.vx, t), vy: at(r.vy, t), mode: MODES[r.m[f]], act: ACTS[r.a[f]], keys: CORDER.filter((c, q) => r.k[f] & 1 << q), spin: r.spin[f] }; }
  function key(col, t) { const r = SIM.krec[col], f = fOf(t); return { col, x: at(r.x, t), y: at(r.y, t), z: at(r.z, t), holder: r.h[f] >= 0 ? IDS[r.h[f]] : null, rot: at(r.rot, t), used: !!r.u[f], hex: COLORS[col] }; }
  const doorOpen = (col, t) => at(SIM.drec[col], t);
  const keysLeft = t => CORDER.filter(c => !SIM.krec[c].u[fOf(t)]).length;
  const evs = (type, who) => SIM.EV.filter(e => e.type === type && (!who || e.who === who));
  const actSince = (id, t) => { const r = SIM.rec[id], f = fOf(t), a = r.a[f], m = r.m[f]; let g = f; while (g > 0 && r.a[g - 1] === a && r.m[g - 1] === m) g--; return tOf(g); };
  const artHolder = (name, t) => { const a = SIM.arts[name]; return a.holder && t >= a.t ? a.holder : null; };
  const trapState = (name, t) => { const S2 = SIM.traps.find(q => q.name === name), T = trapOf(name); return { trig: S2.trig != null && t >= S2.trig ? S2.trig : null, fire: S2.trig != null && t >= S2.trig + (T.delay || 0) ? S2.trig + T.delay : null }; };
  function dumpSim() { const r2 = a => Array.from(a, v => Math.round(v * 100) / 100), o = { EV: SIM.EV, deadT: SIM.deadT, outT: SIM.outT, traps: SIM.traps, arts: SIM.arts, junk: SIM.junk, raft: SIM.raft, rec: {}, krec: {}, drec: {} };
    for (const id of IDS) { const r = SIM.rec[id]; o.rec[id] = { x: r2(r.x), y: r2(r.y), vx: r2(r.vx), vy: r2(r.vy), m: Array.from(r.m), a: Array.from(r.a), k: Array.from(r.k), spin: r2(r.spin) }; }
    for (const c of CORDER) { const r = SIM.krec[c]; o.krec[c] = { x: r2(r.x), y: r2(r.y), z: r2(r.z), h: Array.from(r.h), rot: r2(r.rot), u: Array.from(r.u) }; o.drec[c] = r2(SIM.drec[c]); }
    return JSON.stringify(o); }
  function exportJSON(step = 1) { const out = { fps: FPS / step, t0: T0, r: R, ids: IDS, balls: {}, traps: TRAPS.map(T => ({ name: T.name, kind: T.kind, per: T.per, up: T.up, ph: T.ph, delay: T.delay, dur: T.dur, ...T.zone })), floaters: Object.keys(FLOAT), catchers: Object.keys(CATCHER), caps: CAP,
      trapRuns: SIM.traps, deaths: SIM.EV.filter(e => e.type === 'death'), events: SIM.EV, water: { dur: FLDUR, cells: [...FLOOD.values()], X0, Y0, X1, Y1, WT, CW, P, EXT }, doorCells: DOORS.map(d => [cx(d.i), cy(d.j)]), keys: {} };
    IDS.forEach(id => { const r = SIM.rec[id], o = []; for (let f = 0; f < N; f += step) o.push([+r.x[f].toFixed(1), +r.y[f].toFixed(1), r.m[f], r.k[f]]); out.balls[id] = o; });
    CORDER.forEach(c => { const r = SIM.krec[c], o = []; for (let f = 0; f < N; f += step) o.push([+r.x[f].toFixed(1), +r.y[f].toFixed(1), +r.z[f].toFixed(1), r.h[f], r.u[f]]); out.keys[c] = o; });
    return out; }
  const SPOTS = {};
  return { NC, NR, CW, WT, P, R, HB, X0, Y0, X1, Y1, FW, FH, T0, TEND, FPS, IDS, COLORS, CORDER, DOORS, KEYCELL, SPIKE, SPOTS, PLAT, info, SIM, TRAPS, ARTS, JUNK, JUNKCELL, PK, POCKET, H,
    cx, cy, cellOf, edgeDist, fineColOf: fineCol, fineRowOf: fineRow, FLOOD, fl, bands, allBands, waterDist, inWater, FLDUR, isDoorCell, isOpen, links, hedge, tileX, tileY, tileW, tileH, doorAtTile, doorOf,
    ball, key, doorOpen, keysLeft, evs, actSince, artHolder, trapState, pistonUp, pistonH, trapOf, exportJSON, dumpSim, fOf, tOf, N, run, path, dist, ringOf };
})();
