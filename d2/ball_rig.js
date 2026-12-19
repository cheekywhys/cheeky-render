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

  function draw(c, b) {
    if (window.RIG_LOG) window.RIG_LOG.push({ id: b.id, t: b.t, sx: +(b.sx || 1).toFixed(4), sy: +(b.sy || 1).toFixed(4), v: +((b.sx || 1) * (b.sy || 1)).toFixed(4) });
    FUF.ball(c, b);
  }
  return { vol, squash, land, click, jump, FACE, face, emote, idle, follow, lag, lean, draw, hash };
})();
