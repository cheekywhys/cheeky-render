// tools/arena/lib/flags_set3.js — BASE of the 15 countries added for long_fusion_1 (09.12): exact flags (12 new: TD RO CI SI SK MY DK NZ NO SE NP FI;
// 3 reused from d2/fu_art.js: MC IE LR), names, codes, idle faces. Also CLIB.U.nordic (Nordic cross by the official stripe widths),
// CLIB.U.siArms / skArms / myCanton / npShape (reused by the fused flags of fusion_art.js).
(() => {
  const { TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { V3, H3, starN } = CLIB.U;
  // ---------- Nordic cross: widths along x (hoist→fly) and y (top→bottom) in flag units; cols = [field, outer cross, inner cross?] ----------
  function nordic(c, x, y, w, h, ux, uy, cols) {
    const sx = w / ux.reduce((a, b) => a + b), sy = h / uy.reduce((a, b) => a + b);
    c.fillStyle = cols[0]; c.fillRect(x, y, w, h);
    const band = (k, col) => { // k = how many outer layers to skip (0 = the whole cross incl. border)
      const n = ux.length, m = uy.length;   // ux = [left, b, (i, b,) right]
      const xs = [], ys = []; let a = 0; for (const u of ux) { xs.push(a); a += u; } xs.push(a); a = 0; for (const u of uy) { ys.push(a); a += u; } ys.push(a);
      const x0 = xs[1 + k], x1 = xs[n - 1 - k], y0 = ys[1 + k], y1 = ys[m - 1 - k];
      c.fillStyle = col; c.fillRect(x + x0 * sx, y, (x1 - x0) * sx, h); c.fillRect(x, y + y0 * sy, w, (y1 - y0) * sy); };
    band(0, cols[1]); if (cols[2]) band(1, cols[2]);
  }
  // ---------- Slovenia: the arms (blue shield, red border, white Triglav, 2 wavy lines, 3 gold six-pointed stars) ----------
  function siArms(c, x, y, s) {
    c.save(); c.translate(x, y);
    const sh = new Path2D(); sh.moveTo(-s * .3, -s * .42); sh.quadraticCurveTo(0, -s * .36, s * .3, -s * .42); sh.lineTo(s * .3, s * .06); sh.quadraticCurveTo(s * .28, s * .34, 0, s * .46); sh.quadraticCurveTo(-s * .28, s * .34, -s * .3, s * .06); sh.closePath();
    c.fillStyle = '#005DA4'; c.fill(sh); c.save(); c.clip(sh);
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-s * .32, s * .2); c.lineTo(-s * .16, -s * .02); c.lineTo(-s * .08, s * .06); c.lineTo(0, -s * .14); c.lineTo(s * .08, s * .06); c.lineTo(s * .16, -s * .02); c.lineTo(s * .32, s * .2); c.lineTo(s * .32, s * .5); c.lineTo(-s * .32, s * .5); c.closePath(); c.fill();
    c.strokeStyle = '#005DA4'; c.lineWidth = s * .035; for (const yy of [s * .22, s * .3]) { c.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -s * .3 + i * s * .05; c[i ? 'lineTo' : 'moveTo'](xx, yy + (i % 2 ? -1 : 1) * s * .018); } c.stroke(); }
    c.fillStyle = '#FFDD00'; for (const [a, b] of [[-.11, -.3], [.11, -.3], [0, -.22]]) { starN(c, a * s, b * s, s * .05, 6, .5); c.fill(); }
    c.restore(); c.strokeStyle = '#ED1C24'; c.lineWidth = s * .04; c.stroke(sh); c.restore();
  }
  // ---------- Slovakia: the arms (red shield, white border, white double cross on three blue hills) ----------
  function skArms(c, x, y, s) {
    c.save(); c.translate(x, y);
    const sh = new Path2D(); sh.moveTo(-s * .3, -s * .42); sh.lineTo(s * .3, -s * .42); sh.lineTo(s * .3, s * .04); sh.quadraticCurveTo(s * .28, s * .34, 0, s * .46); sh.quadraticCurveTo(-s * .28, s * .34, -s * .3, s * .04); sh.closePath();
    c.fillStyle = '#EE1C25'; c.fill(sh); c.save(); c.clip(sh);
    c.fillStyle = '#0B4EA2'; c.beginPath(); c.moveTo(-s * .34, s * .5); c.lineTo(-s * .34, s * .26); c.arc(-s * .2, s * .26, s * .12, PI, 0); c.arc(0, s * .18, s * .12, PI, 0); c.arc(s * .2, s * .26, s * .12, PI, 0); c.lineTo(s * .34, s * .5); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF'; c.fillRect(-s * .03, -s * .34, s * .06, s * .48); c.fillRect(-s * .14, -s * .22, s * .28, s * .055); c.fillRect(-s * .2, -s * .08, s * .4, s * .06);
    c.restore(); c.strokeStyle = '#FFFFFF'; c.lineWidth = s * .05; c.stroke(sh); c.restore();
  }
  // ---------- Malaysia: the canton (blue, gold crescent + 14-point star) ----------
  function myCanton(c, x, y, w, h) {
    c.fillStyle = '#010066'; c.fillRect(x, y, w, h);
    const R = h * .36, cx = x + w * .38, cy = y + h / 2;
    c.fillStyle = '#FFCC00'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.fillStyle = '#010066'; c.beginPath(); c.arc(cx + R * .28, cy, R * .82, 0, TAU); c.fill();
    c.fillStyle = '#FFCC00'; starN(c, cx + R * 1.18, cy, R * .62, 14, .45); c.fill();
  }
  // ---------- Nepal: the double pennant (the only non-rectangular flag) — path in a w×h box, w ≈ .82 h ----------
  function npShape(x, y, w, h) { const P = new Path2D(); P.moveTo(x, y); P.lineTo(x + w, y + h * .52); P.lineTo(x + w * .36, y + h * .52); P.lineTo(x + w, y + h); P.lineTo(x, y + h); P.closePath(); return P; }
  function npEmblems(c, x, y, w, h, col = '#FFFFFF') {
    c.fillStyle = col;
    // moon (upper pennant): a crescent opening up + 8 small rays above it
    const mx = x + w * .27, my = y + h * .33, R = h * .085;
    c.beginPath(); c.arc(mx, my, R, 0, PI); c.arc(mx, my - R * .35, R * .9, PI, 0, true); c.closePath(); c.fill();
    c.beginPath(); c.arc(mx, my - R * .3, R * .55, PI, 0); c.closePath(); c.fill();
    for (let i = 0; i < 8; i++) { const a = PI + (i + .5) / 8 * PI; c.beginPath(); c.moveTo(mx + cos(a - .12) * R * .6, my - R * .3 + sin(a - .12) * R * .6); c.lineTo(mx + cos(a) * R * 1.05, my - R * .3 + sin(a) * R * 1.05); c.lineTo(mx + cos(a + .12) * R * .6, my - R * .3 + sin(a + .12) * R * .6); c.fill(); }
    // sun (lower pennant): 12 rays
    const sx = x + w * .27, sy = y + h * .76, S = h * .1; starN(c, sx, sy, S, 12, .62); c.fill();
  }
  const NEW = {
    TD: V3(['#002664', '#FECB00', '#C60C30']),
    RO: V3(['#002B7F', '#FCD116', '#CE1126']),
    CI: V3(['#F77F00', '#FFFFFF', '#009E60']),
    SI(c, x, y, w, h, o = {}) { H3(['#FFFFFF', '#005DA4', '#ED1C24'])(c, x, y, w, h); siArms(c, x + (o.ball ? w * .36 : w * .25), y + h * (o.ball ? .36 : .36), h * (o.ball ? .42 : .48)); },
    SK(c, x, y, w, h, o = {}) { H3(['#FFFFFF', '#0B4EA2', '#EE1C25'])(c, x, y, w, h); skArms(c, x + (o.ball ? w * .4 : w * .33), y + h / 2, h * (o.ball ? .56 : .62)); },
    MY(c, x, y, w, h) { const n = 14, sh = h / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#CC0001'; c.fillRect(x, y + i * sh, w, sh + 1); } myCanton(c, x, y, w / 2, sh * 8); },
    DK(c, x, y, w, h) { nordic(c, x, y, w, h, [12, 4, 21], [12, 4, 12], ['#C8102E', '#FFFFFF']); },
    NO(c, x, y, w, h) { nordic(c, x, y, w, h, [6, 1, 2, 1, 12], [6, 1, 2, 1, 6], ['#BA0C2F', '#FFFFFF', '#00205B']); },
    SE(c, x, y, w, h) { nordic(c, x, y, w, h, [5, 2, 9], [4, 2, 4], ['#006AA7', '#FECC02']); },
    FI(c, x, y, w, h) { nordic(c, x, y, w, h, [5, 3, 10], [4, 3, 4], ['#FFFFFF', '#002F6C']); },
    NZ(c, x, y, w, h) { c.fillStyle = '#012169'; c.fillRect(x, y, w, h); CLIB.U.unionJack(c, x, y, w / 2, h / 2);
      for (const [u, v, k] of [[.75, .2, 1], [.635, .47, 1], [.86, .42, .85], [.75, .82, 1.1]]) { const R = h * .065 * k;
        c.fillStyle = '#FFFFFF'; starN(c, x + w * u, y + h * v, R * 1.35, 5, .4); c.fill(); c.fillStyle = '#C8102E'; starN(c, x + w * u, y + h * v, R, 5, .4); c.fill(); } },
    NP(c, x, y, w, h, o = {}) {
      if (o.ball) { // on a ball: crimson body, a blue border ring of the pennant, moon above, sun below
        c.fillStyle = '#DC143C'; c.fillRect(x, y, w, h); const P = npShape(x + w * .18, y + h * .04, w * .66, h * .92);
        c.strokeStyle = '#003893'; c.lineWidth = h * .06; c.lineJoin = 'miter'; c.stroke(P); npEmblems(c, x + w * .2, y + h * .04, w * .66, h * .92); return; }
      const P = npShape(x, y, w, h), b = h * .045; c.fillStyle = '#003893'; c.fill(P);
      const Q = npShape(x + b, y + b * 1.6, w - b * 2.6, h - b * 2.9); c.fillStyle = '#DC143C'; c.fill(Q); npEmblems(c, x + b, y + b, w - b * 2.6, h - b * 2.4); },
  };
  // id: [flag (new) or null = reuse d2, aspect, flag width on the ball, NAME, code, idle mouth, brows]
  const B = {
    MC: [null, null, 1.05, 'MONACO', 'MON', 'smugP', 'sly'], TD: ['TD', 1.5, 1.1, 'CHAD', 'CHA', 'grin', 'up'],
    RO: ['RO', 1.5, 1.1, 'ROMANIA', 'ROU', 'smirk', 'sly'], IE: [null, null, null, 'IRELAND', 'IRL', 'laugh', 'up'],
    CI: ['CI', 1.5, 1.1, "CÔTE D'IVOIRE", 'CIV', 'laughP', 'up'], SI: ['SI', 2, 1.25, 'SLOVENIA', 'SLO', 'smile', 'flat'],
    SK: ['SK', 1.5, 1.15, 'SLOVAKIA', 'SVK', 'grinT', 'up'], MY: ['MY', 2, 1.3, 'MALAYSIA', 'MAS', 'smileT', 'up'],
    LR: [null, null, 1.3, 'LIBERIA', 'LBR', 'wobble', 'worried'], DK: ['DK', 37 / 28, 1.15, 'DENMARK', 'DEN', 'grin', 'up'],
    NZ: ['NZ', 2, 1.3, 'NEW ZEALAND', 'NZL', 'smile', 'up'], NO: ['NO', 22 / 16, 1.15, 'NORWAY', 'NOR', 'pressP', 'flat'],
    SE: ['SE', 1.6, 1.15, 'SWEDEN', 'SWE', 'smileT', 'up'], NP: ['NP', .82, 1, 'NEPAL', 'NEP', 'laugh', 'up'],
    FI: ['FI', 18 / 11, 1.15, 'FINLAND', 'FIN', 'hmP', 'flat'] };
  for (const [id, [f, asp, ballw, name, code, mouth, brow]] of Object.entries(B))
    CLIB.add(id, Object.assign({ name, code, mouth, brow, set: 3 }, f ? { flag: NEW[f] } : {}, asp ? { asp } : {}, ballw ? { ballw } : {}));
  Object.assign(CLIB.U, { nordic, siArms, skArms, myCanton, npShape, npEmblems });
})();
