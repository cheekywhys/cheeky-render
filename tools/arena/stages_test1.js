// tools/arena/stages_test1.js — staged inserts of arena_test_1 (kinematics only; looks live in scene_test1.js).
// In a stage window the listed balls leave the physics: path(id, t, ring) gives their centre; the physics blends from where the ball
// really was at t0 into the path over `blend` s, the other balls bounce off them (infinite mass), at t1 they are handed back with the
// path's velocity (or stay gone if they fell out). `exitAt` = when the ball counts as eliminated (scoreboard, events).
// Loads as a plain script (Node `await import()` and <script>): globalThis.ARENA_STAGES.test1.
(function (G) {
  const C = G.ARENA_CORE, { cl, smooth } = C;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = u => 1 - Math.pow(1 - u, 3), eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const lerp = (a, b, u) => a + (b - a) * u;
  // a piecewise eased track: keys [[t, v], …] with easeInOut between
  const track = (keys, t, ease = eio) => { if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return lerp(v0, v1, ease((t - t0) / (t1 - t0))); }
    return keys[keys.length - 1][1]; };
  const onWall = (ring, ang, r, inward = 0) => C.polar(ring, ang, ring.R - r - inward);
  // fix1: a ball that lies off the wall at the takeover (on top of others) is not pulled sideways: it drops onto the wall under gravity
  // (inset h → 0 with u², fall time √(2h/g)); h is stored by the stage's anchor()
  const G_ = 1500, dropIn = (S, id, t) => { const h = S.anc && S.anc['h' + id] || 0; if (!h) return 0; const u = seg(t, S.t0, S.t0 + Math.sqrt(2 * h / G_)); return h * (1 - u * u); };
  const inset = (b, ring) => Math.max(0, ring.R - b.r - Math.hypot(b.x - ring.cx, b.y - ring.cy));

  // ---------- 3. SUMO at the gap: Brazil vs Argentina (Argentina's back to the gap), Argentina dodges, Brazil flies out ----------
  const SUMO = { t0: 17.6, t1: 26.6, blend: .8, balls: ['AR', 'BR'], r: 52,
    // struggle offset (rad, minus = towards the gap = Brazil winning); 3 shoves of ≥ .6 s + a quivering hold
    push: [[18.2, 0], [19.0, 0], [19.75, -.05], [20.4, .025], [21.15, -.07], [21.8, -.01], [22.7, -.095], [23.4, -.085], [23.72, -.03]],
    T_CHARGE: 23.72, T_DODGE: 23.8, T_OUT: 24.15, T_EXIT: 24.42, T_FALL_END: 26.6,
  };
  SUMO.arAng = (t, ring) => { const g = ring.gaps[0]; return g.a + g.half + .8 * SUMO.r / ring.R + track(SUMO.push, t); };
  SUMO.quiver = t => t > 22.7 && t < 23.4 ? .006 * Math.sin(t * 95) : 0;
  SUMO.path = (id, t, ring) => {
    const r = SUMO.r, g = ring.gaps[0], rr = ring.R - r, pair = (2 * r - 6) / rr;
    const aA = SUMO.arAng(Math.min(t, SUMO.T_CHARGE), ring) + SUMO.quiver(t);
    if (id === 'AR') {
      if (t < SUMO.T_DODGE) { const [x, y] = onWall(ring, aA, r); return { x, y }; }
      // dodge: hop inwards and away from the gap (.3 s up, .45 s down), land further along the wall
      const u = seg(t, SUMO.T_DODGE, SUMO.T_DODGE + .75), hop = Math.sin(Math.PI * u) * 120, slide = .23 * eo(u);
      const [x, y] = onWall(ring, aA + slide, r, hop); return { x, y };
    }
    // Brazil
    const aB0 = aA + pair;
    if (t < SUMO.T_CHARGE) { const [x, y] = onWall(ring, aB0, r); return { x, y }; }
    if (t < SUMO.T_OUT) {   // the charge: along the wall into the gap (accelerating), Argentina is no longer there
      const u = seg(t, SUMO.T_CHARGE, SUMO.T_OUT), a = lerp(aB0, g.a, u * u * (1.6 - .6 * u));
      const [x, y] = onWall(ring, a, r); return { x, y };
    }
    // out through the gap, then the «diving footballer» fall: slow tumble into the abyss
    const tf = t - SUMO.T_OUT, [gx, gy] = onWall(ring, g.a, r), out = C.polar(ring, g.a, ring.R + r * 1.1);
    if (t < SUMO.T_EXIT + .1) { const u = seg(t, SUMO.T_OUT, SUMO.T_EXIT + .1); return { x: lerp(gx, out[0], u * u), y: lerp(gy, out[1], u * u) + 60 * u * u, out: t > SUMO.T_EXIT }; }
    const u = seg(t, SUMO.T_EXIT + .1, SUMO.T_FALL_END), p0x = out[0], p0y = out[1] + 60;
    return { x: p0x + 70 * Math.sin(u * 2.2) - 40 * u, y: lerp(p0y, 940, u * u * (2.2 - 1.2 * u)), sc: lerp(1, .42, Math.pow(u, 2.6)), rot: -.15 * Math.sin(u * 5) * (1 - .3 * u), out: true, gone: u >= 1 };
  };
  SUMO.exitAt = { BR: SUMO.T_EXIT };

  // ---------- 4. HANGING ON THE EDGE (fix1): the Netherlands slide off the UPPER gap end and hang from it outside the ring (the gap right under the hands),
  // Switzerland sips cocoa on the other side of the gap ----------
  const HANG = { t0: 28.0, t1: 37.0, blend: .7, balls: ['NL', 'CH'], r: 52,
    T_IN: 28.5, T_DROP: 28.95, T_GRAB: 29.25, T_SLIP0: 33.6, T_LET: 35.4, T_END: 37.0,
    SLIPS: [33.6, 34.05, 34.5, 34.95] };
  HANG.edge = ring => { const g = ring.gaps[0]; return C.polar(ring, g.a + g.half, ring.R + 4); };   // the upper end of the gap (its post)
  HANG.edgeA = ring => { const g = ring.gaps[0]; return g.a + g.half; };
  HANG.fingers = t => 4 - HANG.SLIPS.filter(s => t >= s + .25).length;   // fingers still holding (each slip .25 s)
  HANG.L = (t, r) => r * 1.6 + HANG.SLIPS.reduce((s, ts) => s + 5 * eo(seg(t, ts, ts + .25)), 0);
  HANG.psi = t => { const u = t - HANG.T_GRAB; return u < 0 ? .3 : -.1 + .4 * Math.exp(-.45 * u) * Math.cos(2.7 * u) + .04 * Math.sin(t * 1.7); };   // swings out, never into the gap
  HANG.path = (id, t, ring) => {
    const r = HANG.r, g = ring.gaps[0];
    if (id === 'CH') { const [x, y] = onWall(ring, g.a + (HANG.anc && HANG.anc.CH != null ? HANG.anc.CH : -(g.half + 1.6 * r / ring.R)), r, dropIn(HANG, 'CH', t)); return { x, y }; }
    const [ex, ey] = HANG.edge(ring);
    if (t < HANG.T_IN) {   // slides down the wall into the gap
      const a0 = HANG.anc && HANG.anc.NL != null ? HANG.anc.NL : g.half + 1.05 * r / ring.R;
      const u = seg(t, HANG.t0, HANG.T_IN), [x, y] = onWall(ring, lerp(g.a + a0, g.a, u * u), r, dropIn(HANG, 'NL', t)); return { x, y };
    }
    const hang = (L, psi) => ({ x: ex + Math.sin(psi) * L - 6, y: ey + Math.cos(psi) * L });
    if (t < HANG.T_DROP) {   // drops out of the gap
      const u = seg(t, HANG.T_IN, HANG.T_DROP), [gx, gy] = onWall(ring, g.a, r), h = hang(r * 1.6, .5);
      return { x: lerp(gx, h.x, u), y: lerp(gy, h.y + 50, u * u), out: u > .5 };
    }
    if (t < HANG.T_GRAB) {   // the catch: jerk up a little from below
      const u = seg(t, HANG.T_DROP, HANG.T_GRAB), h = hang(r * 1.6, .5 * (1 - u) + .3 * u);
      return { x: h.x, y: h.y + 50 * (1 - eo(u)) - 10 * Math.sin(Math.PI * u), out: true };
    }
    if (t < HANG.T_LET) { const h = hang(HANG.L(t, r), HANG.psi(t)); return { x: h.x, y: h.y, rot: -HANG.psi(t) * .6, out: true }; }
    const u = seg(t, HANG.T_LET, HANG.T_END - .1), h = hang(HANG.L(t, r), HANG.psi(HANG.T_LET));
    return { x: h.x - 30 * u, y: lerp(h.y, 940, u * u * (2.3 - 1.3 * u)), sc: lerp(1, .2, Math.pow(u, 1.5)), rot: .25 * u, out: true, gone: u >= 1 };
  };
  // Switzerland may sit anywhere on the wall stretch below the gap: the stage starts at its real angle (clamped), so the takeover pull is only radial
  // and the Netherlands start their slide into the gap from anywhere on the stretch above it
  HANG.anchor = (id, b, ring) => { const g = ring.gaps[0], r = HANG.r, rel = C.angDiff(Math.atan2(b.y - ring.cy, b.x - ring.cx), g.a);
    if (id === 'CH') HANG.anc.CH = Math.max(-(g.half + 1.6 * r / ring.R + .32), Math.min(-(g.half + 1.3 * r / ring.R), rel));
    if (id === 'NL') HANG.anc.NL = Math.max(g.half + 1.05 * r / ring.R, Math.min(g.half + 1.05 * r / ring.R + .35, rel));
    HANG.anc['h' + id] = inset(b, ring); };
  HANG.exitAt = { NL: HANG.T_LET };

  // ---------- 6. INTERLUDE: the Vatican prays at the bottom of the stopped ring, Mexico gnaws the sombrero brim next to it ----------
  const PRAY = { t0: 48.6, t1: 53.4, blend: .8, balls: ['VA', 'MX'] };
  // fix1: the pair starts where it really lies at the bottom — the Vatican anywhere within ±.3 rad of the lowest point, Mexico on its own side of it
  PRAY.anchor = (id, b, ring) => { const ang = Math.atan2(b.y - ring.cy, b.x - ring.cx), bottom = Math.PI / 2;
    if (id === 'VA') PRAY.anc.VA = bottom + Math.max(-.3, Math.min(.3, C.angDiff(ang, bottom)));
    if (id === 'MX') PRAY.anc.MXs = C.angDiff(ang, PRAY.anc.VA ?? bottom + .02) >= 0 ? 1 : -1;
    PRAY.anc['h' + id] = inset(b, ring); };
  PRAY.path = (id, t, ring) => {
    const va = PRAY.anc && PRAY.anc.VA != null ? PRAY.anc.VA : Math.PI / 2 + .02, side = PRAY.anc && PRAY.anc.MXs ? PRAY.anc.MXs : -1;
    if (id === 'VA') { const r = 31, [x, y] = onWall(ring, va, r, dropIn(PRAY, 'VA', t)); return { x, y }; }
    const r = 52, [x, y] = onWall(ring, va + side * (31 + 52 + 6) / (ring.R - 42), r, dropIn(PRAY, 'MX', t)); return { x, y };
  };
  PRAY.exitAt = {};

  G.ARENA_STAGES = G.ARENA_STAGES || {};
  G.ARENA_STAGES.test1 = { list: [SUMO, HANG, PRAY], SUMO, HANG, PRAY, track, seg, eo, eio, lerp };
})(typeof window !== 'undefined' ? window : globalThis);
