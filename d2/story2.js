// d2/story2.js — the timeline of distances_2 in the NEW style (05.12): the bright cartoon map (d2/world.js) for the hook,
// close-ups and general plans; at each reveal the camera DIVES into the map and the live place-scene (d2/diomede.js,
// aruba.js, stpierre.js, antarctica.js) grows out of the map exactly where it lies (same geography, same Mercator frame).
// The dive: one continuous zoom to the scene's own map camera (scene.view), the target slides to the frame centre,
// a light zoom smear and cloud puffs flying past; from k .72 the scene fades in through a soft oval that widens to the whole
// frame — no dark frames anywhere (the flash at the reveal and the clouds only brighten).
// Cuts/hits on the music (tasks/distances_2_music/beats.json, 103.2 BPM). frame(c, T, ks) paints the whole frame.
window.STORY2 = (() => {
  const { ease, cl, seg, lerp } = ART, L = LIFE, K = KIT;
  const DUR = 18.61;   // draft3 (06.12): back to the v4 timing (owner: v5 19.9 s was sluggish)
  const mY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  const iYd = y => (2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180 / Math.PI;
  const camL = (a, b, k) => ({ c: [lerp(a.c[0], b.c[0], k), iYd(lerp(mY(a.c[1]), mY(b.c[1]), k))], z: lerp(a.z, b.z, k) });
  const fromU = (u, v) => ({ c: [u * 360 - 180, iYd((1 - 2 * v) * Math.PI)] });

  // s = cut in, rev = reveal cut (strong accent), e = next cut; DIVE = length of the dive before rev
  const P = [
    { s: 0, rev: 2.612, e: 4.644, A: 'US', B: 'RU', big: '~7 800 KM', small: '3.8 KM', place: 'DIOMEDE ISLANDS', capA: [-77.04, 38.9], capB: [37.62, 55.76],
      close: [{ c: [-104.5, 36.2], z: 3.28 }, { c: [-97.6, 37.0], z: 3.36 }], gen: [{ c: [-24, 54.5], z: 1.93 }, { c: [-25, 54], z: 1.98 }],
      ballA: [-98.5, 38.4], genA: [-100, 40], genB: [32, 60], rA: 124, rB: 112, scene: 'DIOMEDE', T0: 0, DIVE: .6, slam: 1.736 },
    { s: 4.644, rev: 6.647, e: 9.532, labelAt: .4, labelSide: -1, A: 'NL', B: 'VE', big: '~7 900 KM', small: '27 KM', place: 'ARUBA', capA: [4.9, 52.37], capB: [-66.9, 10.48],
      close: [{ c: [5.2, 52.0], z: 6.2 }, { c: [5.3, 52.1], z: 6.3 }], gen: [{ c: [-30, 33], z: 2.25 }, { c: [-31, 33], z: 2.3 }],
      ballA: [5.6, 52.2], genA: [5.5, 52.3], genB: [-66, 7.5], rA: 120, rB: 120, scene: 'ARUBA', T0: .5, DIVE: .5, slam: 1.2 },
    { s: 9.532, rev: 11.842, e: 14.147, A: 'FR', B: 'CA', big: '~5 600 KM', small: '19 KM', place: 'SAINT-PIERRE', capA: [2.35, 48.86], capB: [-75.7, 45.42],
      close: [{ c: [2.4, 46.6], z: 5.3 }, { c: [2.5, 46.7], z: 5.4 }], gen: [{ c: [-38, 47], z: 2.4 }, { c: [-37, 47.3], z: 2.45 }],
      ballA: [2.4, 46.8], genA: [2.5, 46.8], genB: [-90, 54], rA: 112, rB: 120, scene: 'STPIERRE', T0: 0, DIVE: .6, slam: 1.2 },
    { s: 14.147, rev: 16.451, e: DUR, A: 'NO', B: 'AU', big: '~16 000 KM', small: '0 KM', place: 'ANTARCTICA', capA: [10.75, 59.91], capB: [145.8, -36.2],
      close: [{ c: [10.5, 63.5], z: 4.3 }, { c: [11, 63.6], z: 4.4 }], gen: [{ c: [86, 46.5], z: 1.94 }, { c: [88.5, 45.5], z: 1.99 }],
      // map_test p.4: Australia's ball up on the north (Gulf of Carpentaria / Cape York) so the arrow end and head lie on
      // open Australia; the label nearer Norway's end; Norway's ball ≥ 40 px from the left edge with its horns (minAX)
      labelAt: .42, minAX: 205,
      ballA: [10.5, 63.2], genA: [12.5, 64.5], genB: [142, -12], rA: 120, rB: 112, scene: 'ANTARCTICA', T0: 0, DIVE: .5, slam: 1.553 },
  ];
  const S = p => window[p.scene];
  const pairAt = t => { const i = P.findIndex(p => t >= p.s && t < p.e); return i < 0 ? P.length - 1 : i; };
  const phase = (p, t) => {
    const u = t - p.s, dv = p.rev - p.s;
    if (u < .58) return { ph: 'close', k: u / .58, u };
    if (u < .90) return { ph: 'pull', k: (u - .58) / .32, u };
    if (u < dv - p.DIVE) return { ph: 'gen', k: (u - .90) / (dv - p.DIVE - .90), u };
    if (t < p.rev) return { ph: 'dive', k: (u - (dv - p.DIVE)) / p.DIVE, u };
    return { ph: 'react', k: (t - p.rev) / (p.e - p.rev), u, rt: t - p.rev };
  };

  // ---------- the dive camera ----------
  const target = p => p._tv || (p._tv = S(p).view(p.T0));   // the scene's frame at its first frame, as a map camera
  function diveCam(p, k) {
    const g = p.gen[1], tv = target(p), tu = WORLD.U(tv.c[0], tv.c[1]), gu = WORLD.U(g.c[0], g.c[1]), W0 = 512 * 2 ** g.z;
    let dx = tu[0] - gu[0]; dx -= Math.round(dx);
    const p0 = [540 + dx * W0, 960 + (tu[1] - gu[1]) * W0];
    const z = lerp(g.z, tv.z, ease.io(k)), W = 512 * 2 ** z, m = ease.io(cl(k / .7));
    const s = [lerp(p0[0], 540, m), lerp(p0[1], 960, m)];
    const cu = tu[0] - (s[0] - 540) / W, cv = tu[1] - (s[1] - 960) / W;
    return { ...fromU(cu, cv), z, Wd: W, tu, s, W1: 512 * 2 ** tv.z };   // (not «W»: WORLD.P would take it for a view)
  }
  function camera(t) {
    const i = pairAt(t), p = P[i], f = phase(p, t);
    if (f.ph === 'close') return camL(p.close[0], p.close[1], i === 0 ? ease.o(cl(f.u / .45)) : ease.io(f.k));
    if (f.ph === 'pull') return camL(p.close[1], p.gen[0], ease.o(f.k));
    if (f.ph === 'gen') return camL(p.gen[0], p.gen[1], ease.io(f.k));
    if (f.ph === 'dive') return diveCam(p, f.k);
    return target(p);
  }

  // ---------- helpers ----------
  const dirTo = K.dirTo, calm = K.calm, snapAt = K.snapAt;

  // ---------- the overlay of the map phases: ball A (close-up → general plan), ball B, the arrow + KM label ----------
  // draft2 p.2: on the dive the balls stay SOLID — they shrink and ride out with the map (no alpha); only the arrow fades
  const diveOut = f => f.ph === 'dive' ? ease.i(cl(f.k / .4)) : 0;
  function wide(c, f, p, i, M) {
    const u = f.u, k = f.ph === 'close' ? 0 : f.ph === 'pull' ? ease.o(f.k) : 1, dO = diveOut(f), sF = 1 - dO;
    const c0 = i === 0 ? [540, 1440] : M.P(p.ballA), r0 = i === 0 ? 350 : 150, g0 = M.P(p.genA);
    const pa = [lerp(c0[0], g0[0], k), lerp(c0[1], g0[1], k)];
    let ra = lerp(r0, p.rA, k);
    if (i > 0 || k > 0) { pa[0] = cl(pa[0], Math.max(ra + 15, p.minAX || 0), 940 - ra); pa[1] = Math.max(pa[1], 330 + 2 * ra); }   // never under the header
    if (dO > 0) { pa[0] = lerp(pa[0], g0[0], dO); pa[1] = lerp(pa[1], g0[1], dO); ra *= sF; }
    const slam = u - p.slam;
    if (f.ph !== 'close') {
      const a = M.P(p.capA), b = M.P(p.capB), aw = p.arw || [.95, 1.55], prog = ease.io(cl((u - aw[0]) / (aw[1] - aw[0])));   // draft2: fast (≤ 0.35 s), from the end of the pull
      c.save(); c.globalAlpha *= 1 - cl(f.ph === 'dive' ? f.k / .3 : 0);
      if (prog > 0) ART.arrow(c, a, b, prog, { label: p.big, labelK: cl(slam / .22), w: 13, labelAt: p.labelAt, labelSide: p.labelSide });
      c.restore();
      // ball B: calm, watches A; «hm?» when the number slams
      const pb0 = M.P(p.genB), pb = [cl(pb0[0], p.rB + 15, 940 - p.rB), Math.max(pb0[1], 330 + 2 * p.rB)];
      if (dO > 0) { pb[0] = lerp(pb[0], pb0[0], dO); pb[1] = lerp(pb[1], pb0[1], dO); }
      const b2 = { x: pb[0], y: pb[1], r: p.rB * sF, id: p.B, ...calm(u, 7 + i), look: dirTo([pb[0], pb[1] - p.rB], [pa[0], pa[1] - ra]) };
      const hop = slam > 0 && slam < .3 ? Math.sin(Math.PI * slam / .3) : 0; b2.air = hop * 22; b2.sy *= 1 + .06 * hop;
      if (slam > 0) {
        b2.brows = { L: { kind: 'raise', k: snapAt(u, p.slam, 0, 1.25, 1) }, R: { kind: 'flat', k: .6 } };
        b2.mouth = { kind: 'grumble', k: snapAt(u, p.slam, 0, 1.2, 1), y: .5 }; b2.eyeK = [1 + .15 * cl(slam / .1), .9];
      }
      b2.props = [];
      if (p.B === 'RU') b2.props.push(L.ushanka(.3 + .05 * Math.sin(u * 4)));
      if (p.B === 'VE') b2.props.push(L.glasses(1));
      if (p.B === 'AU') { b2.props.push(ART.shorts()); b2.brows = { kind: 'up', k: .7 }; b2.mouth = { kind: 'chatter', k: .7, y: .52 }; const tr = L.tremor(u, 41, .35); b2.dx = tr[0]; b2.dy = tr[1]; }
      if (p.B === 'CA') { b2.mouth = b2.mouth || { kind: 'smile', k: .5, y: .5 }; }
      if (b2.r > 1.5) L.ball(c, b2);
      // outfits (06.12): the joey hops beside Australia on the pair-4 plans — inland Queensland, on the ball's side of the
      // arrow (≥ 40 px from it), below the ball
      if (p.B === 'AU' && window.OUTFIT) { const j = M.P([147.6, -22.3]); { if (sF > .05) OUTFIT.joey(c, Math.min(j[0], 905), Math.max(j[1], pb[1] + 66), .86 * sF, u); } }   // outfits_fix: bigger (≈ 50 px body+ears)
    }
    // ball A
    const a = { x: pa[0], y: pa[1], r: ra, id: p.A, ...calm(u, 3 + i) };
    a.look = f.ph === 'close' ? [.6, -.1] : dirTo([pa[0], pa[1] - ra], M.P(p.genB));
    if (i === 0) {   // HOOK: the USA slams down on frame 0, bounces, lands again on the accent 0.43 and LAUGHS
      if (u < .43) { const q = u / .43; a.air = 4 * q * (1 - q) * .3 * ra; }
      const sq = (d, am) => d >= 0 && d < .28 ? Math.exp(-d * 11) * Math.cos(d * 26) * am : 0, s1 = sq(u, .2) + sq(u - .43, .1);
      a.sx = (1 + s1) * (u >= .43 ? a.sx : 1); a.sy = (1 - s1) * (u >= .43 ? a.sy : 1);
      if (u < 0) { a.air = -u * 6500; a.sx = .88 + .01 * Math.sin(u * 90); a.sy = 1.14; }   // the loop: falling in from above, stretched (lands on frame 0)
      const laugh = 1 - seg(u, .62, .9);
      a.rot = .3 * Math.sin(u * 2 * Math.PI * 1.7) * laugh + (1 - laugh) * a.rot;
      a.sy *= 1 + .05 * Math.sin(u * 2 * Math.PI * 7) * laugh;
      a.happy = laugh > .5 ? 1 : 0; a.look = laugh > .5 ? [0, -.2] : a.look;
      if (laugh > 0) a.mouth = { kind: 'laugh', k: (.9 + .2 * Math.sin(u * 2 * Math.PI * 7)) * (laugh > .5 ? 1 : laugh * 2), y: .4, w: 1.15 };
      if (laugh < 1) { a.mouth = laugh > .5 ? a.mouth : { kind: 'smirk', k: 1 - laugh, y: .5 }; a.brows = { kind: 'angry', k: .45 }; }
      a.props = [L.glasses(0)];
      ART.speedLines(c, pa[0], pa[1] - ra, ra, [-.72, -.69], 1 - cl(u / .16));
    } else if (i === 1) {   // the Netherlands on the same bike as in the Aruba scene, pedalling, ringing on the close-up
      const ring = f.ph === 'close' ? Math.max(0, Math.sin(u * 2 * Math.PI * 1.8)) : 0;
      if (ra > 1.5) ARUBA.rider(c, [pa[0] - .1 * ra, pa[1] + .55 * ra], ra, u, u * 260, ring, a.look);
      return;
    } else if (i === 2) { a.props = [L.beret(), L.underArm(1)]; a.mouth = { kind: 'smirk', k: .8, y: .5 }; a.brows = { kind: 'flat', k: .4 }; }
    else {   // Norway on skis, proud, the knitted scarf
      a.props = [ART.horned(), L.scarf(1, u * 6)]; a.mouth = { kind: 'smile', k: .7, y: .5 }; a.lid = Math.max(a.lid, .3);
      a.ground = [() => ANTARCTICA.skis(c, pa[0], pa[1], ra, u, 0)];
    }
    if (ra > 1.5) L.ball(c, a);
    if (i === 0) { ART.puffs(c, pa[0], pa[1], ra, cl(u / .45)); ART.puffs(c, pa[0], pa[1], ra * .6, cl((u - .43) / .4)); }
  }

  // where the heroes and the text are this frame (the same positions as wide()) → landmarks fade out there (map_v2)
  function avoid(f, p, i, M, a0 = 1) {
    const u = f.u, k = f.ph === 'close' ? 0 : f.ph === 'pull' ? ease.o(f.k) : 1, out = [];
    const c0 = i === 0 ? [540, 1440] : M.P(p.ballA), r0 = i === 0 ? 350 : 150, g0 = M.P(p.genA);
    const pa = [lerp(c0[0], g0[0], k), lerp(c0[1], g0[1], k)], ra = lerp(r0, p.rA, k);
    if (i > 0 || k > 0) { pa[0] = cl(pa[0], Math.max(ra + 15, p.minAX || 0), 940 - ra); pa[1] = Math.max(pa[1], 330 + 2 * ra); }
    out.push({ x: pa[0], y: pa[1] - ra * (i === 1 ? .7 : 1), r: ra * (i === 1 ? 1.55 : 1.3), a: a0 });
    if (f.ph !== 'close') {
      const pb0 = M.P(p.genB), pb = [cl(pb0[0], p.rB + 15, 940 - p.rB), Math.max(pb0[1], 330 + 2 * p.rB)];
      out.push({ x: pb[0], y: pb[1] - p.rB, r: p.rB * 1.3, a: a0 * (f.ph === 'pull' ? ease.o(f.k) : 1) });
      const a = M.P(p.capA), b = M.P(p.capB), arrA = a0 * (f.ph === 'pull' ? f.k : 1);
      out.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], hw: 26, a: arrA });
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), a2 = Math.abs(ang) > Math.PI / 2 ? ang + Math.PI : ang;
      const la = p.labelAt ?? .5, lo = 52 * (p.labelSide || 1), m = [a[0] + dx * la + Math.sin(a2) * lo, a[1] + dy * la - Math.cos(a2) * lo], L = Math.min(190, d / 2);
      out.push({ x0: m[0] - dx / d * L, y0: m[1] - dy / d * L, x1: m[0] + dx / d * L, y1: m[1] + dy / d * L, hw: 40, a: arrA });
    }
    void u; return out;
  }

  // cloud puffs flying past during the dive (screen space), from the target point outwards; q = 0..1.35 (continues
  // a little into the scene and melts away)
  function clouds(c, q, at) {
    const rnd = L.rnd;
    for (let j = 0; j < 16; j++) {
      const a = j * 2.39996 + .3, st = .18 + .45 * rnd(j * 3.1), v = (q - st) / .55; if (v <= 0 || v >= 1) continue;
      const d = 60 + 1500 * v * v, R = 90 + 520 * v, x = at[0] + Math.cos(a) * d, y = at[1] + Math.sin(a) * d * 1.3;
      const al = .3 * Math.sin(Math.PI * v) * (1 - cl((q - 1) / .35));
      if (al < .01) continue;
      const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(.55, `rgba(245,250,255,${al * .7})`); g.addColorStop(1, 'rgba(245,250,255,0)');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, R * 1.3, R, a, 0, 7); c.fill();
    }
  }

  // ---------- map_test seaLife (flag window.MAPF.seaLife): one sea event per close-up, open sea, away from the ball ----------
  const SEA_EV = [null,
    { kind: 'dolphin', ll: [3.0, 54.5], t0: .05, dur: .9, dir: -.35, L: 150 },   // NL close-up: the North Sea off Suffolk
    { kind: 'whale', ll: [-4.2, 46.2], t0: 0, dur: 1.0, L: 130 },                 // FR close-up: the Bay of Biscay
    { kind: 'dolphin', ll: [3.0, 61.6], t0: .05, dur: .9, dir: -.3, L: 140 }];   // NO close-up: the Norwegian Sea
  function seaEv(f, i) {
    const ev = (window.MAPF || {}).seaLife && SEA_EV[i]; if (!ev || (f.ph !== 'close' && f.ph !== 'pull')) return null;
    const k = (f.u - ev.t0) / ev.dur; return k > 0 && k < 1 ? { ...ev, k } : null;
  }

  // ---------- the loop (distances_2_finish p.5): the end flows into frame 0 through motion ----------
  // The Antarctica whip (camera rushing right) does not stop: after a short cross-fade inside the smear (LX) the camera is
  // already over the US close-up map, still rushing right and braking to exactly the pan speed frame 0 starts with
  // (close[0]→close[1], ease.o over .45 s ≈ 630 px/s), the smear dies with the speed; the USA ball falls in from above with
  // speed lines and lands on frame 0 (its impact squash is frame 0 itself). Not a copy of frame 0: every frame moves.
  const LOOP = .2, LX = .045, VW = 6000;
  const V1 = (() => { const a = P[0].close[0], b = P[0].close[1], W = 512 * 2 ** a.z; return (b.c[0] - a.c[0]) / 360 * W * 3 / .45; })();
  function loopIn(c, t, ks, f, p, sc) {
    const id = () => c.setTransform(ks, 0, 0, ks, 0, 0), s = DUR - t, q = P[0], a0 = q.close[0];
    const d = V1 * s + (VW - V1) * s * s / (2 * LOOP), vel = V1 + (VW - V1) * s / LOOP;   // px behind frame 0 (1080 units)
    const W = 512 * 2 ** a0.z, cam = { c: [a0.c[0] - d / W * 360, a0.c[1]], z: a0.z }, M = { P: ll => WORLD.P(ll, cam), zoom: cam.z };
    const f0 = { ph: 'close', k: 0, u: -s };
    const paintUS = x => { const ix = () => x.setTransform(ks, 0, 0, ks, 0, 0);
      ix(); WORLD.draw(x, cam, { pair: 1, revealed: false, T: -s, avoid: avoid(f0, q, 0, M) });
      ix(); wide(x, f0, q, 0, M); ix(); ART.vignette(x); };
    const xf = cl((t - (DUR - LOOP)) / LX);   // cross-fade from the Antarctica whip into the US map
    if (xf < 1) {
      scPaint(sc, p, c, p.T0 + f.rt, ks, { hud: false }); smearX(c, ks, 1);
      SC.setTransform(1, 0, 0, 1, 0, 0); paintUS(SC); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ease.io(xf); c.drawImage(SC.canvas, 0, 0); c.restore();
    } else paintUS(c);
    smearX(c, ks, cl((vel - V1) / (VW - V1)));
    id();
  }
  function smearX(c, ks, v) {   // horizontal speed smear (copies trailing to the right, as the Antarctica whip)
    if (v < .02) return;
    SN.setTransform(1, 0, 0, 1, 0, 0); SN.clearRect(0, 0, SN.canvas.width, SN.canvas.height); SN.drawImage(c.canvas, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = 1; j <= 5; j++) { c.globalAlpha = .22 * v; c.drawImage(SN.canvas, j * 36 * v * ks, 0); }
    c.restore();
  }

  // outfits.js: which scene is painting (the map adds the hand items the live scenes draw themselves)
  function scPaint(sc, p, ...a) { window.OUTFIT_SCENE = p.scene; try { sc.paint(...a); } finally { window.OUTFIT_SCENE = 'map'; } }
  // ---------- the whole frame ----------
  let SC = null, MK = null, SN = null;
  const LU = new OffscreenCanvas(27, 48).getContext('2d', { willReadFrequently: true });
  const off = (c) => { const w = c.canvas.width, h = c.canvas.height; const m = () => new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); if (!SC || SC.canvas.width !== w) { SC = m(); MK = m(); SN = m(); } };
  const shakeAt = rt => { if (rt < 0 || rt >= .3) return [0, 0]; const a = 30 * (1 - rt / .3); return [a * Math.sin(rt * 97), a * Math.cos(rt * 71)]; };
  const info = { hdr: null, place: 0 };
  function frame(c, t, ks) {
    off(c);
    if (window.TL) TL.cam(1);   // the map camera (any zoom) always fills the whole frame: no screen-space scale here
    const i = pairAt(t), p = P[i], f = phase(p, t), sc = S(p), T0 = p.T0;
    const id = () => c.setTransform(ks, 0, 0, ks, 0, 0);
    if (f.ph !== 'react') {
      const cam = camera(t);
      const M = { P: ll => WORLD.P(ll, cam), zoom: cam.z };
      id(); WORLD.draw(c, cam, { pair: i + 1, revealed: false, T: t, sea: seaEv(f, i),flagA: f.ph === 'dive' ? 1 - seg(f.k, .15, .4) : 1,
        avoid: avoid(f, p, i, M, f.ph === 'dive' ? 1 - cl(f.k / .35) : 1) });
      if (f.ph === 'dive') {
        const k = f.k, d = cam, at = d.s;
        // the light zoom smear around the target (copies of the map, scaled up, a little transparent — no darkening)
        const v = Math.sin(Math.PI * cl(k / .9));
        if (v > .05) { SN.setTransform(1, 0, 0, 1, 0, 0); SN.drawImage(c.canvas, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
          for (let j = 1; j <= 2; j++) { const s = 1 + .035 * j * v, ax = at[0] * ks, ay = at[1] * ks; c.globalAlpha = .13 * v; c.drawImage(SN.canvas, ax - ax * s, ay - ay * s, c.canvas.width * s, c.canvas.height * s); }   // lighter (finish p.4)
          c.restore(); }
        // the overlay leaves with the map
        if (k < .45) { id(); wide(c, f, p, i, M); }   // draft2: solid balls shrinking out with the map (wide/diveOut), no alpha
        id(); ART.vignette(c);
        // the scene grows out of the map: painted at its own (pre-reveal) time, scaled with the map, a soft oval widening
        if (k > .6) {
          const e = ease.io(seg(k, .6, 1)), fsc = d.Wd / d.W1;
          SC.setTransform(1, 0, 0, 1, 0, 0); scPaint(sc, p, SC, T0 - (1 - k) * p.DIVE, ks, { hud: false });
          MK.setTransform(1, 0, 0, 1, 0, 0); MK.globalCompositeOperation = 'source-over'; MK.clearRect(0, 0, MK.canvas.width, MK.canvas.height); MK.drawImage(SC.canvas, 0, 0);
          MK.globalCompositeOperation = 'destination-in'; MK.setTransform(ks, 0, 0, ks * 16 / 9, 0, 0);   // an oval of the frame's shape
          const inner = lerp(0, 1.7, e), outer = inner + .05;   // draft2: a crisp iris (no see-through scene balls)
          const g = MK.createRadialGradient(540, 540, inner * 540, 540, 540, outer * 540); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          MK.fillStyle = g; MK.fillRect(-2000, -2000, 5080, 5080); MK.globalCompositeOperation = 'source-over';
          const cu = WORLD.U(d.c[0], d.c[1]), cx = 540 + (d.tu[0] - cu[0]) * d.Wd, cy = 960 + (d.tu[1] - cu[1]) * d.Wd;
          c.save(); c.imageSmoothingQuality = 'high';
          c.setTransform(fsc, 0, 0, fsc, ks * (cx - 540 * fsc), ks * (cy - 960 * fsc));
          c.drawImage(MK.canvas, 0, 0); c.restore();
        }
        id(); clouds(c, k, at);
      } else {
        wide(c, f, p, i, M);
        id(); ART.vignette(c);
      }
      // (the «exposure floor» white veil of draft_v3 is gone — distances_2_finish p.4: the sea colour on the close zooms
      // carries the brightness instead, world.js)
    } else if (i === 3 && t > DUR - LOOP) {
      loopIn(c, t, ks, f, p, sc);
    } else {
      const rt = f.rt;
      scPaint(sc, p, c, T0 + rt, ks, { hud: false, shake: shakeAt(rt) });
      id();
      if (rt < .35) clouds(c, 1 + rt / p.DIVE * .55, [540, 960]);
      if (i === 3 && rt > ANTARCTICA.WHIP) {   // the whip after the penguin: a horizontal smear (the loop cut)
        const k = seg(rt, ANTARCTICA.WHIP, p.e - p.rev), v = Math.sin(Math.PI * Math.min(1, k * 1.2)) * .5 + .5 * k;
        SN.setTransform(1, 0, 0, 1, 0, 0); SN.drawImage(c.canvas, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
        for (let j = 1; j <= 5; j++) { c.globalAlpha = .22 * v; c.drawImage(SN.canvas, j * 18 * v * ks * 2, 0); }
        c.restore();
      }
    }
    // HUD: header (old number breaks and falls at the reveal), the place label pops, the flash
    id();
    const inLoop = i === 3 && t > DUR - LOOP + LX;
    const hdr = inLoop ? { A: P[0].A, B: P[0].B, num: P[0].big } : { A: p.A, B: p.B, num: p.big };
    let placeK = 0;
    if (f.rt !== undefined && !inLoop) { hdr.num = p.small; hdr.red = 1; hdr.pop = cl(f.rt / .35); hdr.old = p.big; hdr.fall = cl(f.rt / .6); placeK = ease.back(cl(f.rt / .25)); }
    ART.header(c, hdr);
    if (placeK > 0) { c.save(); c.translate(540, 268); c.scale(placeK, placeK); c.translate(-540, -268); ART.place(c, p.place); c.restore(); }
    if (f.rt !== undefined) ART.flash(c, .55 * (1 - cl(f.rt / .2)));
    info.hdr = hdr; info.place = placeK; info.i = i; info.ph = f.ph; info.k = f.k; info.rt = f.rt;
  }
  // the static part of timeline.json (d2/timeline.js → tools/stoplist_check.mjs): cuts = the reveal cut and the next pair's cut in;
  // actions = the general plan (balls + arrow + number) and the reaction scene; effects = the pull-out, the dive, the reveal
  // flash + shake, the first close-up push, the whip + loop
  function tlMeta() {
    const eff = [{ start: 0, end: .45, name: 'наезд крупного плана' }], act = [], cuts = [];
    P.forEach((p, i) => {
      if (i) cuts.push(p.s); cuts.push(p.rev);
      eff.push({ start: p.s + .58, end: p.s + .9, name: 'отъезд' }, { start: p.rev - p.DIVE, end: p.rev, name: 'нырок' }, { start: p.rev, end: p.rev + .35, name: 'вспышка + тряска разгадки' }, { start: p.rev, end: p.rev + .6, name: 'разлом цифры (старая падает)' });
      act.push({ start: p.rev, end: p.e, name: `${p.A}–${p.B}: реакция ${p.place}` });   // общий план со стрелкой — ПЛАН (коротко, FORMATS), не действие
    });
    const p3 = P[3]; eff.push({ start: p3.rev + (window.ANTARCTICA && ANTARCTICA.WHIP || 99), end: DUR, name: 'хлёст' }, { start: DUR - LOOP, end: DUR, name: 'петля' });
    return { end: DUR, cuts, firstEvent: .58, title: { present: false, required: false }, actions: act, effects: eff };
  }
  if (window.TL) TL.setMeta(tlMeta());
  return { DUR, P, pairAt, phase, camera, frame, info, target, tlMeta };
})();
