// tools/arena/keys_long_ring_1.js — STOP 1 of long_ring_1: posed key frames (no physics yet — the whole-video physics comes with the
// draft), the 32-country sheet and 3 thumbnails. Positions are posed by hand + a small deterministic «settle» (gravity + no overlap).
// New drawing for this video: 2-column scoreboard for 32, wall spikes (round 3), deflate «пшш» + ghost, floor tiles falling out
// (semi-final), the small final ring, slow-motion look, crown + confetti. Reuses ARA (ring, background, abyss, labels) and SCN helpers.
window.KEYS = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180;
  const { grad, rgrad, hexA, starN } = CLIB.U;
  const ALL = Object.keys(CLIB.NAME);
  const ORDER = [...ALL].sort((a, b) => CLIB.NAME[a].localeCompare(CLIB.NAME[b]));   // the board: alphabetical, easy to find yours
  const R0 = 44, rOf = id => id === 'VA' ? 27 : R0;
  const RING = { cx: 780, cy: 474, R: 432, wall: 20 };
  const HALO = { BR: 1, AU: 1, ID: 0, SA: 0 };
  // ---------------- tiny helpers ----------------
  const rng = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const ringState = (o = {}) => ({ cx: o.cx ?? RING.cx, cy: o.cy ?? RING.cy, R: o.R ?? RING.R, wall: RING.wall, a: (o.a ?? 90) * D, w: 0, color: o.color || '#2EF2E0', lively: 1,
    gaps: (o.gaps || [o.a ?? 90]).map(g => ({ a: g * D, half: (o.half ?? 9) * D })) });
  const polar = (rs, deg, rad) => [rs.cx + cos(deg * D) * rad, rs.cy + sin(deg * D) * rad];
  // settle: free balls fall (grav px/iter) and push each other apart inside the ring; fixed = { id: [x, y] }
  function settle(ids, rs, o = {}) {
    const R = rs.R, rnd = rng(o.seed || 7), fixed = o.fixed || {};
    const P = ids.map(id => { const f = fixed[id], a = rnd() * TAU, d = Math.sqrt(rnd()) * (R - 60);
      return { id, r: rOf(id), x: f ? f[0] : rs.cx + cos(a) * d, y: f ? f[1] : rs.cy + sin(a) * d * (o.flat ?? 1) + (o.dy || 0), fix: !!f }; });
    for (const [key, f] of Object.entries(fixed)) if (!ids.includes(key)) P.push({ id: key, r: R0, x: f[0], y: f[1], fix: true, obst: true });   // obstacles (staged balls drawn by hand)
    for (let it = 0; it < (o.iters || 500); it++) {
      for (const p of P) if (!p.fix) { p.y += o.grav ?? 0; const dx = p.x - rs.cx, dy = p.y - rs.cy, d = Math.hypot(dx, dy), m = R - p.r - 2; if (d > m) { p.x = rs.cx + dx / d * m; p.y = rs.cy + dy / d * m; } }
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, m = a.r + b.r + (o.gapPx ?? 3);
        if (d < m) { const k = (m - d) / d, wa = a.fix ? 0 : b.fix ? 1 : .5, wb = b.fix ? 0 : a.fix ? 1 : .5; a.x -= dx * k * wa; a.y -= dy * k * wa; b.x += dx * k * wb; b.y += dy * k * wb; } }
    }
    return Object.fromEntries(P.filter(p => !p.obst).map(p => [p.id, [p.x, p.y]]));
  }
  // ---------------- one ball ----------------
  const MOOD = {
    shock: { mouth: 'gaspP', wide: 1, brow: 'up', fear: .5, lid: 0 },
    scream: { mouth: 'gaspP', mouthK: 1.2, wide: 1, brow: 'worried', fear: .6, lid: 0 },
    angry: { mouth: 'clenchP', brow: 'angry', anger: .6, lid: 0 },
    happy: { mouth: 'laughP', brow: 'up', lid: 0 },
    worried: { mouth: 'wavyP', brow: 'worried', fear: .35, lid: 0 },
  };
  function ball(c, T, id, x, y, o = {}) {
    const r = (o.r || rOf(id)) * (o.s || 1), fit = CLIB.outfit(id, T), m = Object.assign({}, o.mood ? MOOD[o.mood] : {}, o.m || {});
    const i = ALL.indexOf(id), br = sin(T * 2.4 + i * 1.3);
    const b = { x: 0, y: r, r, id, t: T, shadow: 0, look: m.look || [.35 * sin(i * 1.7), .2 * cos(i * 2.3)], lid: m.lid ?? (hash(i * 3.3) > .85 ? .5 : 0), brow: m.brow || fit.brow || 'sly',
      browK: m.browK, mouth: m.mouth || fit.mouth, mouthK: m.mouthK ?? 1, wide: m.wide || 0, fear: m.fear || 0, jit: m.jit, eye: m.eye || 1, mouthY: m.mouthY ?? fit.mouthY ?? 0, halo: HALO[id] || 0,
      sx: (1 + .025 * br) * (o.sx || 1), sy: (1 - .025 * br) * (o.sy || 1),
      under: [...(o.under || []), ...(o.hideHat ? [] : (fit.under || []))], inside: m.anger ? [SCN.angerFill(m.anger)] : [], props: [...(fit.props || []), ...(o.props || [])],
      over: [...(o.hideHat ? [] : (fit.over || [])), ...(o.over || [])] };
    Object.assign(b, o.b || {});
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); if (o.alpha != null) c.globalAlpha *= o.alpha; FUF.ball(c, b); c.restore();
  }
  const flail = (T, k = 1) => SCN.flailArms(T * k);
  // impact star «БАМ» between two pushing balls
  function bump(c, x, y, s, T) { c.save(); c.translate(x, y); c.rotate(.2 * sin(T * 9));
    c.fillStyle = '#FFF27A'; c.strokeStyle = INK; c.lineWidth = s * .08; starN(c, 0, 0, s, 9, .55); c.fill(); c.stroke();
    c.fillStyle = '#FF8A1E'; starN(c, 0, 0, s * .55, 9, .55); c.fill(); c.restore(); }
  function speedLines(c, x, y, dx, dy, r, n = 5, col = 'rgba(255,255,255,.75)') { const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; c.save(); c.strokeStyle = col; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * r * .38, l = r * (1.1 + .6 * hash(i * 3.7)), sx = x - ux * r * 1.15 - uy * off, sy = y - uy * r * 1.15 + ux * off;
      c.lineWidth = 5 - Math.abs(i - (n - 1) / 2); c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - ux * l, sy - uy * l); c.stroke(); } c.restore(); }
  function flash(c, x, y, R, k) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, y, 0, R, [[0, `rgba(255,255,255,${.9 * k})`], [.4, `rgba(255,80,80,${.5 * k})`], [1, 'rgba(255,0,0,0)']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.restore(); }
  // ---------------- camera ----------------
  const camOn = (c, k, f) => c.setTransform(k * f.z, 0, 0, k * f.z, k * (768 - f.x * f.z), k * (540 - f.y * f.z));
  const screen = (c, k) => c.setTransform(k, 0, 0, k, 0, 0);
  function bg(c, k, T, f, o = {}) { screen(c, k); ARA.background(c, T, 1920, 1080, (f.x - 790) * f.z, (f.y - 492) * f.z);
    if (o.tint) { c.fillStyle = o.tint; c.fillRect(0, 0, 1920, 1080); } }
  function dimLayer(c, k, a) { screen(c, k); c.fillStyle = `rgba(6,4,24,${a})`; c.fillRect(0, 0, 1920, 1080); }
  // ---------------- scoreboard for 32 (two columns, alphabetical) ----------------
  function board(c, k, out, o = {}) {
    // табло целиком внутри 5 % от краёв (LONG_RULES, checks_fix_1 08.12): справа до 1824, сверху/снизу 54..1026 (было X 1532, Wd 372, top 22)
    screen(c, k); const X = 1534, Wd = 288, top = 56, H = 968, CW = 140;
    c.save(); c.fillStyle = 'rgba(8,8,32,.92)'; FRA.rrect(c, X, top, Wd, H, 24); c.fill(); c.strokeStyle = o.rim || 'rgba(46,242,224,.55)'; c.lineWidth = 3; FRA.rrect(c, X, top, Wd, H, 24); c.stroke();
    const left = ORDER.filter(id => !(id in out)).length;
    c.save(); c.translate(X + Wd / 2, top + 54); const s = o.pop ? 1.15 : 1; c.scale(s, s); ARA.label(c, `LEFT: ${left}`, 0, 0, 50, { fill: o.pop ? '#FFD21A' : '#FFFFFF', glow: 'rgba(46,242,224,.35)' }); c.restore();
    const y0 = top + 108, dy = (H - 118) / 16;
    ORDER.forEach((id, i) => {
      const col = i < 16 ? 0 : 1, row = i % 16, x = X + 12 + col * CW, y = y0 + row * dy + dy / 2, fh = dy * .62, fw = fh * 1.5, u = id in out ? out[id] : 0;
      const hl = o.hl && o.hl.includes(id);
      c.save(); if (u > 0) c.globalAlpha *= 1 - .45 * u;
      if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x + fw / 2, y, 0, fw, [[0, `rgba(255,230,120,${.35 * o.glow})`], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - fw, y - fw, fw * 3, fw * 2); c.restore(); }
      c.save(); FRA.rrect(c, x, y - fh / 2, fw, fh, 4); c.clip(); const aw = fh * FUA.ASP[id];
      FUA.FLAG[id](c, x + fw / 2 - Math.max(aw, fw) / 2, y - fh / 2, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(x, y - fh / 2, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(20,20,30,${.35 * u})`; c.fillRect(x, y - fh / 2, fw, fh); }
      c.restore(); c.strokeStyle = hl ? '#FFD21A' : 'rgba(255,255,255,.8)'; c.lineWidth = hl ? 4 : 2; FRA.rrect(c, x, y - fh / 2, fw, fh, 4); c.stroke();
      c.font = `900 ${Math.round(dy * .44)}px "Arial Black"`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = u > 0 ? 'rgb(150,150,160)' : hl ? '#FFD21A' : '#FFFFFF';
      c.fillText(CLIB.CODE[id], x + fw + 10, y + 2); c.restore();
      if (u > 0) { const x0 = x - 4, x1 = x + CW - 8, h = dy * .36, s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5));
        const old = u >= 1; c.save(); c.lineCap = 'round'; c.strokeStyle = old ? 'rgba(255,42,42,.55)' : '#FF2A2A'; c.lineWidth = old ? 3.5 : 6; if (!old) { c.shadowColor = 'rgba(255,0,0,.6)'; c.shadowBlur = 8; }
        c.beginPath(); c.moveTo(x0, y - h); c.lineTo(lerp(x0, x1, s1), lerp(y - h, y + h, s1)); c.stroke(); if (s2 > 0) { c.beginPath(); c.moveTo(x0, y + h); c.lineTo(lerp(x0, x1, s2), lerp(y + h, y - h, s2)); c.stroke(); } c.restore(); }
    });
    c.restore();
  }
  const outMap = (ids, last, lastU = 1) => Object.fromEntries(ids.map(id => [id, id === last ? lastU : 1]));
  // elimination order (STORYBOARD_long_ring_1.md)
  const R1 = ['PT', 'JM', 'BR', 'GR', 'NL', 'NG', 'EG', 'VN', 'PH', 'ID', 'MA', 'IT', 'KR', 'IN', 'SA', 'CH'];
  const R2 = ['TR', 'PL', 'RU', 'CN', 'UA', 'GB', 'CA', 'AU'];
  const R3 = ['ES', 'FR', 'US', 'MX'], SF = ['DE', 'AR'], FIN = ['JP'];
  const outUpTo = (list, n) => list.slice(0, n);

  // ---------------- new arena pieces ----------------
  // spikes on wall segments (world): segs = [[a0, a1] deg, …] relative to ring.a; fold = { deg: k } folds spikes near an angle (k 0..1)
  function spikes(c, rs, segs, T, o = {}) {
    const n0 = 7; c.save();
    for (const [a0, a1] of segs) { const n = Math.max(2, Math.round((a1 - a0) / n0));
      for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D + rs.a, h0 = 34, base = 13 * D * .55;
        let fold = 0; if (o.fold) { const d = Math.abs(ARENA_CORE.angDiff(a, o.fold.a * D)); fold = cl(1 - (d - o.fold.w * D) / (12 * D)) * o.fold.k; }
        const h = h0 * (1 - .85 * fold), Rb = rs.R - 2, tip = [rs.cx + cos(a) * (Rb - h), rs.cy + sin(a) * (Rb - h)], b1 = [rs.cx + cos(a - base / 2 * 1) * Rb, rs.cy + sin(a - base / 2) * Rb], b2 = [rs.cx + cos(a + base / 2) * Rb, rs.cy + sin(a + base / 2) * Rb];
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,60,120,${.25 * (1 - fold)})`; c.beginPath(); c.arc(...tip, 16, 0, TAU); c.fill(); c.restore();
        c.beginPath(); c.moveTo(...b1); c.lineTo(...tip); c.lineTo(...b2); c.closePath();
        c.fillStyle = fold > .5 ? grad(c, b1[0], b1[1], tip[0], tip[1], [[0, '#C89A20'], [1, '#FFF0A0']]) : grad(c, b1[0], b1[1], b2[0], b2[1], [[0, '#8A90A8'], [.5, '#F4F6FF'], [1, '#5A6078']]);
        c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
      const aa = a0 * D + rs.a, bb = a1 * D + rs.a; c.strokeStyle = '#FF3C7A'; c.lineWidth = 5; c.beginPath(); c.arc(rs.cx, rs.cy, rs.R - 1, aa, bb); c.stroke(); }
    c.restore();
  }
  // deflating ball: squashed flat with wrinkles + a puff cloud + «PSSHH»
  function deflated(c, T, id, x, y, k, rot) {
    ball(c, T, id, x, y, { rot, sx: 1 + .45 * k, sy: 1 - .5 * k, mood: 'shock', m: { mouth: 'ohP', mouthK: .5, eye: 1 - .2 * k, brow: 'worried', look: [0, -.4] },
      props: [(c2, r) => { c2.save(); c2.strokeStyle = 'rgba(20,10,40,.55)'; c2.lineWidth = .04 * r; for (let i = 0; i < 5; i++) { c2.beginPath(); c2.moveTo((-.6 + i * .3) * r, -.75 * r); c2.quadraticCurveTo((-.5 + i * .3) * r, -.55 * r, (-.6 + i * .3) * r, -.35 * r); c2.stroke(); } c2.restore(); }] });
  }
  function puff(c, x, y, s, T, txt = 'PSSHH!', tp) { c.save();   // tp: [x,y] for the label (default: above the cloud)
    for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .35, d = s * (.5 + .5 * hash(i)); c.fillStyle = `rgba(235,240,255,${.75 - i * .05})`; c.beginPath(); c.arc(x + cos(a) * d, y + sin(a) * d, s * (.22 + .1 * hash(i * 2)), 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = -PI / 2 + (i - 1.5) * .45; c.beginPath(); c.moveTo(x + cos(a) * s * .3, y + sin(a) * s * .3); c.lineTo(x + cos(a) * s * 1.2, y + sin(a) * s * 1.2); c.stroke(); }
    if (tp) c.translate(tp[0], tp[1]); else c.translate(x + s * .2, y - s * 1.25); c.rotate(-.12); ARA.label(c, txt, 0, 0, s * .55, { fill: '#BFF4FF', stroke: '#0A1A40' }); c.restore(); }
  // ghost: translucent pale ball with a wavy tail, still wearing the hat, waving
  function ghost(c, T, id, x, y, s = 1) {
    c.save(); c.globalAlpha = .62; const r = rOf(id) * s;
    c.fillStyle = 'rgba(225,235,255,.85)'; c.beginPath(); c.moveTo(x - r, y); for (let i = 0; i <= 8; i++) { const u = i / 8; c.lineTo(x - r + 2 * r * u, y + r * 1.25 + .18 * r * sin(u * TAU * 1.5 + T * 6)); } c.lineTo(x + r, y); c.closePath(); c.fill();
    ball(c, T, id, x, y, { s, m: { mouth: 'smileT', brow: 'up', lid: .3, look: [0, -.3] }, b: { pale: 1, deep: 0 }, props: [(c2, rr) => FUF.glove(c2, .85 * rr, -.05 * rr, 1.15 * rr, -.7 * rr + .08 * rr * sin(T * 9), .28 * rr, .5, 'open')] });
    c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, y, 0, r * 2, [[0, 'rgba(160,200,255,.25)'], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(x, y, r * 2, 0, TAU); c.fill(); c.restore();
  }
  // floor tiles: the lower half of the rim as separate tiles; missing = { index: fall 0..1 }, cracked = [indices]
  function tiles(c, rs, T, missing = {}, cracked = []) {
    const N = 18, a0 = 0, a1 = 180, th = 26;
    for (let i = 0; i < N; i++) { const s = a0 + (a1 - a0) * i / N + .6, e = a0 + (a1 - a0) * (i + 1) / N - .6, f = missing[i];
      if (f != null && f >= 1) continue;
      c.save(); const mid = (s + e) / 2 * D; let ox = 0, oy = 0, rot = 0; if (f != null) { oy = 340 * f * f; ox = cos(mid) * 40 * f; rot = (i % 2 ? 1 : -1) * 1.2 * f; c.globalAlpha = 1 - .6 * f; }
      const px = rs.cx + cos(mid) * (rs.R + 10), py = rs.cy + sin(mid) * (rs.R + 10); c.translate(px + ox, py + oy); c.rotate(rot); c.translate(-px, -py);
      c.beginPath(); c.arc(rs.cx, rs.cy, rs.R + th - 4, s * D, e * D); c.arc(rs.cx, rs.cy, rs.R - 4, e * D, s * D, true); c.closePath();
      c.fillStyle = grad(c, rs.cx, rs.cy + rs.R - 20, rs.cx, rs.cy + rs.R + 30, [[0, '#3A4478'], [1, '#141A3A']]); c.fill(); c.strokeStyle = '#FF8A1E'; c.lineWidth = 4; c.stroke();
      if (cracked.includes(i)) { c.strokeStyle = '#FFE0A0'; c.lineWidth = 3; c.beginPath(); const m2 = mid, r1 = rs.R + 2, r2 = rs.R + th - 6; c.moveTo(rs.cx + cos(m2 - .02) * r1, rs.cy + sin(m2 - .02) * r1); c.lineTo(rs.cx + cos(m2 + .01) * (r1 + 9), rs.cy + sin(m2 + .01) * (r1 + 9)); c.lineTo(rs.cx + cos(m2 - .015) * (r1 + 15), rs.cy + sin(m2 - .015) * (r1 + 15)); c.lineTo(rs.cx + cos(m2 + .02) * r2, rs.cy + sin(m2 + .02) * r2); c.stroke(); }
      c.restore(); }
  }
  // crown on top of the winner
  const crown = T => (c, r) => { c.save(); c.translate(0, -1.55 * r); c.rotate(.06 * sin(T * 3));
    const P = new Path2D(); P.moveTo(-.62 * r, .2 * r); P.lineTo(-.72 * r, -.42 * r); P.lineTo(-.36 * r, -.12 * r); P.lineTo(0, -.58 * r); P.lineTo(.36 * r, -.12 * r); P.lineTo(.72 * r, -.42 * r); P.lineTo(.62 * r, .2 * r); P.closePath();
    c.fillStyle = grad(c, 0, -.6 * r, 0, .2 * r, [[0, '#FFF2A0'], [.5, '#FFC81A'], [1, '#C88A00']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .06 * r; c.lineJoin = 'round'; c.stroke(P);
    for (const [x, y, col] of [[-.72, -.42, '#E0202A'], [0, -.58, '#2E6BE8'], [.72, -.42, '#2BAA4A']]) { c.fillStyle = col; c.beginPath(); c.arc(x * r, y * r, .1 * r, 0, TAU); c.fill(); c.lineWidth = .04 * r; c.stroke(); }
    c.fillStyle = '#E0202A'; c.beginPath(); c.arc(0, .02 * r, .09 * r, 0, TAU); c.fill(); c.stroke();
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = T * 2 + i * 1.6, px = cos(a) * .9 * r, py = -.3 * r + sin(a * 1.3) * .4 * r, s = .12 * r * (.6 + .4 * sin(T * 7 + i)); c.fillStyle = 'rgba(255,250,200,.9)'; starN(c, px, py, s, 4, .25); c.fill(); }
    c.restore(); };
  function confetti(c, T, n = 140, seed = 3) { c.save();
    for (let i = 0; i < n; i++) { const x = hash(i * 1.7 + seed) * 2000 - 40, y = (hash(i * 2.9 + seed) * 1200 + T * (90 + 60 * hash(i))) % 1200 - 60, s = 8 + 8 * hash(i * 5), a = T * 3 + i;
      c.save(); c.translate(x, y); c.rotate(a); c.scale(1, Math.abs(sin(a * 1.3)) + .2); c.fillStyle = ['#FF4FA0', '#2EF2E0', '#FFD21A', '#7A7CFF', '#FF8A1E', '#FFFFFF'][i % 6]; c.fillRect(-s, -s * .5, 2 * s, s); c.restore(); }
    c.restore(); }
  const prayHands = (c, r) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); FUF.glove(c, -.85 * r, .3 * r, -.13 * r, .52 * r, .36 * r, .12, 'open', { bend: -6 }); c.restore(); } };
  const armsUp = T => (c, r) => { for (const s of [-1, 1]) FUF.glove(c, s * .8 * r, -.1 * r, s * 1.25 * r, (-1.05 + .08 * sin(T * 8 + s)) * r, .34 * r, s * .3, 'open'); };
  const caption = (c, k, s, y, size, o = {}) => { screen(c, k); c.save(); c.translate(o.x ?? 768, y); if (o.rot) c.rotate(o.rot); ARA.label(c, s, 0, 0, size, o); c.restore(); };

  // ================= KEY FRAMES (1920×1080) =================
  const K = {};
  // k1 — HOOK, 0.5 s: all 32 flying in the ring, «32 COUNTRIES. 1 SURVIVOR.», board LEFT 32
  K.k1_hook = (c, k) => { const T = .5, f = { x: 780, y: 520, z: 1.0 }, rs = ringState({ a: 62 });
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 975, 0); ARA.ring(c, rs, T);
    const P = settle(ALL, rs, { seed: 11, grav: 0, gapPx: 14, iters: 400, dy: 20 });
    ALL.forEach((id, i) => { const [x, y] = P[id], v = [sin(i * 2.1) * 30, cos(i * 1.3) * 30]; if (hash(i * 4.1) > .55) speedLines(c, x, y, v[0], v[1], rOf(id), 3, 'rgba(255,255,255,.4)');
      ball(c, T, id, x, y, { rot: .25 * sin(i * 3.1), m: hash(i * 9.3) > .7 ? { mouth: 'wheeP', brow: 'up', wide: .4 } : {} }); });
    board(c, k, {}); caption(c, k, '32 COUNTRIES. 1 SURVIVOR.', 70, 72, { fill: '#FFFFFF', glow: 'rgba(46,242,224,.45)' }); };
  // k1b — 5 s: «PICK YOUR COUNTRY!» — every flag on the board glows, an arrow to the board
  K.k1b_pick = (c, k) => { const T = 5, f = { x: 780, y: 500, z: 1.02 }, rs = ringState({ a: 120 });
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 975, 0); ARA.ring(c, rs, T);
    const P = settle(ALL, rs, { seed: 5, grav: 1.2, gapPx: 6, iters: 500 });
    ALL.forEach((id, i) => ball(c, T, id, P[id][0], P[id][1], { rot: .15 * sin(i * 2.7), m: { look: [1, -.3] } }));
    board(c, k, {}, { glow: 1 });
    screen(c, k); c.save(); c.translate(1080, 120); ARA.label(c, 'PICK YOUR COUNTRY!', 0, 0, 74, { fill: '#FFD21A', glow: 'rgba(255,210,30,.45)' });
    c.strokeStyle = '#FFD21A'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(300, 50); c.quadraticCurveTo(400, 90, 430, 170); c.stroke(); c.fillStyle = '#FFD21A'; c.beginPath(); c.moveTo(410, 185); c.lineTo(452, 200); c.lineTo(450, 150); c.closePath(); c.fill(); c.restore(); };
  // k2 — EXIT with the camera stepped in (12.9 s): Portugal flies out of the gap, cap off, neighbours shocked, board crossing POR
  K.k2_exit = (c, k) => { const T = 12.9, ga = 78, rs = ringState({ a: ga }), g = polar(rs, ga, rs.R), f = { x: g[0] - 40, y: g[1] - 20, z: 1.8 };
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 975, .3);
    const pt = polar(rs, ga + 4, rs.R + 95); ball(c, T, 'PT', pt[0], pt[1], { rot: .6, mood: 'scream', m: { mouth: 'yellT', look: [0, -1] }, hideHat: true, props: [flail(T)] });
    screen(c, k); camOn(c, k, f); c.save(); c.translate(pt[0] - 70, pt[1] - 120); c.rotate(-.9); CLIB.ward.PT.national(T).over[0](c, 40); c.restore();   // the cap flying off
    ARA.ring(c, rs, T); flash(c, g[0], g[1], 150, .55);
    const ids = ALL.filter(id => id !== 'PT'), fx = { US: polar(rs, ga - 18, rs.R - 44), BR: polar(rs, ga + 22, rs.R - 44), FR: polar(rs, ga - 6, rs.R - 132) };
    const P = settle(ids, rs, { seed: 9, grav: 1.4, gapPx: 4, iters: 500, fixed: Object.fromEntries(Object.entries(fx)) });
    ids.forEach((id, i) => { const near = Math.hypot(P[id][0] - g[0], P[id][1] - g[1]) < 260; ball(c, T, id, P[id][0], P[id][1], { rot: .1 * sin(i), mood: near ? 'shock' : null, m: near ? { look: [cl((pt[0] - P[id][0]) / 150, -1, 1), cl((pt[1] - P[id][1]) / 150, -1, 1)] } : {} }); });
    board(c, k, { PT: .45 }, { pop: true }); };
  // k3 — SCENE 1 «нейтралитет» (≈3:16): Germany and Poland shove each other, the bump knocks Switzerland out of the gap — still sipping
  K.k3_swiss = (c, k) => { const T = 196.3, ga = 100, rs = ringState({ a: ga }), g = polar(rs, ga, rs.R), f = { x: g[0] + 10, y: g[1] - 20, z: 2.15 };
    const left = ALL.filter(id => !outUpTo(R1, 15).includes(id) && id !== 'CH');
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 975, 0);
    const ch = polar(rs, ga - 3, rs.R + 92), chRot = .35;
    ball(c, T, 'CH', ch[0], ch[1], { rot: chRot, m: { mouth: 'pressP', brow: 'flat', lid: .55, look: [.3, .2] }, under: [SCN.legs(T, { spread: .35 })] });
    c.save(); c.translate(ch[0], ch[1]); c.rotate(chRot); const r = rOf('CH'); SCN.mug(c, .46 * r, .4 * r, .78 * r, -.7, .55, T); FUF.glove(c, .78 * r, .2 * r, .46 * r + .39 * r * cos(-.7), .4 * r + .39 * r * sin(-.7) + .05 * r, .3 * r, -.2, 'fist'); c.restore();
    ARA.ring(c, rs, T); flash(c, g[0], g[1], 110, .3);
    const de = polar(rs, ga - 30, rs.R - 46), pl = polar(rs, ga - 50, rs.R - 52);
    const P = settle(left.filter(id => !['DE', 'PL'].includes(id)), rs, { seed: 21, grav: 1.4, gapPx: 4, iters: 500, fixed: { X1: de, X2: pl } });
    left.filter(id => !['DE', 'PL'].includes(id)).forEach((id, i) => ball(c, T, id, P[id][0], P[id][1], { rot: .1 * sin(i), mood: Math.hypot(P[id][0] - g[0], P[id][1] - g[1]) < 240 ? 'shock' : null, m: { look: [.8, .4] } }));
    dimLayer(c, k, .32); camOn(c, k, f);
    ball(c, T, 'DE', de[0], de[1], { rot: -.35, mood: 'angry', m: { look: [-1, -.2] }, sx: .93, sy: 1.05 });
    ball(c, T, 'PL', pl[0], pl[1], { rot: .3, mood: 'angry', m: { look: [1, .3] }, sx: .93, sy: 1.05 });
    bump(c, (de[0] + pl[0]) / 2 + 6, (de[1] + pl[1]) / 2 - 30, 30, T);
    // re-draw the Swiss over the dim (the focus pair = the pushers + Switzerland)
    ball(c, T, 'CH', ch[0], ch[1], { rot: chRot, m: { mouth: 'pressP', brow: 'flat', lid: .55, look: [.3, .2] }, under: [SCN.legs(T, { spread: .35 })] });
    c.save(); c.translate(ch[0], ch[1]); c.rotate(chRot); SCN.mug(c, .46 * r, .4 * r, .78 * r, -.7, .55, T); FUF.glove(c, .78 * r, .2 * r, .46 * r + .39 * r * cos(-.7), .4 * r + .39 * r * sin(-.7) + .05 * r, .3 * r, -.2, 'fist'); c.restore();
    board(c, k, Object.assign(outMap(outUpTo(R1, 15)), { CH: .3 })); };
  // k4 — SCENE 2 the queue (≈5:25, round 2: two gaps, orange rim): UK politely at the gap, tipping the hat; Canada and Australia queue behind
  K.k4_queue = (c, k) => { const T = 325, ga = 102, rs = ringState({ a: ga, gaps: [ga, ga + 180], color: '#FF8A1E' }), g = polar(rs, ga - 24, rs.R - 70), f = { x: g[0] - 10, y: g[1] - 30, z: 2.1 };
    const left = ALL.filter(id => !outUpTo(R1, 16).includes(id) && !outUpTo(R2, 5).includes(id));
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 975, 0); ARA.ring(c, rs, T);
    const gb = polar(rs, ga - 12, rs.R - 46), ca = polar(rs, ga - 25, rs.R - 46), au = polar(rs, ga - 38, rs.R - 46);
    const rest = left.filter(id => !['GB', 'CA', 'AU'].includes(id)), P = settle(rest, rs, { seed: 33, grav: 1.2, gapPx: 6, iters: 500, fixed: { X1: gb, X2: ca, X3: au, X4: polar(rs, ga - 51, rs.R - 46), X5: polar(rs, ga, rs.R - 40), X6: polar(rs, ga - 24, rs.R - 136), X7: polar(rs, ga - 6, rs.R - 132) } });
    rest.forEach((id, i) => ball(c, T, id, P[id][0], P[id][1], { rot: .1 * sin(i), mood: 'shock', m: { look: [-1, .3] } }));
    dimLayer(c, k, .42); camOn(c, k, f);
    const polite = { mouth: 'smileT', brow: 'up', lid: .35, look: [1, .1] };
    ball(c, T, 'AU', au[0], au[1], { rot: (ga - 38 - 90) * D * .5, m: Object.assign({}, polite, { mouth: 'smileT' }), under: [SCN.legs(T, { spread: .3 })] });
    ball(c, T, 'CA', ca[0], ca[1], { rot: (ga - 25 - 90) * D * .5, m: Object.assign({}, polite, { mouth: 'hmP' }), under: [SCN.legs(T, { spread: .3 })] });
    ball(c, T, 'GB', gb[0], gb[1], { rot: (ga - 12 - 90) * D * .5 + .15, hideHat: true, m: { mouth: 'smileT', brow: 'up', lid: .45, look: [.9, .3] }, under: [SCN.legs(T, { spread: .3 })],
      props: [(c2, r) => { FUF.glove(c2, -.8 * r, -.1 * r, -.82 * r, -.92 * r, .28 * r, -.3, 'fist'); c2.save(); c2.translate(-.8 * r, -.28 * r); c2.rotate(-.35); CLIB.U.bowler(T)(c2, r * .85); c2.restore(); }] });
    // a polite «after you» dotted line on the floor
    c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.setLineDash([10, 12]); c.beginPath(); c.arc(rs.cx, rs.cy, rs.R - 100, (ga - 44) * D, (ga - 4) * D); c.stroke(); c.restore();
    board(c, k, outMap([...R1, ...outUpTo(R2, 5)]), { rim: 'rgba(255,138,30,.7)' }); };
  // k5 — ROUND 3 spikes (≈6:05): spike segments on the wall, the USA touched one — deflates «PSSHH», its ghost floats up; others shocked
  K.k5_spikes = (c, k) => { const T = 365, ga = 60, rs = ringState({ a: ga, gaps: [ga, ga + 180], color: '#FF3C7A' }), f = { x: 640, y: 600, z: 1.7 };
    const left = ['VA', 'JP', 'DE', 'AR', 'US', 'MX', 'FR'];   // ES already out (first spike victim)
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 975, 0); ARA.ring(c, rs, T);
    const segs = [[25, 70], [110, 155], [205, 250], [290, 335]]; spikes(c, rs, segs, T);
    const us = polar(rs, ga + 30 + 62, rs.R - 30), P = settle(left.filter(id => id !== 'US'), rs, { seed: 44, grav: 1.1, gapPx: 10, iters: 500, fixed: { X: us } });
    left.filter(id => id !== 'US').forEach((id, i) => ball(c, T, id, P[id][0], P[id][1], { rot: .1 * sin(i), mood: 'shock', m: { look: [cl((us[0] - P[id][0]) / 200, -1, 1), cl((us[1] - P[id][1]) / 200, -1, 1)] } }));
    deflated(c, T, 'US', us[0], us[1] - 6, .75, (ga + 92 - 90) * D); puff(c, us[0] - 36, us[1] - 70, 62, T);
    ghost(c, T, 'US', us[0] + 70, us[1] - 240, 1);
    board(c, k, outMap([...R1, ...R2, 'ES']), { rim: 'rgba(255,60,122,.7)' }); };
  // k6 — SCENE 3 (≈6:40): the Vatican prays in a beam of light; the spikes next to it fold away; Mexico gnaws its sombrero
  K.k6_pray = (c, k) => { const T = 400, ga = 25, rs = ringState({ a: ga, gaps: [ga, ga + 180], color: '#FF3C7A' }), va = polar(rs, 96, rs.R - 26), f = { x: va[0] + 20, y: va[1] - 90, z: 2.6 };
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 975, 0); ARA.ring(c, rs, T);
    spikes(c, rs, [[48, 96], [128, 176], [228, 276], [308, 356]], T, { fold: { a: 96, w: 14, k: 1 } });
    SCN.lightBeam(c, va[0], va[1] - 20, 1, T);
    const mx = polar(rs, 112, rs.R - 44), others = { JP: polar(rs, 64, rs.R - 46), DE: polar(rs, 52, rs.R - 130), AR: polar(rs, 132, rs.R - 52) };
    for (const [id, p] of Object.entries(others)) ball(c, T, id, p[0], p[1], { mood: 'shock', m: { look: [cl((va[0] - p[0]) / 150, -1, 1), .3] } });
    dimLayer(c, k, .25); camOn(c, k, f);
    const chew = sin(T * 9);
    ball(c, T, 'MX', mx[0], mx[1], { rot: (112 - 90) * D, hideHat: true, m: { mouth: 'biteT', brow: 'worried', wide: .7, look: [-.9, .1], fear: .45 },
      over: [CLIB.U.sombrero(T, .62, { dy: .64 + .025 * chew, rot: PI }), (c2, r) => { c2.fillStyle = '#1A0E30'; for (let i = 0; i < 3; i++) { c2.beginPath(); c2.arc((-.09 + i * .09) * r, (.43 + .025 * chew) * r, .045 * r, 0, PI); c2.fill(); } FUF.glove(c2, -.85 * r, .2 * r, -.95 * r, .52 * r, .3 * r, -.5, 'fist'); FUF.glove(c2, .85 * r, .2 * r, .95 * r, .52 * r, .3 * r, .5, 'fist'); }, SCN.sweat(T, -1, 2)] });
    ball(c, T, 'VA', va[0], va[1], { rot: (96 - 90) * D, m: { mouth: 'ohP', mouthK: .8, brow: 'worried', look: [0, -1], lid: .15, wide: .2 }, props: [prayHands] });
    board(c, k, outMap([...R1, ...R2, 'ES', 'FR', 'US']), { rim: 'rgba(255,60,122,.7)' }); };
  // k7 — SEMI-FINAL (≈7:40): the floor (lower half of the rim) breaks into tiles; Argentina drops through a hole, Germany wobbles on a cracked tile
  K.k7_floor = (c, k) => { const T = 460, rs = ringState({ a: 270, gaps: [], color: '#FF8A1E' }), f = { x: 800, y: 790, z: 1.75 };
    bg(c, k, T, f); camOn(c, k, f); ARA.abyss(c, T, rs.cx, 1010, .4);
    const ar = polar(rs, 72, rs.R + 120); ball(c, T, 'AR', ar[0], ar[1], { rot: .7, mood: 'scream', props: [flail(T)] }); speedLines(c, ar[0], ar[1], 0, 1, 40, 4);
    // the upper half of the rim stays a normal wall (draw ring with a «gap» over the whole bottom half)
    const top = { ...rs, gaps: [{ a: 90 * D, half: 90 * D }] }; ARA.ring(c, top, T);
    tiles(c, rs, T, { 4: 1, 5: .55, 11: 1 }, [9, 10, 12]);
    const de = polar(rs, 98, rs.R - 44), va = polar(rs, 140, rs.R - 30), jp = polar(rs, 40, rs.R - 44);
    ball(c, T, 'JP', jp[0], jp[1], { rot: -.5, mood: 'worried', m: { look: [.4, 1] }, under: [SCN.legs(T, { spread: .6 })] });
    ball(c, T, 'DE', de[0], de[1], { rot: .1 + .15 * sin(T * 11), mood: 'scream', m: { mouth: 'gaspP', look: [-.6, 1] }, under: [SCN.legs(T, { spread: .7 })], props: [flail(T, .6)] });
    ball(c, T, 'VA', va[0], va[1], { rot: (140 - 90) * D, m: { mouth: 'ohP', brow: 'worried', look: [0, -1], lid: .2 }, props: [prayHands] });
    board(c, k, outMap([...R1, ...R2, ...R3], 'AR', .4), { rim: 'rgba(255,138,30,.7)' }); };
  // k8 — FINAL slow motion (≈9:02): the small ring; Japan charges, the Vatican ducks in prayer; slow-mo — desaturated, motion ghosts
  K.k8_final = (c, k) => { const T = 542, rs = ringState({ R: 280, cy: 560, a: 20, color: '#FFD21A' }), f = { x: 790, y: 760, z: 2.4 };
    bg(c, k, T, f, { tint: 'rgba(10,20,60,.35)' }); camOn(c, k, f); ARA.ring(c, rs, T);
    const va = polar(rs, 100, rs.R - 26), jp = [va[0] + 70, va[1] - 92];
    for (let i = 3; i >= 1; i--) ball(c, T, 'JP', jp[0] - 52 * i, jp[1] + 6 * i, { rot: -.5 - .12 * i, mood: 'angry', alpha: .16 + .06 * (3 - i) });
    SCN.lightBeam(c, va[0], va[1] - 20, .7, T);
    ball(c, T, 'VA', va[0], va[1] + 4, { rot: .1, sy: .86, sx: 1.08, m: { mouth: 'ohP', brow: 'worried', look: [0, -1], lid: .55 }, props: [prayHands] });
    ball(c, T, 'JP', jp[0], jp[1], { rot: -.5, mood: 'angry', m: { mouth: 'yellT', brow: 'angry', look: [1, .5], anger: .7 }, under: [SCN.legs(T, { spread: .9 })] });
    speedLines(c, jp[0], jp[1], 1, .15, 40, 5);
    // slow-mo look: everything desaturated except the two, letterbox bars, a soft blue vignette
    screen(c, k); c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,.55)'; c.beginPath(); c.rect(0, 0, 1920, 1080);
    const sv = (x, y, R) => { const p = new DOMPoint(x, y).matrixTransform(new DOMMatrix([f.z, 0, 0, f.z, 768 - f.x * f.z, 540 - f.y * f.z])); c.moveTo(p.x + R, p.y); c.arc(p.x, p.y, R, 0, TAU, true); };
    sv(va[0], va[1], 80); sv(jp[0], jp[1], 120); c.fill('evenodd'); c.restore();
    c.fillStyle = rgrad(c, 768, 540, 400, 1100, [[0, 'rgba(0,0,30,0)'], [1, 'rgba(0,10,50,.55)']]); c.fillRect(0, 0, 1920, 1080);
    board(c, k, outMap([...R1, ...R2, ...R3, ...SF]), { rim: 'rgba(255,210,30,.7)' }); };
  // k9 — VICTORY (≈9:12): the Vatican with a crown, arms up, confetti, «VATICAN WINS!», board LEFT: 1
  K.k9_win = (c, k) => { const T = 552, rs = ringState({ R: 280, cy: 560, a: 200, color: '#FFD21A' }), va = polar(rs, 90, rs.R - 29), f = { x: va[0], y: va[1] - 80, z: 3.0 };
    bg(c, k, T, f); camOn(c, k, f); ARA.ring(c, rs, T); SCN.lightBeam(c, va[0], va[1] - 20, 1, T);
    ball(c, T, 'VA', va[0], va[1], { m: { mouth: 'laughP', brow: 'up', look: [0, -.2], lid: 0, wide: .3 }, over: [crown(T)], props: [armsUp(T)] });
    screen(c, k); confetti(c, T, 150);
    caption(c, k, 'VATICAN WINS!', 120, 110, { fill: '#FFD21A', glow: 'rgba(255,210,30,.55)' });
    board(c, k, outMap([...R1, ...R2, ...R3, ...SF, ...FIN]), { pop: true, hl: ['VA'], rim: 'rgba(255,210,30,.8)' }); };

  // ================= the 32-country sheet =================
  function sheet(c, k) { screen(c, k); ARA.background(c, 3, 1920, 1080);
    ARA.label(c, `ALL ${ALL.length} COUNTRIES — theme: ${CLIB.THEMES[CLIB.theme]}`, 960, 44, 40, { fill: '#FFFFFF' });
    ORDER.forEach((id, i) => { const col = i % 8, row = Math.floor(i / 8), x = 128 + col * 238, y = 178 + row * 240, r = id === 'VA' ? 46 : 66;
      ball(c, 3, id, x, y + (id === 'VA' ? 20 : 0), { r, m: { look: [0, 0], lid: 0 } });
      ARA.label(c, CLIB.NAME[id], x, y + 112, 22); }); }

  // ================= thumbnails (1280×720; drawn in 1920×1080 units) =================
  const T = {};
  T.thumb1 = (c, k) => { const t = 2, rs = ringState({ a: 90 }), f = { x: 1060, y: 600, z: 1.0 };
    bg(c, k, t, f); camOn(c, k, f); ARA.abyss(c, t, rs.cx, 975, .6); ARA.ring(c, rs, t);
    const ids = ALL.filter(id => id !== 'BR'), P = settle(ids, rs, { seed: 3, grav: 1.4, gapPx: 4, iters: 500 });
    ids.forEach((id, i) => ball(c, t, id, P[id][0], P[id][1], { rot: .1 * sin(i), mood: hash(i) > .5 ? 'shock' : 'scream', m: { look: [0, 1] } }));
    const g = polar(rs, 90, rs.R); flash(c, g[0], g[1] + 40, 260, .8);
    ball(c, t, 'BR', g[0] + 60, g[1] + 60, { r: 120, rot: .3, mood: 'scream', props: [flail(t)] });
    screen(c, k); c.save(); c.translate(1440, 360); c.rotate(-.06); ARA.label(c, 'ONLY 1', 0, 0, 190, { fill: '#FFD21A', glow: 'rgba(255,210,30,.5)' }); ARA.label(c, 'SURVIVES', 0, 190, 140, { fill: '#FFFFFF' }); c.restore(); };
  T.thumb2 = (c, k) => { const t = 3, f = { x: 960, y: 540, z: 1 };
    bg(c, k, t, f, { tint: 'rgba(120,0,30,.25)' }); screen(c, k);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, 960, 1080, 0, 700, [[0, 'rgba(255,40,40,.6)'], [1, 'rgba(255,0,0,0)']]); c.fillRect(0, 0, 1920, 1080); c.restore();
    const faces = [['US', 330, 660, 210, 'scream', -.2], ['BR', 820, 760, 230, 'scream', .1], ['RU', 1290, 640, 200, 'shock', .2], ['JP', 1660, 790, 190, 'angry', -.1], ['VA', 590, 900, 110, null, 0]];
    for (const [id, x, y, r, md, rot] of faces) ball(c, t, id, x, y, { r, rot, mood: md, m: id === 'VA' ? { mouth: 'smileT', brow: 'up', lid: .45, look: [.4, -.5] } : { look: [0, 1] }, props: id === 'VA' ? [prayHands] : [] });
    c.save(); c.translate(960, 170); c.rotate(-.04); ARA.label(c, 'WHO SURVIVES?', 0, 0, 170, { fill: '#FFFFFF', glow: 'rgba(255,60,60,.6)' }); c.restore(); };
  T.thumb3 = (c, k) => { const t = 4, rs = ringState({ R: 330, cx: 900, cy: 560, a: 0, color: '#FFD21A' }), f = { x: 960, y: 560, z: 1 };
    bg(c, k, t, f); camOn(c, k, f); ARA.ring(c, rs, t);
    const va = polar(rs, 100, rs.R - 46); SCN.lightBeam(c, va[0], va[1] - 20, 1, t);
    ball(c, t, 'JP', va[0] - 330, va[1] - 210, { r: 200, rot: -.2, mood: 'angry', m: { look: [1, .5], mouth: 'clenchP' } });
    ball(c, t, 'VA', va[0] + 60, va[1] - 30, { r: 70, m: { mouth: 'ohP', brow: 'worried', look: [0, -1], lid: .2 }, props: [prayHands] });
    screen(c, k); c.save(); c.translate(1420, 270); c.rotate(.05); ARA.label(c, 'TOO SMALL', 0, 0, 132, { fill: '#FFFFFF' }); ARA.label(c, 'TO WIN?', 0, 165, 165, { fill: '#FFD21A', glow: 'rgba(255,210,30,.5)' }); c.restore(); };

  function draw(c, name, k) { (K[name] || T[name] || (name === 'sheet32' ? sheet : null))(c, k); }
  const size = name => T[name] ? [1280, 720] : [1920, 1080];
  return { draw, size, KEYS: Object.keys(K), THUMBS: Object.keys(T), ORDER, settle, ball, board, R1, R2, R3, SF, FIN,
    deflated, puff, ghost, bump, confetti, prayHands, armsUp, crownFn: crown, speedLines, flash, MOOD };
})();
