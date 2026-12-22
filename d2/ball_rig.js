// d2/ball_rig.js — «СКЕЛЕТ ШАРИКА» (ball_rig_probe_1, 19.12): a soft-body + emotion layer over FUF.ball (d2/fu_face.js). Pure functions of time T
// (no state between frames → any frame renders alone, the cloud can split the clip). Load after art.js, fu_face.js. window.RIG:
//   RIG.vol(s)                 → { sx, sy } with sx·sy = 1 (volume kept): s > 0 stretched up, s < 0 squashed (s = −.25 → 25 % lower, 33 % wider)
//   RIG.squash(u, j)           → s of an anticipation crouch: down to −j.amp (≈ .2) over j.dur (.12–.15 s), u = time since it began
//   RIG.land(u, o)             → { s, air } of a landing, a RUBBER ball (owner 19.12, not jelly): splat to a pancake −o.amp (.5 → height 50 %) in 2 frames,
//                                hold o.hold (.15–.2 s), pop back into the circle (stretch), 1–2 quick bounces (air in units of r) ≈ .25 s, then still
//   RIG.jump(T, J)             → { x, y, air, s, vx, vy, phase }: crouch → takeoff (stretch ≈ .15 along the motion) → arc → land (RIG.land)
//                                J = { t0, crouch: .14, air: .55, h, from: [x, y], to: [x, y], amp: .2, stretch: .15, land: .25 }  (x, y, h in any units)
//   RIG.click(u)               → s of an emotion switch: a 2–3-frame squash ≈ 10 % + a small overshoot (the face itself changes at once, no blend)
//   RIG.emote(T, list)         → { emo, u, s }: list = [{ t, emo }…] sorted; the face of the last switch ≤ T and the click of it
//   RIG.face(b, emo, u)        → writes the FUF face of an emotion into the ball object b (angry · surprise · smirk · laugh · fear, + grumpy = angry, closed)
//   RIG.idle(T, seed)          → { s (breath ±1 % of the height, 1.2 s — barely, no wobble), lid (blink every 2–4 s), look ([dx, dy] small eye darts) } — never frozen
//   RIG.follow(f, T, o)        → the value of a spring follower of f(t) at T (o: w rad/s, z damping, span s): eyes lag the body and catch up (≈ .1 s)
//   RIG.lag(fx, fy, T, r)      → [dx, dy] look offset (ball units) from the lag of eyes behind a moving body; RIG.lean(fx, T, r) → rot «peck» on a stop
//   RIG.draw(c, b)             → FUF.ball(c, b) + logs sx·sy into window.RIG_LOG (the volume check: 0.95–1.05)
// E10 (ball_emotions_sheet_1, 19.12 — the Gosudarst face language, EMOCII.md), the ball gets its own face (b.ownFace, FUF skips eyes/mouth):
//   RIG.emo10(b, emo, u, t)    → 10 emotions: shock · horror · boil · smirk · laugh · cry · eyespop · jaw · sly · sweat (+ calm for dialogue: b.look, b.browMood,
//                                b.talk 0..1); writes b.mouth / b.inside / b.over, returns body motion { s, rot, jx }; u = s since the switch (use RIG.click on it)
//   RIG.talk(env, tl)          → the talking mouth 0..1 from a loudness envelope {fps, v[]} (louder → wider, pause → shut), −1 = silent
//   RIG.splat(c, o)            → «ЛЕПЁШКА»: a ragged blot of the flag + flying drops, two bulging trembling eyes, shock bolts; o.gather → crawls back
//   RIG.unsplat(u)             → { s, air, rot } after the blot: pop into the ball, small hop, the head shakes it off
//   RIG.FLAG.BR/GB/FR, RIG.FLAGCOL, RIG.bolts(c, r, t, o) — flags on the ball, drop colours, the shock lightning
// Mouths: open only where the emotion needs it; open mouths are cut into runs ≤ 0.5 s (stop-list p.10: shout / laugh pulse with closed beats).
window.RIG = (() => {
  const { ease, cl, lerp } = ART, sin = Math.sin, cos = Math.cos, exp = Math.exp, TAU = Math.PI * 2;
  const seg = (T, a, b) => cl((T - a) / (b - a), 0, 1);
  const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- volume ----------
  const vol = s => { const sy = 1 + cl(s, -.6, .4); return { sx: 1 / sy, sy }; };   // −.6: the pancake (height 40 %)

  // ---------- squash / stretch curves (u = seconds since the event) ----------
  const squash = (u, j = {}) => { const amp = j.amp ?? .2, dur = j.dur ?? .14; return u < 0 ? 0 : -amp * ease.o(seg(u, 0, dur)); };
  function land(u, o = {}) {
    const amp = o.amp ?? .5, hit = o.hit ?? .033, hold = o.hold ?? .17, pop = o.pop ?? .05, h1 = o.bounce ?? .3;
    if (u < 0) return { s: 0, air: 0 };
    if (u < hit) return { s: -amp * ease.o(u / hit), air: 0 };                                      // splat: 2 frames
    if (u < hit + hold) return { s: -amp + .03 * amp * ease.io(seg(u, hit, hit + hold)), air: 0 };  // the pancake holds (barely relaxing)
    const v = u - hit - hold;                                                                       // pop + bounces (≈ .25 s), all in r units
    if (v < pop) return { s: lerp(-amp * .97, .16, ease.o(v / pop)), air: 0 };                      // snaps back into the circle, overshoots up
    const b1 = .15, b2 = .09, w = v - pop;
    if (w < b1) { const q = w / b1; return { s: .16 * (1 - q) ** 3 + .03 * (1 - q), air: h1 * 4 * q * (1 - q) }; }   // the stretch snaps back to round fast  // hop 1
    if (w < b1 + .03) return { s: -.12 * sin(Math.PI * (w - b1) / .03), air: 0 };                    // small contact squash (2 frames)
    if (w < b1 + .03 + b2) { const q = (w - b1 - .03) / b2; return { s: .03 * (1 - q), air: .3 * h1 * 4 * q * (1 - q) }; }   // hop 2 (small)
    const z = w - b1 - .03 - b2; return { s: z < .033 ? -.05 * sin(Math.PI * z / .033) : 0, air: 0 };   // last tap, then still
  }
  function click(u) {
    if (u < 0 || u > .22) return 0;
    if (u < .033) return -.1 * (u / .033);                                                       // 2 frames down
    if (u < .1) return lerp(-.1, .035, ease.io(seg(u, .033, .1)));                                // a little past rest
    return .035 * (1 - ease.io(seg(u, .1, .22)));
  }

  // ---------- jump ----------
  function jump(T, J) {
    const cr = J.crouch ?? .14, air = J.air ?? .55, t1 = J.t0 + cr, t2 = t1 + air, A = J.from, B = J.to, h = J.h;
    const st = J.stretch ?? .15, amp = J.amp ?? .2;
    if (T < J.t0) return { x: A[0], y: A[1], air: 0, s: 0, vx: 0, vy: 0, phase: 'rest' };
    if (T < t1) return { x: A[0], y: A[1], air: 0, s: squash(T - J.t0, { amp, dur: cr * .85 }), vx: 0, vy: 0, phase: 'crouch' };
    if (T < t2) {
      const u = (T - t1) / air, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u), a = 4 * h * u * (1 - u);
      const vx = (B[0] - A[0]) / air, vy = -4 * h * (1 - 2 * u) / air, sp = Math.hypot(vx, vy), vmax = Math.hypot(vx, 4 * h / air);
      // stretch along the motion: strongest leaving the ground and coming down, ~0 at the top; the crouch springs out fast (first 0.05 s)
      const out = 1 - ease.o(seg(T - t1, 0, .05));
      return { x, y, air: a, s: st * (sp / vmax) * (Math.abs(vy) / sp) - amp * out * .6, vx, vy, phase: 'air' };
    }
    const L = land(T - t2, { amp: J.land ?? .5, hold: J.hold ?? .17, bounce: J.bounce ?? .3 });
    return { x: B[0], y: B[1], air: L.air * (J.r ?? 0), s: L.s, vx: 0, vy: 0, phase: 'land', tLand: t2 };   // J.r: the radius in path units (bounce height)
  }

  // ---------- emotions (FUF face props) ----------
  const FACE = {
    angry:    u => ({ brow: 'angry', browK: 1.35, lid: .12, squint: .3, wide: 0, mouth: (u % .36) < .3 ? 'yellT' : 'pressP', mouthK: 1 + .12 * sin(u * 31) }),
    grumpy:   () => ({ brow: 'angry', browK: 1.2, lid: .2, squint: .35, wide: 0, mouth: 'pressP' }),
    surprise: () => ({ brow: 'up', browK: 1.3, lid: 0, squint: 0, wide: 1, dots: true, mouth: 'ohP', mouthK: 1.1 }),
    smirk:    () => ({ brow: 'sly', browL: 'up', browR: 'flat', browK: 1.1, lid: .38, squint: .45, wide: 0, mouth: 'smugP' }),
    laugh:    u => ({ brow: 'up', browK: .9, happy: 1, wide: 0, mouth: (u % .3) < .2 ? 'laughP' : 'smileT', mouthK: 1 + .1 * sin(u * 40) }),
    fear:     () => ({ brow: 'worried', browK: 1.4, lid: 0, squint: 0, wide: .85, dots: true, mouth: 'wavyP' }),
  };
  const FACEKEYS = ['brow', 'browL', 'browR', 'browK', 'lid', 'squint', 'wide', 'dots', 'happy', 'mouth', 'mouthK'];
  function face(b, emo, u = 0) { for (const k of FACEKEYS) delete b[k]; Object.assign(b, FACE[emo](u)); return b; }
  function emote(T, list) {
    let cur = list[0]; for (const e of list) if (e.t <= T) cur = e;
    const u = T - cur.t; return { emo: cur.emo, u, s: click(u) };
  }

  // ---------- idle: breath, blinks, eye darts ----------
  function idle(T, seed = 1, o = {}) {
    const per = o.breath ?? 1.2, s = (o.breathAmp ?? .01) * sin(TAU * T / per + seed);
    // blinks: one every 2–4 s (hashed schedule), 0.1 s each (closing 2 frames, open 3); o.noBlink = [[a, b]…] keeps windows clear (frame 0, the loop)
    let lid = 0, t = .8 + 1.2 * hash(seed);
    for (let i = 0; t < T + .2 && i < 40; i++) {
      const u = T - t; if (u >= 0 && u < .1 && !(o.noBlink || []).some(([a, b]) => t >= a && t <= b)) lid = u < .04 ? u / .04 : 1 - (u - .04) / .06;
      t += 2 + 2 * hash(seed * 7 + i);
    }
    // eye darts: the pupils hop to a new small offset every 0.9–1.8 s (3 frames), then hold
    let look = [0, 0], prev = [0, 0], tt = 0;
    for (let i = 0; i < 60; i++) {
      const nx = (hash(seed * 3 + i) - .5) * .5, ny = (hash(seed * 5 + i) - .5) * .3, nt = tt + .9 + .9 * hash(seed * 11 + i);
      if (T < nt) { const k = ease.o(seg(T, tt, tt + .05)); look = [lerp(prev[0], nx, k), lerp(prev[1], ny, k)]; break; }
      prev = [nx, ny]; tt = nt;
    }
    return { s, lid: cl(lid), look };
  }

  // ---------- inertia: a 2nd-order follower integrated over the last `span` seconds (deterministic, no frame state) ----------
  function follow(f, T, o = {}) {
    const w = o.w ?? 38, z = o.z ?? .5, span = o.span ?? .6, dt = 1 / 480;
    let y = f(T - span), v = (f(T - span + dt) - y) / dt;
    for (let t = T - span; t < T - 1e-9; t += dt) { const a = w * w * (f(t) - y) - 2 * z * w * v; v += a * dt; y += v * dt; }
    return y;
  }
  // eyes lag a moving body (the pupils stay behind, then catch up ≈ .1 s): offset in «look» units, r = the ball radius in the same units as fx/fy
  const lag = (fx, fy, T, r, k = 2.2) => [cl(k * (follow(fx, T) - fx(T)) / r, -.9, .9), cl(k * (follow(fy, T) - fy(T)) / r, -.9, .9)];
  // a sudden stop: the body «pecks» forward and springs back (underdamped follower of x)
  const lean = (fx, T, r, k = .9) => cl(k * (fx(T) - follow(fx, T, { w: 26, z: .32 })) / r, -.35, .35);

  // ================= E10: 10 emotions in the Gosudarst face language (ball_emotions_sheet_1, 19.12; EMOCII.md) =================
  // Own face (b.ownFace: FUF skips its eyes/mouth); drawn in the body transform (origin = the ball centre) → deforms with the body.
  // Eyes of their own shape per emotion, rays around the sockets, streaks under the eyes, face colour (b.inside), lightning of shock,
  // mouths with teeth + tongue; every line of the mouth thick with a light halo → reads on any flag.
  const INK = '#1A1024', HALO = 'rgba(255,252,238,.9)', CAV = '#3A0A16', TONG = '#E2566B';
  const LW = (c, r, k) => { c.lineWidth = k * r; c.lineCap = 'round'; c.lineJoin = 'round'; };
  const haloStroke = (c, r, path, k = .045) => { c.strokeStyle = HALO; LW(c, r, k + .05); c.beginPath(); path(); c.stroke(); c.strokeStyle = INK; LW(c, r, k); c.beginPath(); path(); c.stroke(); };
  const hz = (t, k = 0) => hash(Math.floor(t * 30) * 7.13 + k);   // changes every frame at 30 fps (tremble)
  const eyeE = (c, r, x, y, w, h, rot = 0) => { c.save(); c.translate(x * r, y * r); c.rotate(rot); c.beginPath(); c.ellipse(0, 0, w * r, h * r, 0, 0, TAU);
    c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; LW(c, r, .042); c.stroke(); c.restore(); };
  const dot = (c, r, x, y, k = .034) => { c.fillStyle = INK; c.beginPath(); c.arc(x * r, y * r, k * r, 0, TAU); c.fill(); };
  const line = (c, r, pts, k = .05, col = INK) => { c.strokeStyle = col; LW(c, r, k); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)); c.stroke(); };
  const curve = (c, r, x0, y0, cx, cy, x1, y1, k = .05) => { c.strokeStyle = INK; LW(c, r, k); c.beginPath(); c.moveTo(x0 * r, y0 * r); c.quadraticCurveTo(cx * r, cy * r, x1 * r, y1 * r); c.stroke(); };
  // brows: a = inner end height, o = outer end height (r units, relative to the eye centre ey); the left one mirrored
  const brows = (c, r, ey, inner, outer, k = .055, spread = .3) => { for (const s of [-1, 1]) curve(c, r, s * (spread - .14), ey + inner, s * spread, ey + Math.min(inner, outer) - .04, s * (spread + .16), ey + outer, k); };
  // rays round a socket (short dark wrinkles of strain / shock)
  const rays = (c, r, x, y, w, h, n = 7, a0 = -2.9, a1 = -.25, len = .09) => { c.strokeStyle = INK; LW(c, r, .026);
    for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)), ca = cos(a), sa = sin(a), x0 = x + ca * (w + .035), y0 = y + sa * (h + .035);
      c.beginPath(); c.moveTo(x0 * r, y0 * r); c.lineTo((x0 + ca * len) * r, (y0 + sa * len) * r); c.stroke(); } };
  // an open mouth: cavity + upper teeth (+ lower teeth) + tongue; x, y = top centre; w half-width, h depth (r units)
  function openMouth(c, r, x, y, w, h, o = {}) {
    const P = () => { c.moveTo((x - w) * r, y * r); c.quadraticCurveTo(x * r, (y - .05 * h / .3) * r, (x + w) * r, y * r); c.bezierCurveTo((x + w * 1.05) * r, (y + h * .9) * r, (x + w * .5) * r, (y + h) * r, x * r, (y + h) * r);
      c.bezierCurveTo((x - w * .5) * r, (y + h) * r, (x - w * 1.05) * r, (y + h * .9) * r, (x - w) * r, y * r); c.closePath(); };
    c.fillStyle = CAV; c.beginPath(); P(); c.fill();
    c.save(); c.beginPath(); P(); c.clip();
    c.fillStyle = TONG; c.beginPath(); c.ellipse(x * r, (y + h * .95) * r, w * .62 * r, h * .38 * r, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.fillRect((x - w * 1.1) * r, (y - .1) * r, w * 2.2 * r, (.1 + Math.min(.075, h * .22)) * r);
    if (o.low !== false && h > .14) c.fillRect((x - w * 1.1) * r, (y + h - Math.min(.06, h * .16)) * r, w * 2.2 * r, .2 * r);
    c.strokeStyle = 'rgba(26,16,36,.45)'; LW(c, r, .012); for (let i = 1; i < 6; i++) { const xx = x - w + 2 * w * i / 6; c.beginPath(); c.moveTo(xx * r, (y - .02) * r); c.lineTo(xx * r, (y + Math.min(.075, h * .22)) * r); c.stroke(); }
    c.restore();
    haloStroke(c, r, P, .042);
  }
  const gritMouth = (c, r, x, y, w, h, t = 0) => { const P = () => { c.roundRect((x - w) * r, (y - h / 2) * r, 2 * w * r, h * r, .05 * r); };
    c.fillStyle = '#fff'; c.beginPath(); P(); c.fill(); c.strokeStyle = 'rgba(26,16,36,.8)'; LW(c, r, .018);
    c.beginPath(); c.moveTo((x - w) * r, y * r); c.lineTo((x + w) * r, y * r); for (let i = 1; i < 6; i++) { const xx = x - w + 2 * w * i / 6; c.moveTo(xx * r, (y - h / 2) * r); c.lineTo(xx * r, (y + h / 2) * r); } c.stroke();
    haloStroke(c, r, P, .042); };
  // lightning of shock: ragged blue/violet bolts on both sides, new shape every frame
  function bolts(c, r, t, o = {}) {
    const X = o.x ?? 1.2, y0 = o.y0 ?? -.75, y1 = o.y1 ?? .7, cx = o.cx ?? 0, cy = o.cy ?? 0;
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
      const pts = [], n = 7, xb = cx + s * (X + j * .16), ya = cy + y0 + j * .2, yb = cy + y1 - j * .25;
      for (let i = 0; i <= n; i++) pts.push([xb + (i % 2 ? 1 : -1) * (.05 + .06 * hz(t, s * 31 + j * 7 + i)) , lerp(ya, yb, i / n)]);
      line(c, r, pts, .11, 'rgba(110,90,255,.28)'); line(c, r, pts, .045, j ? '#8A5CFF' : '#3D6BFF'); line(c, r, pts, .014, '#EAF0FF');
    }
  }
  const E10 = {
    shock: { mouth: u => (u > .04 && u < .5 ? 'scream' : 'gritC'), body: (u, t) => ({ jx: .012 * sin(t * 140) }),
      over: (c, r, b, u, t) => { const j = [(hz(t, 1) - .5) * .025, (hz(t, 2) - .5) * .025];
        for (const s of [-1, 1]) { eyeE(c, r, s * .3, -.15, .25, .29); rays(c, r, s * .3, -.15, .25, .29, 7, s < 0 ? -2.95 : -2.0, s < 0 ? -1.1 : -.2); dot(c, r, s * .3 + j[0], -.15 + j[1], .03); }
        brows(c, r, -.15, -.36, -.42);
        if (u > .04 && u < .5) openMouth(c, r, 0, .3, .3, .36); else gritMouth(c, r, 0, .4, .27, .14);
        bolts(c, r, t); } },
    horror: { mouth: u => (u > .04 && u < .5 ? 'scream' : 'wavyC'), body: (u, t) => ({ jx: .008 * sin(t * 120) }),
      inside: (c, r, b, u) => { const k = ease.o(seg(u, 0, .25)), g = c.createLinearGradient(0, -r, 0, (-.2 + .5 * k) * r); g.addColorStop(0, 'rgba(60,18,100,.92)'); g.addColorStop(1, 'rgba(60,18,100,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); },
      over: (c, r, b, u, t) => {
        for (const s of [-1, 1]) { c.save(); c.translate(s * .3 * r, -.14 * r); c.rotate(s * .07); c.beginPath(); c.roundRect(-.24 * r, -.085 * r, .48 * r, .17 * r, .07 * r); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; LW(c, r, .042); c.stroke(); c.restore();
          for (let i = 0; i < 4; i++) { const x = s * (.18 + .08 * i), L = .1 + .1 * hash(i * 3 + (s > 0 ? 9 : 0)); line(c, r, [[x, -.05], [x, -.05 + L * ease.o(seg(u, 0, .2))]], .022, 'rgba(26,16,36,.8)'); } }
        brows(c, r, -.14, -.25, -.16);
        if (u > .04 && u < .5) openMouth(c, r, 0, .3, .2, .34); else line(c, r, [[-.2, .42], [-.1, .39], [0, .43], [.1, .39], [.2, .42]], .045);
      } },
    boil: { mouth: () => 'gritC', body: (u, t) => ({ jx: .006 * sin(t * 160) * seg(u, .1, .3) }),
      inside: (c, r, b, u) => { const k = ease.o(seg(u, 0, .45)), top = r - 2.1 * r * k, g = c.createLinearGradient(0, top - .25 * r, 0, top + .1 * r);
        g.addColorStop(0, 'rgba(225,25,25,0)'); g.addColorStop(1, 'rgba(225,25,25,.72)'); c.fillStyle = g; c.fillRect(-r, top - .25 * r, 2 * r, .35 * r); c.fillStyle = 'rgba(225,25,25,.72)'; c.fillRect(-r, top + .1 * r, 2 * r, 2 * r); },
      over: (c, r, b, u, t) => {
        for (const s of [-1, 1]) { const ex = s * .3, ey = -.12; c.save(); c.beginPath(); c.moveTo((ex - s * .3) * r, (ey + .03) * r); c.lineTo((ex + s * .3) * r, (ey - .2) * r); c.lineTo((ex + s * .3) * r, (ey + .4) * r); c.lineTo((ex - s * .3) * r, (ey + .4) * r); c.closePath(); c.clip();
          eyeE(c, r, ex, ey, .2, .17); dot(c, r, ex - s * .05, ey + .06, .045); c.restore();
          line(c, r, [[ex - s * .25, ey + .05], [ex + s * .25, ey - .18]], .07); }
        gritMouth(c, r, 0, .4, .25, .13);
        // the vein on the forehead (pulses 4×/s)
        const p = 1 + .3 * Math.max(0, sin(TAU * 4 * u)); c.save(); c.translate(.42 * r, -.55 * r); c.scale(p, p);
        for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * Math.PI / 2); c.strokeStyle = '#C8102E'; LW(c, r, .05); c.beginPath(); c.moveTo(.03 * r, -.12 * r); c.quadraticCurveTo(.03 * r, -.03 * r, .12 * r, -.03 * r); c.stroke(); c.restore(); }
        c.restore();
        // steam from the top
        if (u > .12) for (let i = 0; i < 6; i++) { const ph = ((u - .12) * 1.8 + i / 6) % 1, x = (-.4 + .16 * i + .05 * sin(ph * 6 + i)) * r, y = (-1.02 - .6 * ph) * r;
          c.fillStyle = `rgba(245,245,250,${.75 * (1 - ph)})`; c.beginPath(); c.arc(x, y, (.06 + .11 * ph) * r, 0, TAU); c.fill(); }
      } },
    smirk: { mouth: () => 'smirkC', body: u => ({ rot: -.07 * ease.o(seg(u, 0, .15)) }),
      over: (c, r, b, u, t) => {
        for (const s of [-1, 1]) { const ex = s * .3, ey = -.1, lid = ey - .01; c.save(); c.beginPath(); c.rect((ex - .3) * r, lid * r, .6 * r, .4 * r); c.clip(); eyeE(c, r, ex, ey, .2, .16); dot(c, r, ex + .09, ey + .07, .045); c.restore();
          line(c, r, [[ex - .23, lid + .012 * s], [ex + .23, lid - .012 * s]], .07); }
        curve(c, r, -.38, -.33, -.3, -.42, -.16, -.36, .055); curve(c, r, .14, -.28, .3, -.3, .42, -.27, .055);
        haloStroke(c, r, () => { c.moveTo(-.22 * r, .45 * r); c.quadraticCurveTo(.05 * r, .47 * r, .22 * r, .33 * r); c.quadraticCurveTo(.27 * r, .3 * r, .29 * r, .26 * r); }, .05);
      } },
    laugh: { mouth: u => ((u % .3) < .22 ? 'laugh' : 'smileC'), body: (u, t) => ({ s: .03 * sin(TAU * 8 * u), jx: .012 * sin(TAU * 10 * u), rot: .035 * sin(TAU * 6 * u) }),
      over: (c, r, b, u, t) => {
        for (const s of [-1, 1]) { c.strokeStyle = INK; LW(c, r, .065); c.beginPath(); c.arc(s * .3 * r, -.05 * r, .15 * r, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
        brows(c, r, -.1, -.33, -.3);
        if ((u % .3) < .22) openMouth(c, r, 0, .24, .36, .34, { low: false }); else haloStroke(c, r, () => { c.moveTo(-.34 * r, .27 * r); c.quadraticCurveTo(0, .6 * r, .34 * r, .27 * r); c.closePath(); }, .05);
      } },
    cry: { mouth: () => 'cryW', body: (u, t) => ({ s: .025 * sin(TAU * 5 * u) }),
      over: (c, r, b, u, t) => {
        // tears: two fountains from the outer corners (drawn first, the eyes on top)
        if (u > .03) for (const s of [-1, 1]) for (let j = 0; j < 16; j++) { const a = ((u - .03) * 1.4 + j / 16) % .7; if (a > u - .03) continue;
          const x = s * (.44 + 1.5 * a), y = -.08 - 1.1 * a + 2.6 * a * a; c.fillStyle = '#8ADAFF'; c.strokeStyle = 'rgba(20,60,120,.7)'; LW(c, r, .012);
          c.beginPath(); c.arc(x * r, y * r, (.05 - .02 * a) * r, 0, TAU); c.fill(); c.stroke(); }
        for (const s of [-1, 1]) { c.strokeStyle = INK; LW(c, r, .065); c.beginPath(); c.arc(s * .3 * r, -.04 * r, .15 * r, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
          line(c, r, [[s * .44, -.07], [s * .48, .08]], .06, '#5CC4F5'); }
        brows(c, r, -.08, -.32, -.2);
        const w = .012 * sin(t * 90); haloStroke(c, r, () => { c.moveTo(-.24 * r, .5 * r); c.bezierCurveTo(-.12 * r, (.36 + w) * r, -.04 * r, (.42 - w) * r, 0, (.38 + w) * r); c.bezierCurveTo(.04 * r, (.42 + w) * r, .12 * r, (.36 - w) * r, .24 * r, .5 * r); }, .05);
      } },
    eyespop: { mouth: () => 'ohS', body: u => ({ s: u < .1 ? .08 * ease.o(u / .1) : .08 * exp(-(u - .1) / .08) }),
      over: (c, r, b, u, t) => {
        const k = u < .1 ? 1.06 * ease.o(u / .1) : u < .3 ? 1 + .06 * cos(TAU * (u - .1) / .1) * exp(-(u - .1) / .08) : u < .42 ? 1 - ease.i(seg(u, .3, .42)) : -.1 * sin(Math.PI * seg(u, .42, .52));
        for (const s of [-1, 1]) { const ex = s * (.3 + .06 * k), ey = -.12 - .45 * k, sc = 1 + .9 * Math.max(0, k);
          if (k > .06) { c.fillStyle = INK; c.beginPath(); c.ellipse(s * .3 * r, -.12 * r, .17 * r, .16 * r, 0, 0, TAU); c.fill(); line(c, r, [[s * .3, -.12], [ex, ey + .12 * sc]], .05, '#E0506E'); }
          eyeE(c, r, ex, ey, .19 * sc, .21 * sc); dot(c, r, ex, ey, .045 * sc); }
        brows(c, r, -.12 - .5 * Math.max(0, k), -.32 - .15 * Math.max(0, k), -.36 - .15 * Math.max(0, k));
        c.fillStyle = CAV; c.beginPath(); c.ellipse(0, .44 * r, .07 * r, .1 * r, 0, 0, TAU); c.fill(); haloStroke(c, r, () => c.ellipse(0, .44 * r, .07 * r, .1 * r, 0, 0, TAU), .04);
      } },
    jaw: { mouth: u => (jawD(u) > .05 ? 'o_big' : 'flatC'), body: u => ({ s: u > .46 && u < .56 ? -.07 * sin(Math.PI * seg(u, .46, .56)) : 0 }),
      over: (c, r, b, u, t) => {
        for (const s of [-1, 1]) { eyeE(c, r, s * .3, -.18, .22, .25); dot(c, r, s * .3, -.16, .035); }
        brows(c, r, -.18, -.4, -.45);
        const d = jawD(u);
        if (d > .02) { const y = .26, w = .24, h = .12 + d, P = () => { c.moveTo((-w) * r, y * r); c.lineTo(w * r, y * r); c.lineTo((w + .03) * r, (y + h) * r); c.quadraticCurveTo(0, (y + h + .12) * r, (-w - .03) * r, (y + h) * r); c.closePath(); };
          c.fillStyle = CAV; c.beginPath(); P(); c.fill(); c.save(); c.beginPath(); P(); c.clip();
          c.fillStyle = '#fff'; c.fillRect(-w * r, y * r, 2 * w * r, .07 * r); c.fillStyle = TONG; c.beginPath(); c.ellipse(0, (y + h + .02) * r, .2 * r, .09 * r, 0, 0, TAU); c.fill();
          c.fillStyle = '#fff'; c.fillRect(-(w + .05) * r, (y + h - .02) * r, 2 * (w + .05) * r, .2 * r); c.restore(); haloStroke(c, r, P, .045); }
        else line(c, r, [[-.18, .36], [.18, .36]], .05);
      } },
    sly: { mouth: () => 'slyC', body: u => ({ rot: .05 * ease.o(seg(u, 0, .15)) }),
      over: (c, r, b, u, t) => {
        for (const s of [-1, 1]) { const ex = s * .3, ey = -.12; const P = () => { c.moveTo((ex - .21) * r, ey * r); c.quadraticCurveTo(ex * r, (ey - .15) * r, (ex + .21) * r, ey * r); c.quadraticCurveTo(ex * r, (ey + .1) * r, (ex - .21) * r, ey * r); c.closePath(); };
          c.fillStyle = '#fff'; c.beginPath(); P(); c.fill(); c.save(); c.beginPath(); P(); c.clip(); dot(c, r, ex + .07, ey - .01, .05); c.restore(); c.strokeStyle = INK; LW(c, r, .05); c.beginPath(); P(); c.stroke(); }
        brows(c, r, -.12, -.17, -.25);
        // the star glint in the right eye
        const k = ease.o(seg(u, .08, .2)), g = (.09 + .02 * sin(TAU * 3 * u)) * k; if (g > .01) { c.save(); c.translate(.41 * r, -.17 * r); c.rotate(u * 2); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(255,240,150,.8)'; LW(c, r, .012);
          c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = (i % 2 ? .25 : 1) * g * r; c.lineTo(cos(a) * R, sin(a) * R); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
        haloStroke(c, r, () => { c.moveTo(-.16 * r, .42 * r); c.quadraticCurveTo(.05 * r, .5 * r, .2 * r, .36 * r); }, .05);
      } },
    sweat: { mouth: () => 'wavyC', body: (u, t) => ({ jx: .005 * sin(t * 100) }),
      inside: (c, r, b, u) => { const k = ease.o(seg(u, 0, .4)), g = c.createLinearGradient(0, -r, 0, (-.6 + .9 * k) * r); g.addColorStop(0, 'rgba(50,110,230,.85)'); g.addColorStop(1, 'rgba(50,110,230,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); },
      over: (c, r, b, u, t) => {
        for (const s of [-1, 1]) { eyeE(c, r, s * .3, -.14, .19, .22); dot(c, r, s * .3 - .08 + (hz(t, 3) - .5) * .02, -.12, .035); }
        brows(c, r, -.14, -.35, -.26);
        line(c, r, [[-.2, .42], [-.1, .38], [0, .42], [.1, .38], [.2, .42]], .045, HALO); line(c, r, [[-.2, .42], [-.1, .38], [0, .42], [.1, .38], [.2, .42]], .045);
        // the big drop sliding down the right side
        const k = ease.io(seg(u, .08, .6)), x = .8 - .06 * k, y = -.5 + .85 * k; if (u > .04) { c.save(); c.translate(x * r, y * r);
          c.beginPath(); c.moveTo(0, -.2 * r); c.quadraticCurveTo(.13 * r, -.02 * r, .11 * r, .05 * r); c.arc(0, .05 * r, .11 * r, 0, Math.PI); c.quadraticCurveTo(-.13 * r, -.02 * r, 0, -.2 * r);
          c.fillStyle = '#9EE0FF'; c.fill(); c.strokeStyle = INK; LW(c, r, .025); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-.04 * r, .02 * r, .025 * r, .05 * r, .3, 0, TAU); c.fill(); c.restore(); }
      } },
    // calm / listening / talking faces for the dialogue (not among the 10)
    calm: { mouth: () => 'calmC', body: () => ({}),
      over: (c, r, b, u, t) => { const L = b.look || [0, 0]; for (const s of [-1, 1]) { eyeE(c, r, s * .3, -.13, .18, .21); dot(c, r, s * .3 + .07 * L[0], -.12 + .06 * L[1], .065); }
        if (b.browMood === 'angry') brows(c, r, -.13, -.2, -.33); else if (b.browMood === 'smug') brows(c, r, -.13, -.3, -.3); else brows(c, r, -.13, -.33, -.3);
        const o = b.talk ?? -1;
        if (o > .12) openMouth(c, r, .06 * L[0], .3, .14 + .08 * o, .06 + .26 * o, { low: o > .5 });
        else haloStroke(c, r, () => { c.moveTo((-.15 + .06 * L[0]) * r, .4 * r); c.quadraticCurveTo(.06 * L[0] * r, (b.browMood === 'smug' ? .46 : .43) * r, (.15 + .06 * L[0]) * r, (b.browMood === 'smug' ? .35 : .4) * r); }, .05);
      } },
  };
  // jaw drop: falls to 1.25 r below the mouth in .12 s, bounces, hangs, slams shut at .42–.48
  function jawD(u) { if (u < 0) return 0; if (u < .12) return 1.25 * ease.i(u / .12); if (u < .42) return 1.25 - .12 * exp(-(u - .12) / .05) * Math.abs(sin(TAU * (u - .12) / .12)); return 1.25 * (1 - ease.i(seg(u, .42, .48))); }
  const EMO10 = ['shock', 'horror', 'boil', 'smirk', 'laugh', 'cry', 'eyespop', 'jaw', 'sly', 'sweat'];
  // RIG.emo10(b, emo, u, t) → writes the face into b (b.ownFace, b.mouth for the timeline, b.inside / b.over) and returns the body motion { s, rot, jx (r units) }
  function emo10(b, emo, u, t) {
    const E = E10[emo]; b.ownFace = true; b.mouth = E.mouth(u, t);
    b.inside = (b.inside || []).concat(E.inside ? [(c, r, bb) => E.inside(c, r, bb, u, t)] : []);
    b.over = (b.over || []).concat([(c, r, bb) => E.over(c, r, bb, u, t)]);
    const m = E.body ? E.body(u, t) : {}; return { s: m.s || 0, rot: m.rot || 0, jx: m.jx || 0 };
  }
  // the talking mouth: 0..1 open from a loudness envelope { fps, v[] } at the local time tl (louder → wider, pauses → shut), lightly smoothed
  function talk(env, tl) { if (!env || tl < 0) return -1; const i = tl * env.fps, n = env.v.length; if (i >= n) return -1;
    const at = k => env.v[cl(Math.floor(k), 0, n - 1)]; const v = .25 * at(i - 1) + .5 * at(i) + .25 * at(i + 1); return v < .12 ? 0 : cl((v - .12) / .7, 0, 1); }

  // ---------- LEPESHKA: the splat (EMOCII.md p.1) ----------
  // RIG.splat(c, o): o = { x, y (the ground point, px), r, u (s since the impact), flagDraw(c, r), cols: [flag colours for the drops], t, gather: [g0, g1] }
  // u 0–.06 the body flies apart into a flat ragged blot (NOT an ellipse) + drops; then only two bulging trembling eyes on top + shock bolts;
  // gather g0–g1: the drops crawl back, the blot pulls in and rises to an ellipse (1.25 r × .8 r) → the caller pops the ball (RIG.unsplat).
  function splat(c, o) {
    const { x, y, r, u, t } = o, [g0, g1] = o.gather, kg = ease.io(seg(u, g0, g1)), ks = ease.o(seg(u, 0, .06));
    const rx = lerp(lerp(r, 2.15 * r, ks), 1.25 * r, kg), ry = lerp(lerp(r, .42 * r, ks), .8 * r, kg), cy = y - ry, rough = (1 - kg) * ks;
    const R = a => 1 + rough * (.1 * sin(3 * a + 1.3) + .07 * sin(5 * a + 4.1) + .05 * sin(9 * a + .7) + .2 * Math.max(0, cos(7 * a + 2)) ** 8 + .26 * Math.max(0, cos(4 * a + .4)) ** 12);
    const P = () => { for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, k = R(a); i ? c.lineTo(x + cos(a) * rx * k, cy + sin(a) * ry * k) : c.moveTo(x + cos(a) * rx * k, cy + sin(a) * ry * k); } c.closePath(); };
    // drops: fly out .0–.14, lie, crawl back during the gather
    const drops = [];
    for (let i = 0; i < 14; i++) { const a = hash(i * 5.1) * TAU, d = 1.25 + 1.1 * hash(i * 2.3), sz = (.05 + .09 * hash(i * 7.7)) * r, f = ease.o(seg(u, 0, .14)) * (1 - kg);
      const hx = x + cos(a) * rx * lerp(.3, d, f), hy = cy + sin(a) * ry * lerp(.3, d * 1.1, f) - (u < .14 ? .9 * r * sin(Math.PI * u / .14) * hash(i * 3.3) : 0);
      if (f > .03) drops.push([hx, hy, sz * (1 - .5 * kg), o.cols[i % o.cols.length]]); }
    // shadow
    c.save(); c.fillStyle = 'rgba(5,0,15,.35)'; c.beginPath(); c.ellipse(x, y + .02 * r, rx * 1.05, ry * .35, 0, 0, TAU); c.fill(); c.restore();
    for (const [hx, hy, sz, col] of drops) { c.fillStyle = col; c.strokeStyle = INK; LW(c, r, .02); c.beginPath(); c.ellipse(hx, hy, sz * 1.3, sz, 0, 0, TAU); c.fill(); c.stroke(); }
    c.save(); c.beginPath(); P(); c.clip();
    c.translate(x, cy); c.scale(rx / r * 1.15, ry / r * 1.15); o.flagDraw(c, r); c.setTransform(c.getTransform());
    c.restore();
    c.save(); c.beginPath(); P(); c.clip(); const g = c.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(15,0,25,.4)'); c.fillStyle = g; c.fillRect(x - 3 * rx, cy - 2 * ry, 6 * rx, 4 * ry); c.restore();
    c.strokeStyle = INK; c.lineWidth = .04 * r; c.lineJoin = 'round'; c.beginPath(); P(); c.stroke();
    // the eyes: bulging, pupils = dots, trembling (from u .05 until the pop)
    if (u > .05) { const e = ease.o(seg(u, .05, .14)), ex = .4 * r * lerp(1.15, 1, kg), ey = cy - ry * .55 - .18 * r * e;
      if (o.eyes) o.eyes(c, { x, y: ey, r, e, kg, t });   // 19.12 (space_moon_jump_1): the caller draws the eyes (faces_lib picture) instead of these
      else for (const s of [-1, 1]) { const jx = (hz(t, s + 5) - .5) * .035 * r, jy = (hz(t, s + 9) - .5) * .035 * r;
        c.save(); c.translate(x + s * ex + jx, ey + jy); c.scale(e, e); c.beginPath(); c.ellipse(0, 0, .31 * r, .37 * r, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = .05 * r; c.stroke();
        c.fillStyle = INK; c.beginPath(); c.arc((hz(t, s + 11) - .5) * .07 * r, (hz(t, s + 13) - .5) * .07 * r, .04 * r, 0, TAU); c.fill(); c.restore(); }
      if (u > .1 && kg < .6) { c.save(); c.translate(x, ey); bolts(c, r, t, { x: 1.15, y0: -.5, y1: .45 }); c.restore(); } }
    return { cx: x, cy, rx, ry };
  }
  // after the splat: the pop into a ball (an ellipse of s −.2 → stretch +.22), a small hop, landing tap, then the head shakes it off
  function unsplat(u) { if (u < 0) return { s: -.2, air: 0, rot: 0 };
    const s = u < .05 ? lerp(-.2, .22, ease.o(u / .05)) : u < .25 ? .22 * (1 - seg(u, .05, .25)) ** 2 : u < .3 ? -.12 * sin(Math.PI * seg(u, .25, .3)) : 0;
    const air = u > .03 && u < .25 ? .45 * 4 * seg(u, .03, .25) * (1 - seg(u, .03, .25)) : 0;
    const rot = u > .3 ? .28 * sin(TAU * 5 * (u - .3)) * exp(-(u - .3) / .22) : 0; return { s, air, rot }; }

  // ---------- flags drawn on the ball (FUF flagDraw(c, r)): BR shifted .2 r down (the face sits above the globe), GB, FR ----------
  const FLAG = {
    BR: (c, r) => { c.fillStyle = '#1FA045'; c.fillRect(-1.5 * r, -1.5 * r, 3 * r, 3 * r); c.save(); c.translate(0, .2 * r);
      c.fillStyle = '#FEDF00'; c.beginPath(); c.moveTo(-.92 * r, 0); c.lineTo(0, -.62 * r); c.lineTo(.92 * r, 0); c.lineTo(0, .62 * r); c.closePath(); c.fill();
      c.fillStyle = '#1E3C96'; c.beginPath(); c.arc(0, 0, .36 * r, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = .07 * r; c.beginPath(); c.arc(-.05 * r, .55 * r, .62 * r, -2.05, -1.0); c.stroke(); c.restore(); },
    GB: (c, r) => { c.fillStyle = '#012169'; c.fillRect(-1.5 * r, -1.5 * r, 3 * r, 3 * r); const L = 1.6 * r;
      c.strokeStyle = '#fff'; c.lineWidth = .34 * r; c.beginPath(); c.moveTo(-L, -L * .62); c.lineTo(L, L * .62); c.moveTo(-L, L * .62); c.lineTo(L, -L * .62); c.stroke();
      c.strokeStyle = '#C8102E'; c.lineWidth = .11 * r; c.beginPath(); c.moveTo(-L, -L * .62 - .05 * r); c.lineTo(0, -.05 * r); c.moveTo(0, .05 * r); c.lineTo(L, L * .62 + .05 * r); c.moveTo(-L, L * .62 - .05 * r); c.lineTo(0, -.05 * r + .1 * r); c.moveTo(0, -.05 * r); c.lineTo(L, -L * .62 + .05 * r); c.stroke();
      c.fillStyle = '#fff'; c.fillRect(-L, -.22 * r, 2 * L, .44 * r); c.fillRect(-.22 * r, -L, .44 * r, 2 * L); c.fillStyle = '#C8102E'; c.fillRect(-L, -.13 * r, 2 * L, .26 * r); c.fillRect(-.13 * r, -L, .26 * r, 2 * L); },
    FR: (c, r) => { c.fillStyle = '#002395'; c.fillRect(-1.5 * r, -1.5 * r, 1.5 * r - .33 * r, 3 * r); c.fillStyle = '#fff'; c.fillRect(-.34 * r, -1.5 * r, .68 * r, 3 * r); c.fillStyle = '#ED2939'; c.fillRect(.33 * r, -1.5 * r, 1.2 * r, 3 * r); },
  };
  const FLAGCOL = { BR: ['#1FA045', '#FEDF00', '#1FA045', '#1E3C96'], GB: ['#012169', '#C8102E', '#fff'], FR: ['#002395', '#fff', '#ED2939'] };

  function draw(c, b) {
    if (window.RIG_LOG) window.RIG_LOG.push({ id: b.id, t: b.t, sx: +(b.sx || 1).toFixed(4), sy: +(b.sy || 1).toFixed(4), v: +((b.sx || 1) * (b.sy || 1)).toFixed(4) });
    FUF.ball(c, b);
  }
  return { vol, squash, land, click, jump, FACE, face, emote, idle, follow, lag, lean, draw, hash, E10, EMO10, emo10, talk, splat, unsplat, FLAG, FLAGCOL, bolts };
})();
