// d2/rig_probe_scenes.js — ball_rig_probe_1: the showcase of d2/ball_rig.js. One ball BRAZIL on map C (satellite, d2/sat_scenes.js), ≈6 s, no sound.
// Camera rhythm after the StateHuman reference (notes/refs/statehuman_distances_ref.mp4): close-up → fast pull-out to the map → drift → hit back
// into a close-up of the reaction. The end flows into frame 0 (same close-up, the switch to the angry shout).
// PROBE.draw(c, T) at 1080×1920 (PROBE.prepare(T) first: tiles).
window.PROBE = (() => {
  const { ease, cl, lerp } = ART, sin = Math.sin, cos = Math.cos, exp = Math.exp, TAU = Math.PI * 2;
  const seg = (T, a, b) => cl((T - a) / (b - a), 0, 1), eoc = x => 1 - (1 - x) ** 3;
  const { MERC: P, toS, prepareSat, drawSat } = SAT.api;
  const X = lon => P.x(lon), Y = lat => P.y(lat);

  // ================= timing (owner fix 19.12: wide only ≈.5 s; jump / landing / stomp in a MEDIUM shot; the emotions in CLOSE-UP) =================
  const END = 6.0;
  const T_OUT = [.6, .9], T_WIDE = [.9, 1.4], T_MED = [1.4, 1.6];     // pull-out (easeInOut .3 s) → the wide map .5 s → push into the medium shot
  const J1 = { t0: 1.45, crouch: .15, air: .45 };                     // jump A → B: crouch 1.45–1.60, air 1.60–2.05, splat 2.05
  const T_LAND = J1.t0 + J1.crouch + J1.air, T_C1 = [2.5, 2.65];       // pancake .17 + pop + bounces ≈ .25 → still ≈ 2.5; hit into the close-up
  const T_E = [2.65, 3.05, 3.45];                                     // surprise → smirk → fear, .4 s each
  const J2 = { t0: 3.85, crouch: .12, air: .23 };                     // stomp B → A (camera back to medium): crouch 3.85–3.97, air 3.97–4.20, slam 4.20
  const T_SLAM = J2.t0 + J2.crouch + J2.air, T_IN = [4.65, 4.95];     // camera hit into the laugh close-up (easeOutCubic .3 s)
  const T_HA = 5.35;                                                  // the laugh's second wave: a push +7 % (easeOutCubic .2 s), eased back by the loop
  const EMO = [{ t: -.06, emo: 'angry' }, { t: .6, emo: 'grumpy' }, { t: T_E[0], emo: 'surprise' }, { t: T_E[1], emo: 'smirk' }, { t: T_E[2], emo: 'fear' },
    { t: J2.t0, emo: 'grumpy' }, { t: T_IN[0], emo: 'laugh' }, { t: END - .06, emo: 'angry' }];

  // ================= geography (Mercator world units) =================
  const BR_C = [-54.4, -14.2];                               // the middle of Brazil's bbox
  const A = [-55.5, -13.0], B = [-45.5, -12.0];              // Mato Grosso → western Bahia (both inside Brazil)
  const SW = 940 / (X(-34.79) - X(-73.99));                  // wide: Brazil ≈ 940 px across
  const RW = 130 / SW;                                       // the ball radius in world units (r 130 px at the wide camera)
  const SC = 432 / RW, SM = 200 / RW;                        // close-up: r 432 (80 % of the width); medium: r 200 (37 %)
  const WIDE = { cx: X(BR_C[0]), cy: Y(BR_C[1]), s: SW, ox: 540, oy: 1000 };
  const closeAt = ll => ({ cx: X(ll[0]), cy: Y(ll[1]) - RW, s: SC, ox: 540, oy: 1000 });
  const CLOSE_A = closeAt(A), CLOSE_B = closeAt(B);

  // ================= the ball: path in world units (pancake .5 / .56, rubber bounces) =================
  const JA = { ...J1, from: [X(A[0]), Y(A[1])], to: [X(B[0]), Y(B[1])], h: 1.4 * RW, amp: .2, stretch: .15, land: .5, hold: .17, bounce: .3, r: RW };
  const JB = { ...J2, from: [X(B[0]), Y(B[1])], to: [X(A[0]), Y(A[1])], h: 1.5 * RW, amp: .22, stretch: .17, land: .56, hold: .19, bounce: .34, r: RW };
  const pathAt = T => T < JB.t0 ? RIG.jump(T, JA) : RIG.jump(T, JB);
  const px = T => pathAt(T).x, py = T => pathAt(T).y - pathAt(T).air;

  // ================= camera =================
  const lerpCam = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: exp(lerp(Math.log(a.s), Math.log(b.s), k)), ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k) });
  // the medium shot travels with the ball (eased, so the pancake stays well inside the frame)
  const medAt = (from, to, a, b, T) => { const k = ease.io(seg(T, a, b)); return { cx: lerp(X(from[0]), X(to[0]), k), cy: lerp(Y(from[1]), Y(to[1]), k) - RW, s: SM, ox: 540, oy: 1020 }; };
  function camAt(T) {
    let cam;
    const M1 = medAt(A, B, J1.t0 + J1.crouch, T_LAND + .1, T), M2 = medAt(B, A, J2.t0 + J2.crouch, T_SLAM + .08, T);
    if (T < T_OUT[0]) cam = { ...CLOSE_A };
    else if (T < T_WIDE[1]) cam = lerpCam(CLOSE_A, { ...WIDE, s: WIDE.s * (1 + .02 * seg(T, T_WIDE[0], T_WIDE[1])) }, ease.io(seg(T, T_OUT[0], T_OUT[1])));
    else if (T < T_C1[0]) cam = lerpCam({ ...WIDE, s: WIDE.s * 1.02 }, M1, eoc(seg(T, T_MED[0], T_MED[1])));
    else if (T < J2.t0) cam = lerpCam(M1, CLOSE_B, eoc(seg(T, T_C1[0], T_C1[1])));
    else if (T < T_IN[0]) cam = lerpCam(CLOSE_B, M2, ease.io(seg(T, J2.t0, J2.t0 + .2)));
    else {
      cam = lerpCam(M2, CLOSE_A, eoc(seg(T, T_IN[0], T_IN[1])));
      const kick = seg(T, T_IN[0], T_IN[1]); cam.s *= 1 + .03 * sin(Math.PI * kick);           // the hit lands a touch past and settles
      cam.s *= 1 + .07 * (eoc(seg(T, T_HA, T_HA + .2)) - ease.io(seg(T, T_HA + .3, END)));       // the second wave; back to frame 0's framing at the end
    }
    // the stomp: a short shake (≈ 0.2 s)
    const q = T - T_SLAM; if (q >= 0 && q < .22) { const d = exp(-q / .07); cam.ox += 18 * d * sin(q * 95); cam.oy += 14 * d * cos(q * 81); }
    // always alive (period = the clip → seamless loop); never below the wide scale
    const ph = TAU * T / END; cam.s *= 1.006 + .006 * sin(ph); cam.ox += 4 * sin(2 * ph); cam.oy += 3 * cos(ph);
    cam.z = cam.s / SW; return cam;
  }

  // ================= the Brazil ball =================
  // the flag on the ball (d2/pen_scenes.js FL.BR shape), shifted .2 r down (owner fix 19.12): the big face sits on the flag, the white band runs
  // under the eyes, not between them
  const FLAG_DY = .2;
  const flagBR = (c, r) => { c.fillStyle = '#1FA045'; c.fillRect(-r, -r, 2 * r, 2 * r); c.save(); c.translate(0, FLAG_DY * r);
    c.fillStyle = '#FEDF00'; c.beginPath(); c.moveTo(-.92 * r, 0); c.lineTo(0, -.62 * r); c.lineTo(.92 * r, 0); c.lineTo(0, .62 * r); c.closePath(); c.fill();
    c.fillStyle = '#1E3C96'; c.beginPath(); c.arc(0, 0, .36 * r, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = .07 * r; c.beginPath(); c.arc(-.05 * r, .55 * r, .62 * r, -2.05, -1.0); c.stroke(); c.restore(); };
  const BIGFACE = b => { b.eye = 1.4; b.mouthK = (b.mouthK ?? 1) * 1.3; b.faceOff = [0, -.04]; return b; };   // the face bigger, centred on the ball
  function ballAt(T, cam) {
    const p = pathAt(T), g = toS(cam, p.x, p.y), r = RW * cam.s, air = p.air * cam.s;
    const em = RIG.emote(T, EMO), id = RIG.idle(T, 3, { breath: 1.2, breathAmp: .01, noBlink: [[-1, .7], [END - .6, END + 1], [J1.t0, T_C1[1]], [J2.t0, T_IN[1]]] });
    let s = p.s + em.s + id.s, rot = 0, jx = 0;
    if (em.emo === 'laugh') { const u = em.u; s += .03 * sin(TAU * 7 * u) * (u < .15 ? u / .15 : 1); rot += .035 * sin(TAU * 5.5 * u); jx += .015 * r * sin(TAU * 9 * u); }
    if (em.emo === 'fear') { jx += .012 * r * sin(T * 120); }
    if (em.emo === 'angry') { jx += .008 * r * sin(T * 140); }
    rot += RIG.lean(px, T, RW);                                                                  // the peck on a stop
    const v = RIG.vol(s);
    const b = { id: 'BR', x: g[0] + jx, y: g[1], r, t: T, air, rot, sx: v.sx, sy: v.sy, flagDraw: flagBR, inside: [], over: [], props: [], shadow: 1 };
    BIGFACE(RIG.face(b, em.emo, em.u));
    // where it looks: the camera in the close-ups, the landing spot in the jumps; + small darts + the lag of the eyes behind the body
    let look = [0, 0];
    if (T > J1.t0 - .1 && T < T_LAND + .1) look = [.8, .15];
    else if (em.emo === 'smirk') look = [.55, -.05];
    else if (em.emo === 'fear') look = [-.45, -.3];
    else if (T > J2.t0 - .05 && T < T_SLAM + .2) look = [-.75, .25];
    const lg = RIG.lag(px, py, T, RW);
    b.look = [cl(look[0] + id.look[0] + lg[0], -1, 1), cl(look[1] + id.look[1] + lg[1], -1, 1)];
    if (!b.happy) b.lid = Math.max(b.lid || 0, id.lid);
    return { b, p, s, v };
  }
  // ================= draw =================
  let BRPATH = null;
  async function prepare(T) { await prepareSat(camAt(cl(T, 0, END - 1e-6))); }
  function draw(c, T) {
    T = cl(T, 0, END - 1e-6);
    const cam = camAt(T); if (window.TL) TL.cam(cam.z);
    c.setTransform(1, 0, 0, 1, 0, 0);
    drawSat(c, cam);
    SAT.api.outline(c, cam, BRPATH || (BRPATH = SAT.api.pathOf(TZGEO.countries['076'].r, P)), 2.4);   // map C: the hero country's thin white coast
    const { b } = ballAt(T, cam);
    RIG.draw(c, b);
    // vignette
    c.save(); c.translate(540, 960); c.scale(1, 1920 / 1080); const g = c.createRadialGradient(0, 0, 0, 0, 0, .75 * 1080); g.addColorStop(.55, 'rgba(0,0,5,0)'); g.addColorStop(1, 'rgba(0,0,5,.25)'); c.fillStyle = g; c.fillRect(-540, -540, 1080, 1080); c.restore();
    return { cam, b };
  }

  const f3 = v => +v.toFixed(3);
  const tlMeta = () => ({ end: END, cuts: [], scenes: [T_OUT[0], T_MED[0], T_LAND, T_E[0], T_E[1], T_E[2], J2.t0, T_IN[0], T_HA].map(f3), firstEvent: 0, music: 'none',   /* beats = real events: camera moves, the landing, emotion clicks */ title: { present: false, required: false }, speech: [],
    actions: [{ start: 0, end: J1.t0, name: 'angry_shout_then_fuming_breathing' }, { start: J1.t0, end: T_C1[0], name: 'jump_splat_bounce' },
      { start: T_E[0], end: J2.t0, name: 'three_emotion_clicks' }, { start: J2.t0, end: T_IN[0], name: 'stomp_splat_bounce' }, { start: T_IN[0], end: END, name: 'laugh_shake' }],
    effects: [{ start: f3(T_SLAM), end: f3(T_SLAM + .22), name: 'stomp_shake' }, { start: T_OUT[0], end: T_OUT[1], name: 'pull_out' }, { start: T_IN[0], end: T_IN[1], name: 'camera_hit' }, { start: T_HA, end: T_HA + .2, name: 'laugh_push' }],
    mustSee: [] });
  const tiles = () => { const s = new Set(); for (let i = 0; i <= Math.ceil(END * 60); i++) for (const v of SAT.visibleTiles(camAt(cl(i / 60, 0, END - 1e-6)))) s.add(`assets_big/satellite/tiles/${v.z}/${v.ty}/${v.tx}.jpg`); return [...s].sort(); };
  // the volume check over the whole clip at 60 fps (sx·sy of the ball)
  const volume = () => { let lo = 9, hi = 0, at = [0, 0]; for (let i = 0; i < END * 60; i++) { const T = i / 60, { v } = ballAt(T, camAt(T)), k = v.sx * v.sy; if (k < lo) { lo = k; at[0] = T; } if (k > hi) { hi = k; at[1] = T; } }
    let mn = 9, mx = 0; for (let i = 0; i < END * 60; i++) { const { s } = ballAt(i / 60, camAt(i / 60)); mn = Math.min(mn, s); mx = Math.max(mx, s); }
    return { min: +lo.toFixed(4), max: +hi.toFixed(4), squashMin: +mn.toFixed(3), stretchMax: +mx.toFixed(3) }; };
  return { flagBR, BIGFACE, prepare, draw, END, camAt, ballAt, tlMeta, tiles, volume, T_SLAM, J1, J2, T_IN, EMO };
})();
