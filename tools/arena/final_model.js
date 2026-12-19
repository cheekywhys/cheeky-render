// tools/arena/final_model.js — long_squid_g4 «SQUID» (the final duel of «ИГРА В КАЛЬМАРА», 90 s of video): the game as functions of time, no drawing.
// KR (004) attacks: from the square through the triangle to the circle; GB (047) defends inside the triangle and wins.
// Used by the page (scene_final.js) AND by node (final_plan.mjs): a plain script that sets globalThis.FNM.
// World = notes/refs/squid/squid_final_ai.png (2048×1152) scaled to 1920×1080 (K = 0.9375); the lines measured by tools/arena/final_measure.py.
// THE RULE (honest, like squid_red_check): the ground point under a ball's centre beyond the OUTER edge of a white line, outward = out, always,
// for anybody. KR's field = the square ∪ the triangle (one convex pentagon), GB's field = the triangle. KR wins if his ball touches the circle's chalk.
// The moves are a choreography, but every SHOVE is a knock-back whose length and angle get a random jitter from mulberry32(SEED); where a ball
// ends is not hand-placed. KR's elimination is found by testing the rule on the path (the first frame beyond the line), not set by hand.
// Time: the model runs in GAME time g; three slow-motion windows (rate 1/3) stretch it to VIDEO time v (gOf / vOf).
(function (G) {
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
  const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
  const hash = x => { const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot;
  const K = 1920 / 2048, DUR = 90;
  const MUSIC = { file: 'music_lib/Sagas - The Grey Room _ Density & Time.mp3', from: 0, to: DUR, fadeOut: 1.2, lufs: -30, duckDb: -6 };
  // ---------------- the field (world px, the chalk's centre lines; final_measure.py)
  const HW = 12;   // half the chalk width: «beyond the line» = beyond its outer edge
  const SQ = { TL: [203.7, 348.3], TR: [720, 348.8], BR: [720, 777], BL: [158, 776.6] };
  const TRI = { B1: [720, 348.8], A: [1173.6, 553.8], B2: [720, 777] };
  const CIRC = { cx: 1470.4, cy: 561.7, rx: 265.9, ry: 222.8 };
  const KR_POLY = [SQ.TL, TRI.B1, TRI.A, TRI.B2, SQ.BL], GB_POLY = [TRI.B1, TRI.A, TRI.B2];   // both convex, clockwise on screen
  // signed distance of a point to the OUTER chalk edge of a convex polygon: > 0 inside, < 0 beyond the line
  function dOut(poly, x, y) { let m = 1e9;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], ex = q[0] - p[0], ey = q[1] - p[1], L = hyp(ex, ey);
      const d = ((x - p[0]) * ey - (y - p[1]) * ex) / L * -1; m = Math.min(m, d); }   // inward normal = (−ey, ex)/L for a clockwise (y down) polygon
    return m + HW; }
  const dKR = (x, y) => dOut(KR_POLY, x, y), dGB = (x, y) => dOut(GB_POLY, x, y);
  // distance from the ball's EDGE to the circle chalk's outer edge (≤ 0 = touches = KR wins)
  function dCircle(x, y) { const nx = (x - CIRC.cx) / CIRC.rx, ny = (y - CIRC.cy) / CIRC.ry, rn = hyp(nx, ny), r = 1 / rn, px = CIRC.cx + (x - CIRC.cx) * r, py = CIRC.cy + (y - CIRC.cy) * r;
    return Math.sign(rn - 1) * hyp(x - px, y - py) - HW - R; }
  // ---------------- the players
  const R = 30, IDS = ['KR', 'GB'], NUM = { KR: 4, GB: 47 };
  // ---------------- slow motion: game windows, rate 1/3 (each 0.9 s of game = 2.7 s of video)
  const SLOW_G = [[51.45, 52.35], [60.0, 60.9], [71.45, 72.35]], RATE = 1 / 3;
  const vOf = g => { let v = g; for (const [a, b] of SLOW_G) v += (1 / RATE - 1) * cl(g - a, 0, b - a); return v; };
  const SLOW_V = SLOW_G.map(([a, b]) => [vOf(a), vOf(b)]);
  const gOf = v => { let g = v; for (let i = 0; i < SLOW_G.length; i++) { const [a, b] = SLOW_G[i], [va, vb] = SLOW_V[i]; if (v <= va) return v - (va - a); if (v < vb) return a + (v - va) * RATE; g = v - (vb - b); } return g; };
  const G_END = gOf(DUR);
  // ---------------- the random part
  const SEED = 3;   // set by final_plan.mjs
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // ---------------- the choreography builder: per player a list of segments [g0, g1, kind, from, to, opts]; each starts where the last ended
  function build(seed) {
    const rnd = mulberry(seed * 7919 + 4), S = { KR: [], GB: [] }, cur = { KR: [440, 600], GB: [840, 565] }, tEnd = { KR: 0, GB: 0 }, SHOVES = [];
    const add = (id, g0, g1, kind, to, o = {}) => { if (g0 > tEnd[id] + 1e-6) S[id].push({ g0: tEnd[id], g1: g0, kind: 'hold', mode: o.wait || 'idle', from: cur[id].slice(), to: cur[id].slice() });
      S[id].push({ g0, g1, kind, mode: o.mode || kind, from: cur[id].slice(), to: to.slice(), ...o }); cur[id] = to.slice(); tEnd[id] = g1; };
    const go = (id, g0, g1, to, o = {}) => add(id, g0, g1, 'go', to, { mode: o.mode || (o.hops ? 'hop' : 'walk'), ...o });
    const hold = (id, g0, g1, mode = 'idle') => add(id, g0, g1, 'hold', cur[id], { mode });
    // a lunge to contact: the pusher ends 2R·0.95 from the victim, on the side it comes from
    const lunge = (id, g0, g1, o = {}) => { const v = cur[other(id)], p = cur[id], dx = p[0] - v[0], dy = p[1] - v[1], L = hyp(dx, dy) || 1;
      go(id, g0, g1, [v[0] + dx / L * 2 * R * .95, v[1] + dy / L * 2 * R * .95], { mode: 'lunge', ...o }); };
    // a knock-back: the victim slides (and maybe flies) toward the nominal target; length ×(1 ± 7 %), angle ± 0.05 rad by the seed
    const knock = (id, g0, dur, target, o = {}) => { const p = cur[id], dx = target[0] - p[0], dy = target[1] - p[1], L0 = hyp(dx, dy), a0 = Math.atan2(dy, dx);
      const L = L0 * (1 + .14 * (rnd() - .5)), a = a0 + .1 * (rnd() - .5), to = [p[0] + cos(a) * L, p[1] + sin(a) * L];
      SHOVES.push({ g: g0, by: other(id), victim: id, kind: o.how || 'shove', dur, from: p.slice(), to, nominal: target });
      add(id, g0, g0 + dur, 'knock', to, { mode: o.air ? 'fly' : 'knock', air: o.air || 0, ...o });
      // the pusher's recoil: a short step back along the push
      const q = cur[other(id)], back = [q[0] - cos(a) * 10, q[1] - sin(a) * 10]; if (tEnd[other(id)] <= g0 + 1e-6) go(other(id), g0, g0 + .35, back, { mode: 'shove' }); };
    const other = id => id === 'KR' ? 'GB' : 'KR';
    // ---- 0–6.3: both in place, angry and ready
    hold('KR', 0, 5.6, 'idle'); hold('GB', 0, 5.6, 'idle'); hold('KR', 5.6, 6.3, 'ready'); hold('GB', 5.6, 6.5, 'ready');
    // ---- 6.3–24: KR hops along the triangle's base inside the square, GB shadows him; feints; the first shove → KR balances on the bottom line
    go('KR', 6.3, 8.6, [650, 470], { hops: 3 }); go('GB', 6.5, 8.6, [790, 485], { mode: 'side' });
    go('KR', 8.6, 10.8, [660, 690], { hops: 3 }); go('GB', 8.8, 10.5, [790, 680], { mode: 'side' });   /* draft fix: ends 10.8 → 10.5, the block ≥ 0.8 s */
    go('KR', 10.8, 11.4, [700, 690], { mode: 'dash' }); go('GB', 10.5, 11.4, [765, 688], { mode: 'block' });
    go('KR', 11.4, 12.0, [655, 690], { mode: 'dash' }); hold('GB', 11.4, 12.2, 'ready');
    go('KR', 12.0, 13.6, [665, 600], { hops: 2 }); go('GB', 12.2, 13.3, [765, 570], { mode: 'side' });   /* draft fix: 13.6 → 13.3 */
    go('KR', 13.6, 14.3, [700, 640], { mode: 'dash' }); hold('KR', 14.3, 14.35, 'ready'); hold('GB', 13.3, 13.9, 'ready');
    { const v = [700, 640], p = cur.GB, dx = p[0] - v[0], dy = p[1] - v[1], L = hyp(dx, dy); go('GB', 13.9, 14.35, [v[0] + dx / L * 57, v[1] + dy / L * 57], { mode: 'lunge' }); }
    knock('KR', 14.35, 1.2, [595, 780], { how: 'first' });                                  // → the bottom line of the square
    hold('KR', 15.55, 17.4, 'balance'); hold('GB', 14.7, 17.6, 'taunt');
    go('KR', 17.4, 18.4, [610, 700], { hops: 1, mode: 'recover' }); go('GB', 17.6, 18.6, [780, 640], { mode: 'side' });
    go('KR', 18.4, 21.0, [650, 430], { hops: 3 }); go('GB', 18.6, 21.0, [790, 450], { mode: 'side' });
    go('KR', 21.0, 21.5, [690, 560], { mode: 'dash' }); go('KR', 21.5, 22.0, [650, 440], { mode: 'dash' });
    go('GB', 21.1, 21.6, [770, 560], { mode: 'block' }); go('GB', 21.6, 22.2, [785, 455], { mode: 'block' });
    go('KR', 22.2, 24.0, [560, 545], { mode: 'back' }); go('GB', 22.4, 24.0, [800, 550], { mode: 'side' });
    // ---- 24–45: the break-in (a run-up), chest to chest, a side shove, a feint, KR shoves GB to his line, deeper
    hold('KR', 24.0, 24.4, 'ready'); hold('GB', 24.0, 25.3, 'brace');
    go('KR', 24.4, 25.3, [742, 556], { mode: 'charge' });
    go('KR', 25.3, 28.4, [842, 505], { mode: 'clinch' }); go('GB', 25.3, 28.0, [895, 478], { mode: 'clinch' });   /* draft fix: 28.4 → 28.0, the sidestep ≥ 0.8 s */
    hold('KR', 28.4, 28.85, 'clinch'); go('GB', 28.0, 28.85, [858, 452], { mode: 'sidestep' });
    knock('KR', 28.85, 1.2, [860, 680], { how: 'side' });                                   // GB from the side → KR toward the lower line
    hold('KR', 30.05, 30.3, 'recover'); go('GB', 29.6, 31.0, [850, 600], { mode: 'side' });
    go('KR', 30.3, 31.0, [780, 640], { hops: 1 });
    go('KR', 31.0, 31.4, [790, 535], { mode: 'dash' }); go('GB', 31.15, 31.6, [870, 530], { mode: 'block' });   /* draft fix: no stop before the lunge — block + lunge is one move */   // the feint up — GB bites
    go('KR', 31.4, 31.9, [835, 655], { mode: 'dash' }); hold('KR', 31.9, 32.0, 'ready');                           // …and cuts down
    lunge('GB', 31.6, 32.0); knock('KR', 32.0, 1.2, [800, 715], { how: 'punish' });
    go('KR', 33.2, 34.1, [800, 550], { hops: 1, mode: 'recover' }); go('GB', 32.4, 33.6, [855, 615], { mode: 'side' }); hold('GB', 33.6, 34.5, 'ready');
    hold('KR', 34.1, 34.5, 'ready'); lunge('KR', 34.5, 35.0); knock('GB', 35.0, 1.2, [907, 676], { how: 'kr' });   // KR shoves GB to the lower line
    hold('GB', 36.2, 37.4, 'balance'); go('GB', 37.4, 38.2, [860, 600], { hops: 1, mode: 'recover' });
    go('KR', 35.4, 37.5, [790, 560], { mode: 'side' });
    go('KR', 37.8, 39.4, [800, 480], { hops: 2 }); go('GB', 38.2, 39.4, [880, 505], { mode: 'side' });
    go('KR', 39.5, 40.6, [900, 470], { mode: 'dash' }); go('GB', 39.2, 40.1, [955, 500], { mode: 'block' });
    go('KR', 40.6, 42.2, [930, 500], { mode: 'clinch' }); go('GB', 40.6, 42.2, [985, 525], { mode: 'clinch' });
    go('KR', 42.2, 43.6, [900, 530], { mode: 'clinch' }); go('GB', 42.2, 43.6, [958, 545], { mode: 'clinch' });
    hold('KR', 43.6, 45.0, 'ready'); hold('GB', 43.6, 45.0, 'ready');
    // ---- 45–75 (video): the main fight; slow motion 1 (KR on the upper line), slow motion 2 (GB on the lower line)
    go('KR', 45.0, 45.8, [905, 580], { mode: 'side' }); go('KR', 45.8, 46.2, [900, 510], { mode: 'side' });   /* draft fix: the lunge 46.2–47.0 */
    go('GB', 45.1, 45.9, [965, 590], { mode: 'side' }); go('GB', 45.9, 46.6, [962, 520], { mode: 'side' });
    lunge('KR', 46.2, 47.0); knock('GB', 47.0, 1.2, [1045, 555], { how: 'kr2' });
    hold('GB', 48.2, 49.0, 'recover'); go('KR', 47.4, 48.4, [950, 540], { mode: 'side' }); hold('KR', 48.4, 49.0, 'ready');
    lunge('GB', 49.0, 49.4); knock('KR', 49.4, 1.0, [905, 548], { how: 'back' });   /* draft fix: 1.2 → 1.0 s, room for KR's dash */
    go('GB', 49.9, 50.8, [1010, 600], { mode: 'side' }); hold('KR', 50.4, 51.0, 'ready');
    go('KR', 51.0, 51.35, [1000, 530], { mode: 'dash' }); lunge('GB', 51.35, 51.55);
    knock('KR', 51.55, .8, [1016.3, 478.3], { how: 'slow1' });                             // SLOW 1: KR to the upper line
    hold('KR', 52.35, 53.6, 'balance'); go('KR', 53.6, 54.3, [985, 545], { hops: 1, mode: 'recover' });
    hold('GB', 51.9, 53.0, 'taunt'); go('GB', 53.0, 54.0, [1040, 575], { mode: 'side' });
    go('KR', 54.3, 55.6, [950, 600], { hops: 2 }); go('KR', 55.6, 57.0, [955, 575], { mode: 'side' });
    go('GB', 54.4, 55.8, [1030, 590], { mode: 'side' }); go('GB', 55.8, 57.2, [1010, 585], { mode: 'side' });
    go('KR', 57.2, 58.2, [955, 575], { mode: 'clinch' }); go('KR', 58.2, 60.0, [985, 545], { mode: 'clinch' }); go('GB', 58.2, 60.0, [1016, 592], { mode: 'clinch' });
    knock('GB', 60.0, .8, [1033.7, 627], { how: 'slow2' });                                 // SLOW 2: GB to the lower line
    hold('GB', 60.8, 61.8, 'balance'); go('GB', 61.8, 62.6, [1010, 580], { hops: 1, mode: 'recover' });
    hold('KR', 60.35, 62.6, 'taunt');
    lunge('GB', 62.6, 63.0); knock('KR', 63.0, 1.2, [930, 470], { how: 'counter' });
    go('KR', 64.3, 65.6, [930, 500], { hops: 2 }); go('KR', 65.6, 67.0, [935, 620], { hops: 2 }); go('KR', 67.0, 68.5, [900, 560], { mode: 'back' });
    go('GB', 64.4, 65.7, [1000, 520], { mode: 'side' }); go('GB', 65.7, 67.1, [1005, 610], { mode: 'side' }); go('GB', 67.1, 68.5, [1000, 565], { mode: 'side' });
    hold('KR', 68.5, 70.0, 'ready'); hold('GB', 68.5, 70.9, 'ready');
    // ---- the decisive: KR's run-up, GB steps aside and shoves him from below — SLOW 3 — over the upper line → out (by the rule) → the shot
    go('KR', 70.0, 71.4, [985, 548], { mode: 'charge' }); go('GB', 70.6, 71.3, [1010, 610], { mode: 'sidestep' });   /* draft fix: no stop — sidestep + lunge is one move */ hold('KR', 71.4, 71.45, 'charge');
    lunge('GB', 71.3, 71.45); knock('KR', 71.45, 1.0, [952, 380], { how: 'final', air: 46 });
    stretch(S);
    return { S, SHOVES };
  }
  // draft fix (stop-list p.3 «≥ 0.8 s»): a quick move (dash, lunge, block, sidestep, hops) shorter than 0.82 s of VIDEO starts earlier — it eats the
  // hold before it (the hold keeps ≥ 0.1 s; a balance on the line is never eaten). Its end — so every shove, line and slow motion — stays where it was.
  const QUICK = /dash|charge|lunge|sidestep|block/, MINV = .82;
  function stretch(S) { for (const id of IDS) { const L = S[id];
    for (let i = 1; i < L.length; i++) { const s = L[i], p = L[i - 1]; if (s.kind !== 'go' || !(QUICK.test(s.mode) || s.hops)) continue;
      if (vOf(s.g1) - vOf(s.g0) >= MINV || p.kind !== 'hold' || p.mode === 'balance') continue;
      let g = s.g0; while (g > p.g0 + .1 && vOf(s.g1) - vOf(g) < MINV) g -= .01; g = +g.toFixed(3); p.g1 = g; s.g0 = g; } } }
  // ---------------- evaluating a segment list at game time g → { x, y (ground), h (air), mode, u, seg }
  const KN = 4;   // knock-back: exponential slide, 98 % of the way at the end
  function evalSegs(list, g) {
    let s = list[0]; for (const q of list) { if (g >= q.g0) s = q; else break; }
    if (g >= s.g1) { return { x: s.to[0], y: s.to[1], h: 0, mode: s.kind === 'knock' ? 'idle' : s.mode === 'hold' ? 'idle' : s.kind === 'hold' ? s.mode : 'idle', u: 1, seg: s, done: 1 }; }
    const u = seg(g, s.g0, s.g1);
    if (s.kind === 'hold') return { x: s.to[0], y: s.to[1], h: 0, mode: s.mode, u, seg: s };
    if (s.kind === 'knock') { const f = (1 - Math.exp(-KN * u)) / (1 - Math.exp(-KN)); return { x: lerp(s.from[0], s.to[0], f), y: lerp(s.from[1], s.to[1], f), h: s.air ? s.air * 4 * f * (1 - f) * 1.3 : 0, mode: s.mode, u, seg: s }; }
    // go: eased; hops = n arcs (air height 22)
    const e = s.mode === 'charge' || s.mode === 'lunge' || s.mode === 'dash' ? (s.mode === 'charge' ? u * u * (3 - 2 * u) * .3 + u * .7 : eo(u)) : eio(u);
    const h = s.hops ? 22 * abs(sin(Math.PI * s.hops * u)) : 0;
    return { x: lerp(s.from[0], s.to[0], e), y: lerp(s.from[1], s.to[1], e), h, mode: s.mode, u, seg: s }; }
  // ---------------- the game for the seed: the paths, KR's elimination by the rule, the story test
  const FPS_CHECK = 120;
  function game(seed) {
    const B = build(seed), out = { KR: null, GB: null }, circ = { min: 1e9 };
    for (let f = 0; f <= Math.ceil(G_END * FPS_CHECK); f++) { const g = f / FPS_CHECK;
      for (const id of IDS) { if (out[id] != null) continue; const p = evalSegs(B.S[id], g), d = id === 'KR' ? dKR(p.x, p.y) : dGB(p.x, p.y); if (d < 0) out[id] = g; }
      if (out.KR == null) { const p = evalSegs(B.S.KR, g); circ.min = Math.min(circ.min, dCircle(p.x, p.y)); } }
    return { ...B, out, circ };
  }
  // the margin (to the outer chalk edge) of a victim at the end of a shove
  const endMargin = (sh) => sh.victim === 'KR' ? dKR(sh.to[0], sh.to[1]) : dGB(sh.to[0], sh.to[1]);
  function storyOk(gm) {
    const sh = k => gm.SHOVES.find(s => s.kind === k), m = k => endMargin(sh(k)), why = [];
    if (gm.out.GB != null) why.push('GB out at ' + gm.out.GB.toFixed(2));
    if (gm.out.KR == null) why.push('KR never out'); else { const fin = sh('final'); if (gm.out.KR < SLOW_G[2][0] || gm.out.KR > SLOW_G[2][1]) why.push(`KR out at ${gm.out.KR.toFixed(2)}, not in slow 3`); if (gm.out.KR < fin.g) why.push('KR out before the final shove'); }
    if (gm.circ.min <= 0) why.push('KR touched the circle');
    for (const [k, a, b] of [['first', 3, 14], ['slow1', 3, 14], ['slow2', 3, 14], ['kr', 8, 30]]) { const v = m(k); if (v < a || v > b) why.push(`${k}: end margin ${v.toFixed(1)} not in ${a}…${b}`); }
    for (const k of ['side', 'punish', 'kr2', 'back', 'counter']) if (m(k) < 20) why.push(`${k}: margin ${m(k).toFixed(1)} < 20`);
    if (m('final') > -20) why.push('final: lands only ' + m('final').toFixed(1) + ' beyond');
    return why; }
  const GAME = game(SEED);
  const S = GAME.S, SHOVES = GAME.SHOVES, G_OUT = GAME.out.KR;
  const FIN = SHOVES.find(s => s.kind === 'final'), G_LAND = FIN.g + FIN.dur;
  // ---------------- the shot (as in game 1): the guard of the nearest tower fires 0.7 s (game) after KR lands beyond the line
  const TOWERS = [{ x: 692, y: 150, sym: 'circle' }, { x: 1245, y: 150, sym: 'tri' }, { x: 79, y: 942, sym: 'square' }, { x: 1845, y: 942, sym: 'circle' }];
  const G_SHOT = G_LAND + .7;
  const SHOT = (() => { const p = FIN.to, T = TOWERS.slice().sort((a, b) => hyp(a.x - p[0], a.y - p[1]) - hyp(b.x - p[0], b.y - p[1]))[0]; return { g: G_SHOT, v: vOf(G_SHOT), tower: TOWERS.indexOf(T), x: p[0], y: p[1] - R }; })();
  // ---------------- one player at VIDEO time v
  const FALL = [.1, 1.6];   // the death fall, game s after the hit (g1: FALL0 .1, FALL1 1.6)
  function state(id, v) {
    const g = gOf(v), p = evalSegs(S[id], g), st = { id, g, x: p.x, y: p.y, h: p.h, mode: p.mode, u: p.u, seg: p.seg };
    if (id === 'KR' && G_OUT != null && g >= G_OUT) st.out = 1;   // out by the rule from the first frame beyond the line (still flying)
    if (id === 'KR' && g >= G_LAND && g < G_SHOT) { st.mode = 'caught'; st.cu = seg(g, G_LAND, G_SHOT); }
    if (id === 'KR' && g >= G_SHOT) { st.mode = 'dead'; st.du = g - G_SHOT; }
    if (id === 'GB' && g >= G_SHOT) { st.mode = g < G_SHOT + 1.4 ? 'shock' : g < 75.0 ? 'stare' : 'cheer'; }
    if (id === 'GB' && st.mode === 'cheer') { const w = g - 75.0; st.h = 30 * abs(sin(w * 3.4)); st.x += 0; }
    st.dOut = id === 'KR' ? dKR(p.x, p.y) : dGB(p.x, p.y);
    return st; }
  // ---------------- lines (video s); tools/arena/data/squid_g4_speech.js replaces them with the real takes
  const SPEECH = [], say = (who, start, dur, text) => SPEECH.push({ who, start: +start.toFixed(2), end: +(start + dur).toFixed(2), text });
  say('SPK', .5, 2.12, 'Final game. Squid game.');   // real take lengths (fix1, SPK after the g1 processing: pauses ≤ .18 s, tempo ×1.27 / ×1.2)
  say('KR', 8.0, .64, 'My game!');
  say('GB', vOf(15.9), .58, 'Not today!');                     // while KR balances on the line
  say('KR', vOf(24.0), 1.03, 'Out of my way!');                // the run-up
  // fix1 (owner 13.12): shouts in the quiet stretches (each ≤ 1 s, none repeats games 1–3), timed to the nearest action
  say('KR', vOf(31.45), .24, 'Hah!');                           // the feint: up — GB bites — KR cuts down
  say('GB', vOf(39.6), .67, 'Is that all?');                   // GB blocks KR's dash
  say('KR', vOf(47.5), .40, 'Come on!');                       // after KR shoves GB toward the apex
  say('GB', vOf(53.25), .80, 'Nice try!');                     // after slow 1, KR still balancing on the line (fix1: 52.9 → 53.25)
  say('GB', vOf(60.6), .42, 'Whoa!');                          // slow 2: GB slides onto his line
  say('GB', vOf(68.1), .46, 'Give up!');                       // both worn out before the decisive run-up…
  say('KR', vOf(68.95), .80, 'Never!');                        // …and KR answers at once
  say('SPK', vOf(74.6), 3.27, 'Player 004, eliminated.');
  say('SPK', vOf(78.15), 1.20, 'Game over.');                 // fix1: 78.0 → 78.15, after the longer «eliminated» take
  say('GB', vOf(79.8), .55, 'Cheers!');
  SPEECH.sort((p, q) => p.start - q.start);
  const V_LEFT1 = vOf(74.6) + 2.6;   // the board: LEFT 2 → 1 after «eliminated», the card
  // ---------------- the camera (video time): intro pan over the lines; follow the pair (z 2.3); a step in on every shove; slow motion close on both faces;
  // one short wide shot of the whole field; the shot: out to see the tower and KR; the end on GB
  const ZF = 2.3, ZS = 2.85, ZSLOW = 3.6, CUT_INTRO = 5.6, WIDE = [vOf(43.7), vOf(45.2)];
  function pairMid(v) { const a = state('KR', v), b = state('GB', v); return [(a.x + b.x) / 2, (a.y + b.y) / 2 - R - (a.h + b.h) / 4]; }
  function cam(v) {
    if (v < CUT_INTRO) { const a = eio(seg(v, .8, 1.6)), u = eio(seg(v, 1.6, 5.2)); return { x: lerp(960, lerp(470, 1470, u), a), y: 560, z: lerp(1, 1.4, a), wide: v < 1.6 ? 1 : 0 }; }   // wide, then the pan follows the lit lines
    if (v >= WIDE[0] && v < WIDE[1]) return { x: 960, y: 560, z: 1, wide: 1 };
    const g = gOf(v); let x = 0, y = 0, wsum = 0; for (let k = -4; k <= 4; k++) { const w = 5 - Math.abs(k), p = pairMid(Math.min(Math.max(v + k * .1, CUT_INTRO), DUR)); x += w * p[0]; y += w * p[1]; wsum += w; } x /= wsum; y /= wsum; let z = ZF;   // the pair's middle, smoothed ±0.4 s
    // a step in on every shove (0.4 s in, back in 0.45 s); slow motion: close on both faces
    for (const s of SHOVES) { const k = eio(seg(g, s.g - .3, s.g + .1)) * (1 - eio(seg(g, s.g + s.dur * .7, s.g + s.dur * .7 + .45))); if (k > 0) z = lerp(z, ZS, k); }
    for (let i = 0; i < SLOW_V.length; i++) { const [a, b] = SLOW_V[i], k = eio(seg(v, a - .8, a)) * (i === 2 ? 1 : 1 - eio(seg(v, b, b + .7)));   /* the 3rd hands over to the pull-out */ if (k > 0) { if (i === 2) { const a2 = state('KR', v), b2 = state('GB', v); x = lerp(x, .62 * a2.x + .38 * b2.x, k); y = lerp(y, .62 * (a2.y - R - a2.h) + .38 * (b2.y - R), k); z = lerp(z, 2.5, k); } else { z = lerp(z, ZSLOW, k); y = lerp(y, y - 6, k); } } }   /* the 3rd: KR flies far — wider, weighted to him */
    // after the elimination: out to the tower + KR (0.9 s), then GB alone
    if (v >= vOf(G_LAND - .2) - .85) { const T = TOWERS[SHOT.tower], kr = FIN.to, k1 = eio(seg(v, vOf(G_LAND - .2) - .85, vOf(G_LAND - .2) + 1.05)), k2 = eio(seg(g, G_SHOT + 1.6, G_SHOT + 3.2));
      const tx = (T.x + kr[0]) / 2, ty = (T.y + kr[1]) / 2; x = lerp(x, tx, k1); y = lerp(y, ty, k1); z = lerp(z, 1.45, k1);
      const gb = state('GB', v); x = lerp(x, gb.x, k2); y = lerp(y, gb.y - R - 20, k2); z = lerp(z, 2.5 + .25 * seg(g, G_SHOT + 3.2, G_END), k2);
      // fix1 (owner 13.12): the grey KR lies just above GB — keep him WHOLE in the frame (never cut by the edge): the frame's top stays above his body
      if (g >= G_SHOT) { const b = deadBox(v), zz = Math.max(1, z), hw = 960 / zz, hh = 540 / zz; y = Math.min(y, b.y0 - 14 / zz + hh); x = Math.min(Math.max(x, b.x1 + 14 / zz - hw), b.x0 - 14 / zz + hw); } }
    return { x, y, z }; }
  // the fallen KR's drawn extent (world px): the ball turns about its foot point (scene_final deathPose) — centre (x+dx+R·sin rot, y+dy−R·cos rot), +25 % for shoes/outline
  function deadBox(v) { const u = gOf(v) - G_SHOT, T = TOWERS[SHOT.tower], side = Math.sign(FIN.to[0] - T.x) || 1, f = seg(u, FALL[0], FALL[1]), fe = f < .82 ? (f / .82) ** 2 : 1 + .12 * sin((f - .82) / .18 * Math.PI);
    const rot = side * 1.45 * Math.min(1.08, fe), cx = FIN.to[0] + side * R * .75 * Math.min(1, fe) + R * sin(rot), cy = FIN.to[1] - R * cos(rot), e = R * 1.25;
    return { cx, cy, x0: cx - e, x1: cx + e, y0: cy - e, y1: cy + e }; }
  const CUTS = [CUT_INTRO, ...WIDE];
  // ---------------- events (stop-list p.10)
  const EVENTS = [{ t: .5, name: 'speaker: Final game. Squid game.' }, { t: 1.0, name: 'the square lights up' }, { t: 2.3, name: 'the triangle lights up' }, { t: 3.6, name: 'the circle lights up' }];
  for (const id of IDS) for (const s of S[id]) { if (s.kind === 'go' && /dash|charge|lunge|sidestep/.test(s.mode)) EVENTS.push({ t: vOf(s.g0), name: `${id} ${s.mode}` });
    if (s.kind === 'go' && s.hops) EVENTS.push({ t: vOf(s.g0), name: `${id} hops ×${s.hops}` }); if (s.kind === 'hold' && s.mode === 'balance') EVENTS.push({ t: vOf(s.g0), name: `${id} balances on the line` }); }
  for (const s of SHOVES) EVENTS.push({ t: vOf(s.g), name: `${s.by} shoves ${s.victim} (${s.kind})` });
  SLOW_V.forEach(([a], i) => EVENTS.push({ t: a, name: `slow motion ${i + 1}` }));
  EVENTS.push({ t: vOf(G_OUT), name: 'KR over the line' }, { t: SHOT.v, name: 'the guard shoots KR' }, { t: V_LEFT1, name: 'LEFT: 1' }, { t: vOf(75.0), name: 'GB celebrates' });
  for (const L of SPEECH) EVENTS.push({ t: L.start, name: `${L.who}: ${L.text}` });
  EVENTS.sort((p, q) => p.t - q.t);
  G.FNM = { K, DUR, MUSIC, HW, SQ, TRI, CIRC, KR_POLY, GB_POLY, dOut, dKR, dGB, dCircle, R, IDS, NUM, SLOW_G, SLOW_V, RATE, vOf, gOf, G_END, SEED, mulberry, build, evalSegs, game, storyOk, endMargin,
    GAME, S, SHOVES, G_OUT, FIN, G_LAND, G_SHOT, TOWERS, SHOT, FALL, state, SPEECH, V_LEFT1, cam, deadBox, CUTS, WIDE, CUT_INTRO, EVENTS, ZF, ZS, ZSLOW, pairMid,
    U: { cl, seg, lerp, eio, eo, hash } };
})(typeof window !== 'undefined' ? window : globalThis);
