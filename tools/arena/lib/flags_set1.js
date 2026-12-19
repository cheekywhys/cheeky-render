// tools/arena/lib/flags_set1.js — BASE of the 16 countries of arena_test_1 (moved from arena_art.js 08.12): exact flags, names, idle faces.
(() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU, star, maple } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const { grad, rgrad, hexA, mixHex, V3, H3, starN, stroke } = CLIB.U;
  function unionJack(c, x, y, w, h) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#012169'; c.fillRect(x, y, w, h);
    const d = Math.hypot(w, h), t = h / 5;
    c.lineCap = 'butt'; c.strokeStyle = '#FFFFFF'; c.lineWidth = t * 1.0; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
    c.strokeStyle = '#C8102E'; c.lineWidth = t * .34; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
    c.fillStyle = '#FFFFFF'; c.fillRect(x + w / 2 - t * .85, y, t * 1.7, h); c.fillRect(x, y + h / 2 - t * .85, w, t * 1.7);
    c.fillStyle = '#C8102E'; c.fillRect(x + w / 2 - t * .5, y, t, h); c.fillRect(x, y + h / 2 - t * .5, w, t);
    c.restore(); void d;
  }
  function sunOfMay(c, x, y, R) {
    c.save(); c.translate(x, y); c.fillStyle = '#F6B40E'; c.strokeStyle = '#85340A'; c.lineWidth = R * .06;
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, L = i % 2 ? 1.75 : 2.05, wv = i % 2 ? .12 : .16;
      c.beginPath(); c.moveTo(cos(a - wv) * R * .9, sin(a - wv) * R * .9); c.lineTo(cos(a) * R * L, sin(a) * R * L); c.lineTo(cos(a + wv) * R * .9, sin(a + wv) * R * .9); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#85340A'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * R * .35, -R * .15, R * .11, 0, TAU); c.fill(); }
    c.lineWidth = R * .08; c.beginPath(); c.arc(0, R * .15, R * .35, .3, PI - .3); c.stroke(); c.restore();
  }
  function egEagle(c, x, y, s) {   // the Eagle of Saladin, gold, wings spread, shield on the chest
    c.save(); c.translate(x, y); c.fillStyle = '#C09300'; c.strokeStyle = '#6E5200'; c.lineWidth = s * .03; c.lineJoin = 'round';
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * .12, -s * .18); c.quadraticCurveTo(k * s * .5, -s * .35, k * s * .55, s * .05); c.lineTo(k * s * .42, s * .02); c.lineTo(k * s * .46, s * .16); c.lineTo(k * s * .33, s * .1); c.lineTo(k * s * .34, s * .24); c.quadraticCurveTo(k * s * .2, s * .2, k * s * .1, s * .28); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(-s * .14, -s * .2); c.lineTo(s * .14, -s * .2); c.lineTo(s * .12, s * .3); c.lineTo(0, s * .42); c.lineTo(-s * .12, s * .3); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -s * .3, s * .1, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#C09300'; c.beginPath(); c.moveTo(s * .06, -s * .3); c.lineTo(s * .17, -s * .27); c.lineTo(s * .07, -s * .24); c.fill();
    c.fillStyle = '#FFFFFF'; c.fillRect(-s * .08, -s * .14, s * .16, s * .3); c.fillStyle = '#CE1126'; c.fillRect(-s * .08, -s * .14, s * .053, s * .3); c.fillStyle = '#000'; c.fillRect(s * .027, -s * .14, s * .053, s * .3);
    c.strokeRect(-s * .08, -s * .14, s * .16, s * .3);
    c.fillStyle = '#C09300'; c.fillRect(-s * .22, s * .38, s * .44, s * .08); c.strokeRect(-s * .22, s * .38, s * .44, s * .08);
    c.restore();
  }
  function taegeuk(c, x, y, R) {
    c.save(); c.translate(x, y); c.rotate(Math.atan2(2, 3));
    c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(0, 0, R, PI, 0); c.fill();
    c.fillStyle = '#0047A0'; c.beginPath(); c.arc(0, 0, R, 0, PI); c.fill();
    c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(-R / 2, 0, R / 2, 0, PI); c.fill();
    c.fillStyle = '#0047A0'; c.beginPath(); c.arc(R / 2, 0, R / 2, PI, TAU); c.fill(); c.restore();
  }
  function trigram(c, x, y, s, a, bars) {   // bars: 3 × (true = solid)
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#000';
    bars.forEach((solid, i) => { const yy = (i - 1) * s * .42 - s * .12; if (solid) c.fillRect(-s * .75, yy, s * 1.5, s * .24); else { c.fillRect(-s * .75, yy, s * .68, s * .24); c.fillRect(s * .07, yy, s * .68, s * .24); } });
    c.restore();
  }
  function vaEmblem(c, x, y, s) {   // crossed keys (gold + silver) under the papal tiara
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    const key = (col, dk, a) => { c.save(); c.rotate(a); c.fillStyle = col; c.strokeStyle = dk; c.lineWidth = s * .03;
      c.fillRect(-s * .035, -s * .42, s * .07, s * .74); c.strokeRect(-s * .035, -s * .42, s * .07, s * .74);
      c.beginPath(); c.arc(0, s * .4, s * .11, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, s * .4, s * .045, 0, TAU); c.fill();
      c.fillStyle = col; c.fillRect(-s * .14, -s * .42, s * .14, s * .1); c.strokeRect(-s * .14, -s * .42, s * .14, s * .1); c.fillRect(-s * .12, -s * .28, s * .12, s * .08); c.strokeRect(-s * .12, -s * .28, s * .12, s * .08); c.restore(); };
    key('#C8C8CC', '#6A6A70', -.62); key('#E8B90F', '#8A6A00', .62);
    c.fillStyle = '#C8102E'; c.fillRect(-s * .3, s * .02, s * .6, s * .05);
    c.save(); c.translate(0, -s * .42); c.fillStyle = '#F2F2F2'; c.strokeStyle = '#8A6A00'; c.lineWidth = s * .03;
    c.beginPath(); c.moveTo(-s * .17, s * .12); c.quadraticCurveTo(-s * .2, -s * .22, 0, -s * .3); c.quadraticCurveTo(s * .2, -s * .22, s * .17, s * .12); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#E8B90F'; for (const yy of [.06, -.06, -.17]) { c.fillRect(-s * .18, yy * s, s * .36, s * .045); }
    c.beginPath(); c.arc(0, -s * .33, s * .045, 0, TAU); c.fill(); c.fillRect(-s * .01, -s * .44, s * .02, s * .1); c.fillRect(-s * .04, -s * .41, s * .08, s * .02); c.restore();
    c.restore();
  }
  const NEWF = {
    // 12.12 (lifts fix1): on a BALL the whole flag is drawn smaller with the globe up-right (face on the yellow-green part, the globe with its stars
    // and band fully seen — the stars under the mouth read as teeth); CLIB face offset BR below. The plain flag (boards) is unchanged.
    BR(c, x, y, w, h, o = {}) { if (o.ball) { c.fillStyle = '#009C3B'; c.fillRect(x, y, w, h); const r = h / 2, s = .72; return NEWF.BR(c, x + w / 2 + .44 * r - w * s / 2, y + r - .4 * r - h * s / 2, w * s, h * s); }
      c.fillStyle = '#009C3B'; c.fillRect(x, y, w, h);
      c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(x + w * .085, y + h / 2); c.lineTo(x + w / 2, y + h * .12); c.lineTo(x + w * .915, y + h / 2); c.lineTo(x + w / 2, y + h * .88); c.closePath(); c.fill();
      const R = h * .25, cx = x + w / 2, cy = y + h / 2; c.fillStyle = '#002776'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.strokeStyle = '#FFFFFF'; c.lineWidth = R * .2; c.beginPath(); c.arc(cx - R * .5, cy + R * 2.2, R * 2.45, -PI * .62, -PI * .22); c.stroke();
      c.fillStyle = '#FFFFFF'; for (let i = 0; i < 14; i++) { const px = cx + (hash(i * 3.1) - .5) * R * 1.5, py = cy + R * .1 + hash(i * 7.7) * R * .75; c.beginPath(); c.arc(px, py, R * (i % 4 ? .045 : .07), 0, TAU); c.fill(); } c.restore(); },
    AR(c, x, y, w, h) { H3(['#74ACDF', '#FFFFFF', '#74ACDF'])(c, x, y, w, h); sunOfMay(c, x + w / 2, y + h / 2, h * .085); },
    JP(c, x, y, w, h, o) { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.fillStyle = '#BC002D'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * ((o && o.disc) || .3), 0, TAU); c.fill(); },   // o.disc (race 14.12): disc radius / h, default .3
    IN(c, x, y, w, h) { H3(['#FF9933', '#FFFFFF', '#138808'])(c, x, y, w, h); const cx = x + w / 2, cy = y + h / 2, R = h * .125;
      c.strokeStyle = '#000080'; c.lineWidth = R * .14; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.lineWidth = R * .05;
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + cos(a) * R, cy + sin(a) * R); c.stroke(); }
      c.fillStyle = '#000080'; c.beginPath(); c.arc(cx, cy, R * .2, 0, TAU); c.fill(); },
    EG(c, x, y, w, h) { H3(['#CE1126', '#FFFFFF', '#000000'])(c, x, y, w, h); egEagle(c, x + w / 2, y + h / 2, h * .3); },
    AU(c, x, y, w, h) { c.fillStyle = '#012169'; c.fillRect(x, y, w, h); unionJack(c, x, y, w / 2, h / 2);
      c.fillStyle = '#FFFFFF'; starN(c, x + w / 4, y + h * .75, h * .15, 7, .47); c.fill();
      for (const [u, v, s] of [[.75, .17, 1], [.63, .45, 1], [.865, .4, 1], [.75, .83, 1], [.81, .55, .6]]) { starN(c, x + u * w, y + v * h, h * .055 * s, s < 1 ? 5 : 7, .45); c.fill(); } },
    NG: V3(['#008751', '#FFFFFF', '#008751']),
    KR(c, x, y, w, h) { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); const cx = x + w / 2, cy = y + h / 2, a = Math.atan2(2, 3);
      taegeuk(c, cx, cy, h * .25); const d = h * .4, s = h * .12;
      for (const [dir, bars] of [[PI + a, [1, 1, 1]], [a, [0, 0, 0]], [-a, [0, 1, 0]], [PI - a, [1, 0, 1]]])
        trigram(c, cx + cos(dir) * d * 1.05, cy + sin(dir) * d * 1.05, s, dir + PI / 2, bars); },
    NL: H3(['#AE1C28', '#FFFFFF', '#21468B']),
    CH(c, x, y, w, h) { c.fillStyle = '#DA291C'; c.fillRect(x, y, w, h); const s = Math.min(w, h), cx = x + w / 2, cy = y + h / 2, a = s * 6 / 32, L = s * 20 / 32;
      c.fillStyle = '#FFFFFF'; c.fillRect(cx - a / 2, cy - L / 2, a, L); c.fillRect(cx - L / 2, cy - a / 2, L, a); },
    VA(c, x, y, w, h, o = {}) { c.fillStyle = '#FFE000'; c.fillRect(x, y, w / 2 + 1, h); c.fillStyle = '#FFFFFF'; c.fillRect(x + w / 2, y, w / 2, h); vaEmblem(c, x + w * .75, y + h * (o.ball ? .66 : .5), h * (o.ball ? .32 : .42)); },
    JM(c, x, y, w, h) { c.fillStyle = '#009B3A'; c.fillRect(x, y, w, h); c.fillStyle = '#000000';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + w / 2, y + h / 2); c.lineTo(x, y + h); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w / 2, y + h / 2); c.lineTo(x + w, y + h); c.closePath(); c.fill();
      c.strokeStyle = '#FED100'; c.lineWidth = h * .16; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); },
  };
  const B = {   // id: [aspect, flag width on the ball (× 2r), NAME, code, idle mouth, brows, mouthY]
    BR: [10 / 7, 1.12, 'BRAZIL', 'BRA', 'laughP', 'up'], AR: [14 / 9, 1, 'ARGENTINA', 'ARG', 'smugP', 'sly'], JP: [1.5, 1, 'JAPAN', 'JPN', 'pressP', 'flat'],
    MX: [null, 1, 'MEXICO', 'MEX', 'wheeP', 'up'], IN: [1.5, 1, 'INDIA', 'IND', 'smileT', 'flat'], EG: [1.5, 1, 'EGYPT', 'EGY', 'tightT', 'sly'],
    IT: [null, 1, 'ITALY', 'ITA', 'tongueP', 'up', .1], CA: [null, null, 'CANADA', 'CAN', 'hmP', 'flat'], AU: [2, 1.3, 'AUSTRALIA', 'AUS', 'dizzyP', 'up'],
    NG: [2, 1, 'NIGERIA', 'NGA', 'lickP', 'sly'], KR: [1.5, 1.1, 'SOUTH KOREA', 'KOR', 'smirkT', 'sly'], NL: [1.5, 1, 'NETHERLANDS', 'NED', 'puffP', 'worried'],
    CH: [1, 1, 'SWITZERLAND', 'SUI', 'flatP', 'flat'], VA: [1, 1, 'VATICAN', 'VAT', 'ohP', 'worried'], GR: [null, 1.15, 'GREECE', 'GRE', 'chewT', 'flat'],
    JM: [2, 1.15, 'JAMAICA', 'JAM', 'grinT', 'up'] };
  for (const [id, [asp, ballw, name, code, mouth, brow, mouthY]] of Object.entries(B))
    CLIB.add(id, Object.assign({ name, code, mouth, brow, set: 1 }, NEWF[id] ? { flag: NEWF[id] } : {}, asp ? { asp } : {}, ballw ? { ballw } : {}, mouthY ? { mouthY } : {}));
  CLIB.add('BR', { face: [-.24, .24] });   // 12.12: the face down-left, off the globe (d2/fu_face.js faceOff)
  Object.assign(CLIB.U, { unionJack, sunOfMay, starN, egEagle });
})();
