// d2/story.js — the timeline of distances_2 (v2b, 05.12): for a time t (s) → camera, which pair's flags are on the map,
// and a paint function for the overlay. Cuts and hits sit on the music (tasks/distances_2_music/beats.json, see
// STORYBOARD_distances_2.md). All balls are LIVE (d2/life.js, CHANNEL_RULES.md §10): breathing, sway, boiling outline,
// blinks, eye darts, an emotion arc per pair. At every reveal cut both balls flinch and glance up at the new number (0.3 s).
window.STORY = (() => {
  const { ease, cl, seg, lerp } = ART, L = LIFE;
  const DUR = 18.61;
  // Web-Mercator helpers
  const mY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  const iYd = y => (2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180 / Math.PI;
  const camL = (a, b, k) => ({ c: [lerp(a.c[0], b.c[0], k), iYd(lerp(mY(a.c[1]), mY(b.c[1]), k))], z: lerp(a.z, b.z, k) });
  // a camera that puts two lng/lat points `dpx` apart on screen with their midpoint at `mid`
  function fit(A, B, dpx, mid) {
    const wx = ll => (ll[0] + 180) / 360, wy = ll => (1 - mY(ll[1]) / Math.PI) / 2;
    const W = dpx / Math.hypot(wx(B) - wx(A), wy(B) - wy(A)), z = Math.log2(W / 512);
    const cx = (wx(A) + wx(B)) / 2 - (mid[0] - 540) / W, cy = (wy(A) + wy(B)) / 2 - (mid[1] - 960) / W;
    return { c: [cx * 360 - 180, iYd((1 - 2 * cy) * Math.PI)], z };
  }

  // contact points of the reaction balls (lng/lat, Natural Earth 10m land)
  const RU1 = [-169.062, 65.783], US1 = [-168.935, 65.758];          // Big Diomede (Russia), Little Diomede (USA)
  const NL2 = [-69.978, 12.489], NL2s = [-70.022, 12.525], NLT = [-69.955, 12.469], VE2 = [-70.025, 12.172];   // Aruba's SW beach (rides along it towards Venezuela), Paraguaná's north tip
  const FR3 = [-56.185, 46.782], CA3 = [-55.90, 46.99];               // Saint-Pierre, Burin peninsula (Newfoundland)
  const NO4 = [44.0, -69.1], AU4 = [45.3, -69.1];                   // both sides of the 44°38′E sector line
  const RV1 = fit(RU1, US1, 521.5, [540, 1420]), RV2 = fit(NL2, VE2, 600, [560, 1180]), RV3 = fit(FR3, CA3, 620, [530, 1160]), RV4 = fit(NO4, AU4, 450, [540, 1450]);
  const push = (A, B, d, mid, k, cy) => fit(A, B, d * k, [mid[0], cy + (mid[1] - cy) * k]);

  // pair = 4 beats·2; s = cut in, rev = the reveal cut (on a strong accent), e = next cut. Cuts moved to the nearest
  // strong accent (±0.3 s, allowed by the task): 4.652→4.644, 9.304→9.532, 13.956→14.147.
  const P = [
    { s: 0, rev: 2.612, e: 4.644, A: 'US', B: 'RU', big: '~7 800 KM', small: '3.8 KM', place: 'DIOMEDE ISLANDS', capA: [-77.04, 38.9], capB: [37.62, 55.76],
      close: [{ c: [-104.5, 36.2], z: 3.28 }, { c: [-97.6, 37.0], z: 3.36 }],
      // wide enough for the whole USA and Russia west of the Urals (a 9:16 Mercator frame can't hold both whole, see CODE_LOG)
      gen: [{ c: [-24, 0], z: 1.92 }, { c: [-25, 1], z: 1.97 }],
      // the dive ends between the coasts of Chukotka and Alaska (both in frame), then the cut to the islands
      dive: { c: [-168.95, 65.8], z: 8.7 },
      rv: [RV1, push(RU1, US1, 521.5, [540, 1420], 1.08, 1290)], ballA: [-98.5, 38.4], genA: [-100, 40], genB: [32, 60], rA: 124, rB: 112 },
    { s: 4.644, rev: 6.647, e: 9.532, A: 'NL', B: 'VE', big: '~7 900 KM', small: '27 KM', place: 'ARUBA', capA: [4.9, 52.37], capB: [-66.9, 10.48],
      close: [{ c: [5.2, 52.0], z: 6.2 }, { c: [5.3, 52.1], z: 6.3 }], gen: [{ c: [-30, 33], z: 2.25 }, { c: [-31, 33], z: 2.3 }],
      rv: [RV2, push(NL2, VE2, 600, [560, 1180], 1.06, 1150)], ballA: [5.6, 52.2], genA: [5.5, 52.3], genB: [-66, 7.5], rA: 120, rB: 120 },
    { s: 9.532, rev: 11.842, e: 14.147, A: 'FR', B: 'CA', big: '~5 600 KM', small: '19 KM', place: 'SAINT-PIERRE', capA: [2.35, 48.86], capB: [-75.7, 45.42],
      close: [{ c: [2.4, 46.6], z: 5.3 }, { c: [2.5, 46.7], z: 5.4 }], gen: [{ c: [-38, 47], z: 2.4 }, { c: [-37, 47.3], z: 2.45 }],
      rv: [RV3, push(FR3, CA3, 620, [530, 1160], 1.06, 1150)], ballA: [2.4, 46.8], genA: [2.5, 46.8], genB: [-90, 54], rA: 112, rB: 120 },
    { s: 14.147, rev: 16.451, e: DUR, A: 'NO', B: 'AU', big: '~16 000 KM', small: '0 KM', place: 'ANTARCTICA', capA: [10.75, 59.91], capB: [149.13, -35.28],
      close: [{ c: [10.5, 63.5], z: 4.3 }, { c: [11, 63.6], z: 4.4 }], gen: [{ c: [86, 6], z: 1.96 }, { c: [88.5, 4.5], z: 2.02 }],
      rv: [RV4, push(NO4, AU4, 450, [540, 1450], 1.06, 1300)], ballA: [10.5, 63.2], genA: [12.5, 64.5], genB: [134, -24.5], rA: 120, rB: 128 },
  ];
  const WHIP = 1.74;   // pair 4: from rt 1.74 the camera whips right after the penguin (→ the loop cut)
  const pairAt = t => { const i = P.findIndex(p => t >= p.s && t < p.e); return i < 0 ? P.length - 1 : i; };

  // phases of a pair, relative time u = t − s
  const phase = (p, t) => {
    const u = t - p.s, dv = p.rev - p.s;
    if (u < .58) return { ph: 'close', k: u / .58, u };
    if (u < .90) return { ph: 'pull', k: (u - .58) / .32, u };
    if (u < dv - .30) return { ph: 'gen', k: (u - .90) / (dv - .30 - .90), u };
    if (t < p.rev) return { ph: 'dive', k: (u - (dv - .30)) / .30, u };
    const rt = t - p.rev;
    if (p === P[3] && rt >= WHIP) return { ph: 'whip', k: (rt - WHIP) / (p.e - p.rev - WHIP), u, rt };
    return { ph: 'react', k: rt / (p.e - p.rev), u, rt };
  };

  function camera(t) {
    const i = pairAt(t), p = P[i], f = phase(p, t);
    if (f.ph === 'close') return camL(p.close[0], p.close[1], i === 0 ? ease.o(cl(f.u / .45)) : ease.io(f.k));
    if (f.ph === 'pull') return camL(p.close[1], p.gen[0], ease.o(f.k));
    if (f.ph === 'gen') return camL(p.gen[0], p.gen[1], ease.io(f.k));
    if (f.ph === 'dive') {
      if (p.dive) {   // pan first (at low zoom), then the zoom rush down to the strait: the coasts fly past on both sides
        const a = camL(p.gen[1], { c: p.dive.c, z: p.gen[1].z + 1.2 }, ease.io(cl(f.k / .55)));
        return { c: a.c, z: lerp(p.gen[1].z, p.dive.z, ease.i(f.k)) };
      }
      const mid = { c: [lerp(p.gen[1].c[0], p.rv[0].c[0], .55), lerp(p.gen[1].c[1], p.rv[0].c[1], .55)], z: p.gen[1].z + 1.9 };
      return camL(p.gen[1], mid, ease.i(f.k));
    }
    if (f.ph === 'whip') {   // a fast pan to the right (east) after the penguin, slight zoom-in
      const e = ease.i(f.k), W = 512 * 2 ** p.rv[1].z, dl = 1.6 * 1080 / W * 360;
      return { c: [p.rv[1].c[0] + dl * e, p.rv[1].c[1]], z: p.rv[1].z + .15 * e };
    }
    return camL(p.rv[0], p.rv[1], ease.io(cl(f.rt / (i === 3 ? WHIP : p.e - p.rev))));
  }

  // the gags (relative to the reveal cut, s): main movements are ≥ 1.2 s (channel rule); the draft check reads this table
  const GAG = { usGlasses: [.8, 2.02], veGlasses: [.35, 1.55], veSnap: 1.6, nlRide: [0, 1.3], caReel: [.15, 1.35], caSyrup: [1.4, 2.1],
    noGlide: [0, 1.2], scarfFly: [.35, 1.15], penguin: [.7, 2.0] };
  function skis(c, x, y, r) {   // two skis on the ground under a ball (Norway)
    c.save(); c.lineWidth = .04 * r; c.strokeStyle = '#1A1428'; c.fillStyle = '#2F6FD6';
    for (const k of [-1, 1]) { const yy = y + k * .07 * r; c.beginPath(); c.moveTo(x - 1.0 * r, yy - .02 * r); c.lineTo(x + .95 * r, yy - .02 * r); c.quadraticCurveTo(x + 1.15 * r, yy - .05 * r, x + 1.1 * r, yy - .14 * r); c.lineTo(x + .95 * r, yy + .03 * r); c.lineTo(x - 1.0 * r, yy + .03 * r); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }

  // ---------- helpers ----------
  const dirTo = (from, to) => { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  // the life layer of a calm ball: breathing (period per character), sway, auto blinks, eye darts
  function calm(t, seed, o = {}) {
    const per = o.per || 1.15, a = o.a ?? .028, br = Math.sin((t + seed * .13) * 2 * Math.PI / per);
    return { sy: 1 + a * br, sx: 1 - a * .5 * br, rot: (o.sway ?? .03) * Math.sin((t + seed * .29) * 2 * Math.PI / 1.7), lid: L.blink(t, seed), pj: L.saccade(t, seed, o.dart ?? 4), T: t, seed };
  }
  // the header reaction at a reveal cut: 0–0.3 s a flinch (a little hop + squash) and a glance up at the new number
  function flinch(b, rt, top) {
    if (rt >= .3) return 0;
    const k = Math.sin(Math.PI * rt / .3);
    b.air = (b.air || 0) + b.r * .1 * k; b.sy *= 1 + .07 * k; b.sx *= 1 - .05 * k;
    b.look = dirTo([b.x, b.y - b.r * 1.2], top || [540, 116]); b.look[1] = Math.min(b.look[1], -.75); b.lid = 0; b.lids = null;
    b.brows = { kind: 'up', k: .8 * k }; b.eye = (b.eye || 1) * (1 + .12 * k);
    return k;
  }
  // an emotion snap 0 → peak → hold over 0.1 s (with overshoot), from time t0
  const snapAt = (t, t0, a, peak, hold) => { const sn = seg(t, t0, t0 + .1); return sn < .5 ? lerp(a, peak, ease.o(sn / .5)) : lerp(peak, hold, ease.io((sn - .5) / .5)); };

  // ---------- the overlay ----------
  function paint(c, t, M) {   // M: { P(lnglat) → [x, y] in px, zoom }
    const i = pairAt(t), p = P[i], f = phase(p, t);
    const hdr = { A: p.A, B: p.B, num: p.big };
    if (f.rt !== undefined) { hdr.num = p.small; hdr.red = 1; hdr.pop = cl(f.rt / .35); hdr.old = p.big; hdr.fall = cl(f.rt / .6); }
    if (f.ph === 'close' || f.ph === 'pull' || f.ph === 'gen' || f.ph === 'dive') wide(c, t, f, p, i, M);
    else [react1, react2, react3, react4][i](c, t, f, p, M);
    ART.vignette(c);
    ART.header(c, hdr);
    if (f.rt !== undefined) ART.place(c, p.place);
    if (f.rt !== undefined) ART.flash(c, .85 * (1 - cl(f.rt / .16)));
    if (i === 0 && f.ph === 'react') ART.flash(c, .6 * (f.rt >= SH1 ? 1 - seg(f.rt, SH1, SH1 + .12) : 0));
  }

  // the general plan, shared: arrow A→B drawn over ~0.6 s, the KM label slams on an accent
  const SLAM = [1.736, 1.2, 1.2, 15.882 - 14.147];
  function arrow(c, t, f, p, i, M) {
    const a = M.P(p.capA), b = M.P(p.capB), u = f.u;
    const prog = f.ph === 'gen' || f.ph === 'dive' ? ease.io(cl((u - .95) / .6)) : 0;
    ART.arrow(c, a, b, prog, { label: p.big, labelK: cl((u - SLAM[i]) / .22), w: 13 });
  }

  // ---------- close-up of A + the general plan (all pairs; pair 1 = the hook) ----------
  function wide(c, t, f, p, i, M) {
    const u = f.u, k = f.ph === 'close' ? 0 : f.ph === 'pull' ? ease.o(f.k) : 1;
    // pair 1 = the hook: a HUGE ball (r 350 = 65 % of the frame width) low in the frame; the others sit on their country
    const c0 = i === 0 ? [540, 1440] : M.P(p.ballA), r0 = i === 0 ? 350 : 150, g0 = M.P(p.genA);
    const pa = [lerp(c0[0], g0[0], k), lerp(c0[1], g0[1], k)], ra = lerp(r0, p.rA, k);
    if ((i > 0 || k > 0) && f.ph !== 'dive') pa[0] = cl(pa[0], ra + 15, 940 - ra);
    if (i === 0 && f.ph === 'dive' && f.k > .2) return;   // pair 1 dive: a long pan to the strait, the balls leave with the map
    const slam = u - SLAM[i];
    if (f.ph !== 'close') arrow(c, t, f, p, i, M);
    // --- ball B on the general plan: calm, watches A / the arrow; a mini-emotion when the number slams
    if (f.ph !== 'close') {
      const pb0 = M.P(p.genB), pb = f.ph === 'dive' ? pb0 : [cl(pb0[0], p.rB + 15, 940 - p.rB), pb0[1]];
      const b = { x: pb[0], y: pb[1], r: p.rB, id: p.B, ...calm(u, 7 + i), look: dirTo([pb[0], pb[1] - p.rB], [pa[0], pa[1] - ra]) };
      const hop = slam > 0 && slam < .3 ? Math.sin(Math.PI * slam / .3) : 0; b.air = hop * 22; b.sy *= 1 + .06 * hop;
      if (slam > 0) {   // «hm?»: one brow up, the other flat, a small wavy mouth
        b.brows = { L: { kind: 'raise', k: snapAt(u, SLAM[i], 0, 1.25, 1) }, R: { kind: 'flat', k: .6 } };
        b.mouth = { kind: 'grumble', k: snapAt(u, SLAM[i], 0, 1.2, 1), y: .5 }; b.eyeK = [1 + .15 * cl(slam / .1), .9];
      }
      b.props = [];
      if (p.B === 'RU') b.props.push(L.ushanka(.3 + .05 * Math.sin(u * 4)));
      if (p.B === 'VE') { b.props.push(L.glasses(0)); }
      if (p.B === 'AU') { b.props.push(ART.shorts()); b.brows = { kind: 'up', k: .7 }; b.mouth = { kind: 'chatter', k: .7, y: .52 }; const tr = L.tremor(u, 41, .35); b.dx = tr[0]; b.dy = tr[1]; }
      L.ball(c, b);
    }
    // --- ball A
    const a = { x: pa[0], y: pa[1], r: ra, id: p.A, ...calm(u, 3 + i) };
    a.look = f.ph === 'close' ? [.6, -.1] : dirTo([pa[0], pa[1] - ra], M.P(p.genB));
    if (i === 0) {   // HOOK: the USA slams down on frame 0, bounces, lands again on the accent 0.43 and LAUGHS straight
      // at the camera, throwing the head back and forth ±17°; the sunglasses stay up on the forehead all through pair 1
      if (u < .43) { const q = u / .43; a.air = 4 * q * (1 - q) * .3 * ra; }
      const sq = (d, am) => d >= 0 && d < .28 ? Math.exp(-d * 11) * Math.cos(d * 26) * am : 0, s1 = sq(u, .2) + sq(u - .43, .1);
      a.sx = (1 + s1) * (u >= .43 ? a.sx : 1); a.sy = (1 - s1) * (u >= .43 ? a.sy : 1);
      const laugh = 1 - seg(u, .62, .9);   // laughs through the close-up, calms into a smug grin on the way out
      a.rot = .3 * Math.sin(u * 2 * Math.PI * 1.7) * laugh + (1 - laugh) * a.rot;
      a.sy *= 1 + .05 * Math.sin(u * 2 * Math.PI * 7) * laugh;   // «HA-HA-HA» bounces
      a.happy = laugh > .5 ? 1 : 0; a.look = laugh > .5 ? [0, -.2] : a.look;
      if (laugh > 0) a.mouth = { kind: 'laugh', k: (.9 + .2 * Math.sin(u * 2 * Math.PI * 7)) * (laugh > .5 ? 1 : laugh * 2), y: .4, w: 1.15 };
      if (laugh < 1) { a.mouth = laugh > .5 ? a.mouth : { kind: 'smirk', k: 1 - laugh, y: .5 }; a.brows = { kind: 'angry', k: .45 }; }
      a.props = [L.glasses(0)];
      ART.speedLines(c, pa[0], pa[1] - ra, ra, [-.72, -.69], 1 - cl(u / .16));
    } else if (i === 1) {   // the Netherlands on a bike, ringing the bell
      a.mouth = { kind: 'smile', k: 1, y: .5 }; a.props = [];
      const ring = f.ph === 'close' ? Math.max(0, Math.sin(u * 2 * Math.PI * 1.8)) : 0; a.happy = ring > .5 ? 1 : 0;
      const gy = pa[1]; a.y = gy - .5 * ra; a.sy *= 1 + .03 * Math.sin(u * 2 * Math.PI * 4);
      bike(c, pa[0], gy, ra, u * 300, false); L.ball(c, a); bike(c, pa[0], gy, ra, u * 300, true); bell(c, pa[0] + .86 * ra, gy - 1.02 * ra, ra, ring, u);
      return;
    }
    else if (i === 2) { a.props = [L.beret(), L.underArm(1)]; a.mouth = { kind: 'smirk', k: .8, y: .5 }; a.brows = { kind: 'flat', k: .4 }; }
    else {   // Norway on skis, proud
      a.props = [ART.horned()]; a.mouth = { kind: 'smile', k: .7, y: .5 }; a.lid = Math.max(a.lid, .3);
      a.ground = [(c2, r) => skis(c2, pa[0], pa[1], r)];
    }
    L.ball(c, a);
    if (i === 0) { ART.puffs(c, pa[0], pa[1], ra, cl(u / .45)); ART.puffs(c, pa[0], pa[1], ra * .6, cl((u - .43) / .4)); }
  }

  // camera shake: after a reveal ±30 px 0.3 s; pair 1 also at the shock snap ±20 px 0.25 s
  const SH1 = .78;
  const shake = t => {
    const p = P[pairAt(t)], d = t - p.rev;
    if (d >= 0 && d < .3) { const a = 30 * (1 - d / .3); return [a * Math.sin(d * 97), a * Math.cos(d * 71)]; }
    const e = d - SH1;
    if (p === P[0] && e >= 0 && e < .25) { const a = 20 * (1 - e / .25); return [a * Math.sin(e * 113), a * Math.cos(e * 89)]; }
    return [0, 0];
  };

  // ---------- pair 1 reaction: Diomedes. Flinch → binoculars search → lower → SHOCK (scream / O), tremor, fear ----------
  function react1(c, t, f, p, M) {
    const rt = f.rt, zs = 2 ** (M.zoom - RV1.z), R = 243 * zs;
    const dl0 = M.P([-168.98, 65.95]), dl1 = M.P([-168.98, 65.55]);
    ART.dashed(c, [dl0[0], 330], [dl1[0], 1720], { offset: rt * 60 });
    ART.txt(c, 'DATE LINE', dl0[0] + 28, 470, { size: 30, rot: -Math.PI / 2, fill: '#FFE36B', stroke: 8 });
    const ru = M.P(RU1), us = M.P(US1), top = [540, 116];
    const one = who => {
      const RUs = who === 'RU', s = RUs ? 1 : -1, pos = RUs ? ru : us, seed = RUs ? 11 : 29, ph = RUs ? 0 : .37;
      const b = { x: pos[0], y: pos[1], r: R, id: who, ...calm(rt, seed, { per: .8, a: .03, sway: .035 }) };
      let up = 1, drop = 0;
      b.look = [s * (.8 + .2 * Math.sin(rt * 2.3 + ph * 5)), .15 * Math.sin(rt * 1.6 + ph * 3)]; b.brows = { kind: 'angry', k: .6 };
      if (rt < .46) { /* searching with the binoculars (the flinch below looks up first) */ }
      else if (rt < SH1) {   // lowering the binoculars: stretch up 1.1, then settle, a suspicious squint
        const k = seg(rt, .46, .76); up = 1 - ease.io(k);
        const st = .1 * Math.sin(Math.PI * seg(rt, .46, .62)) - .05 * Math.sin(Math.PI * seg(rt, .62, .76));
        b.sy *= 1 + st; b.sx *= 1 - st * .6; b.look = [s * (.85 + .15 * k), .05];
        b.lid = .35 * Math.sin(Math.PI * seg(rt, .62, .76)); b.brows = { kind: 'angry', k: .6 * (1 - k) + .3 };
      } else {   // SHOCK
        up = 0; drop = seg(rt, SH1, SH1 + .22); b.lid = 0;
        const d = rt - SH1, sn = seg(rt, SH1, SH1 + .1), snap = (a, pk, h) => snapAt(rt, SH1, a, pk, h);
        const wob = Math.sin(rt * 2 * Math.PI * 9 + ph * 7);
        b.eye = snap(1, 2.25, 2.0) + (sn >= 1 ? .035 * wob : 0);
        b.pupil = snap(.42, .09, .12) + (sn >= 1 ? .015 * Math.sin(rt * 2 * Math.PI * 11) : 0);
        const jolt = ease.o(seg(rt, SH1, SH1 + .035)) * Math.exp(-Math.max(0, d - .035) * 8) * Math.cos(Math.max(0, d - .035) * 24);
        b.sy *= 1 + .15 * jolt; b.sx *= 1 - .1 * jolt;
        b.sy *= 1 + .02 * Math.sin(rt * 2 * Math.PI / .4) * seg(rt, SH1 + .1, SH1 + .4);
        b.rot += -s * (.17 * ease.o(seg(rt, SH1, SH1 + .1)) - .05 * ease.io(seg(rt, SH1 + .1, SH1 + .5)));
        const k = seg(rt, SH1 + .05, SH1 + .1), tr = L.tremor(rt, seed, k);
        b.dx = tr[0] * zs; b.dy = tr[1] * zs; b.rot += .012 * k * (L.rnd(tr[2] * 5.3 + seed) - .5) * 2;
        const pj = L.tremor(rt + .033, seed + 5, k * .5); b.pj = [pj[0], pj[1]];
        b.look = [s * .55, 0];
        b.veins = seg(rt, SH1 + .05, SH1 + .25);
        b.fear = ease.io(seg(rt, SH1 + .1, SH1 + .7)); b.fearCol = RUs ? '88,40,140' : '80,96,130'; b.fearH = RUs ? .5 : .4;
        const mo = snap(0, 1.18, 1) * (1 + .08 * Math.sin(rt * 2 * Math.PI * 7 + ph * 9));
        b.mouth = RUs ? { kind: 'O', k: mo, y: .52, h: 1 + .1 * Math.sin(rt * 2 * Math.PI * 5) } : { kind: 'scream', k: mo, y: .5, w: 1 + .05 * Math.sin(rt * 2 * Math.PI * 6), h: 1 + .08 * Math.sin(rt * 2 * Math.PI * 7.5) };
        b.brows = { kind: 'up', k: snap(0, 1.3, 1) };
        const sweat = (RUs ? [[.9, 1], [1.25, -1]] : [[.95, -1], [1.3, 1]]).map(([t0, side], j) => ({ k: (rt - t0) / .9, side, a0: -1.0 + .15 * (j % 2), a1: .25, size: 1 + .2 * (j % 2) }));
        b.fx = { shake: seg(rt, SH1 + .1, SH1 + .2), sweat, bubbles: seg(rt, SH1 + .2, SH1 + .45), bubY: RUs ? -1.62 : -1.3, bubX: RUs ? .35 : -.35, bubDir: RUs ? 1 : -1 };
      }
      flinch(b, rt, top);
      if (RUs) {
        const flap = .3 + 2.45 * ease.io(seg(rt, SH1 + .05, 2.0)) + .06 * Math.sin(rt * 2 * Math.PI * 1.3) + (rt > SH1 + .1 ? .1 * Math.sin(rt * 2 * Math.PI * 13) : 0);
        b.props = [L.ushanka(flap), L.binoculars(up, drop, -1)];
      } else {   // the glasses sit on the forehead inside the outline; pop at the snap, then slide down (1.05 → 2.03)
        const on = ease.io(seg(rt, GAG.usGlasses[0], GAG.usGlasses[1])) - .2 * Math.sin(Math.PI * seg(rt, SH1, SH1 + .25));
        b.props = [L.glasses(on), L.binoculars(up, drop, 1)];
      }
      return b;
    };
    L.ball(c, one('RU')); L.ball(c, one('US'));
    const sh = rt > SH1 + .05 ? L.tremor(rt, 77, .35) : [0, 0];
    ART.sign(c, ru[0] - 20 * zs + sh[0], ru[1] + 150 * zs + sh[1], 'TOMORROW', { s: .95 * zs, tilt: -.05 + .03 * Math.sin(rt * 2.4), post: 50 });
    ART.sign(c, us[0] + 10 * zs - sh[0], us[1] + 165 * zs + sh[1], 'TODAY', { s: zs, tilt: .05 + .03 * Math.sin(rt * 2.1 + 1), post: 50 });
  }

  // ---------- pair 2 reaction: Aruba. NL rides in on a bike (tulip on the handlebar), rings the bell, spreads a towel;
  //            Venezuela sunbathes, then slowly lifts her sunglasses: «чего?» (one eye huge, one brow up) ----------
  function bike(c, x, y, r, dist, front) {   // (x, y) = ground under the ball; front = draw the front part (handlebar)
    const wr = .36 * r, wx = .66 * r, ang = dist / wr;
    c.save(); c.lineWidth = .045 * r; c.strokeStyle = '#1A1428'; c.lineCap = 'round'; c.lineJoin = 'round';
    if (!front) {
      for (const s of [-1, 1]) {
        const cx = x + s * wx, cy = y - wr;
        c.fillStyle = 'rgba(5,15,45,.35)'; c.beginPath(); c.ellipse(cx, y + 2, wr * .9, wr * .15, 0, 0, 7); c.fill();
        c.lineWidth = .06 * r; c.beginPath(); c.arc(cx, cy, wr, 0, 7); c.stroke();
        c.lineWidth = .018 * r; c.strokeStyle = '#6A6A7A';
        for (let k = 0; k < 6; k++) { const a = ang + k * Math.PI / 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * wr, cy + Math.sin(a) * wr); c.stroke(); }
        c.strokeStyle = '#1A1428';
      }
      c.lineWidth = .05 * r; c.strokeStyle = '#E8792B';   // an orange Dutch city bike
      c.beginPath(); c.moveTo(x - wx, y - wr); c.lineTo(x - .05 * r, y - .55 * r); c.lineTo(x + wx, y - wr); c.moveTo(x - .05 * r, y - .55 * r); c.lineTo(x + .9 * r, y - .82 * r); c.stroke();
    } else {
      // handlebar, bell, the tulip in a little basket
      const hx = x + 1.02 * r, hy = y - .98 * r;
      c.lineWidth = .05 * r; c.strokeStyle = '#E8792B'; c.beginPath(); c.moveTo(x + .9 * r, y - .82 * r); c.lineTo(hx, hy); c.stroke();
      c.strokeStyle = '#1A1428'; c.lineWidth = .055 * r; c.beginPath(); c.moveTo(hx - .22 * r, hy - .05 * r); c.quadraticCurveTo(hx, hy + .04 * r, hx + .2 * r, hy - .1 * r); c.stroke();
      // tulip
      c.strokeStyle = '#2F8F3E'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(hx + .1 * r, hy); c.quadraticCurveTo(hx + .2 * r, hy - .25 * r, hx + .16 * r, hy - .45 * r); c.stroke();
      c.fillStyle = '#3FA34D'; c.beginPath(); c.ellipse(hx + .24 * r, hy - .22 * r, .05 * r, .13 * r, .6, 0, 7); c.fill();
      c.fillStyle = '#E8213A'; c.strokeStyle = '#1A1428'; c.lineWidth = .025 * r;
      c.beginPath(); c.moveTo(hx + .07 * r, hy - .5 * r); c.lineTo(hx + .1 * r, hy - .65 * r); c.lineTo(hx + .16 * r, hy - .56 * r); c.lineTo(hx + .22 * r, hy - .66 * r); c.lineTo(hx + .25 * r, hy - .5 * r); c.quadraticCurveTo(hx + .16 * r, hy - .38 * r, hx + .07 * r, hy - .5 * r); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }
  function bell(c, x, y, r, ring, T) {   // a gold bell on the handlebar; ring = 0..1 → shakes, «ring» lines
    const sh = ring > 0 ? Math.sin(T * 2 * Math.PI * 14) * .25 * ring : 0;
    c.save(); c.translate(x, y); c.rotate(sh); c.lineWidth = .025 * r; c.strokeStyle = '#1A1428';
    const g = c.createRadialGradient(-.03 * r, -.05 * r, .01 * r, 0, 0, .12 * r); g.addColorStop(0, '#FFF3B0'); g.addColorStop(1, '#D9A520');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, .1 * r, Math.PI, 0); c.lineTo(.12 * r, .03 * r); c.lineTo(-.12 * r, .03 * r); c.closePath(); c.fill(); c.stroke();
    c.restore();
    if (ring > 0) {
      c.save(); c.strokeStyle = `rgba(255,236,120,${ring})`; c.lineWidth = .03 * r; c.lineCap = 'round';
      const ph = (T * 3) % 1;
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const R = (.18 + .1 * j + .08 * ph) * r; c.beginPath(); c.arc(x, y, R, -Math.PI / 2 + s * .5 - .35, -Math.PI / 2 + s * .5 + .35); c.stroke(); }
      ART.txt(c, 'RING!', x + .1 * r, y - .55 * r - ph * .05 * r, { size: Math.round(.2 * r), rot: .15, fill: '#FFE36B', stroke: Math.round(.05 * r) });
      c.restore();
    }
  }
  function towel(c, x, y, w, h, k, ang = 0, cols = ['#FF8C2B', '#FFFFFF']) {   // a beach towel lying on the ground, unrolling (k 0..1)
    if (k <= 0) return; const wk = w * ease.o(cl(k));
    c.save(); c.translate(x, y); c.rotate(ang); c.transform(1, 0, -.35, .45, 0, 0);
    c.fillStyle = 'rgba(5,15,45,.3)'; c.fillRect(-w / 2 + 6, -h / 2 + 8, wk, h);
    c.fillStyle = cols[0]; c.fillRect(-w / 2, -h / 2, wk, h);
    c.fillStyle = cols[1]; for (let s = 0; s < wk; s += w / 6) c.fillRect(-w / 2 + s, -h / 2, w / 12, h);
    c.lineWidth = 5; c.strokeStyle = '#1A1428'; c.strokeRect(-w / 2, -h / 2, wk, h);
    if (k < 1) { c.fillStyle = cols[0]; c.beginPath(); c.ellipse(-w / 2 + wk, 0, h * .14, h / 2, 0, 0, 7); c.fill(); c.stroke(); }
    c.restore();
  }
  function react2(c, t, f, p, M) {
    const rt = f.rt, zs = 2 ** (M.zoom - RV2.z), top = [540, 116];
    // --- Venezuela: sunbathing on her towel on Paraguaná's beach; hears the bell, slowly pushes the sunglasses up (1.2 s,
    //     eyes opening, suspicious) … then the SNAP «чего?!» in 0.1 s: eyes bulge, mouth «O», a live tremor after
    const pv = M.P(VE2), rv = 150 * zs, SNAP = GAG.veSnap, [g0, g1] = GAG.veGlasses;
    towel(c, pv[0] + 10 * zs, pv[1] + 8 * zs, 290 * zs, 130 * zs, 1, -.05, ['#F7D23E', '#2F6FD6']);
    const v = { x: pv[0], y: pv[1], r: rv, id: 'VE', ...calm(rt, 23, { per: 1.6, a: .03 }) };
    const lift = ease.io(seg(rt, g0, g1));
    v.rot += .32 * (1 - .7 * lift);                                  // lying back, sits up while lifting the glasses
    v.lid = lerp(.92, .35, lift); v.mouth = { kind: lift > .3 ? 'flat' : 'smile', k: .55, y: .52, w: .7 };
    v.look = lift > .2 ? dirTo([pv[0], pv[1] - rv], M.P(NL2)) : [0, -.3];
    v.brows = lift > .2 ? { L: { kind: 'raise', k: .6 * lift }, R: { kind: 'flat', k: .5 } } : null;
    let on = 1 - lift;
    if (rt >= SNAP) {
      const sn = (a, pk, h) => snapAt(rt, SNAP, a, pk, h);
      on = -.2 * Math.sin(Math.PI * seg(rt, SNAP, SNAP + .25));        // the glasses jump up on the forehead
      v.lid = 0; v.eye = sn(1, 2.2, 1.95) + .03 * Math.sin(rt * 2 * Math.PI * 9); v.pupil = sn(.42, .1, .13); v.veins = .35 * seg(rt, SNAP, SNAP + .2);
      v.brows = { kind: 'up', k: sn(0, 1.4, 1.15) };
      v.mouth = { kind: 'O', k: sn(0, 1.2, 1) * (1 + .07 * Math.sin(rt * 2 * Math.PI * 6)), y: .55 };
      const jolt = Math.exp(-(rt - SNAP) * 9) * Math.cos((rt - SNAP) * 26); v.sy *= 1 + .12 * jolt; v.sx *= 1 - .08 * jolt;
      const k = seg(rt, SNAP + .03, SNAP + .1), tr = L.tremor(rt, 31, .8 * k); v.dx = tr[0] * zs; v.dy = tr[1] * zs;
      const pj = L.tremor(rt + .03, 37, .4 * k); v.pj = [pj[0], pj[1]];
      v.fx = { shake: seg(rt, SNAP + .1, SNAP + .2) };
    }
    v.shadesDark = .86; v.props = [L.glasses(on)];
    flinch(v, rt, top);
    // --- the Netherlands: rides along Aruba's sandy SW beach (1.3 s), brakes, rings the bell, the towel unrolls on the sand
    const [r0, r1] = GAG.nlRide, ride = ease.io(seg(rt, r0, r1)), ps = M.P(NL2s), pe = M.P(NL2), x = lerp(ps[0], pe[0], ride), y = lerp(ps[1], pe[1], ride), rn = 125 * zs;
    const dist = Math.hypot(pe[0] - ps[0], pe[1] - ps[1]) * ride, pt = M.P(NLT);
    towel(c, pt[0], pt[1], 170 * zs, 80 * zs, seg(rt, 1.4, 2.2), -.7);
    bike(c, x, y, rn, dist, false);
    const n = { x, y: y - .5 * rn, r: rn, id: 'NL', ...calm(rt, 5, { per: .9 }) };
    const pedal = rt < r1 ? Math.sin(rt * 2 * Math.PI * 4) : 0; n.sy *= 1 + .03 * pedal; n.rot += .04 * pedal;
    const brake = rt > r1 && rt < r1 + .3 ? Math.exp(-(rt - r1) * 10) * Math.cos((rt - r1) * 28) : 0; n.sx *= 1 + .1 * brake; n.sy *= 1 - .1 * brake; n.rot += .12 * brake;
    n.mouth = { kind: 'smile', k: 1, y: .5 }; n.look = dirTo([x, y - rn * 1.5], [pv[0], pv[1] - rv]);
    const ring = rt > 1.45 ? Math.max(0, Math.sin((rt - 1.45) * 2 * Math.PI * 1.1)) : rt > .2 && rt < .55 ? Math.sin(Math.PI * seg(rt, .2, .55)) : 0;
    n.happy = ring > .5 ? 1 : 0; n.lid = Math.max(n.lid, .25);
    n.props = [];
    flinch(n, rt, top);
    L.ball(c, v); L.ball(c, n);
    bike(c, x, y, rn, dist, true);
    bell(c, x + .86 * rn, y - 1.02 * rn, rn, ring, rt);
    if (rt >= SNAP) ART.txt(c, '?!', pv[0] + .95 * rv + v.dx, pv[1] - 2.15 * rv, { size: Math.round(.55 * rv * ease.back(cl((rt - SNAP) / .15))), rot: .2, fill: '#FFE36B', stroke: Math.round(.12 * rv) });
  }

  // ---------- pair 3 reaction: Saint-Pierre. Canada fishes, pulls out… a baguette (stone face, twitching eye);
  //            France fumes (red from the top), reaches; Canada silently holds out a bottle of maple syrup ----------
  function syrup(c, x, y, s, a = 0) {
    c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = .06 * s; c.strokeStyle = '#1A1428';
    c.fillStyle = '#B8641E'; c.beginPath(); c.moveTo(-.28 * s, .5 * s); c.lineTo(-.28 * s, -.1 * s); c.quadraticCurveTo(-.28 * s, -.3 * s, -.1 * s, -.38 * s); c.lineTo(-.1 * s, -.55 * s); c.lineTo(.1 * s, -.55 * s); c.lineTo(.1 * s, -.38 * s); c.quadraticCurveTo(.28 * s, -.3 * s, .28 * s, -.1 * s); c.lineTo(.28 * s, .5 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#C8102E'; c.fillRect(-.12 * s, -.68 * s, .24 * s, .14 * s); c.strokeRect(-.12 * s, -.68 * s, .24 * s, .14 * s);
    c.fillStyle = '#FFFFFF'; c.fillRect(-.24 * s, 0, .48 * s, .36 * s); c.strokeRect(-.24 * s, 0, .48 * s, .36 * s);
    c.fillStyle = '#D52B1E'; c.beginPath();   // a little maple leaf
    const lf = [[0, -.13], [.04, -.06], [.1, -.08], [.08, 0], [.13, .03], [.04, .06], [.03, .12], [0, .09], [-.03, .12], [-.04, .06], [-.13, .03], [-.08, 0], [-.1, -.08], [-.04, -.06]];
    lf.forEach(([u, v], j) => c[j ? 'lineTo' : 'moveTo'](u * s, .18 * s + v * s)); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(.14 * s, -.15 * s, .06 * s, .55 * s);
    c.restore();
  }
  function react3(c, t, f, p, M) {
    const rt = f.rt, zs = 2 ** (M.zoom - RV3.z), top = [540, 116];
    const pf = M.P(FR3), pc = M.P(CA3), rf = 170 * zs, rc = 178 * zs, SNAP = GAG.caReel[1], [q0, q1] = GAG.caReel;
    // the water spot where the line goes in: between the islands, nearer Canada
    const W = [lerp(pf[0], pc[0], .55) - 40 * zs, lerp(pf[1], pc[1], .55) + 40 * zs];
    // --- Canada with the rod
    const cb = { x: pc[0], y: pc[1], r: rc, id: 'CA', ...calm(rt, 13, { per: 1.3, a: .025 }) };
    const reel = ease.io(seg(rt, q0, q1));   // 1.2 s: the catch rises out of the water
    cb.look = dirTo([pc[0], pc[1] - rc], reel < 1 ? W : [pf[0], pf[1] - rf]); cb.brows = { kind: 'flat', k: .3 };
    cb.rot += -.06 * Math.sin(Math.PI * seg(rt, q0, q1));   // leans back while reeling in
    if (rt >= SNAP) {   // stone face, one eye twitching
      cb.mouth = { kind: 'flat', k: 1, y: .5, w: snapAt(rt, SNAP, 1, 1.15, 1) };
      const tw = rt > SNAP + .15 ? Math.abs(Math.sin(rt * 2 * Math.PI * 6)) : 0;
      cb.lids = [.42, .42 + .3 * tw]; cb.lid = 0; cb.brows = { L: { kind: 'flat', k: .8 }, R: { kind: 'angry', k: .3 + .25 * tw } };
      cb.pj = [0, 0]; cb.eyeK = [1, 1 - .06 * tw];
    }
    flinch(cb, rt, top);
    L.ball(c, cb);
    // the rod: from Canada's side out over the water, the line down to the catch
    const base = [pc[0] - .7 * rc, pc[1] - .55 * rc], tip = [pc[0] - 2.1 * rc, pc[1] - 2.2 * rc + 30 * zs * Math.sin(Math.PI * seg(rt, q0, q1))];
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#1A1428'; c.lineWidth = 14 * zs; c.beginPath(); c.moveTo(...base); c.quadraticCurveTo(base[0] - 40 * zs, tip[1] + 80 * zs, tip[0], tip[1]); c.stroke();
    c.strokeStyle = '#8B5A2B'; c.lineWidth = 8 * zs; c.stroke();
    c.fillStyle = '#555'; c.beginPath(); c.arc(base[0] - 8 * zs, base[1] - 22 * zs, 14 * zs, 0, 7); c.fill();
    const catchP = [lerp(W[0], tip[0] + 10 * zs, reel), lerp(W[1], tip[1] + 210 * zs, reel)];
    const sw = Math.sin(rt * 2 * Math.PI * .9) * 18 * zs * reel; catchP[0] += sw;
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(...tip); c.lineTo(catchP[0], catchP[1] - 30 * zs); c.stroke();
    c.restore();
    if (reel < .05) {   // ripples where the line enters the water
      c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; for (let j = 0; j < 2; j++) { const k = (rt * 1.5 + j * .5) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(W[0], W[1], 20 + 50 * k, 7 + 17 * k, 0, 0, 7); c.stroke(); } c.restore();
    } else {
      if (reel < 1) { c.save(); c.fillStyle = 'rgba(255,255,255,.75)'; for (let j = 0; j < 6; j++) { const a = j * 1.1; c.beginPath(); c.arc(W[0] + Math.cos(a) * 40 * (1 - reel), W[1] + Math.sin(a) * 12, 6, 0, 7); c.fill(); } c.restore(); }
      L.baguette(c, catchP[0], catchP[1], 210 * zs, Math.PI / 2 - .25 + .15 * Math.sin(rt * 5), 1 - seg(rt, q1, q1 + 1.1));
      // drips falling off the wet baguette
      c.save(); c.fillStyle = '#8ED8FF'; c.strokeStyle = '#1A1428'; c.lineWidth = 2;
      for (let j = 0; j < 3; j++) { const k = (rt * 1.8 + j / 3) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.arc(catchP[0] + (j - 1) * 14 * zs, catchP[1] + 100 * zs + k * 120 * zs, 6 * zs, 0, 7); c.fill(); c.stroke(); }
      c.restore();
    }
    // the syrup bottle: comes out at Canada's side and is held out towards France, then held (visible ≥ 0.8 s)
    const [y0, y1] = GAG.caSyrup, off = ease.io(seg(rt, y0, y1));
    if (rt > y0) syrup(c, lerp(pc[0] - .7 * rc, pc[0] - 1.35 * rc, off), lerp(pc[1] - .25 * rc, pc[1] + .05 * rc, off) + 4 * Math.sin(rt * 6) * zs, 120 * zs * ease.back(cl((rt - y0) / .25)), -.35 * off);
    // --- France: watches, then FUMES at the baguette (red from the top, steam), leans and reaches towards it
    const fb = { x: pf[0], y: pf[1], r: rf, id: 'FR', ...calm(rt, 17, { per: 1.0 }) };
    fb.look = dirTo([pf[0], pf[1] - rf], reel < .3 ? W : catchP); fb.brows = { kind: 'up', k: .5 * seg(rt, .5, 1.2) };
    if (rt >= SNAP) {
      const sn = (a, pk, h) => snapAt(rt, SNAP, a, pk, h);
      fb.fear = ease.o(seg(rt, SNAP + .05, SNAP + .55)); fb.fearCol = '226,38,38'; fb.fearH = .55;
      fb.brows = { kind: 'angry', k: sn(0, 1.5, 1.25) }; fb.eye = sn(1, 1.25, 1.12); fb.pupil = .34;
      fb.mouth = { kind: 'grit', k: sn(0, 1.2, 1), y: .52, w: .85 + .05 * Math.sin(rt * 20) };
      const lean = ease.io(seg(rt, SNAP, SNAP + .9));   // reaches for the baguette (1.2 s)
      fb.rot += .2 * lean; fb.sx *= 1 + .08 * lean; fb.sy *= 1 + .06 * lean;
      const tr = L.tremor(rt, 19, .45 * seg(rt, SNAP, SNAP + .1)); fb.dx = tr[0]; fb.dy = tr[1];
      fb.fx = { steam: seg(rt, SNAP + .15, SNAP + .4), shake: .6 * seg(rt, SNAP + .1, SNAP + .2) };
      if (rt > y0 + .1) fb.look = dirTo([pf[0], pf[1] - rf], [pc[0] - 1.3 * rc, pc[1]]);   // eyes flick to the bottle
    }
    fb.props = [L.beret()];
    flinch(fb, rt, top);
    L.ball(c, fb);
  }

  // ---------- pair 4 reaction: the sector line in Antarctica. Australia (shorts, flip-flops) freezes — blue rising from
  //            the bottom, teeth knocking ~12 Hz, icicles; Norway glides by on skis, calm and proud, throws a scarf;
  //            a business-like penguin belly-slides through, the camera whips after it (the loop) ----------
  function penguin(c, x, y, s, T) {
    c.save(); c.translate(x, y); c.rotate(-.08 + .03 * Math.sin(T * 12)); c.lineWidth = .05 * s; c.strokeStyle = '#1A1428';
    c.fillStyle = 'rgba(5,15,45,.3)'; c.beginPath(); c.ellipse(0, .32 * s, .75 * s, .12 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#F29A1D'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(-.78 * s, .05 * s + k * .1 * s, .13 * s, .06 * s, 0, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = '#20232E'; c.beginPath(); c.ellipse(0, 0, .7 * s, .3 * s, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(.05 * s, .1 * s, .55 * s, .17 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#20232E'; c.beginPath(); c.ellipse(-.1 * s, -.25 * s, .25 * s, .1 * s, -.4 + .3 * Math.sin(T * 10), 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#20232E'; c.beginPath(); c.arc(.62 * s, -.12 * s, .26 * s, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#F29A1D'; c.beginPath(); c.moveTo(.84 * s, -.15 * s); c.lineTo(1.08 * s, -.08 * s); c.lineTo(.84 * s, -.02 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(.7 * s, -.2 * s, .08 * s, 0, 7); c.fill(); c.fillStyle = '#1A1428'; c.beginPath(); c.arc(.73 * s, -.2 * s, .04 * s, 0, 7); c.fill();
    c.fillStyle = '#C8102E'; c.beginPath(); c.moveTo(.42 * s, -.02 * s); c.lineTo(.5 * s, .1 * s); c.lineTo(.58 * s, -.02 * s); c.lineTo(.5 * s, .04 * s); c.closePath(); c.fill(); c.stroke();   // a bow tie: business-like
    c.restore();
    c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; c.lineWidth = .05 * s;
    for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x - (1 + .25 * j) * s, y - .15 * s + j * .15 * s); c.lineTo(x - (1.6 + .35 * j) * s, y - .15 * s + j * .15 * s); c.stroke(); }
    c.restore();
  }
  function react4(c, t, f, p, M) {
    const rt = f.rt, zs = 2 ** (M.zoom - RV4.z), top = [540, 116];
    const pn = M.P(NO4), pa = M.P(AU4), rn = 200 * zs, ra = 205 * zs;
    // the sector line (44°38′E): a thin dashed meridian between the two flags
    const s0 = M.P([44 + 38 / 60, -66.5]), s1 = M.P([44 + 38 / 60, -71]);
    ART.dashed(c, [s0[0], Math.max(320, s0[1])], [s1[0], 1720], { offset: rt * 60, col: '#FFFFFF', w: 6 });
    // --- the scarf: off Norway's neck (0.35), flies over in an arc (0.35 → 1.15), wraps round Australia (1.15 → 1.45)
    const fly = seg(rt, .35, 1.15);
    // --- Norway: glides in on skis from the left (1.2 s), calm and proud
    const glide = ease.io(seg(rt, 0, 1.2)), nx = pn[0] - 140 * zs * (1 - glide);
    const nb = { x: nx, y: pn[1], r: rn, id: 'NO', ...calm(rt, 9, { per: 1.4, a: .02 }) };
    nb.lid = Math.max(nb.lid, .35); nb.mouth = { kind: 'smile', k: .75, y: .52 }; nb.brows = { kind: 'flat', k: .5 };
    nb.look = dirTo([nx, pn[1] - rn], [pa[0], pa[1] - ra]); nb.rot += -.05 * Math.sin(Math.PI * seg(rt, .3, .8));   // the throw
    nb.ground = [(c2, r) => skis(c2, nx, pn[1], r)]; const _unused = [(c2, r) => { c2.save(); c2.lineWidth = .04 * r; c2.strokeStyle = '#1A1428'; c2.fillStyle = '#2F6FD6';
      for (const k of [-1, 1]) { c2.beginPath(); c2.moveTo(nx - 1.0 * r, pn[1] + k * .07 * r - .02 * r); c2.lineTo(nx + .95 * r, pn[1] + k * .07 * r - .02 * r); c2.quadraticCurveTo(nx + 1.15 * r, pn[1] + k * .07 * r - .05 * r, nx + 1.1 * r, pn[1] + k * .07 * r - .14 * r); c2.lineTo(nx + .95 * r, pn[1] + k * .07 * r + .03 * r); c2.lineTo(nx - 1.0 * r, pn[1] + k * .07 * r + .03 * r); c2.closePath(); c2.fill(); c2.stroke(); }
      c2.restore(); }];
    nb.props = [ART.horned(), L.scarf(rt < .35 ? 1 : 0, rt * 6)];
    flinch(nb, rt, top);
    // ski tracks behind Norway
    c.save(); c.strokeStyle = 'rgba(120,160,210,.55)'; c.lineWidth = 6 * zs; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(nx - rn, pn[1] + k * .07 * rn); c.lineTo(0, pn[1] + k * .07 * rn - 20 * zs); c.stroke(); } c.restore();
    L.ball(c, nb);
    // --- Australia: shivering, blue from the bottom up, teeth knocking, icicles
    const ab = { x: pa[0], y: pa[1], r: ra, id: 'AU', ...calm(rt, 21, { per: .5, a: .02 }) };
    const tr = L.tremor(rt, 21, .55); ab.dx = tr[0]; ab.dy = tr[1];
    ab.fear = ease.io(seg(rt, .2, 1.1)); ab.fearCol = '70,150,235'; ab.fearH = .75; ab.fearUp = true;
    ab.mouth = { kind: 'chatter', k: 1, y: .3, w: .8 }; ab.brows = { kind: 'up', k: 1 }; ab.eye = 1.15; ab.pupil = .3; ab.lid = 0;
    ab.look = rt > .4 && rt < 1.5 ? dirTo([pa[0], pa[1] - ra], scarfPos(fly)) : [-.3, .1];
    ab.fx = { shake: .7 };
    ab.ground = [(c2, r) => { c2.save(); c2.lineWidth = .03 * r; c2.strokeStyle = '#1A1428'; for (const k of [-1, 1]) { c2.fillStyle = '#2FB36B'; c2.beginPath(); c2.ellipse(pa[0] + k * .35 * r, pa[1] + .03 * r, .2 * r, .07 * r, 0, 0, 7); c2.fill(); c2.stroke(); } c2.restore(); }];
    ab.props = [ART.shorts(), L.icicles(seg(rt, .3, 1.3)), L.scarf(seg(rt, 1.15, 1.45), rt * 6)];
    flinch(ab, rt, top);
    L.ball(c, ab);
    function scarfPos(k) { const a = [nx + .3 * rn, pn[1] - 1.2 * rn], b = [pa[0], pa[1] - .7 * ra]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(Math.PI * k) * 260 * zs]; }
    if (fly > 0 && fly < 1) {   // the flying scarf: a wavy striped strip
      const [sx, sy] = scarfPos(ease.io(fly)); c.save(); c.translate(sx, sy); c.rotate(fly * 6); c.lineCap = 'round';
      for (const [col, w] of [['#1A1428', 34 * zs], ['#E2353B', 24 * zs]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-90 * zs, 0); c.bezierCurveTo(-30 * zs, -50 * zs, 30 * zs, 50 * zs, 90 * zs, 0); c.stroke(); }
      c.restore();
    }
    // --- the penguin: belly-slides left → right in front of them (0.7 → 1.9, 1.2 s), leaves frame right in the whip
    const pk = seg(rt, .7, 2.0);
    if (pk > 0) penguin(c, lerp(-150, 1250, ease.io(pk)) + (f.ph === 'whip' ? 0 : 0), lerp(pn[1], pa[1], .5) + 140 * zs, 95 * zs, rt);
  }

  return { DUR, P, pairAt, phase, camera, paint, shake, GAG, WHIP, SH1 };
})();