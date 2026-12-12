// tools/arena/scene_lifts.js — long_lifts_1 «ЛИФТЫ НАД ПРОПАСТЬЮ», the whole video: the montage (video time v → which part, which world,
// which game time g), the 4 worlds drawn from their physics (positions_<world>.json — the physics is never run here), the transitions
// (the survivors walk onto the new shore «marked» by the world they passed), the award, emotions from the physics events, the board.
// Stop 1 (storyboard + key frames) uses: setData, shot via CAM_FIX, montage(); the follow camera of the probe comes with the draft.
window.LIFTS1 = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const C = LIFTS_CORE, eo = ease.o, seg = (t, a, b) => cl((t - a) / (b - a));
  const ORDER = ['volcano', 'jungle', 'ice', 'space'], MARK = { volcano: 'soot', jungle: 'wet', ice: 'frost', space: 'stars' };
  const CARD = ['JP', 'BR', 'CH', 'CA', 'MX', 'IN', 'KR', 'TR', 'EG', 'KE', 'ZA', 'JM', 'GR', 'SE', 'GB', 'FR', 'ES', 'DE', 'US', 'CN', 'AR', 'NP', 'SA', 'VN', 'PT', 'UA', 'BT', 'MA', 'PH', 'NG', 'MN', 'LK'];
  const PICK0 = 3, PICK1 = 8, TRANS = 10, AWARD = 40;
  const D = {}; let SEGS = [], DUR = 0, OUTV = {}, WOUT = {}, r = 44;
  // ---------------- data + montage ----------------
  function prep(w, P) { const o = { P, R: { world: w, phase: P.phase, cracked: P.cracked, splash: P.splash, threats: P.threats, breaks: P.breaks }, idx: Object.fromEntries(P.ids.map((id, i) => [id, i])),
      EV: P.events, OUT: {}, HOW: {}, PLOP: {}, LAND: {}, JUMPS: [], FIN: {} };
    for (const e of P.events) { if (e.type === 'out') { o.OUT[e.id] = e.t; o.HOW[e.id] = e.how; } if (e.type === 'plop') o.PLOP[e.id] = e; if (e.type === 'land') (o.LAND[e.id] = o.LAND[e.id] || []).push(e); if (e.type === 'jump') o.JUMPS.push(e); if (e.type === 'finish') o.FIN[e.id] = e.t; }
    o.gEnd = Math.max(...P.events.filter(e => e.type === 'finish' || e.type === 'plop').map(e => e.t)) + 4; return o; }   // + «N left!» and a breath
  function setData(all) {
    for (const w of ORDER) D[w] = prep(w, all[w]); r = D.volcano.P.r;
    // space: slow motion on the key jumps of the duel (card «ЛИФТЫ»: замедление) — game intervals played at 0.4×
    const S = D.space, jpOut = S.OUT.JP, npJ = S.JUMPS.filter(e => e.id === 'NP'), npFin = S.FIN.NP;
    S.slow = [[jpOut - 1.0, jpOut + .5, .4], [npJ[npJ.length - 2].t - .1, npJ[npJ.length - 2].tLand + .2, .5], [npFin - 1.25, npFin + .35, .35]];
    S.gEnd = npFin + 16;   // Nepal on the shore: the quiet moment + «Wait… who is that?!» + «NEPAL!»
    SEGS = []; let v = 0;
    SEGS.push({ kind: 'game', w: 'volcano', v0: 0, v1: D.volcano.gEnd + (PICK1 - PICK0), pick: true }); v = SEGS[0].v1;
    for (const w of ORDER.slice(1)) { SEGS.push({ kind: 'trans', w, from: ORDER[ORDER.indexOf(w) - 1], v0: v, v1: v + TRANS }); v += TRANS;
      const len = w === 'space' ? vLenSlow(D.space, D.space.gEnd) : D[w].gEnd; SEGS.push({ kind: 'game', w, v0: v, v1: v + len }); v += len; }
    SEGS.push({ kind: 'award', v0: v, v1: v + AWARD }); DUR = v + AWARD;
    OUTV = {}; WOUT = {}; for (const w of ORDER) for (const id of Object.keys(D[w].OUT)) { OUTV[id] = vOf(w, D[w].OUT[id]) + .35; WOUT[id] = w; }
    return DUR; }
  const vLenSlow = (S, g) => { let v = g; for (const [a, b, f] of S.slow) v += (Math.min(g, b) - Math.min(g, a)) * (1 / f - 1); return v; };
  function gOfSlow(S, dv) { let g = 0, v = 0; for (const [a, b, f] of S.slow) { if (dv <= v + (a - g)) return g + (dv - v); v += a - g; g = a; const L = (b - a) / f; if (dv <= v + L) return a + (dv - v) * f; v += L; g = b; } return g + (dv - v); }
  function at(v) { const s = SEGS.find(q => v >= q.v0 && v < q.v1) || SEGS[SEGS.length - 1], u = v - s.v0;
    if (s.kind !== 'game') return { ...s, u };
    if (s.pick) return { ...s, g: u < PICK0 ? u : u < PICK1 ? null : u - (PICK1 - PICK0), u };
    return { ...s, g: s.w === 'space' ? gOfSlow(D.space, u) : u, u }; }
  function vOf(w, g) { const s = SEGS.find(q => q.kind === 'game' && q.w === w); if (s.pick) return g < PICK0 ? g : g + PICK1 - PICK0; return s.v0 + (w === 'space' ? vLenSlow(D.space, g) : g); }
  function bs(w, id, g) { const P = D[w].P, f = cl(g * P.fps, 0, P.frames.length - 1), i0 = Math.floor(f), i1 = Math.min(P.frames.length - 1, i0 + 1), u = f - i0, k = D[w].idx[id], a = P.frames[i0][k], b = P.frames[i1][k];
    if (a[3] !== b[3]) return a; return a.map((x, j) => typeof x === 'number' && j !== 3 ? x + (b[j] - x) * u : x); }
  // ---------------- props ----------------
  const glove = (...q) => FUF.glove(...q);
  function arms(kind, t) { return (c, rr) => { const s = .42 * rr, g = (...q) => glove(c, ...q);
    if (kind === 'flail') for (const sd of [-1, 1]) g(sd * .8 * rr, -.1 * rr, sd * (1.15 + .1 * sin(t * 11 + sd)) * rr, (-.75 + .15 * sin(t * 15 + sd * 2)) * rr, .34 * rr, sd * .4 + sin(t * 13 + sd) * .5, 'open');
    else if (kind === 'up') { g(.9 * rr, 0, 1.1 * rr, -.95 * rr, s, -.2, 'open'); g(-.9 * rr, 0, -1.1 * rr, -.95 * rr, s, .2, 'open'); }
    else if (kind === 'cheer') { const w = sin(t * 12) * .2; g(.9 * rr, 0, 1.15 * rr, (-1 + w) * rr, s, -.2, 'fist'); g(-.9 * rr, 0, -1.15 * rr, (-1 - w) * rr, s, .2, 'fist'); }
    else if (kind === 'samba') { const w = sin(t * 9); g(.9 * rr, 0, (1.2 + .2 * w) * rr, (-.8 + .5 * w) * rr, s, -.3, 'open'); g(-.9 * rr, 0, (-1.2 + .2 * w) * rr, (-.3 - .5 * w) * rr, s, .3, 'open'); }
    else if (kind === 'pushR' || kind === 'pushL') { const d = kind === 'pushR' ? 1 : -1; g(d * .9 * rr, -.05 * rr, d * 1.45 * rr, -.15 * rr, s * 1.1, -d * 1.4, 'open'); g(d * .9 * rr, .3 * rr, d * 1.4 * rr, .28 * rr, s * 1.1, -d * 1.5, 'open'); }
    else if (kind === 'wave') { const w = sin(t * 9) * .25; g(.9 * rr, .05 * rr, 1.25 * rr, -.6 * rr, s, -.4 + w, 'open'); }
    else if (kind === 'balance') { const w = sin(t * 9) * .3; g(.85 * rr, 0, 1.4 * rr, (-.2 + w) * rr, s, -.2, 'open'); g(-.85 * rr, 0, -1.4 * rr, (-.2 - w) * rr, s, .2, 'open'); }
    else if (kind === 'hug') { g(.9 * rr, .2 * rr, .45 * rr, .55 * rr, s, -1.4, 'fist'); g(-.9 * rr, .2 * rr, -.45 * rr, .55 * rr, s, 1.4, 'fist'); } }; }
  const calculator = (t, txt) => (c, rr) => { c.save(); c.translate(1.25 * rr, .15 * rr); c.rotate(-.15); const w = .62 * rr, h = .86 * rr;   // CH: a big calculator held in the right glove
    c.fillStyle = '#5A6270'; c.strokeStyle = INK; c.lineWidth = .05 * rr; FRA.rrect(c, -w / 2, -h / 2, w, h, .08 * rr); c.fill(); c.stroke();
    c.fillStyle = '#B8F0B0'; c.fillRect(-w * .4, -h * .42, w * .8, h * .26); c.fillStyle = '#123'; c.font = `900 ${(.17 * rr) | 0}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, -h * .29);
    for (let i = 0; i < 9; i++) { c.fillStyle = i === 8 ? '#F0A030' : '#DDE'; c.fillRect(-w * .38 + (i % 3) * w * .28, -h * .08 + Math.floor(i / 3) * h * .17, w * .2, h * .12); }
    c.restore(); glove(c, .95 * rr, .25 * rr, 1.1 * rr, .35 * rr, .36 * rr, -.6, 'fist'); };
  const chute = k => (c, rr) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .04 * rr;   // US: the little parachute in soot
    for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(s * .7 * rr, -.6 * rr); c.lineTo(s * 1.3 * rr, -2.3 * rr); c.stroke(); }
    c.beginPath(); c.moveTo(-1.6 * rr, -2.2 * rr); c.quadraticCurveTo(0, -3.6 * rr, 1.6 * rr, -2.2 * rr); c.closePath(); c.fillStyle = '#E8E4DA'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(40,30,35,.55)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc((-1.1 + .55 * i) * rr, (-2.6 - .25 * hash(i)) * rr, .2 * rr, 0, TAU); c.fill(); } c.restore(); };
  const trophy = (c, rr) => { c.save(); c.translate(1.3 * rr, -.2 * rr); const s = rr / 60; c.scale(s, s); c.lineWidth = 3; c.strokeStyle = INK;
    c.fillStyle = CLIB.U.grad(c, -30, 0, 30, 0, [[0, '#C98A10'], [.5, '#FFE36A'], [1, '#B07808']]);
    c.beginPath(); c.moveTo(-30, -50); c.lineTo(30, -50); c.quadraticCurveTo(30, 0, 6, 8); c.lineTo(6, 26); c.lineTo(20, 34); c.lineTo(-20, 34); c.lineTo(-6, 26); c.lineTo(-6, 8); c.quadraticCurveTo(-30, 0, -30, -50); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(-34, -30, 12, PI * .5, PI * 1.5); c.stroke(); c.beginPath(); c.arc(34, -30, 12, -PI * .5, PI * .5); c.stroke(); c.restore(); glove(c, 1.0 * rr, .25 * rr, 1.15 * rr, .5 * rr, .36 * rr, -.4, 'fist'); };
  const medal = col => (c, rr) => { c.save(); c.strokeStyle = '#C0302A'; c.lineWidth = .1 * rr; c.beginPath(); c.moveTo(-.4 * rr, -.85 * rr); c.lineTo(0, .55 * rr); c.lineTo(.4 * rr, -.85 * rr); c.stroke();
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = .05 * rr; c.beginPath(); c.arc(0, .7 * rr, .22 * rr, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  // ---------------- emotions (from the events of the ball's own world) ----------------
  const blink = (i, t) => { const p = 2.6 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const IDLEC = ['smileT', 'pressP', 'flatP', 'hmP', 'smugP', 'puffP', 'chewT', 'tightT'];
  function mood(w, id, g, st, v) {
    const W_ = D[w], i = CARD.indexOf(id), fit = CLIB.outfit(id, g), o = { mouth: IDLEC[(i + Math.floor(v / 4)) % IDLEC.length], brow: fit.brow || 'flat', lid: blink(i, v), look: [.5 + .2 * sin(v * .6 + i), .1 * cos(v * .5 + i * 2)], wide: 0, fear: 0, jit: [0, 0], arms: null, tilt: 0, props: [] };
    const land = (W_.LAND[id] || []).filter(e => e.t <= g).pop(), out = W_.OUT[id], how = W_.HOW[id];
    for (const e of W_.EV) { if (e.type !== 'out' || e.id === id) continue; const u = g - e.t; if (u < 0 || u > 1.4) continue; const q = bs(w, e.id, g);
      o.mouth = ['gaspP', 'ohP', 'yellT', 'gulpT'][Math.floor(hash(i * 5.1) * 4)]; o.brow = 'up'; o.wide = u < .1 ? u / .1 : 1 - seg(u, 1, 1.4); o.lid = 0; o.look = [cl((q[0] - st[0]) / 220, -1, 1), cl((q[1] - st[1]) / 220, -1, 1)]; }
    if (st[3] === 0) { const front = W_.P.ids.filter(j => bs(w, j, g)[3] === 0)[0] === id; if (front && id !== 'NP') { o.mouth = 'wavyP'; o.brow = 'worried'; o.fear = .25; o.look = [.9, .5]; o.jit = [1.2 * sin(v * 40), 0]; } }
    if (st[3] === 1) { o.mouth = ['MX', 'BR'].includes(id) ? 'wheeP' : 'clenchP'; o.brow = ['MX', 'BR'].includes(id) ? 'up' : 'angry'; o.lid = 0; o.look = [1, .3]; o.arms = 'up'; }
    if (st[3] === 2 && land && g - land.t < .6) { o.mouth = 'smileT'; o.brow = 'up'; o.look = [.8, .2]; }
    // the victim before its fall: the rule reads on the face (tip: fear grows as the lift rises; sink: looks down; crack: «uh-oh»; threat: stares at the warning)
    if (out != null && st[3] === 2 && g > out - 3.2) { const k = seg(g, out - 3.2, out);
      if (how === 'tip') { o.mouth = 'biteT'; o.brow = 'worried'; o.fear = .8 * k; o.lid = 0; o.look = [0, -.9]; o.jit = [3 * k * sin(g * 85), 0]; o.arms = 'hug'; }
      if (how === 'sink') { o.mouth = 'gulpT'; o.brow = 'worried'; o.fear = .7 * k; o.lid = 0; o.look = [0, 1]; }
      if (how === 'crack' && land && g > land.t + .25) { o.mouth = 'ohP'; o.brow = 'up'; o.wide = 1; o.look = [0, 1]; o.lid = 0; }
      if ((how === 'lava' || how === 'parrots' || how === 'icicle' || how === 'hole') && g > out - 1.0) { o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.lid = 0; o.fear = .6; o.look = how === 'icicle' ? [0, -1] : how === 'lava' ? [0, 1] : [-.8, 0]; }
      if (how === 'slip') { o.mouth = 'gaspP'; o.brow = 'up'; o.wide = 1; o.arms = 'balance'; o.tilt = .25 * sin(g * 14); } }
    if (st[3] === 3 || st[3] === 5) { o.mouth = how === 'hole' ? 'dizzyP' : 'yellT'; o.brow = 'worried'; o.wide = 1; o.lid = 0; o.fear = .6; o.look = [0, -1]; o.arms = 'flail';
      if (id === 'US' && w === 'volcano' && g - out > .45) { o.mouth = 'smugP'; o.brow = 'up'; o.arms = null; o.props.push(chute(seg(g - out, .45, .7))); } }
    if (st[3] === 4) { const u = g - W_.FIN[id]; o.mouth = u < .4 ? 'gaspP' : (i % 2 ? 'laughP' : 'grinT'); o.brow = 'up'; o.arms = u < 2.5 ? 'cheer' : null; o.happy = 1; o.look = [-.6, -.2]; }
    // ---- scenes
    if (id === 'CH' && w === 'jungle' && st[3] === 2 && (W_.LAND.CH || [])[1] && g >= W_.LAND.CH[1].t) { o.props.push(calculator(v, g - W_.LAND.CH[1].t < 1.8 ? '92%' : 'OK!')); o.mouth = 'hmP'; o.brow = 'sly'; o.look = [.9, .5]; o.lid = .3; }
    if (id === 'CA' && w === 'jungle' && st[3] === 0) { o.arms = 'wave'; o.mouth = 'smileT'; o.brow = 'up'; o.look = [-.9, 0]; }
    if (id === 'BR' && w === 'ice' && (st[3] === 2 || st[3] === 1)) { o.arms = 'samba'; o.tilt = .3 * sin(v * 9); o.mouth = 'grinT'; o.brow = 'up'; }
    if (id === 'NP' && w === 'ice' && D.ice.OUT.BT != null && g > D.ice.OUT.BT && g < D.ice.OUT.BT + 3.5) { o.mouth = 'flatP'; o.brow = 'worried'; o.lid = .45; o.look = [-.6, .9]; o.arms = null; o.happy = 0; }
    if (id === 'NP' && st[3] === 0 && !o.wide) { o.mouth = 'smileT'; o.lid = .3; o.brow = 'flat'; }   // the quiet one: calm on every ledge
    return o; }
  // ---------------- one ball ----------------
  function drawBall(c, w, id, g, st, v, m, extra = []) {
    const fit = CLIB.outfit(id, v), i = CARD.indexOf(id), props = [...(fit.props || []), ...m.props]; if (m.arms) props.push(arms(m.arms, v + i));
    const br = sin(v * 2.4 + i * 1.3), tint = LIFTS_WORLDS[w].tint;
    const b = { x: 0, y: r, r, id, t: v, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, jit: m.jit, fear: m.fear, mouth: m.mouth, mouthK: m.mouthK ?? 1, happy: m.happy,
      sx: st[4] * (1 + .025 * br), sy: st[5] * (1 - .025 * br), mouthY: fit.mouthY || 0, rim: `rgba(${tint[0]},${tint[1]},${tint[2]},.55)`, under: fit.under || [], inside: extra, props, over: fit.over || [] };
    if (st[3] === 0 || st[3] === 2 || st[3] === 4) { c.save(); c.fillStyle = 'rgba(10,8,20,.4)'; c.beginPath(); c.ellipse(st[0], st[1] + r * .98, r, r * .2, 0, 0, TAU); c.fill(); c.restore(); }
    c.save(); c.translate(st[0], st[1]); c.rotate(st[2] + m.tilt); FUF.ball(c, b); c.restore();
    if (window.LIFTS_FACES) { const T = c.getTransform(); LIFTS_FACES.push({ id, x: T.a * st[0] + T.e, y: T.d * st[1] + T.f, r: r * T.a * st[4], mouth: m.mouth, brow: m.brow }); }
  }
  const camSet = (c, s, k) => { const z = Math.max(1, k.z), hw = 960 / z, hh = 540 / z, cx = cl(k.x, hw, 1920 - hw), cy = cl(k.y, hh, 1080 - hh); c.setTransform(s * z, 0, 0, s * z, s * (960 - cx * z), s * (540 - cy * z)); };
  const markOf = (id, upto) => { const k = ORDER.indexOf(upto); return k > 0 ? MARK[ORDER[k - 1]] : null; };   // survivors carry the last world they passed
  // ---------------- a game frame ----------------
  function drawGame(c, w, g, v, s, cam) {
    const W_ = D[w], R = W_.R; camSet(c, s, cam || { x: 960, y: 540, z: 1 });
    LFA.bg(c, w); LFW.rails(c, R, g);
    const hz = C.hazards(R, g);
    for (const h of hz) if (h.kind === 'lava' && h.ph === 'warn') LFW.threat(c, h, g);
    for (const p of C.platforms(R, g)) { const brk = R.breaks[p.id], o = {}; if (p.cracked && brk != null && g > brk - .5) { o.spread = seg(g, brk - .38, brk); o.crackK = .55 + .4 * o.spread; } LFW.platform(c, p, g, w, o); }
    for (const h of hz) if (h.kind === 'lava' && h.ph !== 'warn') LFW.threat(c, h, g);
    for (const h of hz) if (h.kind === 'blackhole' || (h.kind === 'icicles' && h.ph === 'warn')) LFW.threat(c, h, g);
    const order = W_.P.ids.map(id => ({ id, st: bs(w, id, g) })).filter(q => q.st[3] !== 5 && q.st[0] > -60 && q.st[0] < 1980).sort((a, b) => (a.st[3] === 3) - (b.st[3] === 3));
    const mk = markOf(null, w), fadeMark = 1 - seg(g, 6, 14);
    for (const q of order) { const m = mood(w, q.id, g, q.st, v), ex = mk && fadeMark > 0 && !W_.OUT[q.id] ? [(c2, rr) => { c2.save(); c2.globalAlpha *= fadeMark; LFW.mark(mk)(c2, rr); c2.restore(); }] : [];
      if (q.st[3] === 3 && W_.HOW[q.id] === 'lava') ex.push(LFW.mark('soot')); drawBall(c, w, q.id, g, q.st, v, m, ex); }
    for (const h of hz) if (h.kind === 'parrots' || (h.kind === 'icicles' && h.ph !== 'warn')) LFW.threat(c, h, g);
    for (const e of Object.values(W_.PLOP)) LFW.splash(c, w, e.x, e.y - 20, (g - e.t) / 1.1);
    LFW.particles(c, w, v);
  }
  // ---------------- transition: the survivors walk onto the new world's shore (marked by the world they passed) ----------------
  function drawTrans(c, sg, v, s) {
    const w = sg.w, W_ = D[w], u = v - sg.v0; c.setTransform(s, 0, 0, s, 0, 0); LFA.bg(c, w); LFW.rails(c, W_.R, 0);
    for (const p of C.platforms(W_.R, 0)) LFW.platform(c, p, 0, w);
    const mk = MARK[sg.from];
    W_.P.ids.forEach((id, j) => { const st = bs(w, id, 0).slice(), del = .25 * j, k = eo(seg(u, del, del + 2.6)); st[0] = lerp(-160 - 40 * j, st[0], k); st[1] -= abs(sin((u - del) * 9)) * 18 * (1 - k) * (k > 0 ? 1 : 0);
      if (st[0] < -60) return; const m = { mouth: IDLEC[(CARD.indexOf(id) + 3) % IDLEC.length], brow: 'flat', lid: blink(j, v), look: [1, 0], wide: 0, fear: 0, jit: [0, 0], arms: k < 1 ? null : null, tilt: 0, props: [] };
      if (id === 'NP') { m.mouth = 'smileT'; m.lid = .3; } drawBall(c, w, id, 0, st, v, m, [LFW.mark(mk)]); });
    LFW.particles(c, w, v);
  }
  // ---------------- the award (middle piece: bg_award + code; the crane pieces of award_anim come with the draft) ----------------
  const POD = { NP: [958, 626, 70], BR: [575, 680, 64], JP: [1339, 708, 62] };
  function drawAward(c, v, s) {
    c.setTransform(s, 0, 0, s, 0, 0); LFA.bg(c, 'award'); const u = v - SEGS[SEGS.length - 1].v0;
    const outs = CARD.filter(id => !POD[id]).sort((a, b) => ORDER.indexOf(WOUT[a]) - ORDER.indexOf(WOUT[b]));
    outs.forEach((id, j) => { const row = j < 15 ? 0 : 1, n = row ? j - 15 : j, x = 120 + n * (row ? 125 : 120) + (row ? 60 : 0), y = row ? 1010 : 905, rr = row ? 46 : 42, i = CARD.indexOf(id);
      const fit = CLIB.outfit(id, v), mk = MARK[WOUT[id]], hop = abs(sin(v * 4 + i)) * 8;
      c.save(); c.translate(x, y - rr - hop); FUF.ball(c, { id, x: 0, y: rr, r: rr, t: v, shadow: 0, look: [cl((958 - x) / 600, -1, 1), -.6], lid: blink(i, v), brow: 'up', mouth: ['smileT', 'grinT', 'ohP', 'laughP', 'smugP', 'tongueP'][i % 6], sx: 1, sy: 1, mouthY: fit.mouthY || 0,
        rim: 'rgba(255,220,120,.5)', under: fit.under || [], inside: [LFW.mark(mk)], props: [...(fit.props || []), arms(i % 3 ? 'cheer' : 'wave', v + i)], over: fit.over || [] }); c.restore();
      if (window.LIFTS_FACES) LIFTS_FACES.push({ id, x: x * s, y: (y - rr - hop) * s, r: rr * s, mouth: 'award', brow: '' }); });
    for (const [id, [x, y, rr]] of Object.entries(POD)) { const fit = CLIB.outfit(id, v), i = CARD.indexOf(id), win = id === 'NP';
      const props = [...(fit.props || []), medal(win ? '#FFD23A' : id === 'BR' ? '#D8DDE6' : '#D08A4A')]; if (win) props.push(trophy); else props.push(arms('cheer', v + i));
      c.save(); c.translate(x, y - rr); FUF.ball(c, { id, x: 0, y: rr, r: rr, t: v, shadow: 0, look: win ? [.2, -.3] : [cl((958 - x) / 300, -1, 1), -.3], lid: win ? .3 : 0, brow: 'up', mouth: win ? 'smileT' : id === 'BR' ? 'grinT' : 'smugP', sx: 1, sy: 1, mouthY: fit.mouthY || 0,
        rim: 'rgba(255,220,120,.6)', under: fit.under || [], inside: id === 'NP' ? [] : [LFW.mark(id === 'BR' || id === 'JP' ? 'stars' : 'frost')], props, over: fit.over || [] }); c.restore();
      if (window.LIFTS_FACES) LIFTS_FACES.push({ id, x: x * s, y: (y - rr) * s, r: rr * s, mouth: 'award', brow: '' }); }
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const x = hash(i * 3.1) * 1920, y = ((hash(i * 1.9) * 1200 + v * (80 + 60 * hash(i))) % 1200) - 60; c.fillStyle = ['#FFD23A', '#FF5AA0', '#5AD2FF', '#9BFF6A'][i % 4]; c.save(); c.translate(x, y); c.rotate(v * 3 + i); c.fillRect(-5, -2.5, 10, 5); c.restore(); } c.restore();
  }
  function draw(c, v, s = 1) { const a = at(v);
    if (a.kind === 'award') return drawAward(c, v, s);
    if (a.kind === 'trans') return drawTrans(c, a, v, s);
    drawGame(c, a.w, a.g ?? PICK0, v, s, window.CAM_FIX);
    c.setTransform(s, 0, 0, s, 0, 0); LFA.board(c, CARD, OUTV, v, { alpha: .9 }); }
  function montage() { return SEGS.map(q => ({ kind: q.kind, w: q.w, v0: +q.v0.toFixed(2), v1: +q.v1.toFixed(2) })); }
  return { setData, draw, at, vOf, bs, montage, D, CARD, get DUR() { return DUR; }, get OUTV() { return OUTV; } };
})();
