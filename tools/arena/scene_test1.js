// tools/arena/scene_test1.js — arena_test_1: camera, emotions from the physics events, the staged looks (sumo / hanging + cocoa /
// prayer), captions and the scoreboard. Reads positions.json (SCN.setData) — the physics is never run here.
// fix1 (owner 08.12): sumo forehead to forehead with both pairs of hands, slipping feet + sparks; Brazil «diving footballer» tumbles and
// clutches the knee; the Netherlands hang from the upper gap post outside the ring; a white Swiss mug with cream, sips, then a shrug
// «ну, нейтралитет»; the others are darkened 45 % and blurred while a pair is staged; the camera's zoom step = the stage takeover.
window.SCN = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const C = ARENA_CORE, ST = ARENA_STAGES.test1, { SUMO, HANG, PRAY } = ST;
  const seg = (t, a, b) => cl((t - a) / (b - a)), eo = ease.o, eio = ease.io;
  let cfg = null, P = null, idx = {}, OUT = {}, EXITS = [], HITS = [];
  const FALLMOUTH = { CA: 'gaspP', GR: 'biteT', NG: 'wheeP', NL: 'yellT', BR: 'wavyP' };
  const ORDER = ['BR', 'AR', 'JP', 'MX', 'IN', 'EG', 'IT', 'CA', 'AU', 'NG', 'KR', 'NL', 'CH', 'VA', 'GR', 'JM'];
  const HALO = { BR: 1, AU: 1 };   // dark flags: light underlay under the eyes and the mouth + thicker lines (fix1 p.2)
  const T_FLIP = SUMO.T_EXIT + .1, T_AGONY = T_FLIP + .62;   // Brazil: one somersault, then the agony pose until the abyss
  const SH = { sip1: [30.0, 31.3], shrug: [31.9, 33.75], talk: [32.25, 33.3], sip2: [34.0, 34.95] };   // Switzerland

  function setData(c0, p0) {
    cfg = c0; P = p0; idx = Object.fromEntries(P.ids.map((id, i) => [id, i]));
    EXITS = P.events.filter(e => e.type === 'exit'); OUT = Object.fromEntries(EXITS.map(e => [e.id, e.t]));
    HITS = P.events.filter(e => e.type === 'hit' && e.v > 950);
  }
  // ball state at time t (interpolated between 60 fps physics frames): [x, y, sc, rot, sq, sa, state] or null
  function bs(id, t) {
    const f = t * P.fps, i0 = Math.max(0, Math.min(P.frames.length - 1, Math.floor(f))), i1 = Math.min(P.frames.length - 1, i0 + 1), u = f - i0, k = idx[id];
    const a = P.frames[i0][k], b = P.frames[i1][k]; if (!a) return null; if (!b) return a;
    return a.map((v, j) => j === 6 ? a[6] : j === 5 ? v : v + (b[j] - v) * u);
  }
  const rad = id => P.r[idx[id]];

  // ---------------- camera: focus point (world) shown at screen (768, 540), zoom z ----------------
  // every zoom step into a staged pair starts at the stage's t0 and lasts its blend, with the same ease-out: the takeover pull of the
  // staged balls happens inside the camera move (fix1 p.а)
  const gen = t => ({ x: 790 + 18 * sin(.31 * t), y: 492 + 12 * cos(.37 * t), z: 1.04 + .022 * sin(.45 * t + .5) });
  const hook = t => { const g = gen(t), u = eio(seg(t, 0, 5)); return { x: g.x, y: lerp(g.y - 70, g.y, u), z: lerp(1.0, g.z, u) }; };   // ring 70 px lower under the hook caption
  const mid = (a, b, t, dy = 0, dx = 0) => { const p = bs(a, t), q = bs(b, t); if (!p || !q) return gen(t); return { x: (p[0] + q[0]) / 2 + dx, y: (p[1] + q[1]) / 2 + dy }; };
  const smoothMid = (a, b, t, dy, dx) => { let x = 0, y = 0; for (let i = 0; i < 9; i++) { const m = mid(a, b, t - i * .05, dy, dx); x += m.x / 9; y += m.y / 9; } return { x, y }; };
  const hangFocus = (t, z) => { const e = HANG.edge(C.ringAt(cfg, t)), m = smoothMid('NL', 'CH', t, 0, 0); return { x: (e[0] + m.x) / 2 + 20, y: (e[1] + m.y) / 2 + 40, z }; };
  const SHOTS = [
    { t: SUMO.t0, d: SUMO.blend, to: t => ({ ...smoothMid('AR', 'BR', t, 0), z: 2.3 }) },   // contact point = frame centre
    { t: 22.7, d: .3, to: t => ({ ...smoothMid('AR', 'BR', t, 0), z: 2.5 }) },
    { t: 24.5, d: .55, to: t => { const p = bs('BR', Math.min(t, 26.5)) || [790, 900]; return { x: p[0] + 10, y: Math.min(p[1], 960) - 50, z: 2.4 }; } },
    { t: 26.2, d: .4, to: gen },
    { t: HANG.t0, d: HANG.blend, to: t => hangFocus(t, 1.6) },
    { t: 29.1, d: .45, to: t => hangFocus(t, 2.3) },
    { t: 33.4, d: .35, to: t => { const e = HANG.edge(C.ringAt(cfg, t)); return { x: e[0] + 30, y: e[1] + 55, z: 2.8 }; } },
    { t: 35.55, d: .35, to: gen },
    { t: PRAY.t0, d: PRAY.blend, to: t => ({ ...smoothMid('VA', 'MX', t, -45, 10), z: 2.4 }) },
    { t: 52.5, d: .4, to: gen },
  ];
  const BUMPS = () => [...EXITS.filter(e => e.how === 'physics').map(e => e.t), 48.4];
  function cam(t) {
    let c = hook(t);
    for (const s of SHOTS) if (t >= s.t) { const tg = s.to(t), u = eo(seg(t, s.t, s.t + s.d)); c = { x: lerp(c.x, tg.x, u), y: lerp(c.y, tg.y, u), z: lerp(c.z, tg.z, u) }; }
    let pull = 0, sx = 0, sy = 0;
    for (const tb of BUMPS()) { const u = t - tb; if (u < 0 || u > .9) continue; pull = Math.max(pull, u < .12 ? u / .12 : 1 - (u - .12) / .78);
      if (u < .3) { const k = (1 - u / .3) * 6; sx += k * sin(u * 160); sy += k * cos(u * 130); } }
    // falls: the camera dips and pulls back a little while a ball drops into the abyss (general shot only)
    let fw = 0; for (const e of EXITS) { if (e.id === 'BR') continue; const u = t - e.t; if (u < 0 || u > 2.4) continue; fw = Math.max(fw, eo(seg(u, 0, .35)) * (1 - eio(seg(u, 1.7, 2.4)))); }
    c.y += 48 * fw; c.z -= .03 * fw;
    c.z = Math.max(1.0, c.z * (1 - .035 * eo(pull)));
    return { ...c, sx, sy };
  }

  // ---------------- emotions ----------------
  const blink = (i, t) => { const p = 2.7 + 2.1 * hash(i * 3.3), ph = hash(i * 7.1) * p, u = (t + ph) % p; return u < .13 ? Math.sin(u / .13 * PI) * 1.05 : 0; };
  function mood(id, t, st) {
    const i = idx[id], fit0 = ARA.outfit(id, t), o = { mouth: fit0.mouth, brow: fit0.brow || 'sly', wide: 0, jit: [0, 0], lid: blink(i, t), look: [.35 * sin(t * .6 + i), .2 * cos(t * .5 + i * 2)], anger: 0, fear: 0 };
    // shock: someone near flew out
    for (const e of EXITS) { if (e.id === id) continue; const u = t - e.t; if (u < 0 || u > 1.3) continue; const d = Math.hypot(st[0] - e.x, st[1] - e.y); if (d > 360) continue;
      const k = u < .1 ? u / .1 : 1 - Math.max(0, (u - .9) / .4); o.mouth = 'gaspP'; o.wide = k; o.brow = 'up'; o.fear = .5 * k; o.lid = 0; o.look = [cl((e.x - st[0]) / 200, -1, 1), cl((e.y - st[1]) / 200, -1, 1)];
      o.jit = [3 * k * sin(t * 94), 2 * k * cos(t * 81)]; }
    // anger: hit hard by someone
    for (const h of HITS) { if (h.a !== id && h.b !== id) continue; const u = t - h.t; if (u < 0 || u > .7) continue; if (o.mouth === 'gaspP') continue;
      const k = u < .08 ? u / .08 : 1 - Math.max(0, (u - .45) / .25); o.mouth = 'clenchP'; o.brow = 'angry'; o.anger = .8 * k; o.lid = 0; const other = bs(h.a === id ? h.b : h.a, t); if (other) o.look = [cl((other[0] - st[0]) / 120, -1, 1), cl((other[1] - st[1]) / 120, -1, 1)]; }
    // falling
    if (OUT[id] != null && t >= OUT[id] && st[6] === 2 && !['BR', 'NL'].includes(id)) { o.mouth = FALLMOUTH[id] || 'yellT'; o.wide = 1; o.brow = id === 'NG' ? 'up' : 'worried'; o.lid = 0; o.look = [0, -1]; o.fear = id === 'NG' ? 0 : .6; o.flail = true; }
    return o;
  }

  // ---------------- drawing one ball ----------------
  const angerFill = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, r * .5); g.addColorStop(0, `rgba(235,20,20,${.95 * k})`); g.addColorStop(.55, `rgba(235,20,20,${.45 * k})`); g.addColorStop(1, 'rgba(235,20,20,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); };
  const drop = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#9FE4FF'; c.strokeStyle = INK; c.lineWidth = .18 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - .25 * s, y - .1 * s, .14 * s, .25 * s, -.3, 0, TAU); c.fill(); c.restore(); };
  const sweat = (t, side = 1, n = 2) => (c, r) => { for (let i = 0; i < n; i++) { const u = (t * 1.6 + i / n) % 1, x = side * (.5 + .45 * u) * r * (i % 2 ? 1 : -.9), y = (-.8 + .95 * u * u) * r; drop(c, x, y, .1 * r, 1 - u * .6); } };
  const flailArms = t => (c, r) => { for (const s of [-1, 1]) { const a = sin(t * 13 + s) * .5; FUF.glove(c, s * .8 * r, -.1 * r, s * (1.15 + .1 * sin(t * 11 + s)) * r, (-.75 + .15 * sin(t * 15 + s * 2)) * r, .34 * r, s * .4 + a, 'open'); } };
  const legs = (t, o = {}) => (c, r) => {   // stubby legs under the ball: o.spread, o.slide (feet shifted, r·.15 per unit), o.kick (dangling), o.bent (one leg pulled up)
    c.save(); c.lineCap = 'round';
    for (const s of [-1, 1]) { if (o.only && s !== o.only) continue;
      let hx = s * .32 * r, hy = .78 * r, fx = s * (o.spread ?? .5) * r + (o.slide || 0) * r * .15, fy = 1.12 * r;
      if (o.kick) { fx = s * .3 * r + .12 * r * sin(t * 9 + s * 1.5); fy = 1.18 * r + .05 * r * sin(t * 7 + s); }
      if (o.bent && s === o.bent) { fx = s * .5 * r; fy = .5 * r; }
      c.strokeStyle = INK; c.lineWidth = .2 * r; c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy); c.stroke();
      c.strokeStyle = '#F2EBDD'; c.lineWidth = .13 * r; c.stroke();
      c.fillStyle = '#2A1A14'; c.beginPath(); c.ellipse(fx + s * .06 * r, fy + .03 * r, .14 * r, .08 * r, o.bent && s === o.bent ? -.9 : 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .025 * r; c.stroke();
    }
    c.restore(); };
  function drawBall(c, id, t, st, add = {}) {
    const i = idx[id], r0 = rad(id), r = r0 * st[2], o = Object.assign(mood(id, t, st), add.mood || {}), fit = ARA.outfit(id, t);
    if (o.flail) add.props = [...(add.props || []), flailArms(t)];
    const br = sin(t * 2.4 + i * 1.3), b = { x: 0, y: r, r, id, t, shadow: 0, look: o.look, lid: o.lid, brow: o.brow, browK: o.browK, wide: o.wide, jit: o.jit, fear: o.fear, mouth: o.mouth, mouthK: o.mouthK ?? 1,
      sx: 1 + .025 * br, sy: 1 - .025 * br, eye: o.eye || 1, mouthY: o.mouthY ?? fit.mouthY ?? 0, halo: HALO[id] || 0,
      under: [...(add.under || []), ...(fit.under || [])], inside: [angerFill(o.anger)], props: [...(fit.props || []), ...(add.props || [])], over: [...(add.hideHat ? [] : (fit.over || [])), ...(add.over || [])] };
    Object.assign(b, add.b || {});
    const sq = add.sq ?? st[4], sa = add.sa ?? st[5];
    c.save(); c.translate(st[0], st[1]);
    if (sq) { c.rotate(sa); c.scale(1 - sq, 1 + .55 * sq); c.rotate(-sa); }
    c.rotate((add.rot ?? 0) + st[3]);
    if (add.alpha != null) c.globalAlpha *= add.alpha;
    FUF.ball(c, b);
    c.restore();
  }

  // ---------------- props of the staged scenes ----------------
  // the Swiss mug: white ceramic, red Swiss cross, handle on the right, whipped cream cap + marshmallows (shrinks with `level`),
  // (x, y) = body centre, s = size, a = tilt; steam (3 curls) rises world-up when steam > 0
  function mug(c, x, y, s, a, level, t, steam = 1) {
    const w = s * .66, h = s * .74, rim = s * .1;
    c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK;
    // handle (behind the body)
    c.lineWidth = s * .2; c.beginPath(); c.moveTo(w * .4, -h * .28); c.bezierCurveTo(w * 1.02, -h * .36, w * 1.02, h * .3, w * .4, h * .24); c.stroke();
    c.strokeStyle = '#F4F1EA'; c.lineWidth = s * .11; c.stroke(); c.strokeStyle = INK;
    // body
    const body = new Path2D(); body.moveTo(-w / 2, -h / 2); body.lineTo(-w / 2 * .93, h / 2 - s * .06); body.quadraticCurveTo(-w / 2 * .93, h / 2, -w / 2 * .8, h / 2); body.lineTo(w / 2 * .8, h / 2);
    body.quadraticCurveTo(w / 2 * .93, h / 2, w / 2 * .93, h / 2 - s * .06); body.lineTo(w / 2, -h / 2); body.closePath();
    c.fillStyle = '#FBFAF6'; c.fill(body);
    c.save(); c.clip(body); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(70,60,110,.32)'); c.fillStyle = g; c.fillRect(-w, -h, 2 * w, 2 * h);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-w * .36, -h * .38, w * .07, h * .72); c.restore();
    c.lineWidth = s * .055; c.stroke(body);
    // red Swiss cross on the white mug
    const k = s * .075; c.fillStyle = '#DA291C'; c.beginPath(); c.rect(-k * .55 - w * .04, -k * 1.7 + h * .06, k * 1.1, k * 3.4); c.rect(-k * 1.7 - w * .04, -k * .55 + h * .06, k * 3.4, k * 1.1); c.fill();
    c.lineWidth = s * .02; c.strokeStyle = 'rgba(120,0,0,.6)'; c.stroke(); c.strokeStyle = INK;
    // rim: the cocoa surface inside (seen a little from above)
    c.fillStyle = '#5A2A12'; c.beginPath(); c.ellipse(0, -h / 2, w / 2, rim, 0, 0, TAU); c.fill(); c.lineWidth = s * .05; c.stroke();
    // whipped cream cap + marshmallows, shrinking as she drinks
    const cr = cl(level); if (cr > .05) {
      const ch = s * .34 * cr, puffs = [[-.3, .0, .2], [.0, -.05, .24], [.28, .0, .19], [-.12, -.45, .17], [.14, -.42, .17], [.0, -.75, .12]];
      c.save(); c.translate(0, -h / 2 - rim * .2);
      const cream = new Path2D(); for (const [px, py, pr] of puffs) { if (py < -.5 && cr < .5) continue; cream.moveTo(px * w + pr * w, py * ch); cream.arc(px * w, py * ch, pr * w * (.6 + .4 * cr), 0, TAU); }
      c.fillStyle = '#FFFDF5'; c.lineWidth = s * .05; c.stroke(cream); c.fill(cream);
      c.fillStyle = 'rgba(210,200,190,.5)'; c.save(); c.clip(cream); c.beginPath(); c.ellipse(w * .2, ch * .05, w * .3, ch * .4, 0, 0, TAU); c.fill(); c.restore();
      const ms = [[-.28, -.2, .3, '#FFD1E0'], [.22, -.28, -.25, '#FFFFFF'], [-.02, -.58, .15, '#FFE6A8']].slice(0, cr > .6 ? 3 : cr > .3 ? 2 : 1);
      for (const [mx, my, mr, col] of ms) { c.save(); c.translate(mx * w, my * ch - s * .04); c.rotate(mr); c.fillStyle = col; c.beginPath(); c.roundRect(-s * .075, -s * .06, s * .15, s * .12, s * .03); c.fill(); c.lineWidth = s * .03; c.stroke(); c.restore(); }
      c.restore();
    }
    c.restore();
    // steam: three wavy curls rising world-up from the cream
    if (steam > 0) { c.save(); c.lineCap = 'round'; c.lineWidth = s * .055;
      for (let i = 0; i < 3; i++) { const u = (t * .55 + i / 3) % 1, sx = x + (i - 1) * s * .2 + sin(a) * s * .3, sy = y - h * .5 - s * .25 * cl(level) - s * .1 - u * s * .9;
        c.strokeStyle = `rgba(255,255,255,${.75 * steam * sin(u * PI)})`; c.beginPath(); c.moveTo(sx, sy);
        for (let j = 1; j <= 8; j++) { const v = j / 8; c.lineTo(sx + s * .08 * sin(v * 7 + t * 3 + i * 2) * (1 + v), sy - v * s * .55); } c.stroke(); }
      c.restore(); }
    if (window.TL) TL.obj(c, 'mug', x, y, s * .45);
  }
  function lightBeam(c, x, y, k, t) {   // a holy beam from above onto (x, y)
    if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(x, y - 700, x, y + 40); g.addColorStop(0, `rgba(255,245,200,${.0})`); g.addColorStop(.3, `rgba(255,245,200,${.28 * k})`); g.addColorStop(1, `rgba(255,240,180,${.5 * k})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x - 30, y - 700); c.lineTo(x + 30, y - 700); c.lineTo(x + 70, y + 40); c.lineTo(x - 70, y + 40); c.closePath(); c.fill();
    for (let i = 0; i < 14; i++) { const u = (t * .25 + hash(i)) % 1, px = x + (hash(i * 3) - .5) * 90 * (.5 + u), py = y - 650 + u * 650; c.fillStyle = `rgba(255,250,220,${.7 * k * sin(u * PI)})`; c.beginPath(); c.arc(px, py, 2 + 2 * hash(i * 5), 0, TAU); c.fill(); }
    c.fillStyle = (() => { const q = c.createRadialGradient(x, y, 0, x, y, 90); q.addColorStop(0, `rgba(255,250,210,${.45 * k})`); q.addColorStop(1, 'rgba(255,250,210,0)'); return q; })(); c.beginPath(); c.arc(x, y, 90, 0, TAU); c.fill();
    c.restore();
  }
  function dust(c, x, y, u, s = 1, dir = 0) { if (u <= 0 || u >= 1) return; c.save(); for (let i = 0; i < 5; i++) { const a = PI + i * .5 - .2, d = 10 + 40 * eo(u); c.fillStyle = `rgba(225,222,255,${.55 * (1 - u)})`; c.beginPath(); c.arc(x + cos(a) * d * s + dir * 30 * u * s, y + sin(a) * d * .4 * s - 8 * u, (8 + 9 * u) * s, 0, TAU); c.fill(); } c.restore(); }
  function sparks(c, x, y, dx, dy, nx, ny, t, k, seed) {   // floor sparks from a slipping foot: spray along (dx, dy) and away from the floor (nx, ny)
    if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const u = (t * 2.6 + hash(seed + i * 1.7)) % 1, sp = 40 + 50 * hash(seed + i * 3.1), up = 18 + 26 * hash(seed + i * 5.3);
      const px = x + dx * sp * u + nx * up * u, py = y + dy * sp * u + ny * up * u + 30 * u * u, vx = dx * sp + nx * up, vy = dy * sp + ny * up + 60 * u, L = .09;
      c.strokeStyle = `rgba(255,${200 + 40 * hash(i)},${90 + 60 * hash(i + 2)},${k * (1 - u)})`; c.lineWidth = 3 - 1.5 * u; c.beginPath(); c.moveTo(px, py); c.lineTo(px - vx * L, py - vy * L); c.stroke(); }
    c.restore(); }
  function painStars(c, x, y, r, t, k) {   // little pain stars circling above the head (world up)
    if (k <= 0) return; c.save(); c.globalAlpha *= k;
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3, px = x + cos(a) * r * .85, py = y - r * 1.75 + sin(a) * r * .22, s = r * (.2 + .05 * sin(a));
      c.fillStyle = '#FFE14A'; c.strokeStyle = INK; c.lineWidth = r * .04; ARA.starN(c, px, py, s, 5, .45, a); c.fill(); c.stroke(); }
    c.restore(); }

  // ---------------- staged looks: returns `add` for drawBall + extra world drawing ----------------
  const wallRot = (st, ring) => Math.atan2(st[1] - ring.cy, st[0] - ring.cx) - PI / 2;
  const sumoPush = t => t >= 18.2 && t < SUMO.T_CHARGE;
  function sumoAdd(id, t, st, ring) {
    const push = ST.track(SUMO.push, t), dp = (ST.track(SUMO.push, t + .05) - push) / .05, q = SUMO.quiver(t), inS = eo(seg(t, SUMO.t0, SUMO.t0 + SUMO.blend));
    const s = id === 'AR' ? -1 : 1;   // the opponent is on the local −x side for Argentina, +x for Brazil
    const strain = .75 + .25 * sin(t * 5.3 + s), toOpp = Math.atan2(...(() => { const o = bs(id === 'AR' ? 'BR' : 'AR', t) || st; return [o[1] - st[1], o[0] - st[0]]; })());
    if (id === 'AR' && t >= SUMO.T_DODGE) { const u = seg(t, SUMO.T_DODGE, SUMO.T_DODGE + .75), land = t > SUMO.T_DODGE + .75;
      const wave = land && t > 24.6 && t < 26.4 ? (c, r) => FUF.glove(c, -.8 * r, 0, -1.15 * r, (-.65 + .05 * sin(t * 14)) * r, .3 * r, -.6 + .35 * sin(t * 14), 'open') : null;
      return { rot: wallRot(st, ring) + .3 * sin(PI * u), under: [legs(t, { spread: land ? .45 : .3 })], props: wave ? [wave] : [],
        mood: { mouth: 'smugP', brow: 'sly', look: land ? [-.8, .6] : [-.6, .3], lid: .35 } }; }
    if (t < SUMO.T_CHARGE) {   // forehead to forehead: leaning in, faces turned to each other, cheeks puffed, sweat, feet slipping back
      const lean = (.34 + .05 * strain) * inS;
      return { rot: wallRot(st, ring) - s * -lean, under: [legs(t, { spread: .45, slide: -s * (.7 + cl(Math.abs(dp) * 20, 0, .7)) * inS + q * 200 })],
        props: [sweat(t + (s > 0 ? .3 : 0), s, 3)], sq: .07 * inS * strain, sa: toOpp,
        b: { faceX: .3 * s * inS },
        mood: { mouth: 'puffP', mouthK: 1.25 + .1 * strain, brow: 'angry', browK: 1.35, anger: (s > 0 ? .55 : .45) * inS, look: [s, -.15], lid: .12, jit: [q * 300, 0] } };
    }
    if (t < T_FLIP) { const u = seg(t, SUMO.T_CHARGE, SUMO.T_EXIT);   // Brazil charges into empty air
      return { rot: wallRot(st, ring) + .35 + .4 * u, under: [legs(t, { spread: .7 })], props: [flailArms(t)], mood: { mouth: 'gaspP', brow: 'up', wide: 1, look: [1, .6], lid: 0 } }; }
    // «the diving footballer»: one somersault, then theatrical agony — both hands on the knee, oval wail, one eye squeezed, a huge tear
    const f = eio(seg(t, T_FLIP, T_AGONY)), ag = seg(t, T_AGONY - .15, T_AGONY + .1), sob = sin(t * 9);
    return { rot: -TAU * f + .12 * sin(t * 6) * ag, under: [legs(t, { only: -1, spread: .3 })],
      props: [(c, r) => {
        // the «injured» leg pulled up in front, both hands clutching the knee
        const kx = .98 * r + .03 * r * sob, ky = .42 * r; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(.3 * r, .72 * r); c.lineTo(kx, ky); c.lineTo(.88 * r, 1.02 * r);
        c.strokeStyle = INK; c.lineWidth = .22 * r; c.stroke(); c.strokeStyle = '#F2EBDD'; c.lineWidth = .14 * r; c.stroke();
        c.fillStyle = '#2A1A14'; c.beginPath(); c.ellipse(.96 * r, 1.06 * r, .15 * r, .085 * r, .2, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .025 * r; c.stroke(); c.restore();
        FUF.glove(c, .7 * r, -.05 * r, kx - .02 * r, ky - .12 * r, .3 * r, 1.2, 'fist'); FUF.glove(c, -.2 * r, .7 * r, kx - .04 * r, ky + .1 * r, .3 * r, 1.9, 'fist');
        c.save(); c.strokeStyle = INK; c.lineWidth = .065 * r; c.lineCap = 'round'; c.lineJoin = 'round';   // left eye squeezed shut «>»
        c.beginPath(); c.moveTo(-.44 * r, -.24 * r); c.lineTo(-.22 * r, -.13 * r); c.lineTo(-.44 * r, -.02 * r); c.stroke(); c.restore();
        if (ag > 0) { const u = (t * .7) % 1; drop(c, .36 * r, (-.0 + .55 * eo(u)) * r, .2 * r * ag, 1 - .5 * u);   // the huge tear rolling down
          c.save(); c.strokeStyle = 'rgba(127,214,255,.85)'; c.lineWidth = .07 * r * ag; c.lineCap = 'round'; c.beginPath(); c.moveTo(.33 * r, -.02 * r); c.quadraticCurveTo(.38 * r, .2 * r, .36 * r, (.0 + .55 * eo(u)) * r - .2 * r); c.stroke(); c.restore(); }
      }],
      b: { hideL: true, browL: 'worried', browR: 'worried', browK: 1.6 }, stars: ag,
      mood: { mouth: 'gaspP', mouthK: .95 + .12 * sob, brow: 'worried', lid: 0, look: [-.2, -.7], anger: 0, wide: .3, jit: [1.5 * sin(t * 60), 0] } };
  }
  // world-space extras of the sumo: four arms pushing the opponent, dust + sparks under the slipping feet
  function sumoExtras(c, t, ring, A, B) {
    const r = SUMO.r, inS = eo(seg(t, SUMO.t0 + .2, SUMO.t0 + SUMO.blend + .2)), ux = (B[0] - A[0]), uy = (B[1] - A[1]), D = Math.hypot(ux, uy) || 1, u = [ux / D, uy / D];
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; let v = [-u[1], u[0]]; if (v[0] * (ring.cx - mx) + v[1] * (ring.cy - my) < 0) v = [-v[0], -v[1]];
    const push = ST.track(SUMO.push, t), dp = (ST.track(SUMO.push, t + .05) - push) / .05, shove = cl(Math.abs(dp) * 30);
    // feet: dust and sparks, sprayed backwards (away from the opponent)
    for (const [X, d, sd] of [[A, u, 1], [B, [-u[0], -u[1]], 7]]) {
      const n = [(X[0] - ring.cx), (X[1] - ring.cy)], nl = Math.hypot(...n); n[0] /= nl; n[1] /= nl;
      for (const fs of [-.25, .2]) { const fx = X[0] + n[0] * 1.12 * r - d[0] * (.25 + fs) * r, fy = X[1] + n[1] * 1.12 * r - d[1] * (.25 + fs) * r;
        sparks(c, fx, fy, -d[0], -d[1], -n[0], -n[1], t + sd + fs, (.45 + .55 * shove) * inS, sd + fs * 10);
        for (let i = 0; i < 2; i++) dust(c, fx, fy, (t * 1.4 + i * .5 + sd * .13 + fs) % 1, .55 + .3 * shove, -d[0]); }
    }
    // arms: each ball pushes the other's upper and lower shoulder (arms cross above and below the faces)
    const q = SUMO.quiver(t) * 400;
    for (const [X, d, lat, hl] of [[A, u, [.82, -.8], [.93, -.93]], [B, [-u[0], -u[1]], [.7, -.68], [.84, -.84]]]) for (let k = 0; k < 2; k++) {
      const ax = X[0] + d[0] * .5 * r + v[0] * lat[k] * r, ay = X[1] + d[1] * .5 * r + v[1] * lat[k] * r;
      const O = [X[0] + d[0] * D, X[1] + d[1] * D], tx = O[0] - d[0] * .08 * r + v[0] * hl[k] * r, ty = O[1] - d[1] * .08 * r + v[1] * hl[k] * r;
      const hx = lerp(ax + d[0] * .3 * r, tx, inS) + q, hy = lerp(ay + d[1] * .3 * r, ty, inS);
      FUF.glove(c, ax, ay, hx, hy, .3 * r, Math.atan2(d[1], d[0]) + PI / 2 + (k ? .25 : -.25), 'open', { bend: (k ? 1 : -1) * 6 });
    }
  }
  function hangLook(id, t, st, ring) {
    if (id === 'CH') {
      const sip = Math.max(sin(PI * seg(t, ...SH.sip1)), sin(PI * seg(t, ...SH.sip2))), shrug = eio(seg(t, SH.shrug[0], SH.shrug[0] + .35)) * (1 - eio(seg(t, SH.shrug[1] - .35, SH.shrug[1])));
      // «ну, нейтралитет»: lip shapes per syllable (ну / ней / тра / ли / тет)
      const TALK = [[0, 'ohP', .65], [.17, 'flatP', 1], [.27, 'gaspP', .45], [.42, 'smileT', 1], [.55, 'gaspP', .6], [.7, 'pressP', 1], [.8, 'gaspP', .4], [.93, 'flatP', 1]];
      const tu = seg(t, ...SH.talk), talking = t > SH.talk[0] && t < SH.talk[1], sy = TALK.filter(k => k[0] <= tu).pop();
      const mouth = talking ? sy[1] : sip > .3 ? 'pressP' : shrug > .3 ? 'smileT' : 'flatP';
      return { rot: wallRot(st, ring) + .1 * shrug * sin(PI * seg(t, SH.shrug[0], SH.shrug[1])), under: [legs(t, { spread: .4 })], sq: .05 * shrug, sa: wallRot(st, ring),
        mood: { mouth, mouthK: talking ? sy[2] : 1, brow: shrug > .2 ? 'up' : sip > .3 ? 'flat' : 'flat', browK: 1 + .5 * shrug, lid: sip > .3 ? .55 : shrug > .2 ? .1 : .42 + .08 * sin(t), look: shrug > .2 ? [0, .15] : sip > .3 ? [.3, .2] : [-.7, .4], mouthY: -.03 * shrug },
        sip, shrug };
    }
    // NL
    if (t < HANG.T_IN) return { rot: wallRot(st, ring), mood: { mouth: 'ohP', brow: 'worried', wide: .5, look: [-.3, .8], lid: 0 } };
    if (t < HANG.T_GRAB) return { rot: 0, under: [legs(t, { kick: 1 })], props: [flailArms(t)], mood: { mouth: 'gaspP', brow: 'up', wide: 1, look: [0, -1], lid: 0, fear: .5 } };
    if (t < HANG.T_LET) { const slipping = t > HANG.T_SLIP0, tr = slipping ? 2.6 : 1.4;   // pleading: worried brows, big shining wet eyes, trembling
      const look = slipping ? [.15, -1] : [.95, .05];
      return { rot: .025 * sin(t * 47) * tr, under: [legs(t, { kick: 1 })], props: [shine(look, 1.2)],
        mood: { mouth: 'wavyP', mouthK: .8, brow: 'worried', browK: 1.5, wide: .35, eye: 1.2, look, lid: 0, fear: slipping ? .6 : .3, jit: [1.2 * tr * sin(t * 70), .8 * tr * cos(t * 63)] }, hands: true }; }
    return { rot: 0, under: [legs(t, { kick: 1 })], props: [flailArms(t)], mood: { mouth: 'yellT', brow: 'worried', wide: 1, look: [0, -1], lid: 0, fear: .7 } };
  }
  // shining, wet pleading eyes: two catch-lights on each pupil + a wet line under the eye (same eye geometry as FUF.eyes)
  const shine = (look, es) => (c, r) => { for (const s of [-1, 1]) { const ex = s * .3 * r + look[0] * .05 * r, ey = -.12 * r + look[1] * .03 * r, W = .15 * r * es * 1.063, H = .19 * r * es * 1.035;
    const px = ex + look[0] * W * .45 + s * .01 * r, py = ey + .03 * r + look[1] * H * .4;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px - .022 * r, py - .022 * r, .022 * r, 0, TAU); c.fill(); c.beginPath(); c.arc(px + .02 * r, py + .018 * r, .011 * r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(140,220,255,.95)'; c.lineWidth = .03 * r; c.lineCap = 'round'; c.beginPath(); c.ellipse(ex, ey, W * .92, H * .92, 0, .35 * PI, .65 * PI); c.stroke(); } };
  function nlHands(c, t, st, ring) {   // both hands gripping the upper gap post: palms behind the post, fingers over it; fingers slip one by one
    const r = rad('NL') * st[2], a = HANG.edgeA(ring), pr = ring.R + ring.wall / 2, slips = HANG.SLIPS, tg = [-sin(a), cos(a)], rd = [cos(a), sin(a)];
    const hands = [-1, 1].map(s => { const px = ring.cx + rd[0] * (pr + s * 11) , py = ring.cy + rd[1] * (pr + s * 11); return { s, hx: px + tg[0] * 4, hy: py + tg[1] * 4 + 6 }; });
    c.save(); c.lineCap = 'round';
    for (const { s, hx, hy } of hands) {
      const sh = [st[0] + s * .62 * r, st[1] - .55 * r];
      c.strokeStyle = INK; c.lineWidth = .2 * r; c.beginPath(); c.moveTo(...sh); c.quadraticCurveTo((sh[0] + hx) / 2 + s * 6, (sh[1] + hy) / 2, hx, hy); c.stroke(); c.strokeStyle = '#F2EBDD'; c.lineWidth = .13 * r; c.stroke();
      c.fillStyle = '#F2EBDD'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(hx, hy, .19 * r, .16 * r, a, 0, TAU); c.fill(); c.stroke();
    }
    ARA.post(c, ring, a, t);
    for (const { s, hx, hy } of hands) {   // fingers hooked over the top of the post: hand −1 loses slips 0 and 2, hand +1 loses 1 and 3
      for (let f = 0; f < 3; f++) { const along = (f - 1) * .1 * r * s;
        const si = s < 0 ? [0, 2, null][f] : [1, 3, null][f], ts = si != null ? slips[si] : null, u = ts != null ? seg(t, ts, ts + .25) : 0;
        const fx = hx + rd[0] * along - tg[0] * .2 * r, fy = hy + rd[1] * along - tg[1] * .2 * r - 4 + u * .35 * r; c.globalAlpha = 1 - .85 * u;
        c.fillStyle = '#F2EBDD'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(fx, fy, .06 * r, .1 * r, a + PI / 2, 0, TAU); c.fill(); c.stroke();
        if (ts != null && t > ts && t < ts + .35) { const k = 1 - (t - ts) / .35; c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = 2.5; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(fx + (j - 1) * 6, fy - .15 * r); c.lineTo(fx + (j - 1) * 10, fy - .28 * r); c.stroke(); } } c.globalAlpha = 1; }
    }
    c.restore();
  }
  // Switzerland's arms + the mug, in the ball's frame (rot): idle — mug at the side; sip — at the mouth, tilted; shrug — both palms up, the mug on the right palm
  function chArms(c, t, st, add) {
    const r = rad('CH'), sip = add.sip || 0, sh = add.shrug || 0;
    const lv = 1 - .32 * seg(t, SH.sip1[0] + .25, SH.sip1[1] - .2) - .3 * seg(t, SH.sip2[0] + .2, SH.sip2[1] - .2);
    c.save(); c.translate(st[0], st[1]); c.rotate(add.rot ?? 0);
    if (add.sq) { c.rotate(-(add.rot ?? 0) + add.sa); c.scale(1 - add.sq, 1 + .55 * add.sq); c.rotate(-add.sa + (add.rot ?? 0)); }
    // the mug's spot: idle (side) → at the mouth (sip) → up on the right palm (shrug)
    let mx = lerp(1.02 * r, .46 * r, sip), my = lerp(.2 * r, .4 * r, sip), ma = lerp(0, -.7, sip);
    mx = lerp(mx, 1.32 * r, sh); my = lerp(my, -.62 * r, sh); ma = lerp(ma, .05 * sin(t * 3), sh);
    const s = .78 * r;
    if (sh > .02) {   // left palm up (mirrored), empty
      c.save(); c.scale(-1, 1); FUF.glove(c, .78 * r, .05 * r, lerp(.95, 1.3, sh) * r, lerp(.35, -.28, sh) * r, .3 * r, lerp(.6, -.1, sh), sh > .4 ? 'palmUp' : 'open'); c.restore();
    }
    if (sh > .4) { FUF.glove(c, .78 * r, .05 * r, mx - .02 * r, my + s * .44, .3 * r, -.1, 'palmUp'); mug(c, mx, my, s, ma, lv, t); }
    else { mug(c, mx, my, s, ma, lv, t); FUF.glove(c, .78 * r, .2 * r, mx + s * .5 * cos(ma), my + s * .5 * sin(ma) + .05 * r, .3 * r, .5 + ma, 'fist'); }
    c.restore();
  }
  function prayAdd(id, t, st, ring) {
    if (id === 'VA') return { rot: wallRot(st, ring), mood: { mouth: 'ohP', mouthK: .7 + .2 * sin(t * 7), brow: 'worried', look: [0, -1], lid: .15, wide: .2 },
      props: [(c, r) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); FUF.glove(c, -.85 * r, .3 * r, -.13 * r, .52 * r, .36 * r, .12, 'open', { bend: -6 }); c.restore(); } }] };
    // MX: tips the sombrero forward and gnaws the brim, trembling
    const chew = sin(t * 9), va = bs('VA', t), sd = va && va[0] > st[0] ? 1 : -1;   // Mexico looks at the Vatican, whichever side it is on
    return { rot: wallRot(st, ring), hideHat: true, mood: { mouth: 'biteT', mouthK: .8 + .2 * chew, brow: 'worried', wide: .7, look: [.9 * sd, .1], lid: 0, jit: [2.5 * sin(t * 80), 1.5 * cos(t * 70)], fear: .45 },
      over: [ARA.sombrero(t, .62, { dx: 0, dy: .64 + .025 * chew, rot: PI, sy: 1 }), (c, r) => { c.fillStyle = '#1A0E30'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((-.09 + i * .09) * r, (.43 + .025 * chew) * r, .045 * r, 0, PI); c.fill(); } FUF.glove(c, -.85 * r, .2 * r, -.95 * r, .52 * r, .3 * r, -.5, 'fist'); FUF.glove(c, .85 * r, .2 * r, .95 * r, .52 * r, .3 * r, .5, 'fist'); }, sweat(t, -1, 2)] };
  }

  // ---------------- the frame ----------------
  let LAYER = null, SMALL = null;
  const layerFor = c => { const cv = c.canvas; if (!LAYER) LAYER = document.createElement('canvas'); if (LAYER.width !== cv.width || LAYER.height !== cv.height) { LAYER.width = cv.width; LAYER.height = cv.height; } const l = LAYER.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, LAYER.width, LAYER.height); l.setTransform(c.getTransform()); return l; };
  function stagedAdd(id, t, st, ring, pray) {
    if (t >= SUMO.t0 && t < SUMO.t1 && SUMO.balls.includes(id)) return sumoAdd(id, t, st, ring);
    if (t >= HANG.t0 && t < HANG.t1 && HANG.balls.includes(id)) return hangLook(id, t, st, ring);
    if (pray && PRAY.balls.includes(id) && t < PRAY.t1) return prayAdd(id, t, st, ring);
    return {};
  }
  function draw(c, t, k) {   // k = output width / 1920
    const ring = C.ringAt(cfg, t), cm = cam(t), W = 1920, H = 1080;
    c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
    ARA.background(c, t, W, H, (cm.x - 790) * cm.z, (cm.y - 492) * cm.z);
    c.setTransform(k * cm.z, 0, 0, k * cm.z, k * (768 - cm.x * cm.z + cm.sx), k * (540 - cm.y * cm.z + cm.sy));
    if (window.TL) TL.cam(cm.z);
    // abyss + its swallow flashes
    let fl = 0; for (const e of EXITS) { const te = (e.id === 'BR' ? SUMO.T_FALL_END : e.id === 'NL' ? HANG.T_END - .1 : e.t + cfg.fall.T), u = t - te; if (u > -.1 && u < .5) fl = Math.max(fl, 1 - Math.abs(u - .1) / .4); }
    ARA.abyss(c, t, ring.cx, 950, fl);
    // falling balls (behind the ring), small first
    const live = P.ids.map(id => ({ id, st: bs(id, t) })).filter(o => o.st);
    for (const o of live.filter(o => o.st[6] === 2 && !(o.id === 'NL' && t < HANG.T_LET) && !(o.id === 'BR' && t < SUMO.T_EXIT + .1)).sort((a, b) => a.st[2] - b.st[2])) {
      const add = o.id === 'BR' ? sumoAdd('BR', t, o.st, ring) : o.id === 'NL' ? hangLook('NL', t, o.st, ring) : {};
      drawBall(c, o.id, t, o.st, Object.assign(add, { alpha: cl(o.st[2] / .3) }));
      if (o.id === 'BR' && add.stars) painStars(c, o.st[0], o.st[1], rad('BR') * o.st[2], t, add.stars);
    }
    ARA.ring(c, ring, t);
    // exit flashes at the gap
    for (const e of EXITS) { const u = t - e.t; if (u < 0 || u > .3) continue; c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, 160); g.addColorStop(0, `rgba(255,255,255,${.9 * (1 - u / .3)})`); g.addColorStop(.4, `rgba(255,80,80,${.5 * (1 - u / .3)})`); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(e.x, e.y, 160, 0, TAU); c.fill(); c.restore(); }
    // balls in the ring (+ staged)
    const pray = t >= PRAY.t0 && t < PRAY.t1 + .4;
    if (pray) { const va = bs('VA', t); if (va) lightBeam(c, va[0], va[1] - 20, eo(seg(t, 48.9, 49.5)) * (1 - seg(t, 53.0, 53.6)), t); }
    const spot = spotlight(t), inRing = live.filter(o => o.st[6] !== 2 || (o.id === 'NL' && t < HANG.T_LET && t >= HANG.t0) || (o.id === 'BR' && t >= SUMO.t0 && t < SUMO.T_EXIT + .1));
    const focus = id => spot && spot.ids.includes(id);
    // sumo contact: both drawn 5 px closer (flattened against each other by the squash)
    if (t >= SUMO.t0 && t < SUMO.T_CHARGE) { const a = inRing.find(o => o.id === 'AR'), b = inRing.find(o => o.id === 'BR');
      if (a && b) { const dx = b.st[0] - a.st[0], dy = b.st[1] - a.st[1], d = Math.hypot(dx, dy) || 1, m = 0; a.st = a.st.slice(); b.st = b.st.slice();
        a.st[0] += dx / d * m; a.st[1] += dy / d * m; b.st[0] -= dx / d * m; b.st[1] -= dy / d * m; } }
    // the others: darkened 45 % and slightly blurred while a pair is staged (one layer, one filter)
    const others = inRing.filter(o => !focus(o.id)), lay = spot && spot.k > .01 ? layerFor(c) : c;
    for (const o of others) { const add = stagedAdd(o.id, t, o.st, ring, pray); drawBall(lay, o.id, t, o.st, add);
      if (o.id === 'CH' && t >= HANG.t0 + .3 && OUT.CH == null) chArms(lay, t, o.st, add.sip != null ? add : { sip: 0, shrug: 0, rot: add.rot ?? wallRot(o.st, ring) }); }
    if (lay !== c) {   // darken 45 % (black over the balls only), blur = the layer at half size scaled back up, cross-faded in with spot.k (no canvas filter: slow in software)
      lay.setTransform(1, 0, 0, 1, 0, 0); lay.globalCompositeOperation = 'source-atop'; lay.fillStyle = `rgba(0,0,0,${(.45 * spot.k).toFixed(3)})`; lay.fillRect(0, 0, LAYER.width, LAYER.height); lay.globalCompositeOperation = 'source-over';
      const sw = Math.round(LAYER.width / 2), shh = Math.round(LAYER.height / 2); if (!SMALL) SMALL = document.createElement('canvas'); if (SMALL.width !== sw || SMALL.height !== shh) { SMALL.width = sw; SMALL.height = shh; }
      const sm = SMALL.getContext('2d'); sm.clearRect(0, 0, sw, shh); sm.imageSmoothingQuality = 'high'; sm.drawImage(LAYER, 0, 0, sw, shh);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.globalAlpha = 1 - spot.k; c.drawImage(LAYER, 0, 0); c.globalAlpha = spot.k; c.drawImage(SMALL, 0, 0, LAYER.width, LAYER.height); c.restore();
      const m = spot.at; c.save(); const g = c.createRadialGradient(m.x, m.y, 120, m.x, m.y, 420); g.addColorStop(0, 'rgba(6,4,24,0)'); g.addColorStop(1, `rgba(6,4,24,${.3 * spot.k})`); c.fillStyle = g; c.fillRect(m.x - 3000, m.y - 3000, 6000, 6000); c.restore(); }
    let sumoA = null, sumoB = null;
    for (const o of inRing.filter(o => focus(o.id))) {
      const add = stagedAdd(o.id, t, o.st, ring, pray);
      drawBall(c, o.id, t, o.st, add);
      if (o.id === 'AR') sumoA = o.st; if (o.id === 'BR') sumoB = o.st;
      if (o.id === 'CH' && t >= HANG.t0 + .3 && OUT.CH == null) chArms(c, t, o.st, add.sip != null ? add : { sip: 0, shrug: 0, rot: add.rot });
    }
    if (sumoA && sumoB && sumoPush(t + .6) && t < SUMO.T_CHARGE) sumoExtras(c, t, ring, sumoA, sumoB);
    if (t >= HANG.T_GRAB - .05 && t < HANG.T_LET) { const s = bs('NL', t); if (s) nlHands(c, t, s, ring); }
    // ---- screen space: captions + scoreboard
    c.setTransform(k, 0, 0, k, 0, 0);
    if (t < 3.05) { const u = seg(t, 2.55, 3.05); c.save(); c.globalAlpha = 1 - u; c.translate(768, 66); const p = (1 + .03 * sin(t * 5)) * (1 - .2 * ease.i(u));   // fades and shrinks in place (rising off the top edge = stop-list p.7)
      c.scale(p, p); ARA.label(c, '16 COUNTRIES. 1 SURVIVOR.', 0, 0, 66, { fill: '#FFFFFF', glow: 'rgba(46,242,224,.45)' }); c.restore(); }
    if (t > 49.25 && t < 52.7) { const u = seg(t, 49.25, 49.6), v = seg(t, 52.4, 52.7); c.save(); c.globalAlpha = 1 - v; c.translate(768, 116); const s = ease.back(u) * (1 + .03 * sin(t * 6));
      c.scale(s, s); ARA.label(c, 'ROUND 2', 0, 0, 104, { fill: '#FFB040', glow: 'rgba(255,138,30,.55)' }); c.restore(); }
    ARA.scoreboard(c, ORDER, OUT, t);
  }
  function spotlight(t) {   // focus on the staged pair while the camera is in close (from the stage's t0 = the zoom step)
    const win = [[SUMO.t0, 26.3, ['AR', 'BR']], [HANG.t0, 35.6, ['NL', 'CH']], [PRAY.t0, 52.6, ['VA', 'MX']]];
    for (const [a, b, ids, d] of win) if (t > a && t < b + .4) { const k = eo(seg(t, a, a + .6)) * (1 - seg(t, b, b + .4)); const live = ids.filter(id => bs(id, t)); if (!live.length) return null;
      let x = 0, y = 0; live.forEach(id => { const s = bs(id, t); x += s[0] / live.length; y += s[1] / live.length; }); return { ids, k, at: { x, y } }; }
    return null;
  }
  function meta() { return { end: cfg.dur, exits: EXITS, stages: [['sumo', SUMO], ['hang', HANG], ['pray', PRAY]].map(([name, S]) => ({ name, t0: S.t0, t1: S.t1 })), shots: SHOTS.map(s => ({ t: s.t, d: s.d })) }; }
  return { setData, draw, cam, bs, meta, ORDER, mug, lightBeam, dust, sweat, legs, flailArms, drop, painStars, sparks, shine, angerFill };
})();
