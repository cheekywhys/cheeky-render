// d2/fu_props1.js — fusion_1 fix1: the symbol MORPHS on the result flags (the «aha!» moment: the new flag is visibly a mix of the two)
// and the props of the light part (Italy, Canada, Poland). Flag morphs are flagDraw functions (c, r, b) painted inside the ball's
// clip in ball coordinates (centre 0,0, radius r). k = 0 → the parents' look, 1 → the result flag.
window.FUP = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU, star } = FRA, sin = Math.sin, cos = Math.cos, grad = FUF.grad;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lc = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * cl(k))).join(',')})`; };
  const vBands = (c, r, cols, edges) => { const xs = [-2 * r, ...edges, 2 * r]; cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(xs[i], -2 * r, xs[i + 1] - xs[i] + 1, 4 * r); }); };
  // resample a closed polygon to n points by arc length (starting at its first point) — for shape morphs
  function resample(P, n) {
    const L = [0]; for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const tot = L[L.length - 1], out = []; let j = 0;
    for (let i = 0; i < n; i++) { const d = i / n * tot; while (L[j + 1] < d) j++; const a = P[j], b = P[(j + 1) % P.length], k = (d - L[j]) / (L[j + 1] - L[j] || 1); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); }
    return out;
  }

  // ---------------- ITALY: Mexico's eagle lifts off the white band (the flying eagle takes over), the Irish orange turns red ----------------
  const flagIT = (k) => (c, r) => {
    vBands(c, r, ['#009246', '#FFFFFF', lc('#FF883E', '#CE2B37', ease.io(seg(k, .1, .8)))], [-r / 3, r / 3]);
    const a = 1 - ease.o(seg(k, 0, .25)); if (a > 0) { c.save(); c.globalAlpha = a; FUA.mxArms(c, 0, -.2 * r - .3 * r * (1 - a), .8 * r); c.restore(); }
  };
  // ---------------- CANADA: Peru's red-white-red narrows to 1:2:1, Lebanon's cedar folds into the maple leaf ----------------
  const CEDAR = [[0, -1], [.12, -.86], [.08, -.84], [.24, -.72], [.16, -.7], [.36, -.56], [.26, -.54], [.48, -.38], [.36, -.36], [.58, -.2], [.06, -.2], [.06, 0], [-.06, 0], [-.06, -.2], [-.58, -.2], [-.36, -.36], [-.48, -.38], [-.26, -.54], [-.36, -.56], [-.16, -.7], [-.24, -.72], [-.08, -.84], [-.12, -.86]]
    .map(([x, y]) => [x * 1.6, (y + .5) * 1.6 - .19]);
  const MAPLE = [[0, -1], [.13, -.72], [.3, -.8], [.24, -.38], [.55, -.62], [.5, -.48], [.82, -.5], [.68, -.28], [.86, -.18], [.5, .1], [.56, .3], [.08, .22], [.08, .62], [-.08, .62], [-.08, .22], [-.56, .3], [-.5, .1], [-.86, -.18], [-.68, -.28], [-.82, -.5], [-.5, -.48], [-.55, -.62], [-.24, -.38], [-.3, -.8], [-.13, -.72]];
  const CEDAR_R = resample(CEDAR, 160), MAPLE_R = resample(MAPLE, 160);
  function cedarMaple(c, x, y, s, k, o = {}) {
    const e = ease.io(cl(k)), P = CEDAR_R.map((p, i) => [lerp(p[0], MAPLE_R[i][0], e), lerp(p[1], MAPLE_R[i][1], e)]);
    c.save(); c.translate(x, y); c.rotate(sin(Math.PI * e) * .7 * (o.spin ?? 1)); const sc = 1 + .18 * sin(Math.PI * e); c.scale(sc, sc);
    c.beginPath(); P.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u * s, v * s)); c.closePath();
    c.fillStyle = lc('#00A651', '#D52B1E', e); c.fill();
    if (o.detail) { c.lineWidth = s * .04; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
    c.restore();
  }
  const flagCA = (k) => (c, r) => {
    const e = ease.io(seg(k, 0, .5)), edge = lerp(r / 3, .6 * r, e);
    vBands(c, r, ['#D52B1E', '#FFFFFF', '#D52B1E'], [-edge, edge]);
    cedarMaple(c, 0, -.06 * r, .44 * r, seg(k, .05, 1));
  };
  // ---------------- USA: Liberia's single star multiplies into the canton, Greece's blue stripes repaint red ----------------
  const flagUS = (k) => (c, r) => {
    const k1 = cl(k / .85), k2 = ease.io(seg(k, .1, .7)), x = -1.56 * r, y = -r, w = 3.12 * r, h = 2 * r;
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : lc('#0D5EAF', '#B22234', k2); c.fillRect(x, y + i * h / 13, w, h / 13 + 1); }
    const cw = w * .4, ch = h * 7 / 13; c.fillStyle = lc('#002868', '#3C3B6E', k1); c.fillRect(x, y, cw, ch);
    const C = [-.72 * r, -.5 * r], big = .26 * r * (1 - ease.io(seg(k1, .05, .55)));
    c.fillStyle = '#FFFFFF';
    if (big > 1) { star(c, C[0], C[1], big); c.fill(); }
    for (let rr = 0; rr < 9; rr++) for (let kk = 0; kk < (rr % 2 ? 5 : 6); kk++) {
      const hx = x + cw * ((rr % 2 ? 2 : 1) + 2 * kk) / 12, hy = y + ch * (rr + 1) / 10, d = Math.hypot(hx - C[0], hy - C[1]) / (1.2 * r);
      const p = cl((k1 - .08 - .35 * d) / .5); if (p <= 0) continue; const e = ease.o(p);
      star(c, lerp(C[0], hx, e), lerp(C[1], hy, e), lerp(.12 * r, h * .03, e), -Math.PI / 2 + (1 - e) * 2); c.fill();
    }
  };
  // ---------------- GERMANY: Belgium's vertical bands turn 90° into horizontal ones and repaint black-red-gold ----------------
  const flagDE = (k) => (c, r) => {
    const th = ease.io(seg(k, 0, .55)) * Math.PI / 2, k2 = ease.io(seg(k, .45, .95));
    c.save(); c.rotate(th);   // band axis: +x (vertical bands, black left) → +y (horizontal, black on top)
    const cols = ['#141414', lc('#FDDA24', '#DD0000', k2), lc('#EF3340', '#FFCE00', k2)], xs = [-2.2 * r, -r / 3, r / 3, 2.2 * r];
    cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(xs[i], -2.2 * r, xs[i + 1] - xs[i] + 1, 4.4 * r); });
    c.restore();
  };
  // ---------------- USSR: Turkey's crescent bends into the sickle, Angola's machete becomes the hammer, the star flies up ----------------
  const SU_E = [-.52, -.34], SU_S = .38;
  function suEmblem(c, r, k, o = {}) {
    const E = [SU_E[0] * r, SU_E[1] * r], s = SU_S * r, e = ease.io(cl(k)), gold = '#FFD200';
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // crescent → sickle (arc: fat & long → thin blade + handle), white → gold, sliding in from lower left
    const cx = E[0] + .04 * s + (-.55 * s) * (1 - e), cy = E[1] - .04 * s + .5 * s * (1 - e);
    c.strokeStyle = lc('#FFFFFF', gold, e); c.lineWidth = lerp(.3, .13, e) * s;
    const a0 = lerp(.45 * Math.PI, .75 * Math.PI, e), a1 = lerp(2.0 * Math.PI, 2.05 * Math.PI, e);
    c.beginPath(); c.arc(cx, cy, lerp(.3, .4, e) * s, a0, a1); c.stroke();
    if (e > .45) { c.globalAlpha = seg(e, .45, .8); c.lineWidth = .1 * s; c.beginPath(); c.moveTo(cx - .3 * s, cy + .3 * s); c.lineTo(cx - .46 * s, cy + .46 * s); c.stroke(); c.globalAlpha = 1; }
    // machete → hammer: long curved blade (yellow) shortens into a handle, the head grows; turns from −0.6 rad to −45°
    const ang = lerp(-.25, -3 * Math.PI / 4, e), mx = E[0] + .55 * s * (1 - e), my = E[1] + .45 * s * (1 - e);
    c.save(); c.translate(mx, my); c.rotate(ang + Math.PI / 2); c.fillStyle = lc('#FFCB00', gold, e);
    const L = lerp(1.15, .78, e) * s, wd = lerp(.16, .1, e) * s;
    c.beginPath(); c.moveTo(-wd / 2, L * .48); c.lineTo(-wd / 2, -L * .5); c.quadraticCurveTo(0, -L * .55 - wd * (1 - e), wd / 2 + wd * (1 - e), -L * .5); c.lineTo(wd / 2, L * .48); c.closePath(); c.fill();
    const hw = .36 * s * ease.back(seg(e, .35, 1)); if (hw > 0) c.fillRect(-hw * .55, -L * .52 - .06 * s, hw, .14 * s);
    c.restore();
    // the star: from Angola's place below, up over the emblem; filled yellow → gold outline
    const sp = ease.io(seg(e, .15, .9)), sx = lerp(E[0] + .35 * s, E[0], sp), sy = lerp(E[1] + .55 * s, E[1] - .75 * s, sp) - sin(Math.PI * sp) * .35 * s;
    star(c, sx, sy, lerp(.2, .22, sp) * s); if (sp < 1) { c.fillStyle = `rgba(255,203,0,${1 - sp})`; c.fill(); } c.strokeStyle = gold; c.lineWidth = .06 * s; c.stroke();
    c.restore();
  }
  const flagSU = (k) => (c, r) => {
    c.fillStyle = lc('#E30A17', '#CC0000', k); c.fillRect(-r, -r, 2 * r, 2 * r);
    const blk = 1 - ease.io(seg(k, 0, .5)); if (blk > 0) { c.fillStyle = `rgba(0,0,0,${blk})`; c.fillRect(-r, 0, 2 * r, r); }
    suEmblem(c, r, k);
  };
  // ---------------- CHINA: Vietnam's star stays big (moves to the corner), Kyrgyzstan's sun rays break off and fly into the 4 small stars ----------------
  const CN_B = [-.62, -.52], CN_U = .06;
  function cnMorph(c, r, k) {
    const B = [CN_B[0] * r, CN_B[1] * r], u = CN_U * r;
    const bm = ease.io(seg(k, 0, .55)), bx = lerp(-.05 * r, B[0], bm), by = lerp(-.38 * r, B[1], bm), bR = lerp(.34 * r, 3 * u, bm);
    const S = [.32 * r, -.58 * r], sd = 1 - ease.io(seg(k, .3, .75));   // the sun (upper right) shrinks away
    if (sd > 0) { c.save(); c.fillStyle = `rgba(255,239,0,${sd})`; c.beginPath(); c.arc(S[0], S[1], .14 * r * (.4 + .6 * sd), 0, TAU); c.fill(); c.strokeStyle = `rgba(232,17,45,${sd})`; c.lineWidth = .02 * r; c.beginPath(); c.arc(S[0], S[1], .08 * r * sd, 0, TAU); c.stroke(); c.restore(); }
    const SM = [[5, -3], [7, -1], [7, 2], [5, 4]];
    c.fillStyle = '#FFDE00';
    for (let i = 0; i < 16; i++) {   // 16 rays; rays 0..3 become the small stars, the rest fly off and fade
      const a = i / 16 * TAU - Math.PI / 2, d0 = .2 * r, base = [S[0] + cos(a) * d0, S[1] + sin(a) * d0];
      const p = ease.io(seg(k, .18 + i * .012, .8 + i * .008));
      if (i < 4) {
        const [ox, oy] = SM[i], T = [B[0] + ox * u, B[1] + oy * u], mid = [(base[0] + T[0]) / 2, (base[1] + T[1]) / 2 - .35 * r];
        const x = (1 - p) * (1 - p) * base[0] + 2 * p * (1 - p) * mid[0] + p * p * T[0], y = (1 - p) * (1 - p) * base[1] + 2 * p * (1 - p) * mid[1] + p * p * T[1];
        if (p < .5) { c.save(); c.translate(x, y); c.rotate(a + p * 8); c.beginPath(); c.moveTo(-.02 * r, 0); c.lineTo(.09 * r * (1 - p), 0); c.lineTo(-.02 * r, .03 * r); c.closePath(); c.fill(); c.restore(); }
        star(c, x, y, u * ease.o(seg(p, .3, 1)), Math.atan2(-oy, -ox) + (1 - p) * 6); c.fill();
      } else if (p < 1) {
        const x = base[0] + cos(a) * p * .9 * r, y = base[1] + sin(a) * p * .9 * r; c.save(); c.globalAlpha = 1 - p; c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -.02 * r); c.lineTo(.1 * r, 0); c.lineTo(0, .02 * r); c.closePath(); c.fill(); c.restore();
      } else if (sd > 0 && p <= 0) { /* still on the sun */ }
      if (p <= 0) { c.save(); c.translate(base[0], base[1]); c.rotate(a); c.beginPath(); c.moveTo(0, -.025 * r); c.lineTo(.09 * r, 0); c.lineTo(0, .025 * r); c.closePath(); c.fill(); c.restore(); }
    }
    star(c, bx, by, bR); c.fill();
  }
  const flagCN = (k) => (c, r) => { c.fillStyle = lc('#E8112D', '#DE2910', k); c.fillRect(-r, -r, 2 * r, 2 * r); cnMorph(c, r, k); };
  const flagPL = () => (c, r) => { c.fillStyle = '#FFFFFF'; c.fillRect(-r, -r, 2 * r, r); c.fillStyle = '#DC143C'; c.fillRect(-r, 0, 2 * r, r); };

  // ---------------- ITALY props ----------------
  // a real golden eagle (Mexican coat of arms): broad fingered wings, heavy hooked beak, golden nape, feathered legs, talons, snake in the beak
  function eagle(c, x, y, s, ph, o = {}) {
    const dir = o.dir || 1, flap = sin(ph);
    c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(o.tilt || 0); c.lineJoin = 'round'; c.lineCap = 'round';
    const lw = s * .016, dk = '#3A1E0A', md = '#6E3E16', gd = '#C88A34', lt = '#E8B65A';
    const wing = (far) => {
      c.save(); c.translate(-s * .02, -s * .08); c.rotate(-flap * .55 + (far ? -.25 : .05)); if (far) c.scale(.85, .8);
      // primaries: 7 long separated feathers (the "fingers"), then secondaries, then the covert
      for (let i = 0; i < 7; i++) { const a = -2.0 + i * .13, L = s * (.95 - i * .045), bx = -s * .38, by = -s * .32;
        c.save(); c.translate(bx, by); c.rotate(a + Math.PI); c.beginPath(); c.moveTo(0, -s * .03); c.quadraticCurveTo(L * .6, -s * .05, L, 0); c.quadraticCurveTo(L * .6, s * .05, 0, s * .03); c.closePath();
        c.fillStyle = far ? '#24120A' : grad(c, 0, 0, L, 0, [[0, md], [1, dk]]); c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.restore(); }
      for (let i = 0; i < 6; i++) { const a = -1.15 + i * .2, L = s * .5; c.save(); c.translate(-s * .12 - i * s * .04, -s * .12 - i * s * .03); c.rotate(a + Math.PI); c.beginPath(); c.moveTo(0, -s * .04); c.quadraticCurveTo(L * .6, -s * .06, L, 0); c.quadraticCurveTo(L * .6, s * .06, 0, s * .04); c.closePath();
        c.fillStyle = far ? '#2E180B' : md; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.restore(); }
      c.beginPath(); c.moveTo(s * .05, s * .02); c.quadraticCurveTo(-s * .2, -s * .3, -s * .45, -s * .38); c.quadraticCurveTo(-s * .3, -s * .1, -s * .1, s * .06); c.closePath();
      c.fillStyle = far ? '#3A1E0A' : grad(c, 0, 0, -s * .45, -s * .35, [[0, gd], [.5, md], [1, dk]]); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.stroke();
      if (!far) { c.strokeStyle = 'rgba(255,210,140,.45)'; c.lineWidth = lw * .8; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-s * (.12 + i * .08), -s * (.06 + i * .08), s * .07, 3.6, 5.2); c.stroke(); } }
      c.restore(); };
    wing(true);
    // tail fan
    for (let i = 0; i < 6; i++) { const a = Math.PI + (-.35 + i * .14); c.save(); c.translate(-s * .3, s * .06); c.rotate(a); c.beginPath(); c.moveTo(0, -s * .04); c.lineTo(s * .38, -s * .05); c.quadraticCurveTo(s * .42, 0, s * .38, s * .05); c.lineTo(0, s * .04); c.closePath();
      c.fillStyle = i % 2 ? '#4A2810' : '#5A3214'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.fillStyle = 'rgba(230,200,150,.5)'; c.fillRect(s * .22, -s * .04, s * .04, s * .08); c.restore(); }
    // body
    c.beginPath(); c.moveTo(s * .3, -s * .1); c.quadraticCurveTo(s * .1, -s * .2, -s * .2, -s * .06); c.quadraticCurveTo(-s * .42, s * .06, -s * .3, s * .14); c.quadraticCurveTo(0, s * .26, s * .22, s * .1); c.closePath();
    c.fillStyle = grad(c, 0, -s * .15, 0, s * .2, [[0, md], [1, dk]]); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 1.3; c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(20,8,2,.5)'; c.lineWidth = lw; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-s * .25 + i * s * .06, s * (.02 + .03 * (i % 2)), s * .04, .3, 2.8); c.stroke(); } c.restore();
    // feathered legs + yellow feet, black talons (hanging, gripping)
    for (const lx of [-s * .05, s * .07]) { c.beginPath(); c.ellipse(lx, s * .18, s * .06, s * .09, .2, 0, TAU); c.fillStyle = '#5E3412'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
      c.strokeStyle = INK; c.lineWidth = s * .04; c.beginPath(); c.moveTo(lx, s * .25); c.lineTo(lx - s * .02, s * .33); c.stroke(); c.strokeStyle = '#F2C230'; c.lineWidth = s * .025; c.stroke();
      for (const t2 of [-.6, 0, .6]) { c.strokeStyle = INK; c.lineWidth = s * .018; c.beginPath(); c.arc(lx - s * .02 + Math.sin(t2) * s * .04, s * .36, s * .03, -1 + t2, 1.6 + t2); c.stroke(); } }
    // head: golden nape, heavy brow ridge, fierce eye, big hooked beak
    c.beginPath(); c.moveTo(s * .2, -s * .08); c.quadraticCurveTo(s * .25, -s * .26, s * .4, -s * .25); c.quadraticCurveTo(s * .5, -s * .22, s * .5, -s * .14); c.quadraticCurveTo(s * .44, -s * .02, s * .28, s * .02); c.closePath();
    c.fillStyle = grad(c, s * .2, -s * .26, s * .45, 0, [[0, lt], [.5, gd], [1, md]]); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 1.3; c.stroke();
    c.fillStyle = '#F6C431'; c.beginPath(); c.moveTo(s * .47, -s * .2); c.quadraticCurveTo(s * .52, -s * .21, s * .54, -s * .18); c.lineTo(s * .5, -s * .14); c.closePath(); c.fill(); c.stroke();   // cere
    c.fillStyle = grad(c, s * .5, -s * .2, s * .62, -s * .08, [[0, '#E8C24A'], [.6, '#8A8478'], [1, '#2A2A2A']]);
    c.beginPath(); c.moveTo(s * .53, -s * .2); c.quadraticCurveTo(s * .66, -s * .2, s * .64, -s * .06); c.quadraticCurveTo(s * .6, -s * .1, s * .55, -s * .1); c.lineTo(s * .5, -s * .13); c.closePath(); c.fill(); c.stroke();   // hooked upper beak
    c.beginPath(); c.moveTo(s * .5, -s * .11); c.quadraticCurveTo(s * .56, -s * .07, s * .6, -s * .08); c.lineTo(s * .5, -s * .08); c.closePath(); c.fillStyle = '#E0B23A'; c.fill(); c.stroke();
    c.fillStyle = '#FFC21A'; c.beginPath(); c.ellipse(s * .42, -s * .18, s * .032, s * .026, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(s * .425, -s * .18, s * .016, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = s * .022; c.beginPath(); c.moveTo(s * .36, -s * .22); c.quadraticCurveTo(s * .42, -s * .24, s * .47, -s * .2); c.stroke();   // brow ridge = the scowl
    // the snake hanging from the beak, writhing
    if (o.snake !== false) { const P = []; for (let i = 0; i <= 16; i++) { const u = i / 16; P.push([s * (.56 - u * .12) + sin(u * 10 + ph * 1.2) * s * .06 * u, s * (-.08 + u * .62)]); }
      for (const [w, col] of [[s * .075, INK], [s * .05, '#3E8E2E']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](px, py)); c.stroke(); }
      c.strokeStyle = '#B8D84A'; c.lineWidth = s * .016; c.setLineDash([s * .03, s * .03]); c.beginPath(); P.forEach(([px, py], i) => c[i ? 'lineTo' : 'moveTo'](px, py)); c.stroke(); c.setLineDash([]); }
    wing(false);
    c.restore();
  }
  // juicy pizza Margherita (3/4 from above): blistered crust with char, glossy sauce, mozzarella pools with bubbles, basil; one slice pulled
  // out by `pull` (0..1) with cheese strings stretching between it and the pie
  function pizzaTop(c, R, fy, t) {
    c.beginPath(); c.ellipse(0, 0, R, R * fy, 0, 0, TAU); c.fillStyle = grad(c, -R, -R * fy, R, R * fy, [[0, '#F8C878'], [.5, '#E39A42'], [1, '#B4621E']]); c.fill();
    c.fillStyle = 'rgba(80,35,10,.65)'; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + hash(i) * .3; c.beginPath(); c.ellipse(cos(a) * R * .92, sin(a) * R * fy * .92, R * (.03 + .02 * hash(i * 2)), R * .018, a, 0, TAU); c.fill(); }
    c.beginPath(); c.ellipse(0, 0, R * .83, R * fy * .8, 0, 0, TAU); c.fillStyle = grad(c, -R, -R, R, R, [[0, '#F2522E'], [1, '#B01C10']]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-R * .3, -R * fy * .35, R * .35, R * fy * .15, -.2, 0, TAU); c.fill();
    for (const [u, v, s] of [[-.42, -.2, .21], [.22, -.45, .18], [.48, .12, .2], [-.08, .38, .2], [-.52, .32, .14], [.08, -.02, .18], [.3, .45, .12]]) {
      const cx = u * R, cy = v * R * fy * 1.6;
      c.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * TAU, rr = s * R * (1 + .16 * sin(a * 3 + u * 9)); c[k ? 'lineTo' : 'moveTo'](cx + cos(a) * rr, cy + sin(a) * rr * fy * 1.05); } c.closePath();
      c.fillStyle = grad(c, cx, cy - s * R, cx, cy + s * R, [[0, '#FFFBEA'], [1, '#F4DFA8']]); c.fill(); c.strokeStyle = 'rgba(190,140,70,.7)'; c.lineWidth = R * .012; c.stroke();
      for (let b = 0; b < 3; b++) { const bx = cx + (hash(u * 9 + b) - .5) * s * R, by = cy + (hash(v * 7 + b) - .5) * s * R * fy, br = R * .02 * (1 + .3 * sin(t * 3 + b)); c.fillStyle = 'rgba(200,120,40,.55)'; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(bx - br * .3, by - br * .3, br * .35, 0, TAU); c.fill(); } }
    for (const [u, v, a] of [[-.18, -.22, .5], [.22, .18, -.7], [-.36, .1, 2.1], [.36, -.18, 1.3], [.02, .25, 2.8]]) {
      c.save(); c.translate(u * R, v * R * fy * 1.6); c.rotate(a); c.beginPath(); c.moveTo(-R * .13, 0); c.quadraticCurveTo(0, -R * .09, R * .13, 0); c.quadraticCurveTo(0, R * .09, -R * .13, 0); c.closePath();
      c.fillStyle = grad(c, 0, -R * .08, 0, R * .08, [[0, '#4FC04A'], [1, '#1F7A28']]); c.fill(); c.lineWidth = R * .012; c.strokeStyle = '#0E4A16'; c.stroke(); c.beginPath(); c.moveTo(-R * .11, 0); c.lineTo(R * .11, 0); c.stroke(); c.restore(); }
  }
  function pizza(c, x, y, R, o = {}) {
    const fy = .5 * (o.squash ?? 1), t = o.t || 0, pull = o.pull || 0, a0 = .2, a1 = a0 + TAU / 7, am = (a0 + a1) / 2, d = pull * R * .35;
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.lineJoin = 'round';
    const wedge = (P, off) => { P.moveTo(off[0], off[1]); P.ellipse(off[0], off[1], R * 1.02, R * fy * 1.02, 0, a0, a1); P.closePath(); };
    // crust side (thickness)
    c.beginPath(); c.ellipse(0, R * .09, R, R * fy, 0, 0, TAU); c.fillStyle = '#A85A1A'; c.fill(); c.lineWidth = R * .035; c.strokeStyle = INK; c.stroke();
    // the pie minus the slice
    c.save(); const cut = new Path2D(); cut.rect(-R * 2, -R * 2, R * 4, R * 4); wedge(cut, [0, 0]); c.clip(cut, 'evenodd'); pizzaTop(c, R, fy, t); c.beginPath(); c.ellipse(0, 0, R, R * fy, 0, 0, TAU); c.stroke(); c.restore();
    if (pull > 0) {   // cheese strings between the gap and the slice
      const off = [cos(am) * d, sin(am) * d * fy];
      c.fillStyle = '#7A3A10'; const Pw = new Path2D(); wedge(Pw, [0, 0]); c.save(); c.clip(Pw); c.fillStyle = '#C0662A'; c.fillRect(-R * 2, -R * 2, R * 4, R * 4); c.restore();
      for (let i = 0; i < 6; i++) { const u = (i + .5) / 6, side = i % 2 ? a0 : a1, rr = R * (.2 + .7 * u), p0 = [cos(side) * rr, sin(side) * rr * fy], p1 = [p0[0] + off[0], p0[1] + off[1]];
        c.strokeStyle = '#F3DFA0'; c.lineWidth = R * (.05 - .02 * pull); c.beginPath(); c.moveTo(...p0); c.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + R * .12 * pull, ...p1); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = R * .012; c.stroke(); }
      c.save(); const Ps = new Path2D(); wedge(Ps, off); c.clip(Ps); c.translate(off[0], off[1]); pizzaTop(c, R, fy, t); c.restore();
      c.strokeStyle = INK; c.lineWidth = R * .035; const Po = new Path2D(); wedge(Po, off); c.stroke(Po);
    }
    c.restore();
  }

  // ---------------- CANADA props ----------------
  const plaid = (c, x, y, w, h, s, A = '#C8102E', Bc = '#1A1A1A') => { c.fillStyle = A; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(20,20,20,.55)';
    for (let i = Math.floor(x / s) - 1; i * s < x + w; i++) if (((i % 2) + 2) % 2 === 0) c.fillRect(i * s, y, s, h);
    for (let j = Math.floor(y / s) - 1; j * s < y + h; j++) if (((j % 2) + 2) % 2 === 0) c.fillRect(x, j * s, w, s);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = s * .08; for (let i = Math.floor(x / s); i * s < x + w; i++) { c.beginPath(); c.moveTo(i * s + s * .5, y); c.lineTo(i * s + s * .5, y + h); c.stroke(); } };
  // buffalo-check trapper hat on the crown: plaid dome, fur front flap turned up, ear flaps tied up, a small maple pin
  const trapper = (t, k = 1) => (c, r) => {
    if (k <= 0) return; c.save(); c.translate(0, -.95 * r); c.rotate(-.06 + .02 * sin(t * 2.4)); c.scale(k * .82, k * .82); c.lineJoin = 'round';
    for (const s of [-1, 1]) { const P = new Path2D(); P.moveTo(s * .55 * r, -.08 * r); P.quadraticCurveTo(s * .95 * r, -.05 * r + .03 * r * sin(t * 4 + s), s * .9 * r, .2 * r); P.quadraticCurveTo(s * .7 * r, .22 * r, s * .55 * r, .1 * r); P.closePath();
      c.save(); c.clip(P); plaid(c, -r * 1.2, -r, r * 2.4, r * 1.4, .12 * r); c.restore(); c.lineWidth = .045 * r; c.strokeStyle = INK; c.stroke(P); }
    const D = new Path2D(); D.moveTo(-.66 * r, .05 * r); D.quadraticCurveTo(-.66 * r, -.62 * r, 0, -.64 * r); D.quadraticCurveTo(.66 * r, -.62 * r, .66 * r, .05 * r); D.closePath();
    c.save(); c.clip(D); plaid(c, -r, -r, 2 * r, 1.2 * r, .14 * r); const g = c.createRadialGradient(-.25 * r, -.45 * r, .05 * r, 0, -.2 * r, .8 * r); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 1.2 * r); c.restore();
    c.lineWidth = .05 * r; c.strokeStyle = INK; c.stroke(D);
    // fur flap (cartoon puffs)
    const F = new Path2D(); const n = 9; F.moveTo(-.74 * r, .12 * r); for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n; F.quadraticCurveTo(u * .74 * r - .08 * r, -.24 * r, u * .74 * r, -.14 * r + .03 * r * sin(i * 2.3)); }
    F.lineTo(.74 * r, .12 * r); for (let i = n; i >= 0; i--) { const u = -1 + 2 * i / n; F.quadraticCurveTo(u * .74 * r + .08 * r, .22 * r, u * .74 * r, .14 * r); } F.closePath();
    c.fillStyle = grad(c, 0, -.2 * r, 0, .18 * r, [[0, '#E9DDC8'], [1, '#A8977A']]); c.fill(F); c.stroke(F);
    c.strokeStyle = 'rgba(110,90,60,.5)'; c.lineWidth = .02 * r; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .11 * r, -.12 * r); c.quadraticCurveTo(i * .11 * r + .03 * r, 0, i * .11 * r, .1 * r); c.stroke(); }
    c.restore();
  };
  // lumberjack flannel: a narrow plaid collar strip at the bottom of the ball + shoulders under it
  const flannel = () => (c, r) => {
    c.save(); c.beginPath(); c.arc(0, 0, r * 1.01, 0, TAU); c.clip();
    const P = new Path2D(); P.moveTo(-r, .62 * r); P.quadraticCurveTo(-.35 * r, .55 * r, 0, .78 * r); P.quadraticCurveTo(.35 * r, .55 * r, r, .62 * r); P.lineTo(r, r); P.lineTo(-r, r); P.closePath();
    c.save(); c.clip(P); plaid(c, -r, .5 * r, 2 * r, .6 * r, .1 * r); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-r, .85 * r, 2 * r, .2 * r); c.restore();
    c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(P);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, .78 * r); c.lineTo(s * .22 * r, .6 * r); c.lineTo(s * .16 * r, .86 * r); c.closePath(); c.save(); c.clip(); plaid(c, -r, .5 * r, 2 * r, .5 * r, .06 * r); c.restore(); c.stroke(); }
    c.fillStyle = '#E8D9B0'; for (const y of [.86, .95]) { c.beginPath(); c.arc(0, y * r, .025 * r, 0, TAU); c.fill(); c.lineWidth = .01 * r; c.stroke(); }
    c.restore();
  };
  // a stack of pancakes on a plate (with a butter pat and a syrup puddle that grows by `syrup`)
  function pancakes(c, x, y, s, syrup, t) {
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.beginPath(); c.ellipse(0, s * .1, s * .62, s * .17, 0, 0, TAU); c.fillStyle = grad(c, 0, 0, 0, s * .25, [[0, '#FFFFFF'], [1, '#B8C4D6']]); c.fill(); c.lineWidth = s * .03; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 4; i++) { const yy = -i * s * .12;
      c.beginPath(); c.ellipse(0, yy + s * .04, s * .45, s * .12, 0, 0, Math.PI); c.lineTo(-s * .45, yy); c.ellipse(0, yy, s * .45, s * .12, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = '#B9732B'; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, yy - s * .03, s * .45, s * .12, 0, 0, TAU); c.fillStyle = grad(c, 0, yy - s * .15, 0, yy + s * .1, [[0, '#F7C77A'], [1, '#D8913E']]); c.fill(); c.stroke(); }
    const top = -3 * s * .12 - s * .03;
    // syrup puddle + drips over the edge
    if (syrup > 0) { c.fillStyle = 'rgba(150,62,8,.92)'; c.beginPath(); c.ellipse(0, top, s * .4 * cl(syrup * 1.3), s * .1 * cl(syrup * 1.3), 0, 0, TAU); c.fill();
      for (let i = 0; i < 4; i++) { const dx = [-.32, -.1, .18, .36][i] * s, L = s * (.08 + .3 * cl(syrup - i * .15)) * (1 + .1 * sin(t * 4 + i)); if (L > s * .08) { c.strokeStyle = 'rgba(150,62,8,.92)'; c.lineWidth = s * .05; c.lineCap = 'round'; c.beginPath(); c.moveTo(dx, top + s * .05); c.lineTo(dx, top + L); c.stroke(); } }
      c.fillStyle = 'rgba(255,220,170,.6)'; c.beginPath(); c.ellipse(-s * .12, top - s * .03, s * .12, s * .025, -.2, 0, TAU); c.fill(); }
    c.fillStyle = '#FFE680'; c.fillRect(-s * .08, top - s * .1, s * .16, s * .09); c.strokeStyle = INK; c.lineWidth = s * .02; c.strokeRect(-s * .08, top - s * .1, s * .16, s * .09);
    c.restore();
  }
  // maple syrup jug (glass, leaf-shaped bottle) tilted by `tilt`, the stream from the spout to (tx, ty) with stretch
  function syrupJug(c, x, y, s, tilt, pour, tx, ty, t) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.lineJoin = 'round';
    const B = new Path2D(); B.moveTo(-s * .06, -s * .55); B.lineTo(s * .06, -s * .55); B.lineTo(s * .07, -s * .38); B.quadraticCurveTo(s * .38, -s * .32, s * .34, 0); B.quadraticCurveTo(s * .3, s * .3, 0, s * .32); B.quadraticCurveTo(-s * .3, s * .3, -s * .34, 0); B.quadraticCurveTo(-s * .38, -s * .32, -s * .07, -s * .38); B.closePath();
    c.fillStyle = 'rgba(220,235,245,.55)'; c.fill(B); c.save(); c.clip(B); c.fillStyle = grad(c, 0, -s * .3, 0, s * .3, [[0, '#E08A2A'], [1, '#8A3A08']]); c.fillRect(-s * .5, -s * .25 + tilt * s * .2, s, s); c.restore();
    c.lineWidth = s * .035; c.strokeStyle = INK; c.stroke(B);
    FRA.maple(c, 0, s * .02, s * .14, '#FFFFFF'); c.fillStyle = '#6B3A1A'; c.fillRect(-s * .07, -s * .64, s * .14, s * .1); c.strokeRect(-s * .07, -s * .64, s * .14, s * .1);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-s * .18, -s * .05, s * .05, s * .14, .2, 0, TAU); c.fill();
    c.restore();
    if (pour > 0) { const sp = [x + Math.sin(tilt) * s * .6, y - Math.cos(tilt) * s * .6];
      c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(160,70,10,.95)'; c.lineWidth = s * (.06 + .02 * sin(t * 9));
      c.beginPath(); c.moveTo(...sp); c.bezierCurveTo(sp[0] + 40, sp[1] - 10, tx + 10 * sin(t * 5), ty - 80, tx, ty); c.stroke();
      c.strokeStyle = 'rgba(255,200,120,.55)'; c.lineWidth = s * .015; c.stroke(); c.restore(); }
  }
  // a watering can (Lebanon waters its cedar): body, spout with a rose, handle; water drops falling from the rose
  function wateringCan(c, x, y, s, tilt, t, water) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = s * .04;
    c.beginPath(); c.moveTo(-s * .25, -s * .2); c.lineTo(s * .25, -s * .2); c.lineTo(s * .3, s * .25); c.lineTo(-s * .3, s * .25); c.closePath(); c.fillStyle = grad(c, -s * .3, 0, s * .3, 0, [[0, '#9FD3E8'], [.5, '#4C9EC2'], [1, '#2A6E8E']]); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-s * .25, -s * .1); c.lineTo(-s * .7, -s * .45); c.lineTo(-s * .66, -s * .5); c.lineTo(-s * .22, -s * .02); c.closePath(); c.fillStyle = '#3F8DB2'; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-s * .72, -s * .5, s * .06, s * .1, -.9, 0, TAU); c.fillStyle = '#2A6E8E'; c.fill(); c.stroke();
    c.beginPath(); c.arc(s * .05, -s * .28, s * .2, Math.PI, 0); c.lineWidth = s * .07; c.stroke(); c.strokeStyle = '#4C9EC2'; c.lineWidth = s * .035; c.stroke();
    c.restore();
    if (water > 0) { const rx = x + (-s * .72) * cos(tilt) - (-s * .5) * sin(tilt), ry = y + (-s * .72) * sin(tilt) + (-s * .5) * cos(tilt);
      for (let i = 0; i < 14; i++) { const ph = (t * 2.2 + i / 14) % 1; c.fillStyle = `rgba(120,200,255,${.9 * (1 - ph) * water})`; c.beginPath(); c.ellipse(rx - 30 * ph + (hash(i) - .5) * 40 * ph, ry + ph * 170, 5, 9, 0, 0, TAU); c.fill(); } }
  }
  // a maple leaf swirling (detail)
  const leaf = (c, x, y, s, rot) => FRA.maple(c, x, y, s, '#D52B1E', { rot, detail: true });

  return { lc, resample, flagIT, flagCA, flagUS, flagDE, flagSU, flagCN, flagPL, suEmblem, cnMorph, cedarMaple, SU_E, SU_S, CN_B, CN_U,
    eagle, pizza, plaid, trapper, flannel, pancakes, syrupJug, wateringCan, leaf };
})();
