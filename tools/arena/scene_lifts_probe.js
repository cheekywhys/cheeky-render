// tools/arena/scene_lifts_probe.js — long_lifts_probe (30–60 s probe of «ЛИФТЫ НАД ПРОПАСТЬЮ»): video time v ↔ game time g
// (the PICK YOUR COUNTRY card 3–8 s is an insert: the game waits under it), camera = a close follow of the hero (fix1) + steps on the events,
// emotions from the physics events (positions.json — the physics is never run here), the card, captions and the board.
window.LIFTS = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const C = LIFTS_CORE, eo = ease.o, eio = ease.io, seg = (t, a, b) => cl((t - a) / (b - a));
  const PICK0 = 3, PICK1 = 8, INS = PICK1 - PICK0;
  const CARD = ['JP', 'BR', 'CH', 'CA', 'MX', 'IN', 'KR', 'TR', 'EG', 'KE', 'ZA', 'JM', 'GR', 'SE', 'GB', 'FR', 'ES', 'DE', 'US', 'CN', 'AR', 'NP', 'SA', 'VN', 'PT', 'UA', 'BT', 'MA', 'PH', 'NG', 'MN', 'LK'];
  const gOf = v => v < PICK0 ? v : v < PICK1 ? null : v - INS, vOf = g => g < PICK0 ? g : g + INS;
  let P = null, R = null, W = null, idx = {}, EV = [], OUT = {}, OUTV = {}, PLOP = {}, LAND = {}, JUMPS = [], HOW = {}, r = 36, DUR = 0, SHOTS = [], BUMPS = [];
  function setData(pos) {
    P = pos; r = P.r; W = LIFTS_WORLDS[P.world]; R = { world: P.world, phase: P.phase, cracked: P.cracked, splash: P.splash, breaks: P.breaks };
    idx = Object.fromEntries(P.ids.map((id, i) => [id, i])); EV = P.events; DUR = vOf(P.dur);
    for (const e of EV) { if (e.type === 'out') { OUT[e.id] = e.t; OUTV[e.id] = vOf(e.t) + .35; HOW[e.id] = e.how; } if (e.type === 'plop') PLOP[e.id] = e; if (e.type === 'land') (LAND[e.id] = LAND[e.id] || []).push(e); if (e.type === 'jump') JUMPS.push(e); }
    buildBursts(); buildShots();
  }
  function bs(id, g) {
    const f = cl(g * P.fps, 0, P.frames.length - 1), i0 = Math.floor(f), i1 = Math.min(P.frames.length - 1, i0 + 1), u = f - i0, k = idx[id], a = P.frames[i0][k], b = P.frames[i1][k];
    if (a[3] !== b[3]) return a; return a.map((x, j) => typeof x === 'number' && j !== 3 ? x + (b[j] - x) * u : x);
  }
  const evOf = (type, id) => EV.find(e => e.type === type && e.id === id);

  // ================= camera (fix1 12.12, card «КАМЕРА»): CLOSE ×1.5 and FOLLOWING the hero; a wide shot only at the start of the game
  // and briefly between events; a step in (0.35 s) on every fall / near miss and back; zoom ≥ 1. The follow is a precomputed smooth
  // track (exponential, τ 0.4 s) over the hero schedule HERO — so the camera never jerks, except the event steps and the cuts (0 s, 8 s).
  const ZF = 1.5, ZW = 1.0, TAU_C = .4, CFPS = 60;
  let HERO = [], TRACK = [];
  function heroAt(id, g) { const s = bs(id, g); let x = s[0], y = s[1];
    if (s[3] === 3 || s[3] === 5) { const o = OUT[id] ?? g, q = bs(id, o); y = lerp(q[1], Math.min(y, 1000), .55); x = lerp(q[0], x, .7); }   // a fall: follow it down only half way
    return { x, y }; }
  function target(v) {
    const g = gOf(v) ?? 0, h = HERO.find(q => v >= q.v0 && v < q.v1) || HERO[HERO.length - 1];
    if (h.wide) return { x: h.x ?? 960, y: h.y ?? 540, z: h.z ?? ZW };
    const ps = h.ids.map(id => heroAt(id, g)), x = ps.reduce((a, p) => a + p.x, 0) / ps.length, y = ps.reduce((a, p) => a + p.y, 0) / ps.length;
    return { x: x + (h.dx ?? 90), y: y - 40 + (h.dy ?? 0), z: h.z ?? ZF }; }
  function buildShots() {
    const S = [], at = (id, g, dx = 0, dy = 0) => { const s = bs(id, g); return { x: s[0] + dx, y: s[1] + dy }; };
    const step = (v0, tin, hold, tout, f, z) => S.push({ v0, tin, v1: v0 + tin + hold, tout, f, z });
    const V = vOf, fin = evOf('finish', 'MX').t;
    // the hero schedule (video time): who the camera follows
    HERO = [
      { v0: 0, v1: PICK0, ids: ['MX'], z: 1.55, dx: 120, cut: 1 },                                   // the hook: MX big from the first frame
      { v0: PICK1, v1: PICK1 + .9, wide: 1, cut: 1 },                                                   // the game starts: the whole abyss
      { v0: PICK1 + .9, v1: V(PLOP.SE.t) - .2, ids: ['SE'], dx: 60 },                                   // SE: the cracked glass
      { v0: V(PLOP.SE.t) - .2, v1: V(PLOP.SE.t) + .7, wide: 1, z: 1.15, x: 760, y: 560 },               // a breath between events
      { v0: V(PLOP.SE.t) + .7, v1: V(PLOP.PT.t) + .1, ids: ['PT'], dx: 70 },                            // PT: the lava jet
      { v0: V(PLOP.PT.t) + .1, v1: V(OUT.KE) + 1.6, ids: ['KE'], dx: -40, dy: 40 },                     // KE: the coward on column 3, tips off
      { v0: V(OUT.KE) + 1.6, v1: V(OUT.KE) + 2.4, wide: 1, z: 1.15, x: 1060, y: 560 },
      { v0: V(OUT.KE) + 2.4, v1: V(fin) + .3, ids: ['MX', 'KR'], dx: 60, z: 1.45 },                     // the scuffle on column 4
      { v0: V(fin) + .3, v1: 1e9, ids: ['MX'], dx: -80, z: 1.5 } ];
    // the smooth track
    // two exponential stages in a row (τ/2 each): the pan starts and ends softly, no sudden start when the hero changes
    TRACK = []; let c = null, d = null; const n = Math.ceil(DUR * CFPS) + 2, a = 1 - Math.exp(-2 / CFPS / TAU_C), mv = (p, T) => { p.x += (T.x - p.x) * a; p.y += (T.y - p.y) * a; p.z += (T.z - p.z) * a; };
    for (let i = 0; i < n; i++) { const v = i / CFPS; if (v >= PICK0 && v < PICK1) { TRACK.push(null); c = d = null; continue; }
      const T = target(v); if (!c) { c = { ...T }; d = { ...T }; } else { mv(c, T); mv(d, c); } TRACK.push({ ...d }); }
    // event steps: in on the hook landing, every fall and the finish (relative: ×1.15 on top of the follow)
    { const g1 = LAND.MX[0].t, p = at('MX', g1); step(g1 - .3, .35, 1.0, .45, () => ({ x: p.x + 40, y: p.y - 10 }), 1.18); }
    for (const id of Object.keys(OUT)) { const g0 = OUT[id], v0 = vOf(g0), how = HOW[id];
      const lead = how === 'lava' ? .8 : how === 'tip' ? .6 : .3, p = at(id, g0 - (how === 'lava' ? .3 : 0));
      step(v0 - lead, .35, lead + .9, .5, v => { const g = gOf(v) ?? g0; const q = at(id, Math.min(g, g0 + .8)); return { x: lerp(p.x, q.x, .5), y: lerp(p.y, q.y, .5) - 20 }; }, 1.15); }
    { const p = at('MX', fin); step(vOf(fin) - .3, .35, 1.4, .6, () => ({ x: p.x - 60, y: p.y - 30 }), 1.12); }
    SHOTS = S.sort((a, b) => a.v0 - b.v0);
    BUMPS = [...Object.keys(OUT).map(id => vOf(OUT[id])), ...Object.values(PLOP).map(e => vOf(e.t))];
  }
  function cam(v) {
    const f = cl(v * CFPS, 0, TRACK.length - 1), i0 = Math.floor(f), A = TRACK[i0] || TRACK[i0 + 1] || { x: 960, y: 540, z: 1 }, B = TRACK[i0 + 1] || A, u = f - i0;
    let c = { x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u), z: lerp(A.z, B.z, u) };
    for (const s of SHOTS) { if (v < s.v0 || v > s.v1 + s.tout) continue; const k = v < s.v0 + s.tin ? eo(seg(v, s.v0, s.v0 + s.tin)) : v <= s.v1 ? 1 : 1 - eio(seg(v, s.v1, s.v1 + s.tout));
      const p = s.f(v); c = { x: lerp(c.x, p.x, .6 * k), y: lerp(c.y, p.y, .6 * k), z: c.z * lerp(1, s.z, k) }; }
    c.z = Math.min(c.z, 1.85);
    let sx = 0, sy = 0; for (const tb of BUMPS) { const u2 = v - tb; if (u2 < 0 || u2 > .3) continue; const k = (1 - u2 / .3) * 7; sx += k * sin(u2 * 150); sy += k * cos(u2 * 120); }
    return { ...c, sx, sy };
  }
  // ================= board vs balls (owner 12.12): the board never hides a ball — where a ball is under it (screen space, ±0.3 s look-around
  // so it fades in/out smoothly) the board goes see-through (alpha .22). BOARD_R = the board rect + a margin (LFA.board: 1436, 58, 388 × 216).
  const BOARD_R = [1436 - 8, 58 - 8, 1824 + 8, 274 + 8];
  const toScreen = (k, x, y) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = cl(k.x, hw, 1920 - hw), cy = cl(k.y, hh, 1080 - hh); return [960 + (x - cx) * z + (k.sx || 0), 540 + (y - cy) * z + (k.sy || 0), z]; };
  function underBoard(v) { const g = gOf(v); if (g == null) return 0; const k = window.CAM_FIX || cam(v);
    for (const id of P.ids) { const st = bs(id, g); if (st[3] === 5) continue; const [x, y, z] = toScreen(k, st[0], st[1]), rr = r * z * 1.25;
      if (x + rr > BOARD_R[0] && x - rr < BOARD_R[2] && y + rr > BOARD_R[1] && y - rr < BOARD_R[3]) return 1; } return 0; }
  function boardCover(v) { let m = 0; for (const d of [-.3, -.2, -.1, 0, .1, .2, .3]) m = Math.max(m, underBoard(v + d) * (1 - Math.abs(d) / .4)); return m; }
  const camSet = (c, s, k) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = cl(k.x, hw, 1920 - hw), cy = cl(k.y, hh, 1080 - hh);
    c.setTransform(s * z, 0, 0, s * z, s * (960 - cx * z + k.sx), s * (540 - cy * z + k.sy)); };

  // ================= arms (gloves) =================
  function arms(kind, t) { return (c, rr) => { const s = .42 * rr, g = (...q) => FUF.glove(c, ...q);
    if (kind === 'flail') for (const sd of [-1, 1]) g(sd * .8 * rr, -.1 * rr, sd * (1.15 + .1 * sin(t * 11 + sd)) * rr, (-.75 + .15 * sin(t * 15 + sd * 2)) * rr, .34 * rr, sd * .4 + sin(t * 13 + sd) * .5, 'open');
    else if (kind === 'up') { g(.9 * rr, 0, 1.1 * rr, -.95 * rr, s, -.2, 'open'); g(-.9 * rr, 0, -1.1 * rr, -.95 * rr, s, .2, 'open'); }
    else if (kind === 'cheer') { const w = sin(t * 12) * .2; g(.9 * rr, 0, 1.15 * rr, (-1 + w) * rr, s, -.2, 'fist'); g(-.9 * rr, 0, -1.15 * rr, (-1 - w) * rr, s, .2, 'fist'); }
    else if (kind === 'pushR') { g(.9 * rr, -.05 * rr, 1.45 * rr, -.15 * rr, s * 1.1, -1.4, 'open'); g(.9 * rr, .3 * rr, 1.4 * rr, .28 * rr, s * 1.1, -1.5, 'open'); }
    else if (kind === 'pushL') { g(-.9 * rr, -.05 * rr, -1.45 * rr, -.15 * rr, s * 1.1, 1.4, 'open'); g(-.9 * rr, .3 * rr, -1.4 * rr, .28 * rr, s * 1.1, 1.5, 'open'); }
    else if (kind === 'wave') { const w = sin(t * 9) * .25; g(.9 * rr, .05 * rr, 1.25 * rr, -.6 * rr, s, -.4 + w, 'open'); }
    else if (kind === 'balance') { const w = sin(t * 9) * .3; g(.85 * rr, 0, 1.4 * rr, (-.2 + w) * rr, s, -.2, 'open'); g(-.85 * rr, 0, -1.4 * rr, (-.2 - w) * rr, s, .2, 'open'); }
    else if (kind === 'hug') { g(.9 * rr, .2 * rr, .45 * rr, .55 * rr, s, -1.4, 'fist'); g(-.9 * rr, .2 * rr, -.45 * rr, .55 * rr, s, 1.4, 'fist'); } }; }
  const drop = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#9FE4FF'; c.strokeStyle = INK; c.lineWidth = .18 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); };
  const sweat = t => (c, rr) => { for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i / 2) % 1; drop(c, (i ? 1 : -.9) * (.5 + .45 * u) * rr, (-.8 + .95 * u * u) * rr, .11 * rr, 1 - u * .6); } };
  const soot = k => (c, rr) => { if (k <= 0) return; c.fillStyle = `rgba(40,30,35,${.55 * k})`; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(20,15,20,${.5 * k})`; c.beginPath(); c.arc((hash(i * 3) - .5) * 1.4 * rr, (hash(i * 7) - .5) * 1.4 * rr, (.12 + .1 * hash(i)) * rr, 0, TAU); c.fill(); } };
  const anger = k => (c, rr) => { if (k <= 0) return; const g = c.createLinearGradient(0, -rr, 0, rr * .5); g.addColorStop(0, `rgba(235,20,20,${.9 * k})`); g.addColorStop(1, 'rgba(235,20,20,0)'); c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); };
  const warm = (c, rr) => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,214,190,.55)'; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); };   // match the warm volcano light

  // ================= emotions from the physics events =================
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const FALLM = { SE: 'yellT', PT: 'wavyP', KE: 'gaspP', KR: 'yellT' };
  function mood(id, g, st, v) {
    const i = idx[id], fit = CLIB.outfit(id, g), o = { mouth: fit.mouth || 'smileT', brow: fit.brow || 'flat', lid: blink(i, v), look: [.5 + .2 * sin(v * .6 + i), .1 * cos(v * .5 + i * 2)], wide: 0, fear: 0, jit: [0, 0], arms: null, tilt: 0, anger: 0, sweat: 0, soot: 0, happy: 0 };
    const land = (LAND[id] || []).filter(e => e.t <= g).pop(), jmp = JUMPS.filter(e => e.id === id && e.t <= g).pop();
    // everybody reacts to a fall nearby in time: gasp + look at it
    for (const e of EV) { if (e.type !== 'out' || e.id === id) continue; const u = g - e.t; if (u < 0 || u > 1.4) continue; const q = bs(e.id, g);
      const k = u < .1 ? u / .1 : 1 - seg(u, 1.0, 1.4); o.mouth = ['gaspP', 'ohP', 'yellT', 'gulpT'][Math.floor(hash(i * 5.1) * 4)]; o.brow = 'up'; o.wide = k; o.lid = 0; o.fear = .3 * k; o.look = [cl((q[0] - st[0]) / 220, -1, 1), cl((q[1] - st[1]) / 220, -1, 1)]; }
    if (st[3] === 0) {   // waiting on the ledge: watch the action; the front one is nervous
      const front = P.ids.filter(j => bs(j, g)[3] === 0)[0] === id;
      const act = P.ids.filter(j => { const s = bs(j, g); return s[3] === 1 || s[3] === 2; }).map(j => bs(j, g)).sort((a, b) => a[0] - b[0])[0];
      if (act && o.mouth !== 'gaspP' && o.mouth !== 'ohP') o.look = [cl((act[0] - st[0]) / 300, -1, 1), cl((act[1] - st[1]) / 300, -1, 1)];
      if (front && o.mouth !== 'gaspP') { o.mouth = 'wavyP'; o.brow = 'worried'; o.fear = .25; o.look = [.9, .5]; o.jit = [1.2 * sin(v * 40), 0]; }
    }
    if (st[3] === 1 && jmp) { const tgtLeft = jmp.to !== 'fin'; o.mouth = id === 'MX' ? 'wheeP' : 'clenchP'; o.brow = id === 'MX' ? 'up' : 'angry'; o.lid = 0; o.look = [1, tgtLeft ? .3 : .6]; o.arms = 'up'; }
    if (st[3] === 2 && land) { const u = g - land.t;
      if (u < .6) { o.mouth = 'smileT'; o.brow = 'up'; o.look = [.8, .2]; } }
    // ---- per-country beats
    if (id === 'MX') { const L0 = LAND.MX[0].t, sh = EV.find(e => e.type === 'shove' && e.id === 'MX'), fin = evOf('finish', 'MX');
      if (g >= L0 && g < L0 + .75) { const u = seg(g, L0, L0 + .75); o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.lid = 0; o.look = [-.6, .9]; o.arms = 'balance'; o.tilt = -.32 * sin(g * 15) * (1 - u) - .12 * (1 - u); o.jit = [2 * sin(g * 60), 0]; }
      else if (g >= L0 + .75 && g < L0 + 1.9) { o.mouth = 'smileT'; o.brow = 'up'; o.lid = .35; o.look = [.2, -.5]; o.sweat = 1; }
      if (st[3] === 2 && g > LAND.MX[2].t + .6 && g < sh.t - .3) { o.mouth = g % 6 < 3 ? 'smugP' : 'grinT'; o.brow = 'sly'; }
      if (sh && g > sh.t - .25 && g < sh.t + .35) { o.mouth = 'clenchP'; o.brow = 'angry'; o.anger = .6; o.lid = 0; o.look = [-1, 0]; o.arms = 'pushL'; }
      if (fin && g >= fin.t) { const u = g - fin.t; o.mouth = u < .5 ? 'gaspP' : 'laughP'; o.happy = u > .5 ? 1 : 0; o.brow = 'up'; o.arms = u < .5 ? 'balance' : 'cheer'; o.look = [-.6, -.2]; o.sweat = u > .5 && u < 2.5 ? 1 : 0; } }
    if (id === 'SE' && LAND.SE) { const L0 = LAND.SE[0].t; if (g >= L0 + .25 && g < OUT.SE) { o.mouth = 'ohP'; o.brow = 'up'; o.wide = seg(g, L0 + .25, L0 + .45); o.look = [0, 1]; o.lid = 0; o.fear = .4; } }
    if (id === 'PT' && LAND.PT) { const sp = P.splash[0].t; if (g >= sp && g < OUT.PT) { const k = seg(g, sp, sp + .3); o.mouth = g < sp + .35 ? 'ohP' : 'gaspP'; o.brow = 'up'; o.wide = k; o.fear = .6 * k; o.lid = 0; o.look = [.2, 1]; o.jit = [2.5 * k * sin(g * 70), 0]; } }
    if (id === 'KE' && LAND.KE && LAND.KE[2]) { const L2 = LAND.KE[2].t; if (g >= L2 + .3 && g < OUT.KE) { const k = seg(g, L2 + .3, L2 + 1.2); o.mouth = 'biteT'; o.mouthK = .8 + .2 * sin(g * 40); o.brow = 'worried'; o.fear = .75 * k; o.lid = 0; o.wide = .4; o.look = [.9, .9]; o.jit = [3 * k * sin(g * 85), 1.5 * k * cos(g * 70)]; o.sweat = 1; o.arms = 'hug'; } }
    if (id === 'KR' && LAND.KR && LAND.KR[2]) { const L2 = LAND.KR[2].t, L3 = LAND.KR[3] ? LAND.KR[3].t : OUT.KR; if (g >= L2 && g < Math.min(L3 - .75, OUT.KR)) { o.mouth = 'smugP'; o.brow = 'sly'; o.look = [1, 0]; o.lid = .35; } }
    // ---- the scuffle on column 4 (fix1): both jump almost together, land on one platform, KR shoves first (MX slides, balances),
    // MX shoves back — KR goes over the edge — and MX jumps to the shore at once (joy). All of it is the physics (shoves in the round plan).
    { const sc = P.scuffle && P.scuffle[0], shK = EV.find(e => e.type === 'shove' && e.id === 'KR'), shM = EV.find(e => e.type === 'shove' && e.id === 'MX');
      if (sc && shK && shM && sc.ids.includes(id)) { const jM = JUMPS.find(e => e.id === 'MX' && e.to === sc.plat), other = id === 'MX' ? 'KR' : 'MX', q = bs(other, g);
        if (jM && g >= jM.t && g < shK.t) { o.look = [cl((q[0] - st[0]) / 120, -1, 1), 0]; o.lid = 0; if (st[3] === 1) { o.mouth = 'clenchP'; o.brow = 'angry'; } else { o.mouth = 'gaspP'; o.brow = 'angry'; o.wide = .5; } }
        if (id === 'KR' && g >= shK.t - .12 && g < shM.t) { o.mouth = 'clenchP'; o.brow = 'angry'; o.anger = .5; o.lid = 0; o.look = [1, 0]; o.arms = g < shK.t + .3 ? 'pushR' : null; }
        if (id === 'MX' && g >= shK.t && g < shM.t - .2) { o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.lid = 0; o.arms = 'balance'; o.tilt = .25 * sin((g - shK.t) * 18); o.look = [-.8, 0]; }
        if (id === 'KR' && g >= shM.t && st[3] === 2) { o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.fear = .6; o.lid = 0; o.arms = 'balance'; o.look = [-1, .3]; } } }
    if (st[3] === 3) { const u = g - OUT[id], how = HOW[id];
      if (how === 'crack' && u < .22) { o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.lid = 0; o.look = [-.2, -.1]; }   // the cartoon «uh-oh» before the drop
      else { o.mouth = FALLM[id] || 'yellT'; o.brow = 'worried'; o.wide = 1; o.lid = 0; o.fear = .6; o.look = [0, -1]; o.arms = 'flail'; }
      if (how === 'lava') o.soot = 1; }
    return mouthRule(id, i, g, v, st, o);
  }
  // ================= mouths (stop-list p.10; standing rule «open mouth only while speaking»): a silent ball keeps an open mouth only in the first
  // 0.45 s after its own beat (its jump / landing / fall / shove / finish, or a fall it reacts to), then the closed one of the same feeling;
  // closed reactions and idle mouths differ by country (no > 30 % same mouth) and the idle one changes every ~4 s (no emotion stuck > 8 s).
  const OPENM = /^(grinT|yellT|roarT|smirkT|biteT|gulpT|clenchP|laughP|wheeP|gaspP|ohP|tongueP|lickP|dizzyP|smileF|smirkF|laugh|grin|roar|bite|scream|chatter|o_big)$/;
  const HAPPYC = ['smileT', 'smugP', 'pressP'], FEARC = ['puffP', 'tightT', 'flatP', 'pressP', 'wavyP'], IDLEC = ['smileT', 'pressP', 'flatP', 'hmP', 'smugP', 'puffP', 'chewT', 'tightT'];
  const CLOSE = { laughP: 'H', wheeP: 'H', grinT: 'H', tongueP: 'H', lickP: 'H', smirkT: 'smugP', smirkF: 'smugP', clenchP: 'tightT', gaspP: 'F', ohP: 'F', yellT: 'F', biteT: 'F', gulpT: 'F', dizzyP: 'F' };
  const speaking = (id, v) => (window.LIFTS_SPEECH || []).some(L => L.who === id && v >= L.start - .05 && v <= L.end + .05);
  function beatT(id, g) {   // the latest beat of this ball (game time) ≤ g
    let t = -9; for (const e of EV) { if (e.t > g) break; if (e.id === id && ['jump', 'land', 'out', 'shove', 'finish', 'hit'].includes(e.type)) t = e.t; else if ((e.type === 'out' || e.type === 'crack') && g - e.t < 1.4) t = Math.max(t, e.t); else if (e.type === 'hit' && (e.a === id || e.b === id)) t = e.t; }
    if (P.splash) for (const sp of P.splash) if (sp.t <= g) t = Math.max(t, sp.t);
    const L0 = LAND[id] && LAND[id][0]; if (id === 'MX' && L0 && g >= L0.t + .75 && g < L0.t + .8) t = L0.t + .75;
    return t; }
  // open-mouth windows per ball (game time): every beat (own jump / land / fall / shove / hit / finish, anyone's fall or crack, the lava warning)
  // opens 0.45 s, but a new window starts only ≥ 0.2 s after the last one closed — so an open mouth never lasts > 0.45 s in a row (p.10 «≤ 0.5 s»)
  let BURST = {};
  function buildBursts() { BURST = {};
    const common = [...EV.filter(e => e.type === 'out' || e.type === 'crack').map(e => e.t), ...(P.splash || []).map(sp => sp.t)];
    for (const id of P.ids) { const own = EV.filter(e => (e.id === id && ['jump', 'land', 'out', 'shove', 'finish'].includes(e.type)) || (e.type === 'hit' && (e.a === id || e.b === id))).map(e => e.t);
      const L0 = id === 'MX' && LAND.MX ? [LAND.MX[0].t + .8] : [];
      const ts = [...own, ...common, ...L0].sort((a, b) => a - b), W = []; let end = -9;
      for (const t of ts) if (t >= end + .2) { W.push([t, t + .45]); end = t + .45; }
      BURST[id] = W; } }
  // per frame: the balls on screen get DIFFERENT mouths (p.10: > 30 % same mouth among ≥ 4 visible is red) — a duplicate takes the next free
  // mouth of the same family (open / closed kept); priority: balls in play first, then the queue from the front
  const FAM = [['smileT', 'smugP', 'pressP', 'hmP', 'chewT', 'puffP', 'tightT', 'flatP', 'wavyP'], ['gaspP', 'ohP', 'yellT', 'gulpT', 'biteT', 'clenchP'], ['laughP', 'wheeP', 'grinT', 'tongueP', 'lickP', 'smirkT']];
  function dedupe(list) {   // list: [{m (mood), vis, pri}]
    const used = new Set(), vis = list.filter(q => q.vis).sort((a, b) => a.pri - b.pri); if (vis.length < 4) return;
    for (const q of vis) { if (!used.has(q.m.mouth)) { used.add(q.m.mouth); continue; }
      const fam = FAM.find(F => F.includes(q.m.mouth)) || FAM[0], alt = fam.find(x => !used.has(x)); if (alt) { q.m.mouth = alt; used.add(alt); } } }
  function mouthRule(id, i, g, v, st, o) {
    if (speaking(id, v)) { o.mouth = 'yellT'; o.mouthK = .65 + .35 * Math.abs(sin(v * 17)); return o; }
    const idleish = !o.wide && !o.fear && !o.happy && !o.anger && !o.arms;
    if (st[3] === 0 && idleish && o.mouth === (CLIB.outfit(id, g).mouth || 'smileT')) { o.mouth = IDLEC[(i * 5 + Math.floor(v / 4 + hash(i * 1.7) * 3)) % IDLEC.length]; return o; }
    if (!OPENM.test(o.mouth)) return o;
    if (BURST[id] && BURST[id].some(w => g >= w[0] && g < w[1])) return o;
    const c = CLOSE[o.mouth] || 'F'; o.mouth = c === 'H' ? HAPPYC[i % HAPPYC.length] : c === 'F' ? FEARC[(i + Math.floor(v / 3)) % FEARC.length] : c; o.mouthK = 1;
    return o; }
  function drawBall(c, id, g, st, v, o = {}) {
    const m = o.m || Object.assign(mood(id, g, st, v), o.mood || {}), fit = CLIB.outfit(id, v), i = idx[id];
    const props = [...(fit.props || [])]; if (m.arms) props.push(arms(m.arms, v + i)); if (m.sweat) props.push(sweat(v));
    const br = sin(v * 2.4 + i * 1.3), lowLight = cl((st[1] - 250) / 750);
    const b = { x: 0, y: r, r, id, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK ?? 1, happy: m.happy,
      sx: st[4] * (1 + .025 * br), sy: st[5] * (1 - .025 * br), mouthY: fit.mouthY || 0, rim: `rgba(255,120,40,${(.35 + .4 * lowLight).toFixed(2)})`,
      under: fit.under || [], inside: [warm, soot(m.soot), anger(m.anger)], props, over: fit.over || [] };
    // contact shadow on the ground (ledge / platform), not in the air
    if (st[3] === 0 || st[3] === 2 || st[3] === 4) { c.save();
      // the shadow lies only on what the ball stands on (the glass / the ledge), never in the air beside it
      if (st[3] === 2 && st[6]) { const p = C.plat(R, st[6], g); c.beginPath(); c.rect(p.x - p.w / 2, p.y - 30, p.w, 60); c.clip(); }
      else if (st[3] === 0) { c.beginPath(); c.rect(-100, 0, W.ledgeL.edge + 100, 1080); c.clip(); } else { c.beginPath(); c.rect(W.ledgeR.edge, 0, 600, 1080); c.clip(); }
      c.translate(st[0], st[1] + r * .98); c.rotate(st[2]); c.fillStyle = 'rgba(20,4,10,.45)'; c.beginPath(); c.ellipse(0, 0, r * 1.0, r * .2, 0, 0, TAU); c.fill(); c.restore(); }
    c.save(); c.translate(st[0], st[1]); c.rotate(st[2] + m.tilt); FUF.ball(c, b); c.restore();
    if (window.LIFTS_FACES) { const T = c.getTransform(); LIFTS_FACES.push({ id, x: T.a * st[0] + T.e, y: T.d * st[1] + T.f, r: r * T.a, mouth: m.mouth, brow: m.brow }); }
  }

  // ================= the game frame =================
  function drawGame(c, v, s) {
    const g = gOf(v), k = window.CAM_FIX || cam(v); camSet(c, s, k);   // CAM_FIX: a fixed camera for review stills only (lifts_closeup.mjs)
    LFA.bg(c, P.world);
    LFA.rails(c, R, g);
    const spl = C.splashes(R, g);
    for (const sp of spl) if (sp.phase === 'warn') LFA.lavaWarn(c, sp, g);
    // platforms: crack spread under the cracked one after its landing
    for (const p of C.platforms(R, g)) { const brk = R.breaks[p.id], o = {}; if (p.cracked && brk != null && g > brk - .5) { o.spread = seg(g, brk - .38, brk); o.crackK = .55 + .4 * o.spread; } LFA.platform(c, p, g, o); }
    // balls: ledge queue (only those in frame), riding, jumping, out; the finished ones
    const order = P.ids.map(id => ({ id, st: bs(id, g) })).filter(q => q.st[3] !== 5 && q.st[0] > -60 && q.st[0] < 1980).sort((a, b) => (a.st[3] === 3) - (b.st[3] === 3));
    for (const sp of spl) if (sp.phase !== 'warn') LFA.lavaJet(c, sp, g);   // the jet BEHIND the balls: the knocked ball is seen flying out of it
    { const kc = window.CAM_FIX || k; for (const q of order) { q.m = mood(q.id, g, q.st, v); const [x, y, z] = toScreen(kc, q.st[0], q.st[1]), rr = r * z;
        q.vis = x > -rr && x < 1920 + rr && y - rr < 1080 + rr && y + rr > -rr; q.pri = q.st[3] === 0 ? 100 - q.st[0] / 20 : q.st[3]; }
      dedupe(order); }
    for (const q of order) drawBall(c, q.id, g, q.st, v, { m: q.m });
    // smoke / lava splash where a ball fell in; a soot puff where the jet hit
    for (const e of Object.values(PLOP)) LFA.puff(c, e.x, e.y - 20, (g - e.t) / 1.1, 1.3, true);
    for (const id of Object.keys(OUT)) if (HOW[id] === 'lava') { const q = bs(id, OUT[id]); LFA.puff(c, q[0], q[1], (g - OUT[id]) / .9, .9, false); }
    LFA.embers(c, v);
    // screen space: caption + board
    c.setTransform(s, 0, 0, s, 0, 0);
    if (v < PICK0) { const u = seg(v, .12, .45), p = eo(u), sc = .6 + .4 * p + .08 * sin(PI * u);
      c.save(); c.globalAlpha = cl(u * 3) * (1 - seg(v, 2.75, 2.98)); c.translate(880, 190); c.scale(sc, sc);
      LFA.label(c, '32 COUNTRIES.', 0, -46, 82, { glow: 'rgba(255,120,40,.5)' }); LFA.label(c, '1 SURVIVOR.', 0, 46, 82, { fill: '#FFD21A', glow: 'rgba(255,120,40,.5)' }); c.restore(); }
    LFA.board(c, CARD, OUTV, v, { alpha: 1 - .78 * boardCover(v) });
    if (v >= PICK1 && v < PICK1 + .14) { c.fillStyle = `rgba(255,240,220,${.6 * (1 - (v - PICK1) / .14)})`; c.fillRect(0, 0, 1920, 1080); }
  }
  // ================= PICK YOUR COUNTRY! (all 32, rows on basalt steps, alive) =================
  function drawPick(c, v, s) {
    c.setTransform(s, 0, 0, s, 0, 0); const L = v - PICK0;
    LFA.bg(c, P.world, { blur: 5, dim: .62 });
    c.fillStyle = 'rgba(40,6,20,.25)'; c.fillRect(0, 0, 1920, 1080);
    const RR = 56, rowY = [392, 566, 740, 914];
    rowY.forEach((y, row) => { const x0 = 960 - 4 * 176 - 40, x1 = 960 + 4 * 176 + 40;   // a basalt step under each row, lava cracks
      c.fillStyle = CLIB.U.grad(c, 0, y - 6, 0, y + 46, [[0, '#4A3440'], [.2, '#2E1E28'], [1, '#160A12']]); FRA.rrect(c, x0, y - 6, x1 - x0, 50, 12); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,140,40,.55)'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 9; i++) { const xx = x0 + 40 + i * 160 + 40 * hash(i + row * 9); c.moveTo(xx, y + 2); c.lineTo(xx + 18, y + 20); c.lineTo(xx + 6, y + 40); } c.stroke(); c.restore(); });
    CARD.forEach((id, n) => { const row = Math.floor(n / 8), col = n % 8, x = 960 + (col - 3.5) * 176, y = rowY[row], i = n;
      const pop = eo(seg(L, .05 + .02 * n, .3 + .02 * n)), sc = pop + .12 * sin(PI * seg(L, .05 + .02 * n, .45 + .02 * n));
      if (sc <= 0) return; const fit = CLIB.outfit(id, v), h = hash(i * 3.7), br = sin(v * 2.6 + i);
      const look = [.25 * sin(v * .9 + i * 1.3), .25 + .15 * cos(v * .7 + i)], wave = h < .28 && L > .8, hop = h > .82 ? abs(sin(v * 5 + i)) * 10 : 0;
      c.save(); c.translate(x, y - hop); c.scale(sc, sc);
      c.fillStyle = 'rgba(10,0,6,.5)'; c.beginPath(); c.ellipse(0, hop + 2, RR * .95, RR * .18, 0, 0, TAU); c.fill();
      const props = [...(fit.props || [])]; if (wave) props.push(arms('wave', v + i));
      FUF.ball(c, { id, x: 0, y: 0, r: RR, t: v, shadow: 0, look, lid: blink(i, v), brow: fit.brow || 'up', mouth: IDLEC[(n + Math.floor(v * .6)) % IDLEC.length],   // closed mouths (silent; Earth speaks): a rotation — the ones in a row always differ, 32 balls = 4 per mouth
        sx: 1 + .03 * br, sy: 1 - .03 * br, mouthY: fit.mouthY || 0, rim: 'rgba(255,120,40,.45)', under: fit.under || [], inside: [warm], props, over: fit.over || [] });
      c.restore();
      if (window.LIFTS_FACES) LIFTS_FACES.push({ id, x: x * s, y: (y - RR - hop) * s, r: RR * s, mouth: 'pick', brow: '' });
      c.save(); c.globalAlpha = pop; c.font = '900 19px "Arial Black"'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#1A0610'; const nm = CLIB.NAME[id]; c.strokeText(nm, x, y + 30); c.fillStyle = '#FFE6C8'; c.fillText(nm, x, y + 30); c.restore(); });
    const u = seg(L, 0, .3), ts = .5 + .5 * eo(u) + .06 * sin(PI * u) + .02 * sin(v * 5);
    c.save(); c.translate(960, 150); c.scale(ts, ts); LFA.label(c, 'PICK YOUR COUNTRY!', 0, 0, 92, { fill: '#FFD21A', glow: 'rgba(255,120,40,.55)' }); c.restore();
    if (L < .14) { c.fillStyle = `rgba(255,240,220,${.6 * (1 - L / .14)})`; c.fillRect(0, 0, 1920, 1080); }
  }
  function draw(c, v, s = 1) { if (v >= PICK0 && v < PICK1) drawPick(c, v, s); else drawGame(c, v, s); }
  // ================= timeline meta for the stop-list (d2/timeline.js): actions = jumps and falls, mustSee = the hero of each follow
  // segment (camera HERO), cuts = the PICK card in / out, speech = window.LIFTS_SPEECH (tools/arena/data/lifts_probe_speech.js, from the sound mix)
  function tlMeta() {
    const actions = [], effects = [], mustSee = [];
    for (const e of JUMPS) { const l = (LAND[e.id] || []).find(q => q.t > e.t) || evOf('finish', e.id); if (l && vOf(l.t) - vOf(e.t) >= .3) actions.push({ start: vOf(e.t), end: vOf(l.t) + .3, name: `${e.id} jump + landing` }); }   // the landing squash / wobble is part of the jump the viewer sees
    for (const id of Object.keys(OUT)) actions.push({ start: vOf(OUT[id]), end: vOf(PLOP[id] ? PLOP[id].t : OUT[id] + 1.2), name: `${id} falls (${HOW[id]})` });
    for (const sp of P.splash) effects.push({ start: vOf(sp.t - .7), end: vOf(sp.t + .9), name: 'lava warning + jet' });
    for (const h of HERO) if (!h.wide && h.v1 - h.v0 >= .8 && h.v0 < DUR) for (const id of h.ids) { const end = Math.min(h.v1, DUR); const o = OUT[id] != null ? Math.min(end, vOf(OUT[id]) + 1.0) : end; if (o - h.v0 >= .6) mustSee.push({ id, from: h.v0 + .3, to: o }); }
    // scenes (one-take video, stop-list p.3): where the camera's hero changes (a wide «breath» before a hero starts that hero's scene) + the PICK card in / out
    const scenes = [PICK0, PICK1]; HERO.forEach((h, k) => { if (k < 3 || h.wide || h.v0 >= DUR - 1) return; const pw = HERO[k - 1].wide ? HERO[k - 1].v0 : h.v0; scenes.push(+pw.toFixed(3)); });
    return { end: DUR, cuts: [PICK0, PICK1], scenes, firstEvent: .4, title: { present: true, required: true }, actions, effects, mustSee,
      speech: (window.LIFTS_SPEECH || []).map(L => ({ who: L.who, start: L.start, end: L.end })) };
  }
  function meta() { return { end: DUR, outs: OUTV, shots: SHOTS.map(x => ({ t: x.v0, d: x.v1 + x.tout - x.v0, z: x.z })), pick: [PICK0, PICK1] }; }
  return { setData, draw, cam, bs, meta, tlMeta, underBoard, boardCover, gOf, vOf, CARD, get DUR() { return DUR; } };
})();
