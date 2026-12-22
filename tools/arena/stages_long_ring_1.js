// tools/arena/stages_long_ring_1.js — staged inserts of long_ring_1 (kinematics only; looks live in scene_long_ring_1.js).
// Same contract as stages_test1.js: path(id, t, ring) → {x, y, sc?, rot?, out?, gone?}; the physics blends into it over `blend`,
// `exitAt` = when the ball counts as eliminated, `keep` = how far free balls are kept off the staged ones (in radii, default 2).
// SUMO and HANG are the approved arena_test_1 inserts, shifted in time (local time = t − O) and fitted to r = 44.
// Loads as a plain script (Node `await import()` and <script>): globalThis.ARENA_STAGES.long_ring_1.
(function (G) {
  const C = G.ARENA_CORE, { cl } = C, D = C.D;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = u => 1 - Math.pow(1 - u, 3), eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, ei = u => u * u * u;
  const lerp = (a, b, u) => a + (b - a) * u;
  const track = (keys, t, ease = eio) => { if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return lerp(v0, v1, ease((t - t0) / (t1 - t0))); }
    return keys[keys.length - 1][1]; };
  const onWall = (ring, ang, r, inward = 0) => C.polar(ring, ang, ring.R - r - inward);
  const G_ = 1500, dropIn = (S, id, t) => { const h = S.anc && S.anc['h' + id] || 0; if (!h) return 0; const u = seg(t, S.t0, S.t0 + Math.sqrt(2 * h / G_)); return h * (1 - u * u); };
  const inset = (b, ring) => Math.max(0, ring.R - b.r - Math.hypot(b.x - ring.cx, b.y - ring.cy));
  const ABY = 990, R = 44;
  // a scripted fall from point (x, y) into the abyss over T s (shrinks, drifts towards the ring centre line)
  const fallFrom = (x, y, u, o = {}) => ({ x: x + (o.dx ?? 0) * u + (o.wob ?? 40) * Math.sin(u * 2.4), y: lerp(y, ABY, u * u * (2.2 - 1.2 * u)), sc: lerp(1, o.end ?? .2, Math.pow(u, 1.8)), rot: (o.spin ?? 0) * u, out: true, gone: u >= 1 });

  // ---------- SUMO (0:44): Brazil vs Argentina at the gap — test1 insert, O = +26.4 ----------
  const SO = 26.4, S0 = { r: R, push: [[18.2, 0], [19.0, 0], [19.75, -.05], [20.4, .025], [21.15, -.07], [21.8, -.01], [22.7, -.095], [23.4, -.085], [23.72, -.03]],
    T_CHARGE: 23.72, T_DODGE: 23.8, T_OUT: 24.15, T_EXIT: 24.42, T_FALL_END: 26.6 };
  S0.arAng = (t, ring) => { const g = ring.gaps[0]; return g.a + g.half + .8 * S0.r / ring.R + track(S0.push, t); };
  S0.quiver = t => t > 22.7 && t < 23.4 ? .006 * Math.sin(t * 95) : 0;
  S0.path = (id, t, ring) => {
    const r = S0.r, g = ring.gaps[0], rr = ring.R - r, pair = (2 * r - 6) / rr;
    const aA = S0.arAng(Math.min(t, S0.T_CHARGE), ring) + S0.quiver(t);
    if (id === 'AR') {
      if (t < S0.T_DODGE) { const [x, y] = onWall(ring, aA, r); return { x, y }; }
      const u = seg(t, S0.T_DODGE, S0.T_DODGE + .75), hop = Math.sin(Math.PI * u) * 100, slide = .23 * eo(u);
      const [x, y] = onWall(ring, aA + slide, r, hop); return { x, y };
    }
    const aB0 = aA + pair;
    if (t < S0.T_CHARGE) { const [x, y] = onWall(ring, aB0, r); return { x, y }; }
    if (t < S0.T_OUT) { const u = seg(t, S0.T_CHARGE, S0.T_OUT), a = lerp(aB0, g.a, u * u * (1.6 - .6 * u)); const [x, y] = onWall(ring, a, r); return { x, y }; }
    const [gx, gy] = onWall(ring, g.a, r), out = C.polar(ring, g.a, ring.R + r * 1.1);
    if (t < S0.T_EXIT + .1) { const u = seg(t, S0.T_OUT, S0.T_EXIT + .1); return { x: lerp(gx, out[0], u * u), y: lerp(gy, out[1], u * u) + 50 * u * u, out: t > S0.T_EXIT }; }
    const u = seg(t, S0.T_EXIT + .1, S0.T_FALL_END), p0x = out[0], p0y = out[1] + 50;
    return { x: p0x + 60 * Math.sin(u * 2.2) - 35 * u, y: lerp(p0y, ABY, u * u * (2.2 - 1.2 * u)), sc: lerp(1, .42, Math.pow(u, 2.6)), rot: -.15 * Math.sin(u * 5) * (1 - .3 * u), out: true, gone: u >= 1 };
  };
  const SUMO = { O: SO, L: S0, t0: 17.6 + SO, t1: 26.6 + SO, blend: .8, balls: ['AR', 'BR'], path: (id, t, ring) => S0.path(id, t - SO, ring), exitAt: { BR: S0.T_EXIT + SO } };

  // ---------- HANG (1:18): the Netherlands hang from the upper gap post, Switzerland sips cocoa — test1 insert, O = +50 ----------
  const HO = 50, H0 = { r: R, T_IN: 28.5, T_DROP: 28.95, T_GRAB: 29.25, T_SLIP0: 33.6, T_LET: 35.4, T_END: 37.0, SLIPS: [33.6, 34.05, 34.5, 34.95], t0: 28.0 };
  H0.edge = ring => { const g = ring.gaps[0]; return C.polar(ring, g.a + g.half, ring.R + 4); };
  H0.edgeA = ring => { const g = ring.gaps[0]; return g.a + g.half; };
  H0.L = (t, r) => r * 1.6 + H0.SLIPS.reduce((s, ts) => s + 5 * eo(seg(t, ts, ts + .25)), 0);
  H0.psi = t => { const u = t - H0.T_GRAB; return u < 0 ? .3 : -.1 + .4 * Math.exp(-.45 * u) * Math.cos(2.7 * u) + .04 * Math.sin(t * 1.7); };
  const HANG = { O: HO, L: H0, t0: 28.0 + HO, t1: 37.0 + HO, blend: .7, balls: ['NL', 'CH'], exitAt: { NL: H0.T_LET + HO } };
  H0.path = (id, t, ring) => {
    const r = H0.r, g = ring.gaps[0], A = HANG.anc || {};
    if (id === 'CH') { const [x, y] = onWall(ring, g.a + (A.CH != null ? A.CH : -(g.half + 1.6 * r / ring.R)), r, dropIn(HANG, 'CH', t + HO)); return { x, y }; }
    const [ex, ey] = H0.edge(ring);
    if (t < H0.T_IN) { const a0 = A.NL != null ? A.NL : g.half + 1.05 * r / ring.R;
      const u = seg(t, H0.t0, H0.T_IN), [x, y] = onWall(ring, lerp(g.a + a0, g.a, u * u), r, dropIn(HANG, 'NL', t + HO)); return { x, y }; }
    const hang = (L, psi) => ({ x: ex + Math.sin(psi) * L - 5, y: ey + Math.cos(psi) * L });
    if (t < H0.T_DROP) { const u = seg(t, H0.T_IN, H0.T_DROP), [gx, gy] = onWall(ring, g.a, r), h = hang(r * 1.6, .5); return { x: lerp(gx, h.x, u), y: lerp(gy, h.y + 42, u * u), out: u > .5 }; }
    if (t < H0.T_GRAB) { const u = seg(t, H0.T_DROP, H0.T_GRAB), h = hang(r * 1.6, .5 * (1 - u) + .3 * u); return { x: h.x, y: h.y + 42 * (1 - eo(u)) - 8 * Math.sin(Math.PI * u), out: true }; }
    if (t < H0.T_LET) { const h = hang(H0.L(t, r), H0.psi(t)); return { x: h.x, y: h.y, rot: -H0.psi(t) * .6, out: true }; }
    const u = seg(t, H0.T_LET, H0.T_END - .1), h = hang(H0.L(t, r), H0.psi(H0.T_LET));
    return { x: h.x - 25 * u, y: lerp(h.y, ABY, u * u * (2.3 - 1.3 * u)), sc: lerp(1, .2, Math.pow(u, 1.5)), rot: .25 * u, out: true, gone: u >= 1 };
  };
  HANG.path = (id, t, ring) => H0.path(id, t - HO, ring);
  HANG.anchor = (id, b, ring) => { const g = ring.gaps[0], r = H0.r, rel = C.angDiff(Math.atan2(b.y - ring.cy, b.x - ring.cx), g.a);
    if (id === 'CH') HANG.anc.CH = Math.max(-(g.half + 1.6 * r / ring.R + .32), Math.min(-(g.half + 1.3 * r / ring.R), rel));
    if (id === 'NL') HANG.anc.NL = Math.max(g.half + 1.05 * r / ring.R, Math.min(g.half + 1.05 * r / ring.R + .35, rel));
    HANG.anc['h' + id] = inset(b, ring); };

  // ---------- SWISS «neutrality» (3:14): Switzerland sips next to the gap; Germany and Poland shove each other — BAM — Switzerland slides
  // into the gap and falls, still sipping ----------
  // floor angles (deg): the gap rests at 100°; CH right of it, DE next, PL next (smaller angles = to the right on the floor)
  const SWISS = { t0: 194.0, t1: 205.6, blend: .8, balls: ['CH', 'DE', 'PL'], keep: .9,
    T_BAM: 197.0, T_HIT: 197.22, T_SLIDE: 197.9, T_EXIT: 198.6, T_FALL_END: 201.6,
    // the quarrel: DE / PL angle offsets (deg) — leaning into each other, little shoves
    q: [[194.8, 0], [195.3, -1.2], [195.7, .6], [196.1, -1.6], [196.5, .9], [196.85, -.4]] };
  SWISS.A = { CH: 80.5, DE: 66.8, PL: 53.4 };
  SWISS.path = (id, t, ring) => {
    const g = ring.gaps[0], ga = g.a / D, S = SWISS, r = R, rel = a => a - 100 + ga;   // angles relative to the gap's real position
    const qv = track(S.q, Math.min(t, S.T_BAM));
    if (id === 'PL') {
      let a = S.A.PL + qv;
      if (t >= S.T_BAM) a = lerp(S.A.PL + qv, 60.2, eo(seg(t, S.T_BAM, S.T_BAM + .16))) - 3.2 * eio(seg(t, 197.6, 198.6));   // the ram, then backs off a little
      const [x, y] = onWall(ring, rel(a) * D, r); return { x, y };
    }
    if (id === 'DE') {
      let a = S.A.DE + qv;
      if (t >= S.T_BAM) { const hit = eo(seg(t, S.T_BAM + .05, S.T_HIT + .05)); a = lerp(S.A.DE + qv, 73.6, hit) - 2.6 * eio(seg(t, 197.5, 198.3)); }
      const [x, y] = onWall(ring, rel(a) * D, r); return { x, y };
    }
    // CH
    if (t < S.T_HIT) { const [x, y] = onWall(ring, rel(S.A.CH) * D, r, dropIn(SWISS, 'CH', t)); return { x, y }; }
    if (t < S.T_SLIDE) { const u = seg(t, S.T_HIT, S.T_SLIDE), a = lerp(S.A.CH, 100, eo(u)); const [x, y] = onWall(ring, rel(a) * D, r); return { x, y }; }
    const [gx, gy] = onWall(ring, g.a, r), out = C.polar(ring, g.a, ring.R + r * 1.15);
    if (t < S.T_EXIT + .1) { const u = seg(t, S.T_SLIDE, S.T_EXIT + .1); return { x: lerp(gx, out[0], u * u), y: lerp(gy, out[1], u * u), out: t > S.T_EXIT - .1 }; }
    const u = seg(t, S.T_EXIT + .1, S.T_FALL_END); return { ...fallFrom(out[0], out[1], u, { dx: -20, wob: 18, end: .22 }), rot: 0 };   // upright, no tumble: not a drop spilled
  };
  SWISS.anchor = (id, b, ring) => { SWISS.anc['h' + id] = id === 'CH' ? inset(b, ring) : 0; };
  SWISS.exitAt = { CH: SWISS.T_EXIT };

  // ---------- QUEUE (5:16): the UK politely stands at the gap, Canada and Australia queue behind; hat tip «after you» — and all three
  // step out one by one with a bow ----------
  // fix2: 11.6 s (was 14.6 from 316.0, the slow line-up cut)
  const QUEUE = { t0: 319.0, t1: 330.6, blend: .9, balls: ['GB', 'CA', 'AU'], keep: .35,
    // per ball: the shuffles forward by one slot (each .55 s), when it steps to the gap, when it drops out; the gap rests at 102° (edge 92°)
    P: { GB: { moves: [], go: 323.3, out: 324.15 }, CA: { moves: [324.3], go: 325.0, out: 325.75 }, AU: { moves: [325.9, 326.6], go: 327.2, out: 327.95 } } };
  QUEUE.SLOT = [84, 70.5, 57];
  QUEUE.path = (id, t, ring) => {
    const g = ring.gaps[0], ga = g.a / D, rel = a => a - 102 + ga, r = R, Q = QUEUE, p = Q.P[id], start = p.moves.length;
    let a = Q.SLOT[start], hopIn = 0;
    p.moves.forEach((ts, s) => { if (t > ts) { const u = seg(t, ts, ts + .55); a = lerp(Q.SLOT[start - s], Q.SLOT[start - s - 1], eio(u)); hopIn = Math.max(hopIn, Math.sin(Math.PI * u) * 9); } });
    const tGo = p.go, tOut = p.out, tEnd = tOut + 2.0;
    if (t < tGo) { const [x, y] = onWall(ring, rel(a) * D, r, hopIn); return { x, y }; }
    if (t < tOut - .1) { const u = seg(t, tGo, tOut - .1), aa = lerp(Q.SLOT[0], 102, eio(u)), [x, y] = onWall(ring, rel(aa) * D, r, Math.sin(Math.PI * u) * 8); return { x, y }; }
    const [gx, gy] = onWall(ring, g.a, r), out = C.polar(ring, g.a, ring.R + r * 1.15);
    if (t < tOut + .25) { const u = seg(t, tOut - .1, tOut + .25); return { x: lerp(gx, out[0], u * u), y: lerp(gy, out[1], u * u), out: t > tOut - .05 }; }
    const u = seg(t, tOut + .25, tEnd + .6); return fallFrom(out[0], out[1], u, { dx: -10, wob: 14, end: .2 });
  };
  QUEUE.exitAt = { GB: 324.15, CA: 325.75, AU: 327.95 };

  // ---------- PRAY (6:38): the Vatican prays at the bottom (spikes either side fold away), Mexico gnaws the sombrero brim ----------
  const PRAY = { t0: 398.0, t1: 410.0, blend: .8, balls: ['VA', 'MX'], keep: .6 };
  PRAY.anchor = (id, b, ring) => { const ang = Math.atan2(b.y - ring.cy, b.x - ring.cx), bottom = Math.PI / 2;
    if (id === 'VA') PRAY.anc.VA = bottom + Math.max(-.14, Math.min(.14, C.angDiff(ang, bottom)));
    if (id === 'MX') PRAY.anc.MXs = C.angDiff(ang, PRAY.anc.VA ?? bottom) >= 0 ? 1 : -1;
    PRAY.anc['h' + id] = inset(b, ring); };
  PRAY.path = (id, t, ring) => {
    const A = PRAY.anc || {}, va = A.VA != null ? A.VA : Math.PI / 2, side = A.MXs || -1;
    if (id === 'VA') { const r = 27, [x, y] = onWall(ring, va, r, dropIn(PRAY, 'VA', t)); return { x, y }; }
    const [x, y] = onWall(ring, va + side * (27 + 44 + 6) / (ring.R - 36), 44, dropIn(PRAY, 'MX', t)); return { x, y };
  };
  PRAY.exitAt = {};

  // ---------- FINAL (fix2: ~30 s from the FINAL caption, three beats): the small ring (R 280, gap at 20°, still).
  //  1) 499.6–508.6 Japan shoves the Vatican to the gap, the Vatican clings to the edge;  2) 508.6–515 the Vatican prays, a beam of light;
  //  3) 515–520 Japan's run-up, slow motion ≤ 2 s (517.6–519.6): the Vatican squashes down, Japan flies over it and out through the gap.
  //  Victory 523–535 (crown, confetti, the ghosts — short). ----------
  const F = { t0: 499.6, t1: 535, blend: 1.0, balls: ['JP', 'VA'], keep: .5 };
  const VR = 27, JR = 44, DC = (VR + JR + 1) / (280 - 35) / D;   // contact angle between the two centres on the floor (deg)
  F.DC = DC; F.VA_PRAY = 57;
  F.B1 = [499.6, 508.6]; F.EDGE = [504.4, 507.6]; F.B2 = [508.6, 515.0]; F.T_WIN = 523.0;
  // Vatican floor angle (deg): shoved to the edge (gap edge 30°), clings, scrambles back to 57°, prays there; victory: to the bottom
  F.va = [[499.6, 72], [502.7, 72], [504.4, 40.5], [507.6, 41], [508.6, 57], [523.0, 57], [524.4, 90]];
  F.jpA = [[499.6, 116], [501.7, 116], [502.7, 72 + DC], [504.4, 40.5 + DC + 1], [507.6, 41 + DC + 1], [508.6, 72 + DC], [510.0, 104], [512.6, 106], [514.2, 140], [515.0, 140]];
  F.T_RUN = 515.0; F.T_LEAP = 517.6; F.T_OUT = 519.6; F.T_EXIT = 520.0; F.T_END = 523.0;
  F.quiver = t => (t > F.EDGE[0] && t < F.EDGE[1]) ? .45 * Math.sin(t * 61) : 0;
  F.leapP = (ring, u) => {   // quadratic Bezier from the floor at the take-off angle over the Vatican to beyond the gap mouth
    const p0 = onWall(ring, (F.VA_PRAY + DC + 6) * D, JR), p2 = C.polar(ring, 19 * D, ring.R + 70), q = C.polar(ring, (F.VA_PRAY - 12) * D, ring.R - 230);
    const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [a * p0[0] + b * q[0] + c * p2[0], a * p0[1] + b * q[1] + c * p2[1]];
  };
  F.path = (id, t, ring) => {
    if (id === 'VA') {
      let a = track(F.va, t) + (t > F.EDGE[0] && t < F.EDGE[1] ? -F.quiver(t) * .3 : 0), hop = 0;
      if (t > 524.4 && t < 527.6) hop = Math.abs(Math.sin(Math.PI * (t - 524.4) / .62)) * 52 * (1 - .12 * Math.floor((t - 524.4) / .62));   // victory hops
      if (t > 529.2 && t < 531.6) { a += 5 * Math.sin((t - 529.2) * Math.PI * 2 / 1.0); hop = Math.abs(Math.sin((t - 529.2) * Math.PI * 2)) * 24; }   // a little dance
      if (t > 531.8) hop = 130 * eio(seg(t, 531.8, 533.2)) + 30 * Math.max(0, Math.sin((t - 533.2) * Math.PI / .9));   // the ghosts lift it
      const [x, y] = onWall(ring, a * D, VR, hop); return { x, y };
    }
    // JP
    if (t < F.T_RUN) { let a = track(F.jpA, t) + F.quiver(t), hop = 0;
      if (t > 500.4 && t < 501.6) hop = Math.abs(Math.sin(Math.PI * (t - 500.4) / .6)) * 40;   // warm-up hops
      if (t > 512.8 && t < 514.8) hop = Math.abs(Math.sin(Math.PI * (t - 512.8) / .5)) * 12;   // stamping before the run
      const [x, y] = onWall(ring, a * D, JR, hop); return { x, y }; }
    if (t < F.T_LEAP) { const u = seg(t, F.T_RUN, F.T_LEAP), a = lerp(140, F.VA_PRAY + DC + 6, u * u * (1.5 - .5 * u)); const [x, y] = onWall(ring, a * D, JR); return { x, y }; }   // the charge
    if (t < F.T_OUT) { const u = seg(t, F.T_LEAP, F.T_OUT), [x, y] = F.leapP(ring, u * (1.6 - .6 * u)); return { x, y, rot: -1.4 * u, out: t > F.T_EXIT - .6 }; }
    const [ox, oy] = F.leapP(ring, 1);
    if (t < F.T_EXIT + .3) { const u = seg(t, F.T_OUT, F.T_EXIT + .3); return { x: ox + 60 * u, y: oy + 20 * u * u, rot: -1.4 - .6 * u, out: true }; }
    const u = seg(t, F.T_EXIT + .3, F.T_END); return { ...fallFrom(ox + 60, oy + 20, u, { dx: -40, wob: 30, end: .16 }), rot: -2 - 5 * u };
  };
  F.exitAt = { JP: F.T_EXIT };
  F.anchor = (id, b, ring) => {};

  G.ARENA_STAGES = G.ARENA_STAGES || {};
  G.ARENA_STAGES.long_ring_1 = { list: [SUMO, HANG, SWISS, QUEUE, PRAY, F], SUMO, HANG, SWISS, QUEUE, PRAY, FINAL: F, track, seg, eo, eio, lerp, onWall };
})(typeof window !== 'undefined' ? window : globalThis);
