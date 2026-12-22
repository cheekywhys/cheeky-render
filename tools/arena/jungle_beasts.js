// tools/arena/jungle_beasts.js — long_jungle_1: the jaguar and the crocodile seen from above at the map's angle (owner 16.12: «грозный, не котик»),
// + a hero hanging from the helicopter's rope ladder (gloves on the rung, legs dangling). Load AFTER jungle_art.js; adds to window.JART.
// s = the hero ball's radius. (x, y) = the ground point under the animal. h = heading on the ground (0 = right, PI/2 = towards the camera).
//   JART.jaguar(c, x, y, s, { pose:'stalk'|'roar'|'leap'|'run'|'swipe'|'flee', u, t, h })   ≈ 2× a ball, muscular, rosettes, fangs, lashing tail
//   JART.croc(c, x, y, s, { pose:'lurk'|'snap', u, t, h })   a long dark back with a ridge under the water, eyes + nostrils above; snap = jaws out + splash
//   JART.ladderHang(c, x, y, r, t, o)   (x, y) = the rung; draws the gloves on the rung + dangling legs; returns the ball centre { x, y }
(() => {
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, INK = '#1A1428', K = .62;   // K = the map's ground squash
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, eoc = u => 1 - Math.pow(1 - cl(u), 3), eio = u => (u = cl(u), u * u * (3 - 2 * u));
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rad = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const hs = (i, k = 0) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const ol = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const shadowE = (c, x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rad(c, 0, 0, 0, rx, [[0, `rgba(12,10,6,${a})`], [.7, `rgba(12,10,6,${a * .7})`], [1, 'rgba(12,10,6,0)']]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
  // a tapered limb through 3 points: ink pass, then fur
  const limb = (c, P, w0, w1, col) => { for (const [lw, cc] of [[1, INK], [0, col]]) { for (let i = 0; i < P.length - 1; i++) { const q = i / (P.length - 1), w = lerp(w0, w1, q) + (lw ? w0 * .28 : 0);
        c.beginPath(); c.moveTo(P[i][0], P[i][1]); c.lineTo(P[i + 1][0], P[i + 1][1]); c.lineWidth = w; c.strokeStyle = cc; c.lineCap = 'round'; c.stroke(); } } };

  // ================= THE JAGUAR =================
  const FUR = '#E89A2C', FUR_L = '#FFC24E', FUR_D = '#A85E18', BELLY = '#FFF0CE';
  // a real rosette: a broken ring of 4–5 black blotches around a darker tan centre (+ a dot)
  function rosette(c, x, y, r, seed, sy = 1) { c.save(); c.translate(x, y); c.scale(1, sy); c.fillStyle = 'rgba(176,96,24,.55)'; c.beginPath(); c.arc(0, 0, r * .8, 0, TAU); c.fill();
    const n = 4 + (hs(seed, 1) > .5 ? 1 : 0); c.fillStyle = '#20140A';
    for (let i = 0; i < n; i++) { const a0 = i / n * TAU + hs(seed, 2) * 2, a1 = a0 + TAU / n * (.55 + .2 * hs(seed, i + 3)); c.beginPath(); c.arc(0, 0, r, a0, a1); c.arc(0, 0, r * .62, a1, a0, true); c.closePath(); c.fill(); }
    if (hs(seed, 9) > .4) { c.beginPath(); c.arc(r * .1, -r * .05, r * .18, 0, TAU); c.fill(); } c.restore(); }
  function jaguar(c, x, y, s0, o = {}) { const s = s0 * 1.4, t = o.t || 0, u = cl(o.u || 0), pose = o.pose || 'roar', h = o.h ?? 0;
    const fx = cos(h), fy = sin(h), nx = -fy, ny = fx;
    // pose parameters: H = shoulder height, reach = stretch of the body, lift = air height, gait = leg phase, head = head up, mouth 0..1, swipe 0..1
    let H = 1.25 * s, reach = 1, lift = 0, gait = 0, gaitA = 0, headUp = .35 * s, mouth = .35, swipe = 0, earsBack = .4, tailK = 1, legsF = 0, legsB = 0;
    if (pose === 'stalk') { H = .85 * s; headUp = .05 * s; mouth = .25 + .1 * abs(sin(t * 2.4)); earsBack = .8; gait = t * 2.2; gaitA = .18; tailK = .6; }
    if (pose === 'roar') { H = 1.3 * s; headUp = .55 * s; mouth = .75 + .25 * abs(sin(t * 9)); earsBack = 1; tailK = 1.6; }
    if (pose === 'leap') { reach = 1.28; lift = sin(PI * u) * 2.3 * s; H = 1.0 * s; headUp = .3 * s; mouth = 1; earsBack = 1; legsF = 1; legsB = 1; tailK = .4; }
    if (pose === 'run') { gait = t * 9; gaitA = .75; lift = abs(sin(gait)) * .22 * s; H = 1.1 * s; headUp = .18 * s; mouth = .5; earsBack = .7; }
    if (pose === 'flee') { gait = t * 11; gaitA = .8; lift = abs(sin(gait)) * .2 * s; H = 1.0 * s; headUp = .1 * s; mouth = .55; earsBack = 1; tailK = .5; }
    if (pose === 'swipe') { H = 1.45 * s; headUp = .6 * s; mouth = .9; earsBack = 1; swipe = sin(PI * u); tailK = 1.8; }
    const breath = 1 + .025 * sin(t * 4.2);
    // ground point → screen (a along the heading, b to the side, z up)
    const P = (a, b, z) => [x + (fx * a + nx * b), y + (fy * a + ny * b) * K - z - lift];
    const G = (a, b) => [x + (fx * a + nx * b), y + (fy * a + ny * b) * K];
    // shadow on the ground (shrinks and fades while in the air)
    const sk = 1 / (1 + lift / (4 * s)); shadowE(c, x + fx * .2 * s, y + fy * .2 * s * K, 2.2 * s * reach * sk, .9 * s * sk, .55 * Math.max(.6, sk));
    const zc = H * .78;
    // which side of the body is nearer the camera: the side whose b moves to larger screen y
    const nearSide = ny >= 0 ? 1 : -1;
    // ---- legs: shoulder/hip anchors; paw targets on the ground (or stretched in the air) ----
    const leg = (front, side, ph) => { const a0 = (front ? .95 : -.95) * s * reach, b0 = side * .38 * s;
      const sw = gaitA * sin(gait + ph), up = Math.max(0, -cos(gait + ph)) * gaitA * .5 * s;
      let pa = a0 + sw * .9 * s, pb = side * .52 * s, pz = up;
      if (front && legsF) { pa = a0 + 1.25 * s; pz = lift * .1 + .3 * s; }
      if (!front && legsB) { pa = a0 - 1.35 * s; pz = lift * .1 + .15 * s; }
      if (front && swipe && side === nearSide) { pa = a0 + (.4 + .9 * swipe) * s; pb = side * (.9 - .3 * swipe) * s; pz = (.6 + 1.1 * swipe) * s; }
      const S = P(a0, b0, zc), F = [P(pa, pb, pz)[0], P(pa, pb, pz)[1]], M = [lerp(S[0], F[0], .5) + (front ? -1 : 1) * fx * .18 * s, lerp(S[1], F[1], .5) - (front ? 0 : .12 * s)];
      return { S, M, F, side, front, claws: front && swipe && side === nearSide }; };
    const legs = [leg(1, -1, 0), leg(1, 1, PI), leg(0, -1, PI * .6), leg(0, 1, PI * 1.6)];
    const drawLeg = L => { const near = L.side === nearSide, col = near ? FUR : FUR_D;
      limb(c, [L.S, L.M, L.F], .62 * s, .36 * s, col);
      // the paw: big, round, toes; claws out on the swipe
      c.save(); c.translate(L.F[0], L.F[1]); c.beginPath(); c.ellipse(0, 0, .3 * s, .2 * s, 0, 0, TAU); c.fillStyle = near ? FUR_L : FUR; c.fill(); ol(c, .06 * s);
      c.lineWidth = .035 * s; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(k * .1 * s, -.04 * s); c.lineTo(k * .11 * s, .14 * s); c.stroke(); }
      if (L.claws) { c.fillStyle = '#FFFFFF'; for (const k of [-1.5, -.5, .5, 1.5]) { c.beginPath(); c.moveTo(k * .1 * s - .04 * s, -.12 * s); c.quadraticCurveTo(k * .13 * s, -.42 * s, k * .14 * s + .08 * s, -.5 * s); c.lineTo(k * .1 * s + .04 * s, -.14 * s); c.closePath(); c.fill(); ol(c, .025 * s); }
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .05 * s; for (const k of [-1, 0, 1]) { c.beginPath(); c.arc(0, .5 * s, (1 + .25 * k) * s, -PI * .85, -PI * (.85 - .35 * swipe)); c.stroke(); } }
      c.restore(); };
    // far legs first
    legs.filter(L => L.side !== nearSide).forEach(drawLeg);
    // ---- the tail: long, thick at the root, lashing, dark rings, black tip ----
    const tw = sin(t * (3 + 3 * tailK)) * tailK, tw2 = sin(t * (3 + 3 * tailK) - 1.3) * tailK;
    const T0 = P(-1.25 * s * reach, 0, zc + .05 * s), T1 = P(-2.1 * s * reach, (.7 * tw) * s, zc + .5 * s), T2 = P(-2.7 * s * reach, (1.4 * tw2) * s, zc + .55 * s + .25 * s * tw), T3 = P(-2.75 * s * reach, (1.8 * tw2 + .5) * s, zc + .95 * s);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; const tailPath = () => { c.beginPath(); c.moveTo(T0[0], T0[1]); c.bezierCurveTo(T1[0], T1[1], T2[0], T2[1], T3[0], T3[1]); };
    tailPath(); c.lineWidth = .42 * s; c.strokeStyle = INK; c.stroke(); tailPath(); c.lineWidth = .3 * s; c.strokeStyle = FUR; c.stroke();
    tailPath(); c.setLineDash([.1 * s, .22 * s]); c.lineWidth = .31 * s; c.strokeStyle = '#20140A'; c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(T3[0], T3[1], .17 * s, 0, TAU); c.fillStyle = '#20140A'; c.fill(); c.restore();
    // ---- the torso: a capsule of circles along the axis (hips, waist, chest), muscular humps ----
    const segs = []; for (let i = 0; i <= 12; i++) { const q = i / 12, a = lerp(-1.15, 1.15, q) * s * reach;
      let r = (q < .3 ? lerp(.66, .6, q / .3) : q < .55 ? lerp(.6, .55, (q - .3) / .25) : lerp(.55, .74, (q - .55) / .45)) * s * breath;
      if (pose === 'leap') r *= .88; segs.push({ a, r, z: zc + (q > .8 ? .06 * s : 0) }); }
    const C = segs.map(g => { const p = P(g.a, 0, g.z); return { x: p[0], y: p[1], r: g.r }; });
    c.save(); for (const q of C) { c.beginPath(); c.arc(q.x, q.y, q.r + .065 * s, 0, TAU); c.fillStyle = INK; c.fill(); } c.restore();
    const body = new Path2D(); for (const q of C) { body.moveTo(q.x + q.r, q.y); body.arc(q.x, q.y, q.r, 0, TAU); }
    const top = Math.min(...C.map(q => q.y - q.r)), bot = Math.max(...C.map(q => q.y + q.r));
    c.fillStyle = lin(c, 0, top, 0, bot, [[0, FUR_L], [.45, FUR], [1, FUR_D]]); c.fill(body);
    c.save(); c.clip(body);
    // pale belly band seen low on the flank
    c.fillStyle = 'rgba(255,240,206,.9)'; for (const q of C) { c.beginPath(); c.ellipse(q.x, q.y + q.r * .78, q.r * .8, q.r * .32, 0, 0, TAU); c.fill(); }
    // rosettes over the back and the flank (fixed on the body: placed by a, b and projected)
    for (let i = 0; i < 26; i++) { const a = lerp(-1.05, 1.0, hs(i, 31)) * s * reach, b = (hs(i, 32) - .5) * 1.1 * s, zz = zc + (.35 - abs(b) / s * .3) * s;
      const p = P(a, b, zz); rosette(c, p[0], p[1], (.1 + .05 * hs(i, 33)) * s, i, .8); }
    // the spine: a darker line of spots
    for (let i = 0; i < 9; i++) { const p = P(lerp(-1.1, .9, i / 8) * s * reach, 0, zc + .5 * s); c.fillStyle = '#20140A'; c.beginPath(); c.ellipse(p[0], p[1], .07 * s, .05 * s, h, 0, TAU); c.fill(); }
    // muscle light: shoulder blades and the haunch catch the sun (top-left), shaded under
    for (const [a, rr] of [[.85, .5], [-.85, .52]]) { const p = P(a * s * reach, 0, zc + .2 * s); c.strokeStyle = 'rgba(255,236,170,.75)'; c.lineWidth = .07 * s; c.beginPath(); c.arc(p[0], p[1], rr * s, PI * 1.1, PI * 1.6); c.stroke();
      c.strokeStyle = 'rgba(90,40,0,.35)'; c.lineWidth = .06 * s; c.beginPath(); c.arc(p[0], p[1], rr * s * .9, PI * .15, PI * .7); c.stroke(); }
    c.restore();
    // near legs over the body
    legs.filter(L => L.side === nearSide).forEach(drawLeg);
    // ---- the head: broad, heavy brow, snarl, fangs; raised on a thick neck, faces the camera 3/4 ----
    const HC = P(1.62 * s * reach, 0, zc + headUp + .1 * s), HR = .7 * s, side = fx >= 0 ? 1 : -1, tiltH = (pose === 'roar' ? -.12 : 0) * side + .06 * sin(t * 1.3);
    // neck
    const NB = P(1.1 * s * reach, 0, zc + .1 * s); limb(c, [NB, [lerp(NB[0], HC[0], .5), lerp(NB[1], HC[1], .5)], HC], .95 * s, .85 * s, FUR);
    c.save(); c.translate(HC[0], HC[1]); c.rotate(tiltH); c.scale(side, 1);
    const mx = .28 * HR;   // the muzzle shifts towards the heading (3/4)
    // ears: round, flattened back when angry (black backs, white spot)
    for (const ex of [-.62, .5]) { const ax = ex * HR, ay = -.62 * HR, back = earsBack * .5;
      c.save(); c.translate(ax, ay); c.rotate((ex < 0 ? -1 : 1) * (.5 + back)); c.beginPath(); c.ellipse(0, -.16 * HR, .26 * HR, .22 * HR * (1 - back * .35), 0, 0, TAU); c.fillStyle = '#2A1A0E'; c.fill(); ol(c, .05 * s);
      c.beginPath(); c.ellipse(0, -.14 * HR, .14 * HR, .11 * HR, 0, 0, TAU); c.fillStyle = '#F0E0C8'; c.fill(); c.restore(); }
    // skull: wide jowls
    const SK = new Path2D(); SK.moveTo(-1.02 * HR, -.05 * HR); SK.bezierCurveTo(-1.0 * HR, -.85 * HR, .95 * HR, -.9 * HR, 1.05 * HR, -.1 * HR); SK.bezierCurveTo(1.15 * HR, .55 * HR, .7 * HR, .95 * HR, mx, .98 * HR); SK.bezierCurveTo(-.6 * HR, .98 * HR, -1.12 * HR, .6 * HR, -1.02 * HR, -.05 * HR); SK.closePath();
    c.fillStyle = lin(c, 0, -HR, 0, HR, [[0, FUR_L], [.6, FUR], [1, FUR_D]]); c.fill(SK); c.lineWidth = .075 * s; c.strokeStyle = INK; c.stroke(SK);
    c.save(); c.clip(SK); for (let i = 0; i < 10; i++) { const a = hs(i, 41) * 1.6 - .8, rr = HR * (.55 + .4 * hs(i, 42)); rosette(c, cos(a - PI / 2) * rr * 1.1 - .1 * HR, sin(a - PI / 2) * rr * .75 + .05 * HR, (.07 + .03 * hs(i, 43)) * s, 60 + i, .9); }
      // small spots on the forehead
      c.fillStyle = '#20140A'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc((hs(i, 44) - .5) * .9 * HR, -.45 * HR + hs(i, 45) * .25 * HR, .035 * s, 0, TAU); c.fill(); } c.restore();
    // muzzle pads (white) + the snarling nose with wrinkles
    const open = mouth;
    for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(mx + sx * .24 * HR, .3 * HR, .3 * HR, .24 * HR, 0, 0, TAU); c.fillStyle = BELLY; c.fill(); ol(c, .04 * s);
      c.fillStyle = '#20140A'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(mx + sx * (.16 + .1 * k) * HR, (.24 + .05 * (k % 2)) * HR, .025 * s, 0, TAU); c.fill(); } }
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .02 * s; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(mx + sx * .45 * HR, (.28 + .07 * k) * HR); c.quadraticCurveTo(mx + sx * .85 * HR, (.2 + .1 * k) * HR, mx + sx * 1.15 * HR, (.12 + .16 * k) * HR); c.stroke(); }
    // mouth: open = a roar (dark red, tongue, 2 big upper fangs + 2 lower), closed = a snarl showing the fangs
    if (open > .3) { const mh = .55 * HR * open, my = .45 * HR;
      const M = new Path2D(); M.moveTo(mx - .42 * HR, my); M.quadraticCurveTo(mx, my - .12 * HR, mx + .42 * HR, my); M.quadraticCurveTo(mx + .4 * HR, my + mh, mx, my + mh * 1.15); M.quadraticCurveTo(mx - .4 * HR, my + mh, mx - .42 * HR, my); M.closePath();
      c.fillStyle = '#5A0E1E'; c.fill(M); c.save(); c.clip(M); c.fillStyle = '#D85A6A'; c.beginPath(); c.ellipse(mx, my + mh * 1.05, .26 * HR, .2 * HR, 0, 0, TAU); c.fill(); c.restore(); c.lineWidth = .06 * s; c.strokeStyle = INK; c.stroke(M);
      c.fillStyle = '#FFFFFF'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(mx + sx * .34 * HR, my - .02 * HR); c.lineTo(mx + sx * .27 * HR, my + .3 * HR * (.6 + .4 * open)); c.lineTo(mx + sx * .18 * HR, my - .02 * HR); c.closePath(); c.fill(); ol(c, .025 * s);
        c.beginPath(); c.moveTo(mx + sx * .3 * HR, my + mh * 1.02); c.lineTo(mx + sx * .25 * HR, my + mh * 1.02 - .2 * HR * open); c.lineTo(mx + sx * .17 * HR, my + mh * 1.06); c.closePath(); c.fill(); ol(c, .02 * s); } }
    else { c.beginPath(); c.moveTo(mx - .36 * HR, .5 * HR); c.quadraticCurveTo(mx, .62 * HR, mx + .36 * HR, .5 * HR); ol(c, .05 * s); c.fillStyle = '#FFFFFF';
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(mx + sx * .26 * HR, .52 * HR); c.lineTo(mx + sx * .22 * HR, .74 * HR); c.lineTo(mx + sx * .15 * HR, .55 * HR); c.closePath(); c.fill(); ol(c, .022 * s); } }
    // nose: wide, dark pink, wrinkles of the snarl over it
    c.beginPath(); c.moveTo(mx - .17 * HR, .1 * HR); c.lineTo(mx + .17 * HR, .1 * HR); c.quadraticCurveTo(mx + .12 * HR, .26 * HR, mx, .3 * HR); c.quadraticCurveTo(mx - .12 * HR, .26 * HR, mx - .17 * HR, .1 * HR); c.closePath(); c.fillStyle = '#8A3A3A'; c.fill(); ol(c, .04 * s);
    c.strokeStyle = 'rgba(80,30,0,.7)'; c.lineWidth = .03 * s; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(mx - (.12 - .02 * k) * HR, (-.02 - .07 * k) * HR); c.quadraticCurveTo(mx, (.02 - .07 * k) * HR, mx + (.12 - .02 * k) * HR, (-.02 - .07 * k) * HR); c.stroke(); }
    // eyes: narrow, amber-green, slit pupils, a heavy angry brow
    for (const sx of [-1, 1]) { const ex = mx + sx * .4 * HR - .05 * HR, ey = -.2 * HR;
      c.beginPath(); c.moveTo(ex - .2 * HR, ey + .02 * HR); c.quadraticCurveTo(ex, ey - .17 * HR, ex + .2 * HR, ey + .02 * HR); c.quadraticCurveTo(ex, ey + .13 * HR, ex - .2 * HR, ey + .02 * HR); c.closePath();
      c.fillStyle = rad(c, ex, ey, 0, .2 * HR, [[0, '#F8F060'], [1, '#C8A010']]); c.fill(); ol(c, .04 * s);
      c.fillStyle = INK; c.beginPath(); c.ellipse(ex + .02 * HR, ey, .03 * HR, .1 * HR, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex - .06 * HR, ey - .04 * HR, .025 * HR, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(ex - sx * .28 * HR, ey - .24 * HR); c.quadraticCurveTo(ex, ey - .2 * HR, ex + sx * .22 * HR, ey - .04 * HR); c.lineWidth = .1 * s; c.strokeStyle = INK; c.stroke(); }
    c.restore();
    // roar breath lines
    if (pose === 'roar' || (pose === 'leap' && u < .6)) { c.save(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .06 * s; c.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const a = (k - 2) * .32 + (side > 0 ? 0 : PI), r0 = 1.1 * HR + .2 * s * ((t * 3 + k * .3) % 1); c.beginPath(); c.moveTo(HC[0] + cos(a) * r0, HC[1] + .4 * HR + sin(a) * r0); c.lineTo(HC[0] + cos(a) * (r0 + .45 * s), HC[1] + .4 * HR + sin(a) * (r0 + .45 * s)); c.stroke(); } c.restore(); }
    return { head: { x: HC[0], y: HC[1] }, ground: { x, y }, lift }; }

  // ================= THE CROCODILE =================
  // seen from above at the map angle: a long dark back under the water with a double ridge of scutes, eyes and nostrils above the surface.
  const CG = '#5E8A3A', CG_L = '#8AB850', CG_D = '#2E4A1E';
  function croc(c, x, y, s0, o = {}) { const V2c = !!window.JUNGLE_V2, s = s0 * (V2c ? 1.85 : 1.3), t = o.t || 0, u = cl(o.u || 0), pose = o.pose || 'lurk', h = o.h ?? 0;
    const fx = cos(h), fy = sin(h), nx = -fy, ny = fx;
    const P = (a, b, z = 0) => [x + fx * a + nx * b, y + (fy * a + ny * b) * K - z];
    const L = s * 3.2, wig = .25 * s * sin(t * 1.6);   // half-length; a lazy tail swish
    // snap timing: 0–.35 the head bursts up and the jaws open, .35–.5 hold, .5–.6 SLAM, .6–1 sinks
    const rise = pose === 'snap' ? (u < .35 ? eoc(u / .35) : u < .6 ? 1 : 1 - eio((u - .6) / .4)) : 0;
    const open = pose === 'snap' ? (u < .35 ? eoc(u / .35) : u < .5 ? 1 : u < .58 ? 1 - eoc((u - .5) / .08) : 0) : 0;
    const slam = pose === 'snap' && u >= .56 && u < .75 ? 1 - (u - .56) / .19 : 0;
    // --- the body under the water: one dark silhouette (head → tail) + splayed legs ---
    const ax = (q) => lerp(L * 1.0, -L * 1.25, q), wv = (q) => wig * q * q * 1.6;
    const wid = (q) => (V2c ? 1.35 : 1) * wid0(q), wid0 = (q) => q < .12 ? lerp(.16, .42, q / .12) : q < .2 ? lerp(.42, .36, (q - .12) / .08) : q < .5 ? lerp(.36, .62, (q - .2) / .3) : lerp(.62, .03, (q - .5) / .5);
    const N = 30, Lp = [], Rp = []; for (let i = 0; i <= N; i++) { const q = i / N, a = ax(q), w = wid(q) * s; Lp.push(P(a, wv(q) + w, -.1 * s)); Rp.push(P(a, wv(q) - w, -.1 * s)); }
    c.save(); c.fillStyle = V2c ? 'rgba(34,72,42,.86)' : 'rgba(6,30,24,.62)';
    for (const [q, sd] of [[.33, 1], [.33, -1], [.66, 1], [.66, -1]]) { const a = ax(q), b = wv(q) + sd * wid(q) * s, kick = sin(t * 1.6 + q * 4 + sd) * .2 * s;
      const p0 = P(a, b), p1 = P(a + (q < .5 ? .35 : -.35) * s + kick, b + sd * .55 * s), p2 = P(a + (q < .5 ? .55 : -.6) * s + kick, b + sd * .75 * s);
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); c.lineWidth = .22 * s; c.strokeStyle = 'rgba(8,34,28,.5)'; c.lineCap = 'round'; c.stroke(); }
    c.beginPath(); Lp.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = N; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]); c.closePath(); c.fill();
    // the ridge: two rows of scutes along the back (darker, a few break the surface with a glint), then the single tail crest
    for (let i = 3; i < 28; i++) { const q = i / N, a = ax(q), w = wid(q) * s; const rows = q < .55 ? [-.35, .35] : [0];
      for (const rb of rows) { const p = P(a, wv(q) + rb * w, -.02 * s); c.fillStyle = V2c ? '#5A8A4A' : 'rgba(14,52,36,.75)'; c.beginPath(); c.ellipse(p[0], p[1], .09 * s, .06 * s, h, 0, TAU); c.fill(); if (V2c) { c.strokeStyle = INK; c.lineWidth = .018 * s; c.stroke(); }
        if ((i + (rb > 0 ? 1 : 0)) % 3 === 0) { c.fillStyle = 'rgba(190,230,200,.35)'; c.beginPath(); c.ellipse(p[0] - .02 * s, p[1] - .02 * s, .04 * s, .02 * s, h, 0, TAU); c.fill(); } } }
    c.restore();
    // a wake: soft V ripples behind the head when it drifts
    c.save(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .04 * s; for (let k = 0; k < 3; k++) { const q = ((t * .4 + k / 3) % 1); for (const sd of [-1, 1]) { const p0 = P(ax(.08) - q * 1.6 * s, sd * (.3 + q * 1.1) * s), p1 = P(ax(.08) - q * 1.6 * s - .5 * s, sd * (.5 + q * 1.3) * s);
        c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); } } c.restore();
    if (rise < .02) {
      // --- lurking: only two eye bumps and two nostrils above the water, ripple rings around them ---
      const bob = .03 * s * sin(t * 2.1);
      const nos = P(ax(.015), wv(.015)), eyeC = P(ax(.17), wv(.17));
      for (const [p, r] of [[nos, .35 * s], [eyeC, .55 * s]]) { for (let k = 0; k < 2; k++) { const q = (t * .6 + k * .5) % 1; c.beginPath(); c.ellipse(p[0], p[1], r * (1 + q * 1.2), r * K * (1 + q * 1.2), 0, 0, TAU); c.lineWidth = .04 * s * (1 - q); c.strokeStyle = `rgba(255,255,255,${.7 * (1 - q)})`; c.stroke(); } }
      for (const sd of [-1, 1]) { const p = P(ax(.015), wv(.015) + sd * .1 * s); c.beginPath(); c.ellipse(p[0], p[1] - bob, .1 * s, .07 * s, 0, 0, TAU); c.fillStyle = CG; c.fill(); ol(c, .035 * s); c.fillStyle = INK; c.beginPath(); c.ellipse(p[0], p[1] - bob - .01 * s, .03 * s, .02 * s, 0, 0, TAU); c.fill(); }
      for (const sd of [-1, 1]) { const p = P(ax(.17), wv(.17) + sd * .26 * s); const ex = p[0], ey = p[1] - bob - .08 * s;
        c.beginPath(); c.ellipse(ex, ey + .06 * s, .24 * s, .16 * s, 0, PI, TAU); c.lineTo(ex + .24 * s, ey + .06 * s); c.closePath(); c.fillStyle = lin(c, 0, ey - .1 * s, 0, ey + .06 * s, [[0, CG_L], [1, CG_D]]); c.fill(); ol(c, .04 * s);
        c.beginPath(); c.ellipse(ex, ey + .02 * s, .14 * s, .1 * s, 0, PI, TAU); c.closePath(); c.fillStyle = '#F8E040'; c.fill(); ol(c, .03 * s);
        c.fillStyle = INK; c.beginPath(); c.ellipse(ex + .02 * s * fx, ey - .03 * s, .025 * s, .07 * s, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(ex - .2 * s, ey - .06 * s); c.lineTo(ex + .18 * s, ey - .1 * s + sd * .02 * s); c.lineWidth = .06 * s; c.strokeStyle = CG_D; c.stroke(); }
      return { mouth: P(ax(0), 0) }; }
    // --- the strike: the head bursts out in front, jaws open wide towards the camera/up, then SLAM ---
    const side = fx >= 0 ? 1 : -1, HB = P(ax(.2), wv(.2)), HT = P(ax(-.05), wv(-.05), rise * 1.3 * s);
    // splash crown around the neck
    c.save(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = (.7 + .3 * hs(i, 5)) * s * (1 + .5 * rise), hgt = (.4 + .5 * hs(i, 6)) * s * rise;
      const bx = HB[0] + cos(a) * rr, by = HB[1] + sin(a) * rr * K; c.beginPath(); c.moveTo(bx - .08 * s, by); c.quadraticCurveTo(bx, by - hgt * 1.2, bx + .08 * s, by); c.fillStyle = 'rgba(230,248,255,.9)'; c.fill(); }
    c.beginPath(); c.ellipse(HB[0], HB[1], 1.0 * s * (1 + .4 * rise), .45 * s * (1 + .4 * rise), 0, 0, TAU); c.fillStyle = 'rgba(240,252,255,.55)'; c.fill(); c.restore();
    // head frame: from the neck (HB) to the snout tip (HT), drawn in screen space
    const dx = HT[0] - HB[0], dy = HT[1] - HB[1], HL = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    c.save(); c.translate(HB[0], HB[1]); c.rotate(ang); if (side < 0) c.scale(1, -1);
    const jawO = open * .62, jw = .62 * s;
    // lower jaw (pale belly, teeth up), rotated down
    c.save(); c.rotate(jawO * .55);
    c.beginPath(); c.moveTo(0, -jw * .2); c.lineTo(HL * 1.02, -jw * .05); c.quadraticCurveTo(HL * 1.12, jw * .3, HL * .95, jw * .45); c.lineTo(0, jw * .85); c.closePath(); c.fillStyle = '#E8E0A8'; c.fill(); ol(c, .06 * s);
    if (open > .05) { c.fillStyle = '#C8405A'; c.beginPath(); c.moveTo(.1 * HL, -jw * .12); c.lineTo(HL * .9, -jw * .02); c.lineTo(HL * .85, jw * .22); c.lineTo(.1 * HL, jw * .4); c.closePath(); c.fill(); }
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) { const tx = HL * (.15 + i * .105); c.beginPath(); c.moveTo(tx, -jw * .1); c.lineTo(tx + .05 * s, -jw * .1 - (.16 + (i % 3 === 1 ? .08 : 0)) * s); c.lineTo(tx + .1 * s, -jw * .1); c.closePath(); c.fill(); ol(c, .02 * s); }
    c.restore();
    // upper jaw (green, scaly, the nostrils on a knob, teeth down), rotated up
    c.save(); c.rotate(-jawO * .75);
    if (open > .05) { c.fillStyle = '#B03650'; c.beginPath(); c.moveTo(.05 * HL, jw * .1); c.lineTo(HL * .95, jw * .05); c.lineTo(HL * .9, -jw * .2); c.lineTo(.05 * HL, -jw * .45); c.closePath(); c.fill(); }
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) { const tx = HL * (.18 + i * .1); c.beginPath(); c.moveTo(tx, jw * .05); c.lineTo(tx + .05 * s, jw * .05 + (.16 + (i % 3 === 0 ? .1 : 0)) * s); c.lineTo(tx + .1 * s, jw * .05); c.closePath(); c.fill(); ol(c, .02 * s); }
    const UJ = new Path2D(); UJ.moveTo(-.1 * HL, jw * .1); UJ.lineTo(HL * 1.05, jw * .06); UJ.quadraticCurveTo(HL * 1.18, -jw * .3, HL * 1.0, -jw * .55); UJ.quadraticCurveTo(HL * .6, -jw * .7, HL * .3, -jw * 1.05); UJ.quadraticCurveTo(0, -jw * 1.5, -.25 * HL, -jw * 1.0); UJ.closePath();
    c.fillStyle = lin(c, 0, -jw * 1.4, 0, jw * .1, [[0, CG_L], [.6, CG], [1, CG_D]]); c.fill(UJ); c.lineWidth = .065 * s; c.strokeStyle = INK; c.stroke(UJ);
    c.save(); c.clip(UJ); c.fillStyle = 'rgba(30,60,20,.45)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(HL * (-.1 + i * .09), -jw * (.45 + .15 * (i % 2)), .07 * s, .05 * s, 0, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = CG_D; for (const k of [-.1, .1]) { c.beginPath(); c.ellipse(HL * .97, -jw * (.42 + k), .06 * s, .04 * s, 0, 0, TAU); c.fill(); }
    // the eye on its bump (big, yellow, slit, angry lid)
    c.beginPath(); c.ellipse(.02 * HL, -jw * 1.12, .28 * s, .22 * s, 0, 0, TAU); c.fillStyle = CG; c.fill(); ol(c, .05 * s);
    c.beginPath(); c.ellipse(.05 * HL, -jw * 1.12, .18 * s, .15 * s, 0, 0, TAU); c.fillStyle = '#F8E040'; c.fill(); ol(c, .035 * s);
    c.fillStyle = INK; c.beginPath(); c.ellipse(.07 * HL, -jw * 1.12, .04 * s, .12 * s, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-.12 * HL, -jw * 1.4); c.lineTo(.2 * HL, -jw * 1.24); c.lineWidth = .08 * s; c.strokeStyle = CG_D; c.stroke();
    c.restore(); c.restore();
    // droplets thrown up + the SNAP burst
    c.save(); for (let i = 0; i < 22; i++) { const a = -PI * (.08 + .84 * hs(i, 1)), v = s * (1.2 + 1.8 * hs(i, 2)), k = cl(u * 1.6 - hs(i, 3) * .25), g = 3.2 * s * k * k;
        if (k <= 0 || k >= 1) continue; c.fillStyle = `rgba(225,246,255,${.95 * (1 - k)})`; c.beginPath(); c.arc(HB[0] + cos(a) * v * k, HB[1] + sin(a) * v * k * 1.2 + g, s * (.06 + .07 * hs(i, 4)), 0, TAU); c.fill(); } c.restore();
    if (slam > 0) { const sx = HT[0] - side * .1 * s, sy = HT[1] - .2 * s; c.save(); c.strokeStyle = `rgba(255,255,255,${slam})`; c.lineWidth = .08 * s; c.lineCap = 'round';
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, r0 = .35 * s, r1 = (.7 + .5 * (1 - slam)) * s; c.beginPath(); c.moveTo(sx + cos(a) * r0, sy + sin(a) * r0); c.lineTo(sx + cos(a) * r1, sy + sin(a) * r1); c.stroke(); } c.restore(); }
    return { mouth: { x: HT[0], y: HT[1] } }; }

  // ================= A HERO HANGING FROM THE ROPE LADDER =================
  // (x, y) = the middle of the rung; r = the ball radius. Gloves wrap the rung, short arms down to the ball, two legs with shoes dangle and kick.
  function ladderHang(c, x, y, r, t, o = {}) { const sw = o.swing || 0, kick = o.kick ?? 1, cx = x + sin(sw) * r * 1.6, cy = y + cos(sw) * r * 1.6;
    // legs behind the ball, from its bottom: kick alternately
    for (const sd of [-1, 1]) { const a = sd * .25 + .35 * kick * sin(t * 5 + (sd > 0 ? PI : 0)), lx = cx + sd * .35 * r, ly = cy + .82 * r, fx2 = lx + sin(a) * .85 * r, fy2 = ly + cos(a) * .85 * r;
      c.beginPath(); c.moveTo(lx, ly); c.lineTo(fx2, fy2); c.lineWidth = .2 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = .12 * r; c.strokeStyle = o.legCol || '#F4F0E8'; c.stroke();
      c.save(); c.translate(fx2, fy2); c.rotate(a * .6); c.beginPath(); c.ellipse(sd * .1 * r, .04 * r, .22 * r, .12 * r, 0, 0, TAU); c.fillStyle = o.shoe || '#2A2A34'; c.fill(); ol(c, .05 * r); c.restore(); }
    return { x: cx, y: cy,
      // call after the ball: the arms go up from the ball's top to the rung, the gloves close over it (drawn last, over the rung)
      hands: () => { for (const sd of [-1, 1]) { const hx = x + sd * .32 * r, hy = y, ax = cx + sd * .55 * r, ay = cy - .7 * r;
          if (window.FUF && FUF.glove) FUF.glove(c, ax, ay, hx, hy + .04 * r, .34 * r, sd * .2, 'fist', { sleeve: o.sleeve || '#FFFFFF' });
          c.beginPath(); c.moveTo(hx - .16 * r, hy - .02 * r); c.quadraticCurveTo(hx, hy - .2 * r, hx + .16 * r, hy - .02 * r); c.lineWidth = .06 * r; c.strokeStyle = INK; c.stroke(); } } }; }

  Object.assign(window.JART, { jaguar, croc, ladderHang });
})();
