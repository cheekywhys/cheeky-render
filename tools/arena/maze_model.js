// tools/arena/maze_model.js — engine «ЛАБИРИНТ → АРЕНА» (long_maze_probe, 14.12): the maze, the HONEST rules and the whole simulation,
// computed once at load (60 Hz, t = T0 … TEND). Modular: the maze (grid + walls), the rules (keys, hits, doors, spikes, water) and the plans
// (who wants what) are separate; another map = another build() + plans().
// RULES (the same for every ball, no exceptions — LONG_RULES (А)):
//   • a ball on its feet touching a grounded loose key picks it up (if it has room: 1 key, Russia 3); a ball flying from a hit grabs nothing;
//   • a hit carrier ALWAYS drops all its keys: they pop up (airborne ~0.35 s, untouchable) and roll on in the carrier's direction of travel;
//   • a carrier of key X reaching the door X inserts it: the key is gone, the door opens (1.4 s), the ball walks out, the door closes; 1 key = 1 pass;
//   • a ball overlapping the spikes of a dead end dies (pop, stars, smoke, ghost) — any ball, any time;
//   • the water rises from the edges (not lethal in the probe; balls flee from it, nobody touches it — checked).
// World units: corridor CW = 80 = 2.5 ball diameters (R = 16); camera z = 1 shows the whole map in 1920×1080.
window.MZM = (() => {
  const NC = 15, NR = 8, CW = 80, WT = 34, P = CW + WT, R = 16, HB = 20, FPS = 60, DT = 1 / FPS, T0 = -0.6, TEND = 45.5;
  const Wd = NC * P + WT, Hd = NR * P + WT, X0 = -Wd / 2, Y0 = -Hd / 2, X1 = -X0, Y1 = -Y0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
  const cx = i => X0 + WT + i * P + CW / 2, cy = j => Y0 + WT + j * P + CW / 2;
  const ck = c => c[0] + ',' + c[1];
  const cellOf = (x, y) => [clamp(Math.floor((x - X0 - WT / 2) / P), 0, NC - 1), clamp(Math.floor((y - Y0 - WT / 2) / P), 0, NR - 1)];
  const edgeDist = (x, y) => Math.min(x - X0, X1 - x, y - Y0, Y1 - y);
  const FLDUR = 3.5;                                        // a cell floods in 3.5 s (the front walks in from the outer hedge)
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const COLORS = { red: '#FF3B3B', orange: '#FF8A1E', yellow: '#FFD21E', green: '#35D94F', cyan: '#22E0E8', blue: '#3D7BFF', purple: '#A44BFF', pink: '#FF4FC8' };
  const CORDER = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink'];
  const DOORS = [['red', 2, 0, 'N'], ['yellow', 7, 0, 'N'], ['green', 12, 0, 'N'], ['cyan', 14, 4, 'E'], ['blue', 12, 7, 'S'], ['purple', 7, 7, 'S'], ['pink', 2, 7, 'S'], ['orange', 0, 3, 'W']]
    .map(([col, i, j, side]) => { const dv = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[side];
      return { col, i, j, side, dv, hex: COLORS[col], front: [cx(i) + dv[0] * (CW / 2 - R - 2), cy(j) + dv[1] * (CW / 2 - R - 2)], gate: [cx(i) + dv[0] * (CW / 2 + WT / 2), cy(j) + dv[1] * (CW / 2 + WT / 2)],
        outside: [cx(i) + dv[0] * (CW / 2 + WT + 46), cy(j) + dv[1] * (CW / 2 + WT + 46)] }; });
  const doorOf = col => DOORS.find(d => d.col === col);
  const IDS = ['RU', 'US', 'BR', 'EG', 'NG', 'AR', 'KR', 'MX', 'FR', 'JP', 'IT', 'CA', 'SE', 'IN', 'AU', 'UA'];
  const CAP = { RU: 3 }, PUSH = { US: 560 }, PUSH0 = 360;
  // ================= the maze: open walls E[i][j] (cell ↔ east neighbour), S[i][j] (cell ↔ south neighbour)
  const E = Array.from({ length: NC }, () => Array(NR).fill(false)), S = Array.from({ length: NC }, () => Array(NR).fill(false));
  const keep = new Set(), FEAT = new Set(), STORY = new Set();
  const wk = (a, b) => a[0] === b[0] ? `S${a[0]},${Math.min(a[1], b[1])}` : `E${Math.min(a[0], b[0])},${a[1]}`;
  const setOpen = (a, b, v = true) => { if (a[0] === b[0]) S[a[0]][Math.min(a[1], b[1])] = v; else E[Math.min(a[0], b[0])][a[1]] = v; };
  const isOpen = (a, b) => a[0] === b[0] ? S[a[0]][Math.min(a[1], b[1])] : E[Math.min(a[0], b[0])][a[1]];
  const nb = ([i, j]) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < NC && b < NR);
  const links = c => nb(c).filter(n => isOpen(c, n));
  const chain = cells => { cells.forEach(c => { FEAT.add(ck(c)); STORY.add(ck(c)); }); for (let k = 1; k < cells.length; k++) setOpen(cells[k - 1], cells[k]); };
  const shut = (c, ...dirs) => dirs.forEach(d => { const n = [c[0] + ({ E: 1, W: -1 }[d] || 0), c[1] + ({ S: 1, N: -1 }[d] || 0)]; if (n[0] >= 0 && n[1] >= 0 && n[0] < NC && n[1] < NR) keep.add(wk(c, n)); });
  // --- features of the probe's story (opened by hand; their side walls protected)
  const PLAT = []; for (let i = 6; i <= 8; i++) for (let j = 3; j <= 4; j++) PLAT.push([i, j]);
  PLAT.forEach(c => { FEAT.add(ck(c)); nb(c).forEach(n => { if (PLAT.some(q => q[0] === n[0] && q[1] === n[1])) setOpen(c, n); else keep.add(wk(c, n)); }); });
  const EXITS = [[[7, 3], [7, 2]], [[6, 3], [6, 2]], [[8, 3], [9, 3]], [[8, 4], [9, 4]], [[6, 4], [6, 5]], [[7, 4], [7, 5]], [[8, 4], [8, 5]], [[6, 3], [5, 3]], [[6, 4], [5, 4]]];
  EXITS.forEach(([a, b]) => { keep.delete(wk(a, b)); setOpen(a, b); FEAT.add(ck(b)); });
  chain([[8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [13, 3]]);                 // row 3: Russia's corridor (the key in (10,3), the hit at (11,3))
  chain([[11, 1], [11, 2], [11, 3], [11, 4], [11, 5]]);                         // column 11: USA comes down it, Russia flies down it
  chain([[7, 2], [8, 2], [9, 2], [10, 2], [11, 2]]);                            // row 2: USA's way to the ambush
  chain([[7, 5], [7, 6], [8, 6], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [13, 5], [13, 4], [13, 3]]);   // Brazil's way round (row 6 → up column 13)
  shut([9, 3], 'N', 'S'); shut([10, 3], 'N', 'S'); shut([12, 3], 'N', 'S'); shut([11, 2], 'E'); shut([11, 4], 'E', 'W'); shut([11, 5], 'E', 'W', 'S');
  shut([13, 4], 'E', 'W'); shut([13, 5], 'W'); shut([6, 2], 'E'); shut([8, 2], 'N'); shut([9, 2], 'N'); shut([10, 2], 'N'); shut([9, 4], 'E'); shut([13, 3], 'N', 'E');
  shut([7, 6], 'W', 'S'); shut([8, 6], 'S'); shut([10, 6], 'S', 'N'); shut([12, 4], 'S');
  // --- every door cell opens inward (to ring 1), so a door can be reached without wading along the flooding edge ring
  DOORS.forEach(d => { const c = [d.i, d.j], n = [d.i - d.dv[0], d.j - d.dv[1]]; setOpen(c, n); });
  // --- growing tree for the rest (newest 75 % / random 25 %), never through a protected wall
  const R0 = rng(20261214);
  { const vis = new Set(FEAT), act = [...FEAT].map(s => s.split(',').map(Number));
    while (act.length) { const k = R0() < .75 ? act.length - 1 : Math.floor(R0() * act.length), c = act[k];
      const opts = nb(c).filter(n => !vis.has(ck(n)) && !keep.has(wk(c, n))); if (!opts.length) { act.splice(k, 1); continue; }
      const n = opts[Math.floor(R0() * opts.length)]; setOpen(c, n); vis.add(ck(n)); act.push(n); }
    for (let g = 0; g < 50; g++) { const seen = new Set([ck([7, 3])]), q = [[7, 3]]; while (q.length) { const c = q.shift(); for (const n of links(c)) if (!seen.has(ck(n))) { seen.add(ck(n)); q.push(n); } }
      let done = true; for (let i = 0; i < NC && done; i++) for (let j = 0; j < NR && done; j++) if (!seen.has(ck([i, j]))) { const n = nb([i, j]).find(q2 => seen.has(ck(q2)) && !keep.has(wk([i, j], q2))) || nb([i, j]).find(q2 => seen.has(ck(q2))); if (n) { setOpen([i, j], n); done = false; } }
      if (done) break; }
    for (let i = 0; i < NC; i++) for (let j = 0; j < NR; j++) if (!vis.has(ck([i, j]))) { const n = nb([i, j]).find(q => vis.has(ck(q))); setOpen([i, j], n); vis.add(ck([i, j])); console.warn('maze: forced', i, j); } }
  const isDoorCell = c => DOORS.some(d => d.i === c[0] && d.j === c[1]);
  // ================= the flood: every edge (ring-0) cell except the door daises floods once, one after another from the 4 corners (1 s … ~40 s)
  const FLOOD = new Map();
  for (let i = 0; i < NC; i++) for (let j = 0; j < NR; j++) { const c = [i, j], dirs = []; if (j === 0) dirs.push('N'); if (j === NR - 1) dirs.push('S'); if (i === 0) dirs.push('W'); if (i === NC - 1) dirs.push('E');
    if (!dirs.length || isDoorCell(c)) continue; const row = j === 0 || j === NR - 1, d = row ? Math.min(i, NC - 1 - i) : Math.min(j, NR - 1 - j), per = row ? 39 / 7 : 33 / 3;
    const h = ((Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1 + 1) % 1, t0 = 1 + d * per * (.92 + .16 * h) + (j === NR - 1 ? 1.2 : 0) + (i === NC - 1 && !row ? .8 : 0);
    FLOOD.set(ck(c), { i, j, t0, dirs }); }
  const fl = (c, t) => { const F = FLOOD.get(ck(c)); return F ? clamp((t - F.t0) / FLDUR, 0, 1) : 0; };
  const cellX0 = i => X0 + WT + i * P, cellY0 = j => Y0 + WT + j * P, EXT = WT / 2 + 1;
  // the water rectangles of one flooded cell (one per outward side): from the outer edge in to WT + f·CW, across the cell + half the gaps
  function bands(F, t) { const f = clamp((t - F.t0) / FLDUR, 0, 1); if (f <= 0) return []; const wl = WT + f * (CW + 2), o = [];
    for (const d of F.dirs) { if (d === 'N') o.push({ d, f, x0: cellX0(F.i) - EXT, x1: cellX0(F.i) + CW + EXT, y0: Y0 - 60, y1: Y0 + wl });
      if (d === 'S') o.push({ d, f, x0: cellX0(F.i) - EXT, x1: cellX0(F.i) + CW + EXT, y0: Y1 - wl, y1: Y1 + 60 });
      if (d === 'W') o.push({ d, f, x0: X0 - 60, x1: X0 + wl, y0: cellY0(F.j) - EXT, y1: cellY0(F.j) + CW + EXT });
      if (d === 'E') o.push({ d, f, x0: X1 - wl, x1: X1 + 60, y0: cellY0(F.j) - EXT, y1: cellY0(F.j) + CW + EXT }); } return o; }
  const allBands = t => { const o = []; for (const F of FLOOD.values()) o.push(...bands(F, t)); return o; };
  // distance from a point to the water inside the maze (∞ if none near)
  function waterDist(x, y, t) { const c = [Math.floor((x - X0 - WT / 2) / P), Math.floor((y - Y0 - WT / 2) / P)]; let m = 1e9;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const F = FLOOD.get(ck([c[0] + di, c[1] + dj])); if (!F) continue;
      for (const B of bands(F, t)) { const nx = clamp(x, B.x0, B.x1), ny = clamp(y, B.y0, B.y1); m = Math.min(m, hyp(x - nx, y - ny)); } } return m; }
  // --- the spike dead end: a dead end with a straight run-in (2 cells), right half of the map, not a door / feature cell
  const deadEnds = () => { const o = []; for (let i = 0; i < NC; i++) for (let j = 0; j < NR; j++) if (links([i, j]).length === 1) o.push([i, j]); return o; };
  const straightIn = c => { const n = links(c)[0], d = [c[0] - n[0], c[1] - n[1]], b = [n[0] - d[0], n[1] - d[1]]; return b[0] >= 0 && b[1] >= 0 && b[0] < NC && b[1] < NR && isOpen(n, b) ? { n, d, b } : null; };
  const SPIKE = (() => { const cand = deadEnds().filter(c => !FEAT.has(ck(c)) && !isDoorCell(c) && edgeDist(cx(c[0]), cy(c[1])) > 120 && c[0] >= 8 && c[1] >= 1 && c[1] <= 6 && straightIn(c));
    cand.sort((a, b) => (Math.abs(b[1] - 5) < Math.abs(a[1] - 5) ? 1 : -1)); const c = cand[0] || deadEnds().find(q => !FEAT.has(ck(q)) && !isDoorCell(q));
    const si = straightIn(c) || { n: links(c)[0], d: [c[0] - links(c)[0][0], c[1] - links(c)[0][1]] }; nb(c).forEach(n => keep.add(wk(c, n)));
    // the zone: the far 46 % of the cell (the spikes), full corridor width
    const d = si.d, x = cx(c[0]), y = cy(c[1]), h = CW / 2, far = .08 * CW;
    const z = d[0] ? { x0: d[0] > 0 ? x - h + CW * .54 : x - h, x1: d[0] > 0 ? x + h : x - h + CW * .46, y0: y - h, y1: y + h } : { x0: x - h, x1: x + h, y0: d[1] > 0 ? y - h + CW * .54 : y - h, y1: d[1] > 0 ? y + h : y - h + CW * .46 };
    return { cell: c, dir: d, n: si.n, zone: z, end: [x + d[0] * (h - R - far), y + d[1] * (h - R - far)] }; })();
  // --- loops: open 16 walls (prefer next to a dead end), never protected, never next to the spike / door cells
  { let n = 0, guard = 0; while (n < 16 && guard++ < 4000) { const i = Math.floor(R0() * NC), j = Math.floor(R0() * NR), c = [i, j], o = nb(c)[Math.floor(R0() * nb(c).length)];
      if (isOpen(c, o) || keep.has(wk(c, o)) || isDoorCell(c) || isDoorCell(o) || ck(c) === ck(SPIKE.cell) || ck(o) === ck(SPIKE.cell)) continue;
      if (links(c).length !== 1 && links(o).length !== 1 && R0() < .7) continue; setOpen(c, o); n++; } }
  // ================= graph helpers
  function bfs(from, blocked) { const D = new Map([[ck(from), 0]]), prev = new Map(), q = [from];
    while (q.length) { const c = q.shift(); for (const n of links(c)) { const k = ck(n); if (D.has(k) || (blocked && blocked(n))) continue; D.set(k, D.get(ck(c)) + 1); prev.set(k, c); q.push(n); } }
    return { D, prev }; }
  function path(from, to, blocked) { if (ck(from) === ck(to)) return [from]; const b = blocked ? n => ck(n) !== ck(to) && blocked(n) : null, { D, prev } = bfs(from, b); if (!D.has(ck(to))) return null;
    const o = [to]; let c = to; while (ck(c) !== ck(from)) { c = prev.get(ck(c)); o.unshift(c); } return o; }
  const dist = (a, b) => { const p = path(a, b); return p ? p.length - 1 : 99; };
  // ================= keys: red at (10,3) (Russia), orange for Egypt (10–11 steps from his exit, 5–8 from his door), the rest in dead ends
  const KEYCELL = { red: [10, 3] };
  { const st = [5, 4], dO = doorOf('orange'), dc = [dO.i, dO.j], used = new Set([ck(KEYCELL.red), ck(SPIKE.cell)]);
    let best = null; for (let i = 0; i < 7; i++) for (let j = 1; j < NR - 1; j++) { const c = [i, j]; if (FEAT.has(ck(c)) || isDoorCell(c) || i === 0) continue;
      const a = dist(st, c), b = dist(c, dc), s = Math.abs(a - 10) + Math.abs(b - 6.5) + (links(c).length === 1 ? -.5 : 0); if (a >= 7 && b >= 4 && (!best || s < best.s)) best = { c, s }; }
    KEYCELL.orange = best.c; used.add(ck(best.c));
    const de = deadEnds().filter(c => !FEAT.has(ck(c)) && !isDoorCell(c) && !used.has(ck(c)) && edgeDist(cx(c[0]), cy(c[1])) > 120), pick = [];
    const rest = ['yellow', 'green', 'cyan', 'blue', 'purple', 'pink'];
    for (const col of rest) { let bb = null; for (const c of de) { if (pick.some(q => ck(q) === ck(c))) continue; const sp = Math.min(...[...pick, KEYCELL.red, KEYCELL.orange].map(q => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]))); if (!bb || sp > bb.sp) bb = { c, sp }; }
      if (!bb) { for (let g = 0; g < 200; g++) { const c = [1 + Math.floor(R0() * (NC - 2)), 1 + Math.floor(R0() * (NR - 2))]; if (!FEAT.has(ck(c)) && !used.has(ck(c)) && !isDoorCell(c) && ck(c) !== ck(SPIKE.cell)) { bb = { c }; break; } } }
      pick.push(bb.c); used.add(ck(bb.c)); KEYCELL[col] = bb.c; } }
  // ================= the simulation
  const N = Math.round((TEND - T0) * FPS) + 1, tOf = f => T0 + f * DT, fOf = t => clamp(Math.round((t - T0) * FPS), 0, N - 1);
  const ACTS = ['run', 'wait', 'celebrate', 'smug', 'ambush', 'panic', 'knock', 'dizzy', 'door', 'dead', 'out', 'carry', 'chase', 'flee', 'idle', 'calm', 'sprint', 'angry', 'grab'];
  const MODES = ['run', 'knock', 'dizzy', 'door', 'dead', 'out'];
  const START = { RU: [-110, -40], US: [-10, -62], BR: [20, 62], EG: [-205, 44], NG: [-118, 66], AR: [-60, 22], KR: [190, 50], MX: [150, 66], FR: [110, 24], JP: [-110, -62],
    IT: [70, -66], CA: [-200, -20], SE: [-60, -24], IN: [40, -20], AU: [230, -40], UA: [-170, 70] };
  const RING0 = (c, off) => { const x = cx(c[0]), y = cy(c[1]), e = [c[0] === 0 ? [1, 0] : c[0] === NC - 1 ? [-1, 0] : c[1] === 0 ? [0, 1] : [0, -1]][0]; return { x: x + e[0] * off, y: y + e[1] * off }; };
  function plans(info) {
    const k = c => ({ x: cx(c[0]), y: cy(c[1]) });
    const P = {
      RU: [['go', k(KEYCELL.red), 112, 'run'], ['wait', .8, 'celebrate'], ['go', k([13, 3]), 105, 'carry'], ['wait', .7, 'angry'], ['wander', 99, 140]],
      US: [['go', { x: cx(11), y: cy(2) - 6 }, 175, 'run'], ['waitUntil', S => S.RU.x > cx(11) - 44 && S.RU.mode === 'run', 'ambush'], ['hit', 'RU', 380], ['wait', .9, 'smug'], ['follow', 'BR', 0, 158, 99]],
      BR: [['go', k([13, 3]), 177, 'run', { via: [[7, 5], [7, 6], [13, 6], [13, 4]] }], ['grab', 'red', 150, 'grab'], ['wait', .7, 'celebrate'], ['wander', 99, 172, 'flee', { from: 'US' }]],
      EG: [['go', k(KEYCELL.orange), 0, 'calm', { arrive: 11.6, min: 62 }], ['wait', .7, 'smug'], ['door', 'orange', 0, 'calm', { arrive: 19.0, min: 62 }]],
      NG: [['wander', 99, 235, 'sprint']],
      AR: [['wander', 99, 165]],
      KR: [['wander', 99, 150]], MX: [['wander', 99, 150]], FR: [['wander', 99, 150]],
      JP: [['wander', 99, 150]], IT: [['wander', 99, 135]], AU: [['wander', 99, 150]], UA: [['wander', 99, 150]],
      CA: [['wander', 28, 150], ['go', RING0(info.spots.CA, 24), 150, 'run'], ['wait', 99, 'idle']],
      SE: [['wander', 27, 150], ['go', RING0(info.spots.SE, 26), 150, 'run'], ['wait', 99, 'idle']],
      IN: [['wander', 29, 140], ['go', RING0(info.spots.IN, 28), 150, 'run'], ['wait', 99, 'idle']] };
    if (info.ng) P.NG = [['wander', info.ng.t, 235, 'sprint'], ['go', { x: SPIKE.end[0], y: SPIKE.end[1] }, 0, 'sprint', { arrive: 27.0, spike: true, min: 200, max: 330 }]];
    P.AR = [['wander', info.arT || 26.8, 160], ['hit', 'BR', 245], ['grab', 'red', 185, 'grab'], ['wait', .6, 'celebrate'], ['wander', 99, 150, 'carry', { from: 'BR' }]];
    for (const id of IDS) if (P[id][P[id].length - 1][0] !== 'wander' && !(P[id][P[id].length - 1][0] === 'wait' && P[id][P[id].length - 1][1] > 50)) P[id].push(['wander', 99, 140]);
    return P; }
  // ring-0 idle spots for CA / SE / IN (the water reaches them in the wide shot): cells on three different edges, not doors / keys / spikes
  const SPOTS = (() => { const bad = c => isDoorCell(c) || Object.values(KEYCELL).some(q => ck(q) === ck(c)) || ck(c) === ck(SPIKE.cell) || FEAT.has(ck(c));
    const on = (list) => list.find(c => !bad(c) && links(c).length >= 1);
    const inward = F => { const d = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }[F.dirs[0]]; const n = [F.i + d[0], F.j + d[1]]; return isOpen([F.i, F.j], n) && !Object.values(KEYCELL).some(q => ck(q) === ck(n)); };
    const late = side => [...FLOOD.values()].filter(F => F.dirs.length === 1 && F.dirs[0] === side && F.t0 > 29 && F.t0 < 40 && inward(F)).sort((a, b) => Math.abs(a.t0 - 35) - Math.abs(b.t0 - 35)).map(F => [F.i, F.j]);
    return { SE: on(late('S')), CA: on(late('W')), IN: on(late('N')) }; })();
  const onDais = (x, y) => DOORS.some(d => Math.abs(x - cx(d.i)) <= 40 && Math.abs(y - cy(d.j)) <= 40);
  const safeCell = (c, t) => { const F = FLOOD.get(ck(c)); return !F || F.t0 > t; };
  function run(info) {
    const PL = plans(info), B = {}, K = {}, D = {}, EV = [];
    IDS.forEach((id, n) => { const [x, y] = START[id]; B[id] = { id, n, x, y, vx: 0, vy: 0, mode: 'run', act: 'run', keys: [], cap: CAP[id] || 1, steps: PL[id].map(s => s.slice()), si: 0, st: null, path: null, pi: 0, tgt: null, rnd: rng(1000 + n * 77),
      repath: 0, mt: 0, lastV: [1, 0], spin: 0, deadT: null, outT: null, door: null, panic: false, hitBy: null }; });
    CORDER.forEach(col => { const c = KEYCELL[col]; K[col] = { col, x: cx(c[0]), y: cy(c[1]), vx: 0, vy: 0, z: 0, vz: 0, holder: null, used: false, usedT: null, rot: 0 }; });
    DOORS.forEach(d => { D[d.col] = { open: 0, user: null, t0: null }; });
    const rec = {}; IDS.forEach(id => rec[id] = { x: new Float32Array(N), y: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), m: new Uint8Array(N), a: new Uint8Array(N), k: new Uint8Array(N), spin: new Float32Array(N) });
    const krec = {}; CORDER.forEach(c => krec[c] = { x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), h: new Int8Array(N), rot: new Float32Array(N), u: new Uint8Array(N) });
    const drec = {}; CORDER.forEach(c => drec[c] = new Float32Array(N));
    const active = b => b.mode === 'run' || b.mode === 'knock' || b.mode === 'dizzy';
    const loose = k => !k.used && k.holder == null;
    const keyCellBlocked = (c, me) => CORDER.some(col => { const k = K[col]; if (!loose(k)) return false; const kc = cellOf(k.x, k.y); return kc[0] === c[0] && kc[1] === c[1] && !(me && me.want === col); });
    const CAST = new Set(['RU', 'US', 'BR', 'EG']);
    function blockedFor(b, t, opt = {}) { return c => { const s = ck(c);
      if (s === ck(SPIKE.cell) && !opt.spike) return true; if (isDoorCell(c) && !(opt.door && c[0] === opt.door.i && c[1] === opt.door.j)) return true;
      if (keyCellBlocked(c, b)) return true; if (!opt.cast && !CAST.has(b.id) && t < 9 && STORY.has(s)) return true;
      if (!opt.wet && !safeCell(c, t + 2)) return true; if (opt.wet && fl(c, t + .5) > 0) return true; return false; }; }
    const optsOf = s => { const l = s[s.length - 1]; return s.length >= 4 && l && typeof l === 'object' ? l : {}; };
    function steer(b, tx, ty, spd, t, opt) {   // path-follow to (tx, ty); returns the remaining distance
      const tc = cellOf(tx, ty), mc = cellOf(b.x, b.y);
      if (!b.path || b.repath <= t || ck(b.path[b.path.length - 1]) !== ck(tc)) { b.path = path(mc, tc, blockedFor(b, t, opt)) || path(mc, tc, c2 => keyCellBlocked(c2, b)) || [mc, mc]; b.pi = 0; b.repath = t + .35; }
      let pi = b.path.findIndex(c => ck(c) === ck(mc)); if (pi < 0) pi = 0;
      let wx, wy; if (pi >= b.path.length - 1) { wx = tx; wy = ty; } else { const nx = b.path[pi + 1]; wx = cx(nx[0]); wy = cy(nx[1]);
        // stay on the corridor axis while leaving the cell (no corner cutting through hedges)
        const dx = nx[0] - mc[0], dy = nx[1] - mc[1]; if (dx) wy = cy(mc[1]) + (wy - cy(mc[1])) * .2; if (dy) wx = cx(mc[0]) + (wx - cx(mc[0])) * .2;
        const lane = opt.wet ? 0 : 13; if (dx) { wx = b.x + dx * 60; wy = cy(mc[1]) + dx * lane; } if (dy) { wy = b.y + dy * 60; wx = cx(mc[0]) - dy * lane; }
        if (opt.wet) { const F = FLOOD.get(ck(mc)); if (F && dx && F.dirs.includes('S')) wy -= 18; if (F && dx && F.dirs.includes('N')) wy += 18; if (F && dy && F.dirs.includes('E')) wx -= 18; if (F && dy && F.dirs.includes('W')) wx += 18; } }
      const dx = wx - b.x, dy = wy - b.y, d = hyp(dx, dy), rem = hyp(tx - b.x, ty - b.y);
      const sp = pi >= b.path.length - 1 ? Math.min(spd, rem * 5) : spd; b.dvx = d > 1 ? dx / d * sp : 0; b.dvy = d > 1 ? dy / d * sp : 0; return rem; }
    function pathLen(b, tx, ty, t, opt) { const p = path(cellOf(b.x, b.y), cellOf(tx, ty), blockedFor(b, t, opt)) || []; let L = 0, px = b.x, py = b.y;
      for (let k = 1; k < p.length; k++) { const x = cx(p[k][0]), y = cy(p[k][1]); L += hyp(x - px, y - py); px = x; py = y; } return L + hyp(tx - px, ty - py); }
    function hit(a, v, t) {
      const dx = v.x - a.x, dy = v.y - a.y, d = hyp(dx, dy) || 1, ux = dx / d, uy = dy / d, pw = PUSH[a.id] || PUSH0;
      const sp = hyp(v.vx, v.vy), mvx = sp > 25 ? v.vx / sp : ux, mvy = sp > 25 ? v.vy / sp : uy;
      v.keys.forEach((col, q) => { const k = K[col], sa = (q - (v.keys.length - 1) / 2) * .5, c = Math.cos(sa), s = Math.sin(sa); k.holder = null; k.x = v.x; k.y = v.y; k.z = 2 * R; k.vz = 160;
        k.vx = (mvx * c - mvy * s) * 440; k.vy = (mvx * s + mvy * c) * 440; EV.push({ t, type: 'drop', who: v.id, key: col, by: a.id }); });
      v.keys = []; v.mode = 'knock'; v.act = 'knock'; v.mt = t; v.vx = ux * pw; v.vy = uy * pw; v.spin = (ux >= 0 ? 1 : -1) * 9; v.path = null; v.hitBy = a.id;
      if (v.st && ['go', 'grab', 'follow', 'hit'].includes(v.st.s[0])) { v.si++; v.st = null; } v.tgt = null;   // the interrupted step is dropped
      a.vx *= .2; a.vy *= .2; EV.push({ t, type: 'hit', who: a.id, on: v.id, x: v.x, y: v.y, ux, uy, power: pw }); }
    for (let f = 0; f < N; f++) {
      const t = tOf(f);
      // ---- intentions
      for (const id of IDS) { const b = B[id]; if (b.mode !== 'run') continue; b.dvx = 0; b.dvy = 0;
        // panic: the water within 6 of the body → run to the nearest safe cell (inserted step)
        if (!b.panic && waterDist(b.x, b.y, t) < R + 26 && !onDais(b.x, b.y) && !(b.st && b.st.s[0] === 'door')) { const { D: dd } = bfs(cellOf(b.x, b.y)); let best = null;
          for (const [s, n] of dd) { const c = s.split(',').map(Number); if (safeCell(c, t + 8) && !isDoorCell(c) && ck(c) !== ck(SPIKE.cell) && !keyCellBlocked(c, null) && (!best || n < best.n)) best = { c, n }; }
          if (best) { if (b.st && b.st.s[0] === 'go') b.si++; b.steps.splice(b.si, 0, ['go', { x: cx(best.c[0]), y: cy(best.c[1]) }, 230, 'panic', { wet: true, panicStep: true }]); b.st = null; b.panic = true; b.path = null; EV.push({ t, type: 'panic', who: id }); } }
        let guard = 0;
        while (guard++ < 4) {
          if (!b.st) { if (!b.steps[b.si]) b.steps.push(['wander', 99, 140]); b.st = { s: b.steps[b.si], t0: t }; const s = b.st.s, o = optsOf(s);
            if ((s[0] === 'go' || s[0] === 'door') && o.arrive) { const tgt = s[0] === 'door' ? doorOf(s[1]).front : [s[1].x, s[1].y], L = pathLen(b, tgt[0], tgt[1], t, { cast: true, spike: o.spike, door: s[0] === 'door' ? doorOf(s[1]) : null, wet: o.wet });
              b.st.spd = clamp(L / Math.max(.5, o.arrive - t), o.min || 90, o.max || 230); } else b.st.spd = s[2]; }
          const s = b.st.s, o = optsOf(s), kind = s[0];
          if (o.arrive && (s[0] === 'go' || s[0] === 'door') && (!b.st.re || t >= b.st.re)) { const tgt = s[0] === 'door' ? doorOf(s[1]).front : [s[1].x, s[1].y]; b.st.re = t + .5;
            const L = pathLen(b, tgt[0], tgt[1], t, { cast: true, spike: o.spike, door: s[0] === 'door' ? doorOf(s[1]) : null, wet: o.wet }); b.st.spd = clamp(L / Math.max(.4, o.arrive - t), o.min || 90, o.max || 230); } b.act = s[3] || (kind === 'wait' || kind === 'waitUntil' ? s[2] || 'wait' : 'run');
          if (kind === 'wait') { b.act = s[2] || 'wait'; if (t - b.st.t0 >= s[1]) { b.si++; b.st = null; continue; } break; }
          if (kind === 'waitUntil') { b.act = s[2] || 'wait'; if (s[1](B, t)) { b.si++; b.st = null; continue; } break; }
          if (kind === 'go') { const rem = steer(b, s[1].x, s[1].y, b.st.spd, t, { cast: true, spike: o.spike, wet: o.wet }); if (rem < 6 || (o.panicStep && rem < 10)) { if (o.panicStep) b.panic = false; b.si++; b.st = null; b.path = null; continue; }
            if (o.via) { /* via: forced route — handled by a fixed path */ } break; }
          if (kind === 'door') { const d = doorOf(s[1]); if (!b.keys.includes(s[1])) { b.si++; b.st = null; continue; } steer(b, d.front[0], d.front[1], b.st.spd, t, { cast: true, door: d }); break; }
          if (kind === 'hit') { const v = B[s[1]]; if (!active(v)) { b.si++; b.st = null; continue; } steer(b, v.x, v.y, s[2], t, { cast: true }); b.act = 'chase';
            if (hyp(v.x - b.x, v.y - b.y) < 2 * R + 4) { hit(b, v, t); b.si++; b.st = null; } break; }
          if (kind === 'grab') { const k = K[s[1]]; b.want = s[1]; if (k.used || (k.holder && k.holder !== id)) { b.want = null; b.si++; b.st = null; continue; } if (k.holder === id) { b.want = null; b.si++; b.st = null; continue; }
            steer(b, k.x, k.y, s[2], t, { cast: true }); break; }
          if (kind === 'follow') { const v = B[s[1]]; if ((o.until && o.until(B, t)) || t > s[4] || !active(v)) { b.si++; b.st = null; continue; } const rem = steer(b, v.x, v.y, s[3], t, { cast: true }); if (rem < 2 * R + 30) { b.dvx *= .3; b.dvy *= .3; } b.act = 'chase'; break; }
          if (kind === 'wander') { if (t > s[1]) { b.si++; b.st = null; b.tgt = null; continue; }
            if (!b.tgt || hyp(b.tgt.x - b.x, b.tgt.y - b.y) < 8 || (b.tgtT && t > b.tgtT)) { const bl = blockedFor(b, t, {}), { D: dd } = bfs(cellOf(b.x, b.y), bl), cand = [];
              for (const [s2, n] of dd) if (n >= 3 && n <= 8) { const c = s2.split(',').map(Number); if (safeCell(c, t + n * P / s[2] + 6)) cand.push({ c, n }); }
              if (o.from) { const f2 = cellOf(B[o.from].x, B[o.from].y), { D: df } = bfs(f2); cand.sort((a, b2) => (df.get(ck(b2.c)) || 0) - (df.get(ck(a.c)) || 0)); cand.splice(3); }
              const pk = cand.length ? cand[Math.floor(b.rnd() * cand.length)].c : cellOf(b.x, b.y); b.tgt = { x: cx(pk[0]), y: cy(pk[1]) }; b.tgtT = t + (cand.length ? 9 : .5); b.path = null; }
            steer(b, b.tgt.x, b.tgt.y, s[2], t, {}); b.act = s[3] || (b.keys.length ? 'carry' : 'run'); break; }
          break; } }
      // forced route for BR's 'via' (the run round to row 3): replace the step's path by the fixed cells
      { const b = B.BR, s = b.st && b.st.s; if (b.mode === 'run' && s && s[0] === 'go' && s[4] && s[4].via) { const route = [[7, 4], [7, 5], [7, 6], [8, 6], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [13, 5], [13, 4], [13, 3]];
          b.path = route; b.repath = 1e9; const mc = cellOf(b.x, b.y); let pi = route.findIndex(c => ck(c) === ck(mc)); if (pi < 0) pi = 0;
          const nx = route[Math.min(pi + 1, route.length - 1)], tx = pi >= route.length - 1 ? s[1].x : cx(nx[0]), ty = pi >= route.length - 1 ? s[1].y : cy(nx[1]);
          let wx = tx, wy = ty; if (pi < route.length - 1) { const dx = nx[0] - mc[0], dy = nx[1] - mc[1]; if (dx) { wx = b.x + dx * 60; wy = cy(mc[1]); } if (dy) { wy = b.y + dy * 60; wx = cx(mc[0]); } if (mc[1] < 4) { wx = cx(7); wy = b.y + 60; } }
          const dx = wx - b.x, dy = wy - b.y, d = hyp(dx, dy) || 1, sp = b.st.spd; b.dvx = dx / d * sp; b.dvy = dy / d * sp; } }
      if (window.MZ_DBG && f % 60 === 0) { const b = B[window.MZ_DBG]; console.log(t.toFixed(1), b.x.toFixed(0), b.y.toFixed(0), 'dv', (b.dvx||0).toFixed(0), (b.dvy||0).toFixed(0), 'v', b.vx.toFixed(0), b.vy.toFixed(0), 'step', b.st && b.st.s[0], 'tgt', b.tgt && [b.tgt.x, b.tgt.y].map(Math.round), 'path', JSON.stringify(b.path)); }
      // ---- passing: someone right ahead in the way → sidestep to the right (both do it: they pass like people in a corridor)
      for (const id of IDS) { const b = B[id]; if (b.mode !== 'run') continue; const sp = hyp(b.dvx, b.dvy); if (sp < 20) continue; const ux = b.dvx / sp, uy = b.dvy / sp;
        for (const id2 of IDS) { if (id2 === id) continue; const o = B[id2]; if (!active(o)) continue; const dx = o.x - b.x, dy = o.y - b.y, ah = dx * ux + dy * uy, sd = -dx * uy + dy * ux;
          if (ah > 0 && ah < 2 * R + 18 && Math.abs(sd) < 2 * R + 2) { const side = sd >= 0 ? -1 : 1; b.dvx += -uy * side * sp * .9; b.dvy += ux * side * sp * .9; break; } } }
      // ---- dynamics
      for (const id of IDS) { const b = B[id];
        if (b.mode === 'run') { const k = 1 - Math.exp(-DT / .12); b.vx += (b.dvx - b.vx) * k; b.vy += (b.dvy - b.vy) * k; b.stuckT = hyp(b.dvx, b.dvy) > 60 && hyp(b.x - (b.px ?? b.x), b.y - (b.py ?? b.y)) < 15 * DT ? (b.stuckT || 0) + DT : Math.max(0, (b.stuckT || 0) - 2 * DT); b.px = b.x; b.py = b.y; }
        else if (b.mode === 'knock') { const k = Math.exp(-2.9 * DT); b.vx *= k; b.vy *= k; b.spin *= Math.exp(-1.6 * DT); if (t - b.mt > 1.3) { b.mode = 'dizzy'; b.act = 'dizzy'; b.mt = t; } }
        else if (b.mode === 'dizzy') { b.vx *= .85; b.vy *= .85; if (t - b.mt > .9) { b.mode = 'run'; b.st = null; b.path = null; } }
        else if (b.mode === 'door') { const d = b.door, u = t - d.t0, Dd = D[d.col];
          if (u < .45) { const q = u / .45; b.x = d.sx + (d.front[0] - d.sx) * q; b.y = d.sy + (d.front[1] - d.sy) * q; }
          else if (u < 2.35) { b.x = d.front[0]; b.y = d.front[1]; }
          else if (u < 3.55) { const q = (u - 2.35) / 1.2; b.x = d.front[0] + (d.outside[0] - d.front[0]) * q; b.y = d.front[1] + (d.outside[1] - d.front[1]) * q; }
          else { b.mode = 'out'; b.outT = t; EV.push({ t, type: 'exit', who: id, door: d.col }); }
          if (u >= .95 && !K[d.col].used) { K[d.col].used = true; K[d.col].usedT = t; b.keys = b.keys.filter(c => c !== d.col); EV.push({ t, type: 'key used', who: id, key: d.col }); }
          Dd.open = u < .95 ? 0 : u < 2.35 ? (u - .95) / 1.4 : u < 3.75 ? 1 : Math.max(0, 1 - (u - 3.75) / .8); b.act = 'door'; b.vx = 0; b.vy = 0; continue; }
        else { b.vx = 0; b.vy = 0; continue; }
        b.x += b.vx * DT; b.y += b.vy * DT; if (hyp(b.vx, b.vy) > 25) b.lastV = [b.vx, b.vy]; }
      // separation (mass: the cast in a scripted step weighs 5)
      const AL = IDS.map(id => B[id]).filter(active);
      for (let p = 0; p < AL.length; p++) for (let q = p + 1; q < AL.length; q++) { const a = AL[p], b = AL[q], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), m = 2 * R + 2;
        if (d < m && d > 1e-6) { const ma = (a.stuckT > .4 ? 30 : 1) * (CAST.has(a.id) || a.mode === 'knock' ? 5 : 1), mb = (b.stuckT > .4 ? 30 : 1) * (CAST.has(b.id) || b.mode === 'knock' ? 5 : 1), o = m - d, ux = dx / d, uy = dy / d;
          a.x -= ux * o * mb / (ma + mb); a.y -= uy * o * mb / (ma + mb); b.x += ux * o * ma / (ma + mb); b.y += uy * o * ma / (ma + mb); } }
      // walls (hedge tiles + closed gates)
      for (const b of AL) collide(b, D, b.mode === 'knock' ? .45 : 0);
      // spikes: ANY ball overlapping the zone dies
      for (const b of AL) { const z = SPIKE.zone, nx = clamp(b.x, z.x0, z.x1), ny = clamp(b.y, z.y0, z.y1);
        if (hyp(b.x - nx, b.y - ny) < R) { b.keys.forEach(col => { const k = K[col]; k.holder = null; k.x = b.x - SPIKE.dir[0] * 30; k.y = b.y - SPIKE.dir[1] * 30; k.z = 2 * R; k.vz = 120; k.vx = 0; k.vy = 0; }); b.keys = [];
          b.mode = 'dead'; b.act = 'dead'; b.deadT = t; b.vx = b.vy = 0; EV.push({ t, type: 'death', who: b.id, by: 'spikes', x: b.x, y: b.y }); } }
      // keys: loose ones roll, the grounded ones are picked up by touch (any ball with room)
      for (const col of CORDER) { const k = K[col]; if (k.used) continue; if (k.holder) { const h = B[k.holder]; k.x = h.x; k.y = h.y; continue; }
        if (k.z > 0 || k.vz > 0) { k.vz -= 900 * DT; k.z = Math.max(0, k.z + k.vz * DT); if (k.z === 0 && k.vz < 0) k.vz = 0; }
        const fr = Math.exp(-2.2 * DT); k.vx *= fr; k.vy *= fr; k.x += k.vx * DT; k.y += k.vy * DT; k.rot += hyp(k.vx, k.vy) * DT / 9;
        const kb = { x: k.x, y: k.y, vx: k.vx, vy: k.vy }; collide(kb, D, .5, 10); k.x = kb.x; k.y = kb.y; k.vx = kb.vx; k.vy = kb.vy;
        if (k.z < 6) for (const b of AL) { if (!active(b) || b.mode === 'knock' || b.keys.length >= b.cap) continue; if (hyp(b.x - k.x, b.y - k.y) < R + 12) { k.holder = b.id; k.vx = k.vy = 0; b.keys.push(col); b.want = null; EV.push({ t, type: 'pick', who: b.id, key: col }); break; } } }
      // doors: a carrier of the matching key at the door front goes in
      for (const d of DOORS) { const Dd = D[d.col]; if (Dd.user) continue; for (const b of AL) { if (b.mode !== 'run' || !b.keys.includes(d.col)) continue;
        if (hyp(b.x - d.front[0], b.y - d.front[1]) < 14) { Dd.user = b.id; Dd.t0 = t; b.mode = 'door'; b.door = { ...d, t0: t, sx: b.x, sy: b.y }; EV.push({ t, type: 'door', who: b.id, door: d.col }); break; } } }
      // ---- record
      for (const id of IDS) { const b = B[id], r = rec[id]; r.x[f] = b.x; r.y[f] = b.y; r.vx[f] = b.vx; r.vy[f] = b.vy; r.m[f] = MODES.indexOf(b.mode); r.a[f] = Math.max(0, ACTS.indexOf(b.act)); r.spin[f] = b.spin;
        let km = 0; b.keys.forEach(c => km |= 1 << CORDER.indexOf(c)); r.k[f] = km; }
      for (const col of CORDER) { const k = K[col], r = krec[col]; r.x[f] = k.x; r.y[f] = k.y; r.z[f] = k.z; r.h[f] = k.holder ? IDS.indexOf(k.holder) : -1; r.rot[f] = k.rot; r.u[f] = k.used ? 1 : 0; }
      for (const col of CORDER) drec[col][f] = D[col].open;
    }
    return { rec, krec, drec, EV, deadT: Object.fromEntries(IDS.map(id => [id, B[id].deadT])), outT: Object.fromEntries(IDS.map(id => [id, B[id].outT])) };
  }
  // ================= fine grid (hedge tiles): columns a = 0 … 2·NC, rows b = 0 … 2·NR; even = wall strip (WT), odd = cell (CW)
  const FW = 2 * NC + 1, FH = 2 * NR + 1;
  const tileX = a => a % 2 === 0 ? X0 + (a / 2) * P : X0 + ((a - 1) / 2) * P + WT, tileW = a => a % 2 === 0 ? WT : CW;
  const tileY = b => b % 2 === 0 ? Y0 + (b / 2) * P : Y0 + ((b - 1) / 2) * P + WT, tileH = b => b % 2 === 0 ? WT : CW;
  const doorAtTile = (a, b) => DOORS.find(d => (d.side === 'N' && b === 0 && a === 2 * d.i + 1) || (d.side === 'S' && b === FH - 1 && a === 2 * d.i + 1) || (d.side === 'W' && a === 0 && b === 2 * d.j + 1) || (d.side === 'E' && a === FW - 1 && b === 2 * d.j + 1));
  function hedge(a, b) {   // a hedge tile (static; door gaps are not hedge)
    if (a < 0 || b < 0 || a >= FW || b >= FH) return false;
    if (a % 2 === 0 && b % 2 === 0) return [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].some(([p, q]) => p >= 0 && q >= 0 && p < FW && q < FH && hedge(p, q));   // a post stands only where a hedge meets it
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
  // ================= two passes: pass 1 → Nigeria's run-in time and the Argentina ambush point; pass 2 = the film
  const info = { spots: SPOTS };
  const ambFrom = sim => { const r = sim.rec.BR;
    for (const tt of [31.4, 31.0, 31.8, 30.6, 32.2, 30.2, 32.6]) { const f = fOf(tt), c = cellOf(r.x[f], r.y[f]), vx = r.vx[f], vy = r.vy[f]; if (hyp(vx, vy) < 60) continue;
      const along = Math.abs(vx) > Math.abs(vy) ? [Math.sign(vx), 0] : [0, Math.sign(vy)];
      const side = links(c).find(n => (n[0] - c[0]) * along[0] + (n[1] - c[1]) * along[1] === 0 && !isDoorCell(n) && ck(n) !== ck(SPIKE.cell));
      const ahead = [c[0] + along[0], c[1] + along[1]], onPlat = q => PLAT.some(p => ck(p) === ck(q));
      if (side && !onPlat(c) && !onPlat(side) && isOpen(c, ahead) && safeCell(c, 34) && safeCell(side, 34)) return { t: tt, j: { x: cx(c[0]), y: cy(c[1]) }, cell: c, side: { x: cx(side[0]) + (c[0] - side[0]) * 14, y: cy(side[1]) + (c[1] - side[1]) * 14 }, sideCell: side, along }; }
    return null; };
  const DATA = window.MAZE_SIM_DATA;   // the frozen simulation (tools/arena/data/maze_sim.js, written by maze_freeze.mjs): physics once, the film reads it
  const p1 = DATA ? null : run(info);
  // Nigeria: from 22.4 s head for the spikes; the ambush: Brazil's cell around 31.4 s with a side corridor across its travel (Argentina waits there).
  // Brazil's track depends a little on Argentina's own moves → repeat until the hit lands in 30–33.5 s (max 4 tries)
  info.ng = { t: 22.4 }; info.amb = DATA ? null : ambFrom(p1);
  let SIM = null;
  // the probe's scenario (STORYBOARD_long_maze_1, task fix1): only these picks / exits may happen; the rules stay on — if a bystander grabs a key by touch,
  // Argentina's start time is moved (an honest knob: when he sets off) and the whole film is run again (max 10 tries)
  const ALLOWED = { pick: ['RU red', 'BR red', 'EG orange', 'AR red'], exit: ['EG orange'] };
  const clean = sim => sim.EV.every(e => e.type === 'pick' ? ALLOWED.pick.includes(`${e.who} ${e.key}`) : e.type === 'exit' ? ALLOWED.exit.includes(`${e.who} ${e.door}`) : true);
  if (DATA) { const F = a => Float32Array.from(a), U8 = a => Uint8Array.from(a); SIM = { EV: DATA.EV, deadT: DATA.deadT, outT: DATA.outT, rec: {}, krec: {}, drec: {} }; info.tries = 'frozen';
    for (const id of IDS) { const r = DATA.rec[id]; SIM.rec[id] = { x: F(r.x), y: F(r.y), vx: F(r.vx), vy: F(r.vy), m: U8(r.m), a: U8(r.a), k: U8(r.k), spin: F(r.spin) }; }
    for (const c of CORDER) { const r = DATA.krec[c]; SIM.krec[c] = { x: F(r.x), y: F(r.y), z: F(r.z), h: Int8Array.from(r.h), rot: F(r.rot), u: U8(r.u) }; SIM.drec[c] = F(DATA.drec[c]); } }
  else for (let it = 0; it < 10; it++) { SIM = run(info); const h = SIM.EV.find(e => e.type === 'hit' && e.who === 'AR' && e.on === 'BR'); info.tries = it + 1; if (h && h.t > 29.5 && h.t < 33.5 && clean(SIM)) break;
    info.arT = (info.arT || 26.8) + (!h ? -1.5 : h.t < 29.5 ? .9 : h.t > 33.5 ? -1.2 : .35); }
  // ================= queries for the scene
  const at = (arr, t) => { const u = (t - T0) * FPS, f = clamp(Math.floor(u), 0, N - 1), g = Math.min(N - 1, f + 1), w = clamp(u - f, 0, 1); return arr[f] + (arr[g] - arr[f]) * w; };
  const atI = (arr, t) => arr[fOf(t)];
  function ball(id, t) { const r = SIM.rec[id], f = fOf(t); return { id, x: at(r.x, t), y: at(r.y, t), vx: at(r.vx, t), vy: at(r.vy, t), mode: MODES[r.m[f]], act: ACTS[r.a[f]], keys: CORDER.filter((c, q) => r.k[f] & 1 << q), spin: r.spin[f] }; }
  function key(col, t) { const r = SIM.krec[col], f = fOf(t); return { col, x: at(r.x, t), y: at(r.y, t), z: at(r.z, t), holder: r.h[f] >= 0 ? IDS[r.h[f]] : null, rot: at(r.rot, t), used: !!r.u[f], hex: COLORS[col] }; }
  const doorOpen = (col, t) => at(SIM.drec[col], t);
  const keysLeft = t => CORDER.filter(c => !SIM.krec[c].u[fOf(t)]).length;
  const evs = (type, who) => SIM.EV.filter(e => e.type === type && (!who || e.who === who));
  // a ball's state window (when did it start this act)
  const actSince = (id, t) => { const r = SIM.rec[id], f = fOf(t), a = r.a[f], m = r.m[f]; let g = f; while (g > 0 && r.a[g - 1] === a && r.m[g - 1] === m) g--; return tOf(g); };
  // freeze: the simulation as plain JSON (2 decimals)
  function dumpSim() { const r2 = a => Array.from(a, v => Math.round(v * 100) / 100), o = { EV: SIM.EV, deadT: SIM.deadT, outT: SIM.outT, rec: {}, krec: {}, drec: {} };
    for (const id of IDS) { const r = SIM.rec[id]; o.rec[id] = { x: r2(r.x), y: r2(r.y), vx: r2(r.vx), vy: r2(r.vy), m: Array.from(r.m), a: Array.from(r.a), k: Array.from(r.k), spin: r2(r.spin) }; }
    for (const c of CORDER) { const r = SIM.krec[c]; o.krec[c] = { x: r2(r.x), y: r2(r.y), z: r2(r.z), h: Array.from(r.h), rot: r2(r.rot), u: Array.from(r.u) }; o.drec[c] = r2(SIM.drec[c]); }
    return JSON.stringify(o); }
  // export for the checks (tools/arena/trap_check.mjs, maze_rules_check.mjs)
  function exportJSON(step = 1) { const out = { fps: FPS / step, t0: T0, r: R, ids: IDS, balls: {}, traps: [{ name: 'spikes', kind: 'rect', ...SPIKE.zone }], deaths: SIM.EV.filter(e => e.type === 'death'),
      events: SIM.EV, water: { dur: FLDUR, cells: [...FLOOD.values()], X0, Y0, X1, Y1, WT, CW, P, EXT }, doorCells: DOORS.map(d => [cx(d.i), cy(d.j)]), keys: {} };
    IDS.forEach(id => { const r = SIM.rec[id], o = []; for (let f = 0; f < N; f += step) o.push([+r.x[f].toFixed(1), +r.y[f].toFixed(1), r.m[f], r.k[f]]); out.balls[id] = o; });
    CORDER.forEach(c => { const r = SIM.krec[c], o = []; for (let f = 0; f < N; f += step) o.push([+r.x[f].toFixed(1), +r.y[f].toFixed(1), +r.z[f].toFixed(1), r.h[f], r.u[f]]); out.keys[c] = o; });
    return out; }
  return { NC, NR, CW, WT, P, R, HB, X0, Y0, X1, Y1, FW, FH, T0, TEND, FPS, IDS, COLORS, CORDER, DOORS, KEYCELL, SPIKE, SPOTS, PLAT, info, SIM, p1,
    cx, cy, cellOf, edgeDist, fineColOf: fineCol, fineRowOf: fineRow, FLOOD, fl, bands, allBands, waterDist, FLDUR, isDoorCell, isOpen, links, hedge, tileX, tileY, tileW, tileH, doorAtTile, doorOf, ball, key, doorOpen, keysLeft, evs, actSince, exportJSON, dumpSim, fOf, tOf, N };
})();
