// d2/moon_scenes.js — space_moon_australia_1 «THE MOON vs AUSTRALIA» (STORYBOARD_space_moon_australia_1.md). Map C (satellite, d2/sat_scenes.js).
// Track: music_lib/FUNK MANDALA (Slowed) - Dj Samir.mp3 from 4.262 s: the bass drop 5.262 → video 1.000; beat 0.58592 s (102.4 BPM), bar = 4 beats,
// funk kicks at bar + 0 / 1.5 / 2.5 beats (music_lib/записи/funk_mandala_beats.json).
// HONEST SCALE (task): Moon diameter (world) = 3475 / 4000 × |Steep Point → Cape Byron| on the Mercator map; never changed after the landing.
// MOON.draw(c, T) draws at 1080×1920 (call MOON.prepare(T) first: satellite tiles).
window.MOON = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs;
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const eoc = x => 1 - (1 - x) ** 3;
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const qb = (a, m, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * m[1] + u * u * b[1]];
  const { MERC: P, toS, prepareSat, drawSat } = SAT.api;

  // ================= beat grid =================
  const BEAT = .58592, B0 = 1.0, gb = k => B0 + k * BEAT;
  const T_DROP = gb(0), T_BRAKE = gb(5) - .4, T_TOUCH = gb(5), R1 = gb(7), R2 = gb(8);
  const S2 = gb(4), S3 = gb(11), S4 = gb(18), END = gb(25);                 // scenes 0 | 3.344 | 7.445 | 11.547 | 15.648
  const ROLL_L = [S3, S3 + 1.355], STEP_E = gb(12) + 1.5 * BEAT, BACK_E = gb(12) + 2.5 * BEAT, ROLL_R = [BACK_E, BACK_E + 1.355], STEP_W = gb(17);
  const T_KICK = gb(20), WIND = [S4, S4 + .45], DASH = [S4 + .45, T_KICK], BOUNCE = [T_KICK, T_KICK + .55], HOP2 = [gb(22), gb(22) + .95], HOP1 = [gb(3) - .15, 3.5];   /* 19.12 draft: ≥ 0.8 s (stop-list p.4) */   // hops back to the centre 13.89–14.84

  // ================= geography (Mercator world units of map C) =================
  const X = lon => P.x(lon), Y = lat => P.y(lat), W = ll => [X(ll[0]), Y(ll[1])];
  const SP = [113.15, -26.15], CB = [153.64, -28.64];                       // Steep Point, Cape Byron (Geoscience Australia)
  const DIST = Math.hypot(X(CB[0]) - X(SP[0]), Y(CB[1]) - Y(SP[1]));
  const MD = 3475 / 4000 * DIST, MR = MD / 2;                               // the honest Moon (world units)
  const A0 = [133.4, -25.5];                                                  // the Moon lands here (centre of the mainland)
  const TAS = [146.55, -43.0];                                                // Tasmania
  const LON_L = -2.1, LON_R = 2.4;                                            // S3: left covers Perth, right uncovers the west
  const S0 = 540 / DIST;                                                      // zoom 1: Steep Point → Cape Byron = 540 px
  const HOOK = { z: 1, ox: 540, oy: 1330 }, LAND = { z: 1.6, ox: 540, oy: 1000 };
  const MOON_HOOK = [540, 640, 378];
  // the ball's spot after the escape (owner 19.12): on Tasmania, hanging into the sea below; its base 324 / 471 px right / down of the landed Moon's
  // centre at the landing camera (×1.6) — clear of the Moon-coast gaps and of the arrow ends
  const BALL = [X(A0[0]) + 324 / (S0 * LAND.z), Y(A0[1]) + 471 / (S0 * LAND.z)];                                          // screen x, y, r in the hook (≈ 70 % of the width)

  // ================= camera =================
  function camAt(T) {
    const k1 = sm(T, 1.15, 3.75), k4 = sm(T, T_KICK + .12, END);
    let z = lerp(HOOK.z, LAND.z, k1), ox = lerp(HOOK.ox, LAND.ox, k1), oy = lerp(HOOK.oy, LAND.oy, k1);
    // S3: steps to the opened gap (easeOutCubic 0.3 s) and back
    const step = (a, b) => eoc(seg(T, a, a + .3)) - eoc(seg(T, b, b + .3));
    const e = step(STEP_E, BACK_E), w = step(STEP_W, S4);
    ox += -170 * e + 60 * w;   // west: a short shift, else Australia's ball (right) leaves the frame z *= 1 + .07 * (e + w);
    // the landing push: +5 % in 0.15 s about the Moon and back in 0.45 s
    const q = T - T_TOUCH; let punch = 0; if (q >= 0 && q < .6) punch = q < .15 ? eoc(q / .15) : 1 - ease.io(seg(q, .15, .6));
    const qk = T - T_KICK; let kp = 0; if (qk >= 0 && qk < .5) kp = qk < .1 ? eoc(qk / .1) : 1 - ease.io(seg(qk, .1, .5));
    z *= 1 + .05 * punch + .04 * kp;
    // S4: back to the hook framing (up, after the Moon)
    z = lerp(z, HOOK.z, k4); ox = lerp(ox, HOOK.ox, k4); oy = lerp(oy, HOOK.oy, k4);
    // the kick: a short shake (0.25 s)
    if (qk >= 0 && qk < .25) { const d = exp(-qk / .08); ox += 18 * d * sin(qk * 97); oy += 13 * d * cos(qk * 83); }
    // the frame always moves a little (period = the clip, so the loop is seamless); never below 1.00
    const ph = TAU * T / END; z *= 1.006 + .006 * sin(ph); ox += 5 * sin(ph * 2); oy += 4 * cos(ph);
    const w0 = W(A0);
    return { cx: w0[0], cy: w0[1], s: S0 * z, ox, oy, z, punch, kp };
  }

  // ================= the Moon: ground point, lift h (1 = the hook, near the camera), surface angle =================
  const moonLon = T => A0[0] + LON_L * sm(T, ROLL_L[0], ROLL_L[1]) + (LON_R - LON_L) * sm(T, ROLL_R[0], ROLL_R[1]);
  function liftAt(T) {
    if (T < T_DROP) return 1;
    if (T < T_DROP + .35) return lerp(1, .62, eoc(seg(T, T_DROP, T_DROP + .35)));            // the dive on the drop
    if (T < T_BRAKE) return lerp(.62, .075, seg(T, T_DROP + .35, T_BRAKE) ** 1.5);              // falling, faster and faster
    if (T < T_TOUCH) return lerp(.075, 0, Math.sqrt(seg(T, T_BRAKE, T_TOUCH)) * .35 + seg(T, T_BRAKE, T_TOUCH) * .65);   // braking (slow motion)
    if (T < T_KICK) return 0;
    const u = (T - T_KICK) / (END + .3 - T_KICK); return 1 - (1 - u) ** 2.4;                   // kicked back up to the camera
  }
  const thK = (LON_R) / 360 * 65536 / MR;   // surface angle when kicked (rolled by +2.4° from A0)
  function angleAt(T) {
    if (T < T_TOUCH) return .55 * sin(PI * seg(T, T_DROP, T_TOUCH));
    if (T < T_KICK) return (moonLon(T) - A0[0]) / 360 * 65536 / MR;
    return lerp(thK, -TAU, ease.o(seg(T, T_KICK, END + .3) * 1.06));                            // one backward turn → 0 at the loop
  }
  function moonAt(T, cam) {
    const h = liftAt(T), lon = T >= T_KICK ? lerp(moonLon(T), A0[0], sm(T, T_KICK, END)) : moonLon(T);
    const g = toS(cam, X(lon), Y(A0[1])), rG = MR * cam.s;
    const sway = h * (10 * sin(T * 2.3)), bob = h * 8 * sin(T * 1.7 + 1);
    const hp = T >= T_KICK ? 1 - (1 - h) ** 2.2 : h;   // after the kick it clears the land fast (the ball must stay visible), then grows to the camera
    const x = lerp(g[0], MOON_HOOK[0], hp) + sway, y = lerp(g[1], MOON_HOOK[1], hp) + bob, r = lerp(rG, MOON_HOOK[2], h);
    return { x, y, r, h, g, rG, lon, ang: angleAt(T) };
  }

  // ================= the Moon's surface (built once): grey ball, the seas from the NASA photo mask, craters, Tycho with rays =================
  let SURF = null, MARIA = null;
  const loadMaria = () => MARIA || (MARIA = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(MARIA.img = im); im.onerror = () => rej(new Error('d2/assets/moon_maria.png missing')); im.src = 'assets/moon_maria.png'; }));
  // the real places (disc units, north up, from the NASA SVS frame): Tycho, Copernicus, Kepler, Aristarchus
  const NAMED = [{ x: .046, y: .70, r: .042, ray: 1, bright: 1 }, { x: -.295, y: -.148, r: .05, ray: .55, bright: .8 }, { x: -.69, y: -.31, r: .026, ray: .35, bright: .7 }, { x: -.74, y: -.38, r: .02, ray: 0, bright: .9 }];
  function surface() {
    if (SURF) return SURF;
    const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
    const R = S / 2; c.translate(R, R);
    // highlands: light grey with soft mottling
    c.fillStyle = '#CFCEC7'; c.fillRect(-R, -R, S, S);
    for (let i = 0; i < 90; i++) { const x = (hash(i * 3 + 1) * 2 - 1) * R, y = (hash(i * 3 + 2) * 2 - 1) * R, rr = (.04 + .12 * hash(i * 3 + 3)) * R, l = hash(i * 7 + 5) > .5;
      const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, l ? 'rgba(240,238,230,.35)' : 'rgba(150,148,140,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
    // seas: the mask coloured flat grey-brown + a darker rim + a little inner mottling
    const m = document.createElement('canvas'); m.width = m.height = S; const mc = m.getContext('2d');
    mc.drawImage(MARIA.img, 0, 0, S, S); mc.globalCompositeOperation = 'source-in';
    const sg = mc.createRadialGradient(S * .4, S * .4, 0, S / 2, S / 2, S * .6); sg.addColorStop(0, '#8E8B82'); sg.addColorStop(1, '#7A776F'); mc.fillStyle = sg; mc.fillRect(0, 0, S, S);
    // mask → luminance alpha: the png is grey, use it as alpha via a second pass
    const md = mc.getImageData(0, 0, S, S), src = document.createElement('canvas'); src.width = src.height = S; const sc = src.getContext('2d'); sc.drawImage(MARIA.img, 0, 0, S, S);
    const sd = sc.getImageData(0, 0, S, S).data; for (let i = 0; i < md.data.length; i += 4) md.data[i + 3] = sd[i]; mc.putImageData(md, 0, 0);
    c.save(); c.globalAlpha = .9; c.filter = 'blur(3px) brightness(.72)'; c.drawImage(m, -R, -R); c.filter = 'none'; c.globalAlpha = 1; c.drawImage(m, -R + 3, -R + 3, S - 6, S - 6); c.restore();
    for (let i = 0; i < 60; i++) { const x = (hash(i * 5 + 900) * 2 - 1) * R * .8, y = (hash(i * 5 + 901) * 2 - 1) * R * .7, rr = (.02 + .05 * hash(i * 5 + 902)) * R;
      c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(110,106,98,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); c.restore(); }
    // craters (owner 19.12): flat, like the NASA full Moon — no outline ring, no gloss: a floor a touch darker, a shadow crescent on the upper-left
    // inner wall and a light crescent on the lower-right one (light from the upper left); many small, few big; mostly on the light southern uplands
    const crater = (x, y, rr, a = 1) => { c.save(); c.globalAlpha = a;
      const sh = new Path2D(); sh.arc(x, y, rr, 0, TAU); sh.arc(x + .5 * rr, y + .5 * rr, rr * 1.05, 0, TAU, true);
      const cp = new Path2D(); cp.arc(x, y, rr, 0, TAU); c.clip(cp);   // both crescents stay inside the crater (evenodd would also fill outside)
      c.fillStyle = 'rgba(96,92,86,.42)'; c.fill(sh, 'evenodd');
      const li = new Path2D(); li.arc(x, y, rr, 0, TAU); li.arc(x - .14 * rr, y - .14 * rr, rr, 0, TAU, true);
      c.fillStyle = 'rgba(250,248,242,.4)'; c.fill(li, 'evenodd'); c.restore(); };
    const seaAt = (x, y) => { const px = cl(Math.round((x / R + 1) / 2 * (S - 1)), 0, S - 1), py = cl(Math.round((y / R + 1) / 2 * (S - 1)), 0, S - 1); return sd[(py * S + px) * 4] / 255; };
    let placed = 0;
    for (let i = 0; i < 2400 && placed < 330; i++) { const a = hash(i * 11 + 40) * TAU, d = Math.sqrt(hash(i * 11 + 41)) * .96, x = cos(a) * d * R, y = sin(a) * d * R;
      const keep = (seaAt(x, y) > .5 ? .12 : 1) * (y > 0 ? 1 : .55); if (hash(i * 11 + 43) > keep) continue;
      const big = hash(i * 11 + 42), rr = (big > .975 ? .026 + .014 * hash(i + 7) : big > .85 ? .01 + .01 * hash(i + 8) : .003 + .005 * hash(i + 9)) * R;
      crater(x, y, rr, .7 + .3 * (y > 0 ? 1 : .6)); placed++; }
    // named craters: bright, with rays (Tycho the brightest, rays all over the south)
    for (const n of NAMED) { const x = n.x * R, y = n.y * R, rr = n.r * R;
      if (n.ray) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + hash(k + n.x * 100) * .3, L = (.25 + .5 * hash(k * 3 + n.y * 50)) * R * n.ray;
        const g = c.createLinearGradient(x, y, x + cos(a) * L, y + sin(a) * L); g.addColorStop(0, `rgba(70,70,66,${.5 * n.bright})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.strokeStyle = g; c.lineWidth = (.008 + .01 * hash(k + 3)) * R; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * L, y + sin(a) * L); c.stroke(); } c.restore(); }
      const g = c.createRadialGradient(x, y, 0, x, y, rr * 2.4); g.addColorStop(0, `rgba(255,255,250,${.85 * n.bright})`); g.addColorStop(1, 'rgba(255,255,250,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr * 2.4, 0, TAU); c.fill();
      crater(x, y, rr, 1); c.fillStyle = `rgba(255,255,252,${.5 * n.bright})`; c.beginPath(); c.arc(x, y, rr * .35, 0, TAU); c.fill(); }
    return SURF = cv;
  }
  const moonFlag = ang => (c, r) => { c.save(); c.rotate(ang); c.drawImage(surface(), -r, -r, 2 * r, 2 * r); c.restore(); };

  // ================= faces =================
  const blink = (T, s) => { const u = (T + 1.1 + s * 1.37) % (2.6 + (s % 3) * .35); return u < .09 ? 1 : 0; };
  const angryTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.05 * r); g.addColorStop(0, `rgba(235,30,20,${.5 * k})`); g.addColorStop(1, 'rgba(235,30,20,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .95 * r); };
  const fearTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.1 * r); g.addColorStop(0, `rgba(80,50,120,${.7 * k})`); g.addColorStop(1, 'rgba(80,50,120,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .9 * r); };
  const shakeLines = (k, T) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .03 * r; c.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = sd > 0 ? -.5 + i * .3 : PI + .5 - i * .3, j = .02 * r * sin(T * 40 + i), r0 = 1.1 * r + j; c.beginPath(); c.moveTo(cos(a) * r0, sin(a) * r0); c.lineTo(cos(a) * (r0 + .16 * r), sin(a) * (r0 + .16 * r)); c.stroke(); } c.restore(); };
  const sweat = (k, T) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; const y = -.55 * r + ((T * .9) % 1) * .3 * r;
    c.fillStyle = '#BFE6FF'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(.72 * r, y - .12 * r); c.quadraticCurveTo(.82 * r, y + .02 * r, .72 * r, y + .06 * r); c.quadraticCurveTo(.62 * r, y + .02 * r, .72 * r, y - .12 * r); c.fill(); c.stroke(); c.restore(); };
  // sunglasses (ball units): lift 0 = on the eyes, 1 = pushed up on the forehead
  const shades = (lift, T) => (c, r) => { c.save(); c.translate(0, -.5 * r * lift); const k = 1 - .12 * lift; c.scale(k, k);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .05 * r;
    c.beginPath(); c.moveTo(-.55 * r, -.2 * r); c.lineTo(-.82 * r, -.27 * r); c.moveTo(.55 * r, -.2 * r); c.lineTo(.82 * r, -.27 * r); c.stroke();
    c.beginPath(); c.moveTo(-.07 * r, -.16 * r); c.quadraticCurveTo(0, -.22 * r, .07 * r, -.16 * r); c.stroke();
    for (const cx of [-.3, .3]) { c.fillStyle = '#141018'; c.beginPath(); c.roundRect((cx - .26) * r, -.33 * r, .52 * r, .35 * r, .12 * r); c.fill(); c.stroke();
      const sh = (T * .35 + cx) % 1; c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.moveTo((cx - .17) * r, -.27 * r); c.lineTo((cx - .04) * r, -.27 * r); c.lineTo((cx - .16) * r, -.07 * r); c.closePath(); c.fill();
      c.fillStyle = 'rgba(160,200,255,.18)'; c.fillRect((cx - .2 + .3 * sh) * r, -.3 * r, .05 * r, .28 * r); }
    c.restore(); };   /* 19.12: the shades are part of the ball, not an object over it */
  const lookAt = (b, px, py, cy) => { b.look = [cl((px - b.x) / (2.5 * b.r), -1, 1), cl((py - cy) / (2.5 * b.r), -1, 1)]; };

  // Moon face by time (mouths: smugP · smileT · ohP · wavyP · pressP · flatP · dizzyP; never the ball's at the same moment)
  function moonFace(T, b, M, A) {
    const cy = M.y; lookAt(b, A.x, A.cy, cy);
    const set = o => Object.assign(b, o);
    if (T < T_DROP) set({ brow: 'sly', lid: .35, mouth: 'smugP', wide: 0 });
    else if (T < T_TOUCH) { set({ brow: 'up', browK: .8, lid: .1, mouth: 'smileT', wide: .15 }); }
    else if (T < T_TOUCH + .47) { set({ brow: 'up', wide: 1, lid: 0, dots: true, mouth: 'ohP' }); b.jit = [4 * sin(T * 90), 3 * cos(T * 77)]; b.over.push(shakeLines(1, T)); b.inside.push(fearTop(.5)); }
    else if (T < R1) { set({ brow: 'worried', wide: .5, lid: 0, mouth: 'wavyP' }); b.jit = [2 * sin(T * 80), 0]; b.over.push(sweat(1, T)); }
    else if (T < S3) { set({ brow: 'worried', browK: 1.1, wide: .35, lid: .05, mouth: 'pressP' }); b.over.push(sweat(1, T));
      // reads the rulers: up on the first stamp, down on the second
      b.look = T < R2 ? [0, -1] : [.2 * sin(T * 3), 1]; }
    else if (T < STEP_E - .25) { set({ brow: 'angry', browK: 1.2, wide: 0, lid: .1, mouth: 'flatP' }); b.inside.push(angryTop(sm(T, S3, S3 + .2))); b.look = [-1, .1]; }
    else if (T < BACK_E) { set({ brow: 'worried', wide: .6, lid: 0, mouth: 'wavyP' }); b.look = [1, .2]; }
    else if (T < STEP_W - .25) { set({ brow: 'angry', browK: 1.3, wide: 0, lid: .1, mouth: 'flatP' }); b.inside.push(angryTop(1)); b.look = [1, .2]; b.jit = [2 * sin(T * 70), 0]; }
    else if (T < S4 + .3) { set({ brow: 'worried', wide: .6, lid: 0, mouth: 'wavyP' }); b.look = [-1, .2]; }
    else if (T < T_KICK - .45) { set({ brow: 'angry', browK: 1.1, wide: .1, lid: .1, mouth: 'flatP' }); b.inside.push(angryTop(.6)); }
    else if (T < T_KICK) { set({ brow: 'up', wide: 1, lid: 0, dots: true, mouth: 'ohP' }); b.over.push(shakeLines(.8, T)); }
    else if (T < T_KICK + .47) { set({ dizzy: 1, mouth: 'wavyP', brow: 'up' }); }   /* closed mouth: ohP right before → open ≤ 0.5 s (19.12) */
    else if (T < T_KICK + 1.4) { set({ brow: 'angry', browK: .9, wide: 0, lid: .25, mouth: 'flatP' }); b.look = [0, 1]; }
    else set({ brow: 'sly', lid: .35 * sm(T, T_KICK + 1.4, T_KICK + 1.7), mouth: 'smugP', wide: 0 });
    if (T < T_DROP || T > T_KICK + 1.4) b.lid = Math.max(b.lid || 0, blink(T, 2));
  }

  // ================= Australia's ball: lounging at A0 → hop to Tasmania → kicks the Moon → back to A0 =================
  const flagAU = (c, r) => ART.flag(c, 'AU', -1.22 * r, -r, 2.44 * r, 2 * r);
  const ballR = cam => 110 + 20 * cl((cam.z - 1) / .6);   // owner 19.12: r ≈ 110 in the hook, ≈ 130 at the landing
  function auAt(T, cam, M) {
    const R = ballR(cam), a0 = toS(cam, ...W(A0)), tas = toS(cam, BALL[0], BALL[1]);
    const o = { x: a0[0], y: a0[1], r: R, air: 0, rot: 0, sx: 1, sy: 1, lean: 0 };
    const br = .02 * sin(T * 2.7); o.sx -= br; o.sy += br;
    if (T < HOP1[0]) { o.lean = 1 - sm(T, gb(2), gb(2) + .25); }
    else if (T < HOP1[1]) { const u = seg(T, HOP1[0], HOP1[1]), e = ease.io(u), q = qb(a0, [tas[0] + 90, a0[1] + 30], tas, e);
      o.x = q[0]; o.y = q[1]; o.air = 55 * abs(sin(2 * PI * u)); o.rot = .5 * sin(PI * u); o.sy += .1 * abs(sin(2 * PI * u)); o.sx -= .07 * abs(sin(2 * PI * u)); }
    else if (T < T_TOUCH) { o.x = tas[0]; o.y = tas[1]; const l = pulse(T - HOP1[1], .03, .1); o.sx += .14 * l; o.sy -= .14 * l; }
    else if (T < S4) { o.x = tas[0]; o.y = tas[1]; const l = pulse(T - T_TOUCH, .03, .12); o.sx += .14 * l; o.sy -= .14 * l;
      o.air = 26 * abs(sin(PI * seg(T, STEP_E, STEP_E + .42))) + 18 * abs(sin(PI * seg(T, STEP_W, STEP_W + .4))); }   // two smug hops at the gaps
    else if (T < T_KICK) {
      const dir = (() => { const dx = tas[0] - M.x, dy = tas[1] - M.y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; })();
      const back = [tas[0] + dir[0] * 70, tas[1] + dir[1] * 40], hit = [M.x + dir[0] * (M.r + R * .85), M.y + dir[1] * (M.r + R * .85) + R];
      if (T < WIND[1]) { const e = ease.io(seg(T, WIND[0], WIND[1])); o.x = lerp(tas[0], back[0], e); o.y = lerp(tas[1], back[1], e); o.sx += .1 * e; o.sy -= .1 * e; o.rot = .25 * e; }
      else { const u = seg(T, DASH[0], DASH[1]), e = u * u; o.x = lerp(back[0], hit[0], e); o.y = lerp(back[1], hit[1], e); o.air = 30 * sin(PI * u); o.sx += .1 - .2 * u; o.sy -= .1 - .16 * u; o.rot = .25 - .7 * u; }
      o.dir = dir;
    } else {
      // after the kick: bounces back onto Tasmania; once the Moon is high, two hops back to the centre; lies back, shades down (= the hook)
      const mk = toS(cam, X(moonLon(T_KICK)), Y(A0[1])), rk = MR * cam.s, dd = Math.hypot(tas[0] - mk[0], tas[1] - mk[1]) || 1;
      const hit = [mk[0] + (tas[0] - mk[0]) / dd * (rk + R * .85), mk[1] + (tas[1] - mk[1]) / dd * (rk + R * .85) + R];
      if (T < BOUNCE[1]) { const u = seg(T, BOUNCE[0], BOUNCE[1]), q = qb(hit, [(hit[0] + tas[0]) / 2 + 40, Math.min(hit[1], tas[1]) - 150], tas, ease.o(u)); o.x = q[0]; o.y = q[1]; o.rot = 1.4 * sin(PI * u); }
      else if (T < HOP2[0]) { o.x = tas[0]; o.y = tas[1]; const l = pulse(T - BOUNCE[1], .03, .12); o.sx += .15 * l; o.sy -= .15 * l; }
      else { const mid = [lerp(tas[0], a0[0], .5), lerp(tas[1], a0[1], .5)], h1 = seg(T, HOP2[0], HOP2[0] + .45), h2 = seg(T, HOP2[0] + .5, HOP2[1]);
        const p1 = qb(tas, [(tas[0] + mid[0]) / 2, Math.min(tas[1], mid[1]) - 120], mid, ease.io(h1)), p2 = qb(mid, [(mid[0] + a0[0]) / 2, Math.min(mid[1], a0[1]) - 120], a0, ease.io(h2));
        const p = T < HOP2[0] + .5 ? p1 : p2; o.x = p[0]; o.y = p[1]; const sq = pulse(T - HOP2[0] - .45, .03, .1) + pulse(T - HOP2[1], .03, .12); o.sx += .14 * sq; o.sy -= .14 * sq;
        o.lean = sm(T, HOP2[1] + .05, HOP2[1] + .4); }
    }
    if (o.lean > 0) { o.rot += -.32 * o.lean; o.sx += .06 * o.lean; o.sy -= .07 * o.lean; o.x += 4 * sin(T * 1.3) * o.lean; }
    return o;
  }
  // mouths: sideTongueP · hmP · puffP · wheeP · tongueP · smugP · laughP
  function auFace(T, b, M) {
    lookAt(b, M.x, M.y, b.y - b.air - b.r);
    const set = o => Object.assign(b, o);
    let lift = 0;   // shades: 0 on the eyes, 1 on the forehead
    if (T < gb(2)) set({ brow: 'sly', lid: .3, mouth: 'sideTongueP' });
    else if (T < HOP1[0]) { lift = eoc(seg(T, gb(2), gb(2) + .2)); set({ brow: 'up', wide: .7 + .3 * pulse(T - gb(2), .03, .2), lid: 0, mouth: 'hmP' }); b.inside.push(fearTop(sm(T, gb(2) + .2, gb(2) + .4))); }
    else if (T < HOP1[0] + .45) { lift = 1; set({ brow: 'up', wide: .9, lid: 0, mouth: 'wheeP' }); b.inside.push(fearTop(.8)); b.over.push(sweat(1, T)); }
    else if (T < T_TOUCH - .12) { lift = 1; set({ brow: 'up', wide: .8, lid: 0, mouth: 'puffP' }); b.over.push(sweat(1, T)); }
    else if (T < T_TOUCH + .45) { lift = 1; set({ brow: 'up', wide: .4, lid: 0, mouth: 'hmP' }); }
    else if (T < T_TOUCH + .9) { lift = 1; set({ brow: 'sly', lid: .25, mouth: 'tongueP' }); }
    else if (T < S3) { lift = 1 - eoc(seg(T, T_TOUCH + .9, T_TOUCH + 1.2)); set({ brow: 'sly', lid: .3, mouth: 'sideTongueP' }); }
    else if (T < STEP_E) set({ brow: 'sly', lid: .3, mouth: 'smugP' });
    else if (T < STEP_E + .4) set({ brow: 'up', browK: .7, lid: .2, mouth: 'laughP' });
    else if (T < S4) set({ brow: 'sly', lid: .3, mouth: T > STEP_W && T < STEP_W + .4 ? 'laughP' : 'smugP' });
    else if (T < T_KICK) { lift = eoc(seg(T, S4, S4 + .2)); set({ brow: 'angry', browK: 1.2, wide: 0, lid: .1, mouth: 'puffP' }); }
    else if (T < T_KICK + .45) { lift = 1; set({ brow: 'up', wide: .4, lid: 0, mouth: 'wheeP' }); }
    else if (T < HOP2[1]) { lift = 1; set({ brow: 'up', browK: .7, wide: .2, lid: .1, mouth: 'smugP' }); }
    else { lift = 1 - eoc(seg(T, HOP2[1] + .2, HOP2[1] + .5)); set({ brow: 'sly', lid: .3, mouth: 'sideTongueP' }); }
    if (lift > .99 || T < gb(2)) b.lid = Math.max(b.lid || 0, blink(T, 4));
    b.over.push(shades(lift, T));
  }

  // ================= space at the top (world-attached band north of Australia) + stars =================
  const STARS = Array.from({ length: 320 }, (_, i) => ({ lon: 95 + 75 * hash(i * 7 + 1), lat: -12 + 52 * hash(i * 7 + 2), r: .8 + 2.2 * hash(i * 7 + 3) ** 3, ph: hash(i * 7 + 4) * TAU, f: 1.5 + 3 * hash(i * 7 + 5) }));
  function space(c, cam, T) {
    const y0 = toS(cam, 0, Y(-11.5))[1], y1 = toS(cam, 0, Y(-1))[1];
    const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, 'rgba(4,7,22,1)'); g.addColorStop(.55, 'rgba(6,10,30,.82)'); g.addColorStop(1, 'rgba(8,14,40,0)');
    c.fillStyle = 'rgba(4,7,22,1)'; if (y1 > 0) c.fillRect(0, 0, 1080, y1); c.fillStyle = g; c.fillRect(0, y1, 1080, y0 - y1);
    // faint nebula glow
    const ng = c.createRadialGradient(260, y1 - 380, 0, 260, y1 - 380, 520); ng.addColorStop(0, 'rgba(70,60,150,.22)'); ng.addColorStop(1, 'rgba(70,60,150,0)'); c.fillStyle = ng; c.fillRect(0, 0, 1080, Math.max(0, y1));
    for (const s of STARS) { const [x, y] = toS(cam, X(s.lon), Y(s.lat)); if (x < -5 || x > 1085 || y < -5 || y > y0) continue;
      const a = cl((y0 - y) / Math.max(1, y0 - y1)) * (.55 + .45 * sin(T * s.f + s.ph)); if (a <= .02) continue;
      c.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; c.beginPath(); c.arc(x, y, s.r, 0, TAU); c.fill();
      if (s.r > 2.2) { c.strokeStyle = `rgba(255,255,255,${(a * .5).toFixed(3)})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 3 * s.r, y); c.lineTo(x + 3 * s.r, y); c.moveTo(x, y - 3 * s.r); c.lineTo(x, y + 3 * s.r); c.stroke(); } }
  }

  // ================= rulers: «3,475 km» over the Moon (its diameter), «~4,000 km» Steep Point → Cape Byron (on the ground) =================
  const TW = document.createElement('canvas');
  const textW = (s, size) => { const c = TW.getContext('2d'); c.font = `900 ${size}px "Arial Black", Arial, sans-serif`; return c.measureText(s).width; };
  function arrowLine(c, x0, x1, y, a) {
    c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, w] of [[INK, 13], ['#FFFFFF', 6]]) { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w;
      c.beginPath(); c.moveTo(x0 + 8, y); c.lineTo(x1 - 8, y); c.stroke();
      for (const [x, d] of [[x0, 1], [x1, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * 30, y - 15); c.lineTo(x + d * 30, y + 15); c.closePath(); c.lineWidth = w - 2; c.stroke(); c.fill();
        c.beginPath(); c.moveTo(x, y - 24); c.lineTo(x, y + 24); c.lineWidth = w; c.stroke(); } }
    c.restore();
  }
  const dashed = (c, x, ya, yb, a) => { c.save(); c.globalAlpha *= a * .9; c.setLineDash([12, 9]); c.lineCap = 'round'; for (const [col, w] of [[INK, 7], ['#FFFFFF', 3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, ya); c.lineTo(x, yb); c.stroke(); } c.restore(); };
  function stampLabel(c, s, x, y, T0, T, size = 58, a = 1) {
    const k = seg(T, T0, T0 + .14), bump = .07 * sin(PI * seg(T, T0 + .14, T0 + .3)), sc = lerp(1.55, 1, eoc(k)) + bump, al = Math.min(1, k * 3) * a;
    if (al <= .01) return; c.save(); c.globalAlpha *= al;
    const w = textW(s, size) * sc / 2 + 18; c.fillStyle = 'rgba(8,12,30,.55)'; c.beginPath(); c.roundRect(x - w, y - size * .62 * sc, 2 * w, size * 1.24 * sc, 18); c.fill();
    ART.txt(c, s, x, y, { size, stroke: size * .19, scale: sc, rot: -.05 * (1 - eoc(k)) }); c.restore();
  }
  function rulers(c, cam, M, T) {
    if (T < R1 || T >= S3) return;
    const fade = 1 - seg(T, S3 - .25, S3);
    // the Moon's diameter: over the Moon
    { const k = eoc(seg(T, R1, R1 + .14)), x0 = M.x - M.r, x1 = M.x + M.r, y = M.y - M.r - 52;
      dashed(c, x0, y, M.y, fade * k); dashed(c, x1, y, M.y, fade * k);
      const xm = (x0 + x1) / 2, h = (x1 - x0) / 2 * k; arrowLine(c, xm - h, xm + h, y, fade);
      stampLabel(c, '3,475 km', xm, y - 50, R1, T, 58, fade); if (window.TL && k > .9) TL.box(c, 'ruler_moon', x0, y - 14, x1, y + 24); }   /* the arrow only: the label is its overlay */
    // Australia: Steep Point → Cape Byron, a dimension line under the Moon
    { const k = eoc(seg(T, R2, R2 + .14)), sp = toS(cam, ...W(SP)), cb = toS(cam, ...W(CB)), y = M.y + M.r + 112 * cam.s / (S0 * LAND.z);
      for (const p of [sp, cb]) { dashed(c, p[0], p[1], y, fade * k); c.save(); c.globalAlpha *= fade * k; c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(p[0], p[1], 11, 0, TAU); c.fill(); c.stroke(); c.restore(); }
      const xm = (sp[0] + cb[0]) / 2, h = (cb[0] - sp[0]) / 2 * k; arrowLine(c, xm - h, xm + h, y, fade);
      stampLabel(c, '~4,000 km', sp[0] + .38 * (cb[0] - sp[0]), y - 50, R2, T, 58, fade);   /* owner 19.12: left of the middle, clear of the ball */ if (window.TL && k > .9) TL.box(c, 'ruler_au', sp[0], y - 14, cb[0], y + 24); }
  }

  // ================= title =================
  function title(c) {
    ART.txt(c, 'THE MOON vs', 540, 138, { size: 74, stroke: 15 });   /* 19.12: out of the 5 % top margin */
    const w = textW('AUSTRALIA', 74), x = 540 - 44; ART.txt(c, 'AUSTRALIA', x, 230, { size: 74, stroke: 15 });
    mindBlown(c, x + w / 2 + 56, 232, 36, T0);
    if (window.TL) TL.overlay(c, 'emoji', x + w / 2 + 14, 170, x + w / 2 + 100, 272);
  }
  // 🤯 drawn by hand (the cloud has no emoji font, and Segoe's file may not go to the public repo): a yellow face, eyes wide, mouth open,
  // the top of the head blown off into a puff of smoke with a little burst
  let T0 = 0;
  function mindBlown(c, cx, cy, r, T) {
    c.save(); c.translate(cx, cy); c.lineJoin = 'round'; c.lineCap = 'round';
    // smoke puffs + burst above the head
    const k = 1 + .05 * sin(T * 6);
    c.fillStyle = '#FF8A1E'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath();
    for (let i = 0; i < 14; i++) { const a = PI + i / 13 * PI, rr = (i % 2 ? .55 : .95) * r * k; c.lineTo(cos(a) * rr * 1.1, -.25 * r + sin(a) * rr); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#C9C6CF'; for (const [px, py, pr] of [[-.55, -1.1, .32], [0, -1.28, .38], [.55, -1.08, .3]]) { c.beginPath(); c.arc(px * r, py * r * k, pr * r, 0, TAU); c.fill(); c.stroke(); }
    // the face (cut flat on top, where the head «blew off»)
    const face = new Path2D(); face.arc(0, 0, r, -.18 * PI, PI * 1.18); face.closePath();
    const g = c.createRadialGradient(-.3 * r, -.2 * r, .1 * r, 0, 0, r); g.addColorStop(0, '#FFE36A'); g.addColorStop(1, '#F5B41E');
    c.fillStyle = g; c.fill(face); c.lineWidth = 5; c.stroke(face);
    c.fillStyle = '#E9592C'; c.beginPath(); c.ellipse(0, -.58 * r, .7 * r, .14 * r, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
    // eyes wide + open mouth
    for (const s of [-1, 1]) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(s * .36 * r, -.08 * r, .2 * r, .24 * r, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(s * .36 * r, -.06 * r, .08 * r, 0, TAU); c.fill(); }
    c.fillStyle = '#5A1A22'; c.beginPath(); c.ellipse(0, .5 * r, .2 * r, .25 * r, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
    c.restore();
  }

  // ================= glitch flash on the touch (≤ 0.08 s) =================
  let GL = null;
  function glitch(c, u) {
    const Wc = c.canvas.width, H = c.canvas.height; if (!GL || GL.width !== Wc) { GL = document.createElement('canvas'); GL.width = Wc; GL.height = H; } const g = GL.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Wc, H); g.drawImage(c.canvas, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const a = 1 - u;
    for (let i = 0; i < 9; i++) { const y0 = Math.floor(hash(i * 7 + 3 + Math.floor(u * 4)) * H), h = Math.floor((.02 + .05 * hash(i * 3 + 1)) * H), off = (hash(i * 11 + 5 + Math.floor(u * 4)) - .5) * .09 * Wc * a; c.drawImage(GL, 0, y0, Wc, h, off, y0, Wc, h); }
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .35 * a; c.drawImage(GL, .012 * Wc * a, 0); c.globalAlpha = .45 * a; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, Wc, H); c.restore();
  }

  // ================= frame =================
  let AUPATH = null;
  async function prepare(T) { await loadMaria(); await prepareSat(camAt(cl(T, 0, END - 1e-6))); }
  function draw(c, T) {
    T = cl(T, 0, END - 1e-6); T0 = T; surface();
    const cam = camAt(T); if (window.TL) TL.cam(cam.z);
    c.setTransform(1, 0, 0, 1, 0, 0);
    drawSat(c, cam);
    SAT.api.outline(c, cam, AUPATH || (AUPATH = SAT.api.pathOf(TZGEO.countries['036'].r, P)), 2.4);   // map C: only the hero country gets a thin white coast
    space(c, cam, T);
    const M = moonAt(T, cam), A = auAt(T, cam, M); A.cy = A.y - A.air - A.r;
    // the Moon's shadow on the map (blurred; grows soft with the height)
    { const rr = M.rG * (1 + .25 * M.h), a = .55 * (1 - .55 * M.h); c.save(); c.globalAlpha = a; c.filter = `blur(${(10 + 30 * M.h).toFixed(1)}px)`; c.fillStyle = '#05050C'; c.beginPath(); c.ellipse(M.g[0] + 8, M.g[1] + 14, rr, rr * .96, 0, 0, TAU); c.fill(); c.filter = 'none'; c.restore(); }
    // moonlight halo in space while it is high
    if (M.h > .05) { const g = c.createRadialGradient(M.x, M.y, M.r * .9, M.x, M.y, M.r * 1.5); g.addColorStop(0, `rgba(220,225,255,${.22 * M.h})`); g.addColorStop(1, 'rgba(220,225,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(M.x, M.y, M.r * 1.5, 0, TAU); c.fill(); }
    // the ball first when the Moon is above it (hook / fall / flight), after it when it stands beside the landed Moon
    const ballB = { id: 'AU', x: A.x, y: A.y, r: A.r, t: T, air: A.air, rot: A.rot, sx: A.sx, sy: A.sy, flagDraw: flagAU, look: [0, 0], inside: [], over: [], props: [], shadow: 1 };
    auFace(T, ballB, M);
    const moonB = { id: 'moon', x: M.x, y: M.y + M.r, r: M.r, t: T, air: 0, rot: (M.h > .3 ? .05 * sin(T * 1.9) : 0), sx: 1, sy: 1, flagDraw: moonFlag(M.ang), look: [0, 0], inside: [], over: [], props: [], shadow: 0, eye: .85, deep: 0, dark: .5 };
    { const l = pulse(T - T_TOUCH, .03, .12); moonB.sx += .06 * l; moonB.sy -= .07 * l; const kk = pulse(T - T_KICK, .03, .12); moonB.sx -= .05 * kk; moonB.sy += .06 * kk; }
    moonFace(T, moonB, M, A);
    const ballFirst = M.h > .35 || (T < T_TOUCH && Math.hypot(A.x - M.x, A.cy - M.y) < M.r + .3 * A.r);   // under the falling Moon it is hidden, it shows once it runs out
    if (ballFirst) FUF.ball(c, ballB);
    FUF.ball(c, moonB);   /* 19.12: no second 'moon_disc' object — it «covered» the moon in must_see */
    if (!ballFirst) FUF.ball(c, ballB);
    // the kick: impact star
    { const u = T - T_KICK; if (u >= 0 && u < .3) { const k = 1 - u / .3, d = A.dir || [.55, .83], px = M.x + d[0] * M.r * .98, py = M.y + d[1] * M.r * .98; c.save(); c.translate(px, py); c.globalAlpha = k;
      c.fillStyle = '#FFF3B0'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = (i % 2 ? 40 : 95) * (1.2 - .4 * k); c.lineTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.restore(); } }
    rulers(c, cam, M, T);
    // vignette
    c.save(); c.translate(540, 960); c.scale(1, 1920 / 1080); const g = c.createRadialGradient(0, 0, 0, 0, 0, .75 * 1080); g.addColorStop(.55, 'rgba(0,0,5,0)'); g.addColorStop(1, 'rgba(0,0,5,.25)'); c.fillStyle = g; c.fillRect(-540, -540, 1080, 1080); c.restore();
    title(c);
    const gu = (T - T_TOUCH) / .08; if (gu >= 0 && gu < 1) glitch(c, gu);
    return { cam, M, A };
  }

  // the honest-scale numbers (for the check sheet): pixels at the landing camera
  function scaleInfo() {
    const cam = { ...camAt(T_TOUCH + 1.2) }, sp = toS(cam, ...W(SP)), cb = toS(cam, ...W(CB)), dpx = Math.hypot(cb[0] - sp[0], cb[1] - sp[1]), M = moonAt(T_TOUCH + 1.2, cam);
    return { DIST_wu: +DIST.toFixed(1), MD_wu: +MD.toFixed(1), z: +cam.z.toFixed(4), sp: sp.map(v => +v.toFixed(1)), cb: cb.map(v => +v.toFixed(1)), sp_cb_px: +dpx.toFixed(1), moon_d_px: +(2 * M.r).toFixed(1), ratio: +(2 * M.r / dpx).toFixed(4), want: +(3475 / 4000).toFixed(4) };
  }
  function scaleOverlay(c, T) {   // marks for the scale sheet: both points, the line, the Moon's horizontal diameter
    const cam = camAt(T), M = moonAt(T, cam), sp = toS(cam, ...W(SP)), cb = toS(cam, ...W(CB)), I = scaleInfo();
    c.save(); c.lineWidth = 4; c.strokeStyle = '#FF2A6A'; c.beginPath(); c.moveTo(...sp); c.lineTo(...cb); c.stroke();
    c.strokeStyle = '#2AF5FF'; c.beginPath(); c.moveTo(M.x - M.r, M.y); c.lineTo(M.x + M.r, M.y); c.stroke();
    for (const [p, n] of [[sp, 'Steep Point'], [cb, 'Cape Byron']]) { c.fillStyle = '#FF2A6A'; c.beginPath(); c.arc(p[0], p[1], 9, 0, TAU); c.fill(); c.font = 'bold 30px Arial'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(n, p[0], p[1] - 22); }
    c.font = 'bold 34px Arial'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 6;
    [`Steep Point → Cape Byron: ${I.sp_cb_px} px  (= ~4,000 km)`, `Moon diameter: ${I.moon_d_px} px  (= 3,475 km)`, `ratio ${I.ratio}  (3475/4000 = ${I.want})`].forEach((s, i) => { c.strokeText(s, 30, 1560 + i * 48); c.fillText(s, 30, 1560 + i * 48); });
    c.restore(); return I;
  }

  const tlMeta = () => {
    const f3 = v => +v.toFixed(3);
    return { end: f3(END), cuts: [], scenes: [S2, S3, S4].map(f3), firstEvent: f3(T_DROP), title: { present: true, required: true }, speech: [],
      actions: [
        { start: f3(T_DROP), end: f3(T_TOUCH), name: 'moon_dives_lands' },
        { start: f3(HOP1[0]), end: f3(HOP1[1]), name: 'au_escapes_to_tasmania' },
        { start: f3(ROLL_L[0]), end: f3(ROLL_L[1]), name: 'moon_rolls_left' },
        { start: f3(ROLL_R[0]), end: f3(ROLL_R[1]), name: 'moon_rolls_right' },
        { start: f3(WIND[0]), end: f3(BOUNCE[1]), name: 'au_winds_up_dashes_kicks_bounces' },   /* one continuous action (19.12) */
        { start: f3(T_KICK), end: f3(END), name: 'moon_flies_to_camera' }],
      effects: [{ start: f3(T_TOUCH), end: f3(T_TOUCH + .08), name: 'glitch' }, { start: f3(T_TOUCH), end: f3(T_TOUCH + .6), name: 'push_5pct' },
        { start: f3(STEP_E), end: f3(STEP_E + .3), name: 'step_east' }, { start: f3(BACK_E), end: f3(BACK_E + .3), name: 'step_back' },
        { start: f3(STEP_W), end: f3(STEP_W + .3), name: 'step_west' }, { start: f3(S4), end: f3(S4 + .3), name: 'step_back2' },
        { start: f3(T_KICK), end: f3(T_KICK + .5), name: 'kick_shake' }],
      mustSee: [{ id: 'moon', from: 0, to: f3(T_DROP), name: 'Moon huge with a face (hook)', key: true },
        { id: 'AU', from: 0, to: f3(T_DROP), name: 'Australia ball in shades' },
        { id: 'moon', from: f3(T_TOUCH + .1), to: f3(S3 - .3), name: 'Moon lies on Australia (honest scale)', key: true },
        { id: 'ruler_moon', from: f3(R1 + .15), to: f3(S3 - .3), name: '3,475 km', key: true },
        { id: 'ruler_au', from: f3(R2 + .15), to: f3(S3 - .3), name: '~4,000 km', key: true },
        { id: 'moon', from: f3(ROLL_L[0]), to: f3(ROLL_R[1]), name: 'Moon rolls left / right' }] };
  };
  // every satellite tile the clip uses (for tools/cloud/tiles_<clip>.txt): cameras every 1/60 s
  const tiles = () => { const s = new Set(); for (let i = 0; i <= Math.ceil(END * 60); i++) for (const v of SAT.visibleTiles(camAt(cl(i / 60, 0, END - 1e-6)))) s.add(`assets_big/satellite/tiles/${v.z}/${v.ty}/${v.tx}.jpg`); return [...s].sort(); };
  return { tiles, prepare, draw, END, BEAT, B0, gb, tlMeta, camAt, moonAt, scaleInfo, scaleOverlay, T_TOUCH, R1, R2, S2, S3, S4, T_KICK, STEP_E, STEP_W,
    // parts reused by space_moon_jump_1 (d2/mj_scenes.js, 19.12): the Moon's surface, shades, rulers, glitch
    loadMaria, surface, moonFlag, shades, arrowLine, dashed, stampLabel, textW, glitch };
})();
