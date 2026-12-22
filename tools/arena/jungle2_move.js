// tools/arena/jungle2_move.js — long_jungle_1 REWORK stage 3: THE MOTION ENGINE. window.JMOVE (used by scene_jungle1.js only when window.JUNGLE_V2).
//   A walk grid over the island (cell 40 px): trunks, rocks, the cave, the ship, the waterfall cliff, the temple body and deep water are BLOCKED;
//   paths and the beach are cheap, open ground normal, bushes and the swamp slower, the river shallows = a FORD (slow, splashes), the log = the bridge,
//   the temple only by its stair. A* (8 neighbours) → line-of-sight string pulling → a soft Chaikin curve. route(x0,y0,x1,y1,who) is memoised.
//   at(route, u) → the point at the time fraction u (time ∝ length × slowness, so a ford or the stair takes longer than the path).
//   ground(x, y) → { wet: 'ford'|'swamp'|null, ride: bool (NL may ride: a path or the beach), stair: bool, blocked: bool }
window.JMOVE = (() => {
  const J = window.JISL, C = 40, NX = Math.ceil(J.WW / C), NY = Math.ceil(J.WH / C), N = NX * NY, hyp = Math.hypot;
  const cost = new Float32Array(N), ride = new Uint8Array(N), wet = new Uint8Array(N), stair = new Uint8Array(N), can = new Uint8Array(N);   // cost: 0 = blocked; wet 1 ford 2 swamp; can = under a tree crown
  const TE = J.TEMPLE, TB = { x0: TE.x - 430, x1: TE.x + 430, y0: TE.y - 720, y1: TE.y + 320 };   // the pyramid as seen (base + the terraces drawn upward)
  const SX = TE.x, SY0 = TE.y + 322, SY1 = TE.y - 330;   // the stair: wide at the foot (±105), narrow at the top (±62)
  const BRIDGE = [[6810, 2480], [6690, 2240]];   // the log (jungle1_plan BR0 → BR1)
  // the pyramid silhouette as drawn (jungle2_art temple: terrace i top edge at y 2730 − 21 i, half width 410 − 39 i; the side faces add ~35 px on the right;
  //   the shrine above to y ≈ 2440): 1 = blocked, 2 = the stair (+ its balustrades) or the top platform in front of the shrine, 0 = outside
  function templeAt(x, y) { const dx = x - SX; if (y > TE.y + 318 || y < TE.y - 640) return 0;
    const ty = y - TE.y, hw = ty >= -350 ? 410 : ty >= -497 ? 137 + (ty + 497) * 273 / 147 : 110; if (dx < -hw - 5 || dx > hw + 35) return 0;
    if (y <= SY0 + 10 && y >= SY1 - 10) { const v = Math.max(0, Math.min(1, (SY0 - y) / (SY0 - SY1))); if (Math.abs(dx) < 105 - 43 * v + 25) return 2; }
    if (ty > -400 && ty < -300 && Math.abs(dx) < 137) return 2; return 1; }
  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); return hyp(x - a[0] - u * dx, y - a[1] - u * dy); };
  const PATHS = J.PATHS || [];
  (function build() {
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = i * C + C / 2, y = j * C + C / 2, n = i + j * NX, g = J.ground(x, y);
      let k = 1;
      if (!g.land) { if (g.water === 'sea') { k = J.samp(J.GE, x, y) < 1.03 ? 3 : 0; wet[n] = 1; }   // the shallow surf only
        else { const pool = hyp(x - J.POOL.x, y - J.POOL.y) < J.POOL.r - 40; k = pool ? 0 : 4; wet[n] = 1; } }
      else if (g.water === 'swamp') { k = 2.2; wet[n] = 2; }
      else if (g.zone === 'beach') { k = .8; ride[n] = 1; }
      if (k && PATHS.some(P => { for (let q = 0; q < P.length - 1; q++) if (segD(x, y, P[q], P[q + 1]) < 60) return true; return false; })) { k = Math.min(k, .55); ride[n] = 1; }
      if (segD(x, y, BRIDGE[0], BRIDGE[1]) < 34) { k = .9; wet[n] = 0; }
      { const tb = templeAt(x, y); if (tb === 2) { k = 1.5; stair[n] = 1; } else if (tb === 1) k = 0; }
      cost[n] = k; }
    const block = (x, y, r) => { for (let j = Math.floor((y - r) / C); j <= Math.floor((y + r) / C); j++) for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) {
        if (i < 0 || j < 0 || i >= NX || j >= NY) continue; if (hyp(i * C + C / 2 - x, j * C + C / 2 - y) <= r + C * .35) { const n = i + j * NX; if (!stair[n] && segD(i * C + C / 2, j * C + C / 2, BRIDGE[0], BRIDGE[1]) > 34) cost[n] = 0; } } };
    const slow = (x, y, r, k) => { for (let j = Math.floor((y - r) / C); j <= Math.floor((y + r) / C); j++) for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) { if (i < 0 || j < 0 || i >= NX || j >= NY) continue; const n = i + j * NX; if (cost[n] && hyp(i * C + C / 2 - x, j * C + C / 2 - y) <= r) cost[n] = Math.max(cost[n], k); } };
    const TR = { tree: .42, palm: .22, pine: .5, deadtree: .32, snag: .3, bamboo: .62, peak: .8, cave: .95, crystal: .8, ship: .75 };
    for (const o of J.inRect(0, 0, J.WW, J.WH)) { if (TR[o.k]) { if (o.k === 'cave') block(o.x, o.y - o.r * .5, o.r * .7); else block(o.x, o.y, o.r * TR[o.k]); } else if (o.k === 'bush') slow(o.x, o.y, o.r * .8, 1.6); }
    const F = J.FALL; for (let x = F.x - 200; x <= F.x + 200; x += 20) block(x, F.y - 80, 90);   // the waterfall cliff
    // stage 3b (owner 17.12): the ground where a ball (R 55, centre 55 above its foot) would stand under a crown — the search cost ×4 there
    for (const o of J.inRect(0, 0, J.WW, J.WH)) { if (o.k !== 'tree' && o.k !== 'palm') continue; const cx = o.k === 'palm' ? o.x + (o.lean || 0) * o.h * .35 : o.x, cy = o.y - o.h + 55, rr = o.r * (o.k === 'palm' ? .8 : .92);
      for (let j = Math.floor((cy - rr) / C); j <= Math.floor((cy + rr) / C); j++) for (let i = Math.floor((cx - rr) / C); i <= Math.floor((cx + rr) / C); i++) { if (i < 0 || j < 0 || i >= NX || j >= NY) continue; if (hyp(i * C + C / 2 - cx, (j * C + C / 2 - cy) * 1.15) <= rr) can[i + j * NX] = 1; } }
  })();
  const idx = (x, y) => Math.max(0, Math.min(NX - 1, Math.floor(x / C))) + Math.max(0, Math.min(NY - 1, Math.floor(y / C))) * NX;
  function nearestFree(n) { if (cost[n]) return n; const i0 = n % NX, j0 = (n / NX) | 0; for (let r = 1; r < 30; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= NX || j >= NY) continue; const m = i + j * NX; if (cost[m]) return m; } return n; }
  // the binary heap A*
  const G = new Float64Array(N), FR = new Int32Array(N), ST = new Uint32Array(N); let stamp = 0;
  function astar(a, b, w) { stamp++; const H = [], fv = []; const push = (n, f) => { H.push(n); fv.push(f); let k = H.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (fv[p] <= fv[k]) break; [H[p], H[k]] = [H[k], H[p]]; [fv[p], fv[k]] = [fv[k], fv[p]]; k = p; } };
    const pop = () => { const top = H[0], ln = H.pop(), lf = fv.pop(); if (H.length) { H[0] = ln; fv[0] = lf; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < H.length && fv[l] < fv[m]) m = l; if (r < H.length && fv[r] < fv[m]) m = r; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; [fv[m], fv[k]] = [fv[k], fv[m]]; k = m; } } return top; };
    const bi = b % NX, bj = (b / NX) | 0, hh = n => { const di = Math.abs(n % NX - bi), dj = Math.abs(((n / NX) | 0) - bj); return (Math.max(di, dj) + .414 * Math.min(di, dj)) * .55; };
    G[a] = 0; ST[a] = stamp; FR[a] = -1; push(a, hh(a)); const done = new Uint8Array(0);
    const CL = new Uint8Array(N); while (H.length) { const n = pop(); if (n === b) break; if (CL[n]) continue; CL[n] = 1; const i = n % NX, j = (n / NX) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= NX || jj >= NY) continue; const m = ii + jj * NX; let k = cost[m]; if (!k) continue;
        if (di && dj && (!cost[i + jj * NX] || !cost[ii + j * NX])) continue;   // no corner cutting
        k = w(m, k); const g = G[n] + k * (di && dj ? 1.414 : 1); if (ST[m] !== stamp || g < G[m]) { ST[m] = stamp; G[m] = g; FR[m] = n; push(m, g + hh(m)); } } }
    if (ST[b] !== stamp) return null; const out = []; for (let n = b; n !== -1; n = FR[n]) out.push(n); return out.reverse(); }
  // line of sight on the grid (sampled every 10 px): every cell passable and not much costlier than the start (so a pull never leaves a path for the jungle)
  function los(x0, y0, x1, y1, w) { const L = hyp(x1 - x0, y1 - y0), n = Math.ceil(L / 10), k0 = w(idx(x0, y0), cost[idx(x0, y0)]); for (let q = 0; q <= n; q++) { const m = idx(x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n), k = cost[m]; if (!k || w(m, k) > k0 * 1.25 + .05) return false; } return true; }
  const MEMO = new Map();
  function route(x0, y0, x1, y1, who) { const key = who + (Math.round(x0) * 73856093 ^ Math.round(y0) * 19349663 ^ Math.round(x1) * 83492791 ^ Math.round(y1) * 2654435761) + ':' + Math.round(x0 + y1); if (MEMO.has(key)) return MEMO.get(key);
    { const fa = free(x0, y0), fb = free(x1, y1); if (fa) { x0 = fa.x; y0 = fa.y; } if (fb) { x1 = fb.x; y1 = fb.y; } }
    const hid = HIDE.has(who), w0 = who === 'NL' ? (m, k) => ride[m] ? k : k * 1.8 : (m, k) => k;   // NL prefers the paths (the bike)
    const w = hid ? w0 : (m, k) => can[m] && !ride[m] ? w0(m, k) * 4 : w0(m, k);   // stage 3b: under the crowns ×4 (paths and clearings first); the hiders (VN, CO) go through the forest
    const a = nearestFree(idx(x0, y0)), b = nearestFree(idx(x1, y1)); let pts = [[x0, y0], [x1, y1]];
    if (hyp(x1 - x0, y1 - y0) > 70 && a !== b && !los(x0, y0, x1, y1, w)) { const path = astar(a, b, w);
      if (path) { const cells = path.map(n => [(n % NX) * C + C / 2, ((n / NX) | 0) * C + C / 2]); cells[0] = [x0, y0]; cells[cells.length - 1] = [x1, y1];
        const pull = [cells[0]]; let k = 0; while (k < cells.length - 1) { let f = k + 1; while (f + 1 < cells.length && los(cells[k][0], cells[k][1], cells[f + 1][0], cells[f + 1][1], w)) f++; pull.push(cells[f]); k = f; }
        pts = pull; const okL = Q => Q.every((p0, i) => !i || los(Q[i - 1][0], Q[i - 1][1], p0[0], p0[1], (m, k) => k)); for (let it = 0; it < 2; it++) { const keep = pts; const q = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; if (i) q.push([ax * .75 + bx * .25, ay * .75 + by * .25]); if (i < pts.length - 2) q.push([ax * .25 + bx * .75, ay * .25 + by * .75]); } q.push(pts[pts.length - 1]); pts = okL(q) ? q : keep; } } }
    // the time weights: length × slowness (ford ×2, swamp ×1.6, stair ×1.5)
    const T = [0]; for (let i = 1; i < pts.length; i++) { const mx = (pts[i][0] + pts[i - 1][0]) / 2, my = (pts[i][1] + pts[i - 1][1]) / 2, m = idx(mx, my), sl = wet[m] === 1 ? 2 : wet[m] === 2 ? 1.6 : stair[m] ? 1.5 : 1; T.push(T[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * sl); }
    let len = 0; for (let i = 1; i < pts.length; i++) len += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const r = { pts, T, tot: T[T.length - 1] || 1, len, straight: hyp(x1 - x0, y1 - y0) }; MEMO.set(key, r); return r; }
  function at(r, u) { const t = Math.max(0, Math.min(1, u)) * r.tot, P = r.pts, T = r.T; for (let i = 1; i < P.length; i++) if (t <= T[i] || i === P.length - 1) { const k = T[i] > T[i - 1] ? (t - T[i - 1]) / (T[i] - T[i - 1]) : 1, q = Math.max(0, Math.min(1, k)); return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * q, y: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * q, dx: P[i][0] - P[i - 1][0] }; } return { x: P[0][0], y: P[0][1], dx: 0 }; }
  // the nearest passable point (the closest point of the nearest free cell, pulled 6 px inside it): static plan points that fall into a trunk / the temple body slide out
  const FM = new Map();
  function free(x, y) { const n = idx(x, y); if (cost[n]) return null; const key = Math.round(x) * 100003 + Math.round(y); if (FM.has(key)) return FM.get(key);
    const i0 = n % NX, j0 = (n / NX) | 0; let best = null, bd = 1e18;
    for (let r = 1; r < 25 && (!best || (r - 1) * C < Math.sqrt(bd)); r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= NX || j >= NY) continue; const m = i + j * NX; if (!cost[m] || wet[m] === 1 && !wet[n]) continue;
      const px = Math.max(i * C + 6, Math.min(i * C + C - 6, x)), py = Math.max(j * C + 6, Math.min(j * C + C - 6, y)), d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; best = { x: px, y: py }; } }
    FM.set(key, best); return best; }
  const HIDE = new Set(['VN', 'CO']);
  function ground(x, y) { const n = idx(x, y); return { wet: wet[n] === 1 ? 'ford' : wet[n] === 2 ? 'swamp' : null, ride: !!ride[n], stair: !!stair[n], blocked: !cost[n], canopy: !!can[n] }; }
  // a debug layer: blocked cells red, paths/beach blue, fords cyan, the stair yellow
  function debug(c, x0, y0, x1, y1) { for (let j = Math.max(0, Math.floor(y0 / C)); j < Math.min(NY, y1 / C); j++) for (let i = Math.max(0, Math.floor(x0 / C)); i < Math.min(NX, x1 / C); i++) { const n = i + j * NX;
      c.fillStyle = !cost[n] ? 'rgba(255,0,0,.35)' : stair[n] ? 'rgba(255,220,0,.4)' : wet[n] === 1 ? 'rgba(0,255,255,.3)' : ride[n] ? 'rgba(0,80,255,.25)' : null; if (c.fillStyle && (c.fillStyle + '').length && (!cost[n] || stair[n] || wet[n] === 1 || ride[n])) c.fillRect(i * C, j * C, C, C); } }
  return { route, at, ground, free, debug, C };
})();
