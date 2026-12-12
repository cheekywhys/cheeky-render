// tools/arena/lib/flags_set2.js — BASE of the 16 countries added for long_ring_1 (08.12): exact flags (7 new: UA FR GB ES PT MA PH;
// 9 reused from d2: US CN RU DE TR PL ID VN SA), names, codes, idle faces. Also the exact Union Jack (counterchanged saltire, 1:2,
// St Andrew 6 / St Patrick 2 offset / St George 6 + 2 white) — used by GB and the Australian canton.
(() => {
  const { TAU, star } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { V3, H3, starN } = CLIB.U;
  // ---------- Union Jack, exact geometry (u = h/30) ----------
  function unionJack(c, x, y, w, h) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#012169'; c.fillRect(x, y, w, h);
    const u = h / 30, cx = x + w / 2, cy = y + h / 2, L = Math.hypot(w, h) / 2;
    c.lineCap = 'butt';
    // white saltire 6u, full
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 6 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
    // red saltire 2u, counterchanged: in each quarter it lies on the side turned clockwise (hoist-top: toward the hoist edge)
    for (const [qx, qy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      c.save(); c.beginPath(); c.rect(qx < 0 ? x : cx, qy < 0 ? y : cy, w / 2, h / 2); c.clip();
      const dx = qx * w / 2 / L, dy = qy * h / 2 / L;            // unit vector centre → corner
      let nx = -dy, ny = dx;                                     // a perpendicular
      // side: hoist-top (−1,−1) → toward the left edge; then rotate clockwise for the other quarters
      const want = { '-1,-1': [-1, 0], '1,-1': [0, -1], '1,1': [1, 0], '-1,1': [0, 1] }[`${qx},${qy}`];
      if (nx * want[0] + ny * want[1] < 0) { nx = -nx; ny = -ny; }
      c.strokeStyle = '#C8102E'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(cx + nx * u, cy + ny * u); c.lineTo(cx + nx * u + dx * L * 1.1, cy + ny * u + dy * L * 1.1); c.stroke();
      c.restore();
    }
    // St George: white 10u, red 6u
    c.fillStyle = '#FFFFFF'; c.fillRect(cx - 5 * u, y, 10 * u, h); c.fillRect(x, cy - 5 * u, w, 10 * u);
    c.fillStyle = '#C8102E'; c.fillRect(cx - 3 * u, y, 6 * u, h); c.fillRect(x, cy - 3 * u, w, 6 * u);
    c.restore();
  }
  // ---------- Spain: the coat of arms (simplified but complete: crown, Pillars of Hercules, quartered shield + Bourbon inescutcheon) ----------
  function esArms(c, x, y, s) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; const ink = '#5A3A00';
    // pillars (silver columns, gold caps, red band)
    for (const k of [-1, 1]) { c.save(); c.translate(k * s * .42, s * .05);
      c.fillStyle = '#E4E4E4'; c.fillRect(-s * .055, -s * .28, s * .11, s * .56); c.strokeStyle = ink; c.lineWidth = s * .015; c.strokeRect(-s * .055, -s * .28, s * .11, s * .56);
      c.fillStyle = '#E8B90F'; c.fillRect(-s * .08, -s * .34, s * .16, s * .06); c.fillRect(-s * .08, s * .28, s * .16, s * .06);
      c.fillStyle = '#C60B1E'; c.fillRect(-s * .09, -s * .06, s * .18, s * .07); c.restore(); }
    // shield
    const sh = new Path2D(); sh.moveTo(-s * .26, -s * .3); sh.lineTo(s * .26, -s * .3); sh.lineTo(s * .26, s * .12); sh.quadraticCurveTo(s * .26, s * .4, 0, s * .42); sh.quadraticCurveTo(-s * .26, s * .4, -s * .26, s * .12); sh.closePath();
    c.save(); c.clip(sh);
    c.fillStyle = '#C60B1E'; c.fillRect(-s * .26, -s * .3, s * .26, s * .3);              // Castile: red, gold castle
    c.fillStyle = '#F2F2F2'; c.fillRect(0, -s * .3, s * .26, s * .3);                    // León: white, purple lion
    c.fillStyle = '#E8B90F'; c.fillRect(-s * .26, 0, s * .26, s * .45);                   // Aragon: gold with red pales
    c.fillStyle = '#C60B1E'; for (let i = 0; i < 4; i++) c.fillRect(-s * .23 + i * s * .062, 0, s * .03, s * .45);
    c.fillStyle = '#C60B1E'; c.fillRect(0, 0, s * .26, s * .45);                         // Navarre: red, gold chains
    c.strokeStyle = '#E8B90F'; c.lineWidth = s * .018; c.strokeRect(s * .04, s * .04, s * .18, s * .22); c.beginPath(); c.moveTo(s * .04, s * .04); c.lineTo(s * .22, s * .26); c.moveTo(s * .22, s * .04); c.lineTo(s * .04, s * .26); c.stroke();
    c.fillStyle = '#E8B90F'; c.fillRect(-s * .2, -s * .2, s * .14, s * .12); c.fillRect(-s * .2, -s * .24, s * .03, s * .04); c.fillRect(-s * .145, -s * .26, s * .03, s * .06); c.fillRect(-s * .09, -s * .24, s * .03, s * .04);
    c.fillStyle = '#7A1E7A'; c.beginPath(); c.ellipse(s * .13, -s * .15, s * .06, s * .08, .3, 0, TAU); c.fill(); c.beginPath(); c.arc(s * .1, -s * .23, s * .035, 0, TAU); c.fill();
    c.fillStyle = '#2E8B3A'; c.beginPath(); c.ellipse(0, s * .38, s * .05, s * .035, 0, 0, TAU); c.fill();   // Granada
    c.restore(); c.strokeStyle = ink; c.lineWidth = s * .02; c.stroke(sh);
    c.fillStyle = '#1E3FAF'; c.beginPath(); c.ellipse(0, -s * .02, s * .07, s * .085, 0, 0, TAU); c.fill(); c.strokeStyle = '#C60B1E'; c.lineWidth = s * .015; c.stroke();
    c.fillStyle = '#E8B90F'; for (const [a, b] of [[-.03, -.05], [.03, -.05], [0, .02]]) { c.beginPath(); c.arc(a * s, b * s, s * .013, 0, TAU); c.fill(); }
    // royal crown
    c.fillStyle = '#E8B90F'; c.strokeStyle = ink; c.lineWidth = s * .015; c.beginPath(); c.moveTo(-s * .22, -s * .32); c.lineTo(s * .22, -s * .32); c.lineTo(s * .25, -s * .44); c.quadraticCurveTo(s * .12, -s * .4, s * .06, -s * .5); c.lineTo(0, -s * .45); c.lineTo(-s * .06, -s * .5); c.quadraticCurveTo(-s * .12, -s * .4, -s * .25, -s * .44); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#C60B1E'; c.beginPath(); c.arc(0, -s * .53, s * .035, 0, TAU); c.fill(); c.fillStyle = '#E8B90F'; c.fillRect(-s * .008, -s * .62, s * .016, s * .07);
    c.restore();
  }
  // ---------- Portugal: armillary sphere + the shield (7 castles, 5 quinas) ----------
  function ptArms(c, x, y, s) {
    c.save(); c.translate(x, y); const ink = '#4A3500';
    c.strokeStyle = '#FFE000'; c.lineWidth = s * .05; c.beginPath(); c.arc(0, 0, s * .5, 0, TAU); c.stroke();
    c.lineWidth = s * .03; c.beginPath(); c.ellipse(0, 0, s * .5, s * .16, -.35, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(0, 0, s * .16, s * .5, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(0, 0, s * .5, s * .14, .35, 0, TAU); c.stroke();
    c.strokeStyle = ink; c.lineWidth = s * .012; c.beginPath(); c.arc(0, 0, s * .53, 0, TAU); c.stroke();
    const sh = new Path2D(); sh.moveTo(-s * .26, -s * .3); sh.lineTo(s * .26, -s * .3); sh.lineTo(s * .26, s * .08); sh.quadraticCurveTo(s * .26, s * .34, 0, s * .36); sh.quadraticCurveTo(-s * .26, s * .34, -s * .26, s * .08); sh.closePath();
    c.fillStyle = '#DA291C'; c.fill(sh); c.strokeStyle = ink; c.lineWidth = s * .015; c.stroke(sh);
    const inner = new Path2D(); inner.moveTo(-s * .18, -s * .22); inner.lineTo(s * .18, -s * .22); inner.lineTo(s * .18, s * .06); inner.quadraticCurveTo(s * .18, s * .25, 0, s * .27); inner.quadraticCurveTo(-s * .18, s * .25, -s * .18, s * .06); inner.closePath();
    c.fillStyle = '#FFFFFF'; c.fill(inner);
    c.fillStyle = '#FFE000'; for (const [a, b] of [[-.22, -.26], [0, -.26], [.22, -.26], [-.22, -.05], [.22, -.05], [-.17, .2], [.17, .2]]) c.fillRect((a - .025) * s, (b - .025) * s, s * .05, s * .05);
    c.fillStyle = '#003399'; for (const [a, b] of [[0, -.12], [-.1, .0], [0, .0], [.1, .0], [0, .12]]) { c.fillRect((a - .03) * s, (b - .04) * s, s * .06, s * .08); }
    c.restore();
  }
  const NEW = {
    UA(c, x, y, w, h) { c.fillStyle = '#0057B7'; c.fillRect(x, y, w, h / 2 + 1); c.fillStyle = '#FFD700'; c.fillRect(x, y + h / 2, w, h / 2); },
    FR: V3(['#002395', '#FFFFFF', '#ED2939']),
    GB(c, x, y, w, h) { unionJack(c, x, y, w, h); },
    ES(c, x, y, w, h, o = {}) { c.fillStyle = '#AA151B'; c.fillRect(x, y, w, h); c.fillStyle = '#F1BF00'; c.fillRect(x, y + h / 4, w, h / 2);
      esArms(c, x + w * (o.ball ? .4 : 1 / 3), y + h / 2, h * (o.ball ? .4 : .42)); },
    // 12.12 (lifts fix1): on a BALL the border + arms move left by .36 r (arms a bit smaller) and the face (CLIB face offset) moves right onto the red field — the arms read whole
    PT(c, x, y, w, h, o = {}) { const dx = o.ball ? -h * .18 : 0; c.fillStyle = '#046A38'; c.fillRect(x, y, w * .4 + dx, h); c.fillStyle = '#DA291C'; c.fillRect(x + w * .4 + dx, y, w * .6 - dx + 1, h); ptArms(c, x + w * .4 + dx, y + h / 2, h * (o.ball ? .4 : .5)); },
    MA(c, x, y, w, h) { c.fillStyle = '#C1272D'; c.fillRect(x, y, w, h); const cx = x + w / 2, cy = y + h / 2, R = h * .33;
      c.strokeStyle = '#006233'; c.lineWidth = h * .045; c.lineJoin = 'miter'; c.beginPath();
      for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i * 2 * TAU / 5; c[i ? 'lineTo' : 'moveTo'](cx + cos(a) * R, cy + sin(a) * R); } c.closePath(); c.stroke(); },
    PH(c, x, y, w, h) { c.fillStyle = '#0038A8'; c.fillRect(x, y, w, h / 2 + 1); c.fillStyle = '#CE1126'; c.fillRect(x, y + h / 2, w, h / 2);
      const tw = h * Math.sqrt(3) / 2; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + tw, y + h / 2); c.lineTo(x, y + h); c.closePath(); c.fill();
      const sx = x + tw * .36, sy = y + h / 2, R = h * .095; c.fillStyle = '#FCD116';
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; for (const d of [-.16, 0, .16]) { c.save(); c.translate(sx, sy); c.rotate(a + d); c.beginPath(); c.moveTo(R * 1.05, -R * .07); c.lineTo(R * (d ? 1.75 : 2.05), 0); c.lineTo(R * 1.05, R * .07); c.closePath(); c.fill(); c.restore(); } }
      c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fill();
      for (const [px, py] of [[x + h * .085, y + h * .1], [x + h * .085, y + h * .9], [x + tw - h * .12, y + h / 2]]) { starN(c, px, py, h * .045, 5, .4); c.fill(); } },
  };
  // id: [flag (new) or null = reuse d2, aspect, flag width on the ball, NAME, code, idle mouth, brows]
  const B = {
    US: [null, null, 1.3, 'USA', 'USA', 'grinT', 'up'], CN: [null, null, null, 'CHINA', 'CHN', 'smile', 'flat'],
    RU: [null, null, 1.1, 'RUSSIA', 'RUS', 'frown', 'flat'], UA: ['UA', 1.5, 1, 'UKRAINE', 'UKR', 'laugh', 'up'],
    DE: [null, null, 1.2, 'GERMANY', 'GER', 'pressP', 'flat'], FR: ['FR', 1.5, 1, 'FRANCE', 'FRA', 'smirk', 'sly'],
    GB: ['GB', 2, 1.2, 'UNITED KINGDOM', 'GBR', 'smileT', 'up'], ES: ['ES', 1.5, 1.25, 'SPAIN', 'ESP', 'smugP', 'sly'],
    TR: [null, null, 1.15, 'TURKEY', 'TUR', 'chewT', 'up'], PL: [null, null, 1.1, 'POLAND', 'POL', 'grin', 'up'],
    ID: [null, null, 1.1, 'INDONESIA', 'INA', 'smile', 'up'], PH: ['PH', 2, 1.3, 'PHILIPPINES', 'PHI', 'laughP', 'up'],
    VN: [null, null, null, 'VIETNAM', 'VIE', 'hmP', 'flat'], SA: [null, null, 1.2, 'SAUDI ARABIA', 'KSA', 'tightT', 'flat'],
    PT: ['PT', 1.5, 1.25, 'PORTUGAL', 'POR', 'wobble', 'worried'], MA: ['MA', 1.5, 1.05, 'MOROCCO', 'MAR', 'lickP', 'sly'] };
  for (const [id, [f, asp, ballw, name, code, mouth, brow]] of Object.entries(B))
    CLIB.add(id, Object.assign({ name, code, mouth, brow, set: 2 }, f ? { flag: NEW[f] } : {}, asp ? { asp } : {}, ballw ? { ballw } : {}));
  CLIB.add('PT', { face: [.34, .04] });   // 12.12: the face right, onto the red field, off the arms (d2/fu_face.js faceOff)
  // the Australian canton now uses the exact Union Jack too
  CLIB.U.unionJack = unionJack; CLIB.U.unionJackOld = CLIB.U.unionJackOld || null;
  const au = FUA.FLAG.AU; FUA.FLAG.AU = (c, x, y, w, h, o) => { au(c, x, y, w, h, o); unionJack(c, x, y, w / 2, h / 2); };
  Object.assign(CLIB.U, { esArms, ptArms });
})();
