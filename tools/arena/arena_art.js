// tools/arena/arena_art.js — the arena engine's drawing (reusable for every round): 12 more flags (registered into FUA.FLAG),
// a crowd outfit per country, the night-show background, the neon ring with its gap(s), the abyss, the scoreboard, captions.
// Needs d2/art.js, d2/timeline.js, d2/fr_art.js, d2/fu_art.js, d2/fu_face.js loaded before. World = 1920×1080.
window.ARA = (() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU, star, maple } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x, y, r0, r1, st, x1 = x, y1 = y) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const mixHex = (h1, h2, u) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), m = s => Math.round(lerp(a >> s & 255, b >> s & 255, u));
    return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`; };
  const V3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + i * w / 3, y, w / 3 + 1, h); });
  const H3 = cols => (c, x, y, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 3, w, h / 3 + 1); });
  const starN = (c, x, y, R, n, inner = .45, rot = -PI / 2) => { c.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = rot + i * PI / n, rr = i % 2 ? R * inner : R; c[i ? 'lineTo' : 'moveTo'](x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); };

  // ======================= FLAGS =======================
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
    BR(c, x, y, w, h) { c.fillStyle = '#009C3B'; c.fillRect(x, y, w, h);
      c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(x + w * .085, y + h / 2); c.lineTo(x + w / 2, y + h * .12); c.lineTo(x + w * .915, y + h / 2); c.lineTo(x + w / 2, y + h * .88); c.closePath(); c.fill();
      const R = h * .25, cx = x + w / 2, cy = y + h / 2; c.fillStyle = '#002776'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.strokeStyle = '#FFFFFF'; c.lineWidth = R * .2; c.beginPath(); c.arc(cx - R * .5, cy + R * 2.2, R * 2.45, -PI * .62, -PI * .22); c.stroke();
      c.fillStyle = '#FFFFFF'; for (let i = 0; i < 14; i++) { const px = cx + (hash(i * 3.1) - .5) * R * 1.5, py = cy + R * .1 + hash(i * 7.7) * R * .75; c.beginPath(); c.arc(px, py, R * (i % 4 ? .045 : .07), 0, TAU); c.fill(); } c.restore(); },
    AR(c, x, y, w, h) { H3(['#74ACDF', '#FFFFFF', '#74ACDF'])(c, x, y, w, h); sunOfMay(c, x + w / 2, y + h / 2, h * .085); },
    JP(c, x, y, w, h) { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.fillStyle = '#BC002D'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .3, 0, TAU); c.fill(); },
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
  Object.assign(FUA.FLAG, NEWF);
  Object.assign(FUA.ASP, { BR: 10 / 7, AR: 14 / 9, JP: 1.5, IN: 1.5, EG: 1.5, AU: 2, NG: 2, KR: 1.5, NL: 1.5, CH: 1, VA: 1, JM: 2 });
  Object.assign(FUA.BALLW, { BR: 1.12, AR: 1, JP: 1, IN: 1, EG: 1, AU: 1.3, NG: 1, KR: 1.1, NL: 1, CH: 1, VA: 1, JM: 1.15, GR: 1.15, IT: 1, MX: 1 });
  const NAME = { BR: 'BRAZIL', AR: 'ARGENTINA', JP: 'JAPAN', MX: 'MEXICO', IN: 'INDIA', EG: 'EGYPT', IT: 'ITALY', CA: 'CANADA', AU: 'AUSTRALIA',
    NG: 'NIGERIA', KR: 'SOUTH KOREA', NL: 'NETHERLANDS', CH: 'SWITZERLAND', VA: 'VATICAN', GR: 'GREECE', JM: 'JAMAICA' };

  // ======================= OUTFITS (ball-local, r = radius, origin = ball centre) =======================
  const stroke = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
  // Brazil: carnival headdress — a sequin band low on the crown + a fan of plumes (green / yellow / blue), they sway
  const carnival = t => (c, r) => { c.save(); c.translate(0, -.84 * r);
    const cols = ['#18B04A', '#FFD21A', '#1E6FE0', '#FFD21A', '#18B04A', '#FF5FA8', '#18B04A', '#FFD21A', '#1E6FE0'];
    cols.forEach((col, i) => { const a = -PI / 2 + (i - 4) * .2 + .05 * sin(t * 3 + i), L = r * (.95 - .08 * abs(i - 4) * .5);
      c.save(); c.rotate(a + PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-.2 * r, -L * .55, 0, -L); c.quadraticCurveTo(.2 * r, -L * .55, 0, 0); c.closePath();
      c.fillStyle = col; c.fill(); stroke(c, .03 * r); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(0, -.05 * r); c.lineTo(0, -L * .9); c.stroke(); c.restore(); });
    c.beginPath(); c.ellipse(0, .05 * r, .62 * r, .16 * r, 0, PI, TAU); c.lineTo(.62 * r, .14 * r); c.ellipse(0, .14 * r, .62 * r, .14 * r, 0, 0, PI, true); c.closePath();
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#FFE680'], [.5, '#E0A800'], [1, '#FFF0A0']]); c.fill(); stroke(c, .03 * r);
    for (let i = -4; i <= 4; i++) { c.fillStyle = ['#FF3C7A', '#22D3F0', '#FFFFFF'][(i + 9) % 3]; c.beginPath(); c.arc(i * .13 * r, .1 * r, .04 * r, 0, TAU); c.fill(); }
    c.restore(); };
  // Argentina: black gaucho boina (beret) tilted + a red pañuelo knot low at the bottom
  const boina = t => (c, r) => { c.save(); c.translate(-.08 * r, -.88 * r); c.rotate(.16);
    c.fillStyle = rgrad(c, -.2 * r, -.12 * r, .05 * r, .8 * r, [[0, '#45454F'], [1, '#101014']]); c.beginPath(); c.ellipse(0, 0, .74 * r, .27 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    c.beginPath(); c.moveTo(0, -.26 * r); c.quadraticCurveTo(.04 * r, -.38 * r, .1 * r + .02 * r * sin(t * 5), -.4 * r); c.lineWidth = .05 * r; c.strokeStyle = '#101014'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-.28 * r, -.1 * r, .24 * r, .06 * r, -.15, 0, TAU); c.fill(); c.restore(); };
  const panuelo = t => (c, r) => { c.save(); c.translate(.12 * r, .86 * r); c.fillStyle = '#D4202C'; c.strokeStyle = INK; c.lineWidth = .03 * r;
    c.beginPath(); c.moveTo(-.1 * r, 0); c.lineTo(.04 * r + .02 * r * sin(t * 5), .2 * r); c.lineTo(.11 * r, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 0, .07 * r, .05 * r, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  // Japan: hachimaki — a white headband with the red sun, knot + tails fluttering on the right
  const hachimaki = t => (c, r) => { c.save();
    c.beginPath(); c.arc(0, 0, r * 1.01, PI * 1.13, PI * 1.87); c.arc(0, 0, r * .86, PI * 1.85, PI * 1.15, true); c.closePath();
    c.fillStyle = '#FAFAF5'; c.fill(); stroke(c, .035 * r);
    c.fillStyle = '#BC002D'; c.beginPath(); c.arc(0, -.9 * r, .075 * r, 0, TAU); c.fill();
    c.translate(.8 * r, -.55 * r); for (let i = 0; i < 2; i++) { const f = sin(t * 9 + i * 1.3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.25 * r, (-.05 + i * .12) * r + f * .05 * r, .48 * r, (.0 + i * .18) * r + f * .1 * r); c.lineTo(.46 * r, (.1 + i * .18) * r + f * .1 * r); c.quadraticCurveTo(.24 * r, (.06 + i * .12) * r + f * .05 * r, 0, .08 * r); c.closePath(); c.fillStyle = '#FAFAF5'; c.fill(); stroke(c, .03 * r); }
    c.beginPath(); c.arc(0, .03 * r, .08 * r, 0, TAU); c.fillStyle = '#FAFAF5'; c.fill(); stroke(c, .03 * r); c.restore(); };
  // Mexico: sombrero (zigzag embroidery, pompoms) — k scales it, tilt tips it forward (the biting pose)
  const sombrero = (t, k = .82, o = {}) => (c, r) => { c.save(); c.translate((o.dx || 0) * r, (o.dy ?? -.74) * r); c.rotate(o.rot || 0); c.scale(k, k * (o.sy || 1)); c.lineJoin = 'round';
    const brim = new Path2D(); brim.ellipse(0, 0, 1.75 * r, .36 * r, 0, 0, TAU);
    c.fillStyle = rgrad(c, -.3 * r, -.1 * r, .2 * r, 1.8 * r, [[0, '#F4D27A'], [1, '#C8902E']]); c.fill(brim); c.strokeStyle = INK; c.lineWidth = .05 * r; c.stroke(brim);
    c.save(); c.clip(brim); c.lineWidth = .07 * r; c.strokeStyle = '#D0202E'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, rr = 1.42 + (i % 2 ? .1 : -.02); c.lineTo(cos(a) * rr * r, sin(a) * rr * .2 * r); } c.stroke();
    c.strokeStyle = '#0E7A3A'; c.lineWidth = .05 * r; c.beginPath(); c.ellipse(0, 0, 1.6 * r, .32 * r, 0, 0, TAU); c.stroke(); c.restore();
    if (o.bite) { c.fillStyle = '#1A0E30'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((-.12 + i * .12) * r, .36 * r, .07 * r, PI, TAU); c.fill(); } }
    for (let i = 0; i < 11; i++) { const a = PI * (.08 + i * .084), px = cos(a) * 1.72 * r, py = sin(a) * .35 * r + .05 * r, sw = .04 * r * sin(t * 4 + i); if (abs(px) < 1.15 * r) continue;
      c.strokeStyle = '#7A4A10'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sw, py + .1 * r); c.stroke(); c.fillStyle = ['#E02A5A', '#1FA0E0', '#F2C21A'][i % 3]; c.beginPath(); c.arc(px + sw, py + .14 * r, .06 * r, 0, TAU); c.fill(); stroke(c, .025 * r); }
    const crown = new Path2D(); crown.moveTo(-.55 * r, -.05 * r); crown.bezierCurveTo(-.6 * r, -.9 * r, -.2 * r, -1.0 * r, 0, -.95 * r); crown.bezierCurveTo(.2 * r, -1.0 * r, .6 * r, -.9 * r, .55 * r, -.05 * r); crown.quadraticCurveTo(0, .1 * r, -.55 * r, -.05 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#F6DB8A'], [1, '#B67C22']]); c.fill(crown); c.strokeStyle = INK; c.lineWidth = .05 * r; c.stroke(crown);
    c.save(); c.clip(crown); c.fillStyle = '#D0202E'; c.fillRect(-.7 * r, -.3 * r, 1.4 * r, .14 * r); c.fillStyle = '#0E7A3A'; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.16 * r); c.lineTo(i * .1 * r + .05 * r, -.26 * r); c.lineTo(i * .1 * r + .1 * r, -.16 * r); c.fill(); } c.restore();
    c.restore(); };
  // India: saffron pagri (turban) — layered wraps, a jewel brooch with a white plume
  const turban = t => (c, r) => { c.save(); c.translate(0, -.7 * r);
    const P = new Path2D(); P.moveTo(-.86 * r, .1 * r); P.bezierCurveTo(-1.0 * r, -.5 * r, -.5 * r, -.78 * r, 0, -.76 * r); P.bezierCurveTo(.55 * r, -.8 * r, 1.0 * r, -.45 * r, .86 * r, .1 * r); P.quadraticCurveTo(0, -.12 * r, -.86 * r, .1 * r);
    c.fillStyle = grad(c, -r, -.7 * r, r, .1 * r, [[0, '#FFB347'], [.55, '#F08A00'], [1, '#B85C00']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(120,50,0,.55)'; c.lineWidth = .04 * r; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-r, (-.05 - i * .15) * r); c.quadraticCurveTo(0, (-.32 - i * .14) * r + (i % 2 ? .1 : -.05) * r, r, (.02 - i * .17) * r); c.stroke(); }
    c.strokeStyle = 'rgba(255,230,170,.5)'; c.lineWidth = .02 * r; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-r, (-.11 - i * .15) * r); c.quadraticCurveTo(0, (-.38 - i * .14) * r, r, (-.05 - i * .17) * r); c.stroke(); } c.restore();
    c.save(); c.translate(.05 * r, -.42 * r); c.rotate(.08 * sin(t * 2.5));
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.12 * r, -.25 * r, .05 * r, -.45 * r, .2 * r, -.62 * r); c.bezierCurveTo(-.02 * r, -.5 * r, -.08 * r, -.25 * r, 0, 0); c.fillStyle = '#FFFFFF'; c.fill(); stroke(c, .025 * r); c.restore();
    c.fillStyle = '#2ECC71'; c.beginPath(); c.ellipse(.05 * r, -.4 * r, .09 * r, .11 * r, 0, 0, TAU); c.fill(); stroke(c, .03 * r);
    c.fillStyle = '#FFD700'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.arc(.05 * r + cos(a) * .13 * r, -.4 * r + sin(a) * .15 * r, .028 * r, 0, TAU); c.fill(); }
    c.restore(); };
  // Egypt: nemes (striped cap + lappets behind the sides) with the cobra
  const nemesBack = t => (c, r) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1);
    const P = new Path2D(); P.moveTo(.7 * r, -.55 * r); P.lineTo(1.12 * r, .1 * r); P.lineTo(1.0 * r, .62 * r + .02 * r * sin(t * 3)); P.lineTo(.8 * r, .62 * r); P.lineTo(.78 * r, -.1 * r); P.closePath();
    c.fillStyle = '#E8B830'; c.fill(P); c.save(); c.clip(P); c.fillStyle = '#1F4FB0'; for (let i = 0; i < 9; i++) c.fillRect(.6 * r, -.6 * r + i * .14 * r, .7 * r, .07 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P); c.restore(); } };
  const nemesCap = () => (c, r) => {
    const P = new Path2D(); P.moveTo(-1.04 * r, -.36 * r); P.quadraticCurveTo(-1.0 * r, -1.22 * r, 0, -1.2 * r); P.quadraticCurveTo(1.0 * r, -1.22 * r, 1.04 * r, -.36 * r); P.quadraticCurveTo(.7 * r, -.5 * r, .66 * r, -.44 * r); P.quadraticCurveTo(0, -.66 * r, -.66 * r, -.44 * r); P.quadraticCurveTo(-.7 * r, -.5 * r, -1.04 * r, -.36 * r); P.closePath();
    c.save(); c.fillStyle = '#F0C23A'; c.fill(P); c.clip(P);
    for (let i = -8; i <= 8; i++) { c.save(); c.translate(i * .13 * r, -.3 * r); c.rotate(i * .07); c.fillStyle = '#1F4FB0'; c.fillRect(-.032 * r, -1.0 * r, .064 * r, 1.0 * r); c.restore(); }
    c.fillStyle = grad(c, -r, -1.2 * r, r, -.4 * r, [[0, 'rgba(255,255,255,.35)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,0,40,.35)']]); c.fill(P); c.restore();
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    c.fillStyle = '#F7D35A'; c.beginPath(); c.moveTo(-.66 * r, -.44 * r); c.quadraticCurveTo(0, -.66 * r, .66 * r, -.44 * r); c.lineTo(.66 * r, -.52 * r); c.quadraticCurveTo(0, -.74 * r, -.66 * r, -.52 * r); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(0, -.66 * r); c.fillStyle = '#D89A1C'; c.beginPath(); c.moveTo(-.06 * r, .04 * r); c.quadraticCurveTo(-.1 * r, -.12 * r, 0, -.2 * r); c.quadraticCurveTo(.1 * r, -.12 * r, .06 * r, .04 * r); c.closePath(); c.fill(); c.stroke(); c.restore();
  };
  // Canada: ushanka (fur, flaps tied up) with a red maple-leaf badge
  const ushankaCA = t => (c, r) => { FUA.ushanka(t, false)(c, r); c.save(); c.translate(0, -.95 * r); maple(c, 0, 0, .17 * r, '#D52B1E'); c.strokeStyle = '#FFFFFF'; c.lineWidth = .02 * r; c.stroke(); c.restore(); };
  // Australia: bush hat with dangling corks
  const corkHat = t => (c, r) => { c.save(); c.translate(0, -.8 * r);
    const brim = new Path2D(); brim.ellipse(0, .05 * r, 1.22 * r, .24 * r, 0, 0, TAU); c.fillStyle = grad(c, -r, 0, r, 0, [[0, '#C49A5C'], [1, '#7A5428']]); c.fill(brim); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(brim);
    for (let i = 0; i < 9; i++) { const a = PI * (.06 + i * .11), px = cos(a) * 1.15 * r, py = sin(a) * .22 * r + .08 * r, sw = .05 * r * sin(t * 5 + i * 1.7), L = (.28 + .06 * (i % 3)) * r; if (abs(px) < .75 * r && py > .15 * r) continue;
      c.strokeStyle = '#3A2A18'; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sw, py + L); c.stroke();
      c.save(); c.translate(px + sw, py + L); c.rotate(sw / r * 2); c.fillStyle = '#D9A866'; c.fillRect(-.045 * r, 0, .09 * r, .14 * r); c.strokeStyle = INK; c.lineWidth = .02 * r; c.strokeRect(-.045 * r, 0, .09 * r, .14 * r); c.restore(); }
    const crown = new Path2D(); crown.moveTo(-.58 * r, .05 * r); crown.bezierCurveTo(-.6 * r, -.6 * r, .6 * r, -.6 * r, .58 * r, .05 * r); crown.quadraticCurveTo(0, .14 * r, -.58 * r, .05 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#B88A4C'], [1, '#6E4A22']]); c.fill(crown); c.stroke(crown);
    c.fillStyle = '#3A2614'; c.fillRect(-.58 * r, -.08 * r, 1.16 * r, .1 * r); c.restore(); };
  // Nigeria: a fila cap (soft, folded to one side) in green with white embroidery
  const fila = t => (c, r) => { c.save(); c.translate(0, -.82 * r); c.rotate(-.08 + .02 * sin(t * 2));
    const P = new Path2D(); P.moveTo(-.66 * r, .12 * r); P.bezierCurveTo(-.7 * r, -.4 * r, -.1 * r, -.62 * r, .5 * r, -.55 * r); P.quadraticCurveTo(.85 * r, -.45 * r, .62 * r, -.2 * r); P.quadraticCurveTo(.66 * r, 0, .68 * r, .12 * r); P.quadraticCurveTo(0, -.02 * r, -.66 * r, .12 * r);
    c.fillStyle = grad(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#1BB36A'], [1, '#006B3C']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = '#FFFFFF'; c.lineWidth = .025 * r; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-.4 * r + i * .2 * r, -.05 * r, .07 * r, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-.66 * r, .02 * r); c.quadraticCurveTo(0, -.1 * r, .68 * r, .02 * r); c.stroke(); c.restore(); c.restore(); };
  // South Korea: gat — black translucent wide-brim hat, tall crown, bead strap behind
  const gat = t => (c, r) => { c.save(); c.translate(0, -.86 * r);
    c.fillStyle = 'rgba(20,20,28,.55)'; c.beginPath(); c.ellipse(0, 0, 1.25 * r, .2 * r, 0, 0, TAU); c.fill(); stroke(c, .035 * r);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .015 * r; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(cos(a) * .35 * r, sin(a) * .06 * r); c.lineTo(cos(a) * 1.2 * r, sin(a) * .19 * r); c.stroke(); }
    c.fillStyle = 'rgba(15,15,22,.9)'; c.beginPath(); c.moveTo(-.38 * r, 0); c.lineTo(-.33 * r, -.62 * r); c.quadraticCurveTo(0, -.7 * r, .33 * r, -.62 * r); c.lineTo(.38 * r, 0); c.closePath(); c.fill(); stroke(c, .035 * r);
    c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-.25 * r, -.58 * r, .06 * r, .5 * r); c.restore(); };
  const gatBeads = t => (c, r) => { c.save(); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = -.75 * r + i * .2 * r; c.fillStyle = i % 2 ? '#2A1A40' : '#D9B26A'; c.beginPath(); c.arc(s * (1.02 + .02 * sin(t * 3 + i)) * r, y, .055 * r, 0, TAU); c.fill(); stroke(c, .015 * r); } c.restore(); };
  // Netherlands: an orange king's crown with a red tulip stuck in it
  const oranjeCrown = t => (c, r) => { c.save(); c.translate(0, -.86 * r);
    const P = new Path2D(); P.moveTo(-.55 * r, .12 * r); P.lineTo(-.6 * r, -.36 * r); P.lineTo(-.32 * r, -.12 * r); P.lineTo(-.15 * r, -.46 * r); P.lineTo(0, -.16 * r); P.lineTo(.15 * r, -.46 * r); P.lineTo(.32 * r, -.12 * r); P.lineTo(.6 * r, -.36 * r); P.lineTo(.55 * r, .12 * r); P.quadraticCurveTo(0, .02 * r, -.55 * r, .12 * r);
    c.fillStyle = grad(c, 0, -.46 * r, 0, .12 * r, [[0, '#FFB24A'], [1, '#FF6A00']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .04 * r; c.lineJoin = 'round'; c.stroke(P);
    c.fillStyle = '#FFFFFF'; for (const [x, y] of [[-.6, -.36], [-.15, -.46], [.15, -.46], [.6, -.36]]) { c.beginPath(); c.arc(x * r, y * r, .055 * r, 0, TAU); c.fill(); stroke(c, .02 * r); }
    c.save(); c.translate(.38 * r, -.15 * r); c.rotate(.35 + .06 * sin(t * 2.2));
    c.strokeStyle = '#1F8A3A'; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -.45 * r); c.stroke();
    c.fillStyle = '#2BAA4A'; c.beginPath(); c.ellipse(-.1 * r, -.18 * r, .05 * r, .16 * r, -.5, 0, TAU); c.fill(); stroke(c, .02 * r);
    const T = new Path2D(); T.moveTo(-.13 * r, -.45 * r); T.quadraticCurveTo(-.15 * r, -.7 * r, -.09 * r, -.74 * r); T.lineTo(-.04 * r, -.62 * r); T.lineTo(0, -.76 * r); T.lineTo(.04 * r, -.62 * r); T.lineTo(.09 * r, -.74 * r); T.quadraticCurveTo(.15 * r, -.7 * r, .13 * r, -.45 * r); T.quadraticCurveTo(0, -.38 * r, -.13 * r, -.45 * r);
    c.fillStyle = grad(c, 0, -.76 * r, 0, -.4 * r, [[0, '#FF3B4A'], [1, '#B0101E']]); c.fill(T); stroke(c, .025 * r); c.restore(); c.restore(); };
  // Switzerland: green Alpine felt hat with a cord, an edelweiss and a feather
  const alpineHat = t => (c, r) => { c.save(); c.translate(.04 * r, -.84 * r); c.rotate(-.1);
    c.fillStyle = '#1F5A2E'; c.beginPath(); c.ellipse(0, .06 * r, .9 * r, .18 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = new Path2D(); P.moveTo(-.5 * r, .06 * r); P.bezierCurveTo(-.55 * r, -.45 * r, -.1 * r, -.62 * r, .05 * r, -.48 * r); P.bezierCurveTo(.25 * r, -.6 * r, .55 * r, -.4 * r, .5 * r, .06 * r); P.quadraticCurveTo(0, .14 * r, -.5 * r, .06 * r);
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#3C8A4E'], [1, '#1A4A26']]); c.fill(P); stroke(c, .04 * r);
    c.fillStyle = '#C0272D'; c.fillRect(-.5 * r, -.06 * r, r, .08 * r);
    c.save(); c.translate(.3 * r, -.12 * r); c.rotate(-.9 + .1 * sin(t * 3)); c.fillStyle = '#5A3A22'; c.beginPath(); c.ellipse(0, -.3 * r, .06 * r, .32 * r, 0, 0, TAU); c.fill(); stroke(c, .02 * r);
    c.strokeStyle = '#E8D8B0'; c.lineWidth = .012 * r; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, -.1 * r - i * .07 * r); c.lineTo(.05 * r, -.14 * r - i * .07 * r); c.stroke(); } c.restore();
    c.save(); c.translate(-.28 * r, -.04 * r); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; c.beginPath(); c.ellipse(cos(a) * .07 * r, sin(a) * .07 * r, .06 * r, .025 * r, a, 0, TAU); c.fill(); stroke(c, .012 * r); } c.fillStyle = '#F2C21A'; c.beginPath(); c.arc(0, 0, .035 * r, 0, TAU); c.fill(); c.restore();
    c.restore(); };
  // Vatican: a white-and-gold mitre with a cross, lappets behind
  const mitreBack = t => (c, r) => { for (const s of [-1, 1]) { c.save(); c.translate(s * .45 * r, -.55 * r); c.rotate(s * .2 + .04 * sin(t * 2.4 + s)); c.fillStyle = '#F4F0E4'; c.fillRect(-.07 * r, 0, .14 * r, .6 * r); c.strokeStyle = INK; c.lineWidth = .03 * r; c.strokeRect(-.07 * r, 0, .14 * r, .6 * r); c.fillStyle = '#D9A520'; c.fillRect(-.07 * r, .5 * r, .14 * r, .06 * r); c.restore(); } };
  const mitre = t => (c, r) => { c.save(); c.translate(0, -.78 * r);
    const P = new Path2D(); P.moveTo(-.55 * r, .1 * r); P.quadraticCurveTo(-.62 * r, -.55 * r, 0, -1.05 * r); P.quadraticCurveTo(.62 * r, -.55 * r, .55 * r, .1 * r); P.quadraticCurveTo(0, 0, -.55 * r, .1 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#FFFFFF'], [1, '#D8D2C0']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    c.save(); c.clip(P); c.fillStyle = '#E2B12A'; c.fillRect(-.09 * r, -1.1 * r, .18 * r, 1.3 * r); c.fillRect(-.7 * r, -.06 * r, 1.4 * r, .14 * r); c.restore(); c.stroke(P);
    c.fillStyle = '#C8102E'; c.fillRect(-.04 * r, -.72 * r, .08 * r, .3 * r); c.fillRect(-.12 * r, -.64 * r, .24 * r, .08 * r);
    c.restore(); };
  // Greece: a golden olive wreath around the top
  const wreath = t => (c, r) => { c.save();
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -PI / 2 + s * (.25 + i * .14), x = cos(a) * .98 * r, y = sin(a) * .98 * r;
      c.save(); c.translate(x, y); c.rotate(a + s * 1.0 + .05 * sin(t * 3 + i)); c.fillStyle = i % 2 ? '#C9A227' : '#E8C547'; c.beginPath(); c.ellipse(0, 0, .14 * r, .05 * r, 0, 0, TAU); c.fill(); stroke(c, .015 * r); c.restore(); }
    c.strokeStyle = '#A07C10'; c.lineWidth = .03 * r; c.beginPath(); c.arc(0, 0, .97 * r, -PI / 2 - 1.15, -PI / 2 + 1.15); c.stroke(); c.restore(); };
  // Jamaica: rasta tam (red / gold / green knit) with dreadlocks hanging behind
  const dreads = t => (c, r) => { c.save(); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x0 = s * (.55 + i * .1) * r, y0 = -.65 * r + i * .07 * r, L = (.7 + .08 * (i % 2)) * r, sw = .05 * r * sin(t * 3 + i + s);
      c.strokeStyle = INK; c.lineWidth = .13 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * .25 * r, y0 + L * .5, x0 + s * .3 * r + sw, y0 + L); c.stroke();
      c.strokeStyle = '#4A2E18'; c.lineWidth = .09 * r; c.stroke(); c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = .02 * r; c.stroke(); } c.restore(); };
  const rastaTam = t => (c, r) => { c.save(); c.translate(.05 * r, -.86 * r); c.rotate(.06 * sin(t * 1.6));
    const P = new Path2D(); P.moveTo(-.68 * r, .1 * r); P.bezierCurveTo(-.95 * r, -.55 * r, .3 * r, -.85 * r, .82 * r, -.25 * r); P.quadraticCurveTo(.85 * r, .02 * r, .66 * r, .12 * r); P.quadraticCurveTo(0, 0, -.68 * r, .1 * r);
    c.save(); c.clip(P); [['#D4202C', -.7], ['#FED100', -.45], ['#009B3A', -.2], ['#D4202C', .05]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(-r, y * r, 2 * r, .26 * r); });
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .02 * r; for (let i = -8; i < 9; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.8 * r); c.lineTo(i * .1 * r + .05 * r, .2 * r); c.stroke(); } c.restore();
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P); c.restore(); };

  // per country: { under, over, mouth (idle), mood }
  function outfit(id, t) {
    switch (id) {
      case 'BR': return { over: [carnival(t)], mouth: 'laughP', brow: 'up' };
      case 'AR': return { over: [boina(t), panuelo(t)], mouth: 'smugP', brow: 'sly' };
      case 'JP': return { over: [hachimaki(t)], mouth: 'pressP', brow: 'flat' };
      case 'MX': return { over: [sombrero(t)], mouth: 'wheeP', brow: 'up' };
      case 'IN': return { over: [turban(t)], mouth: 'smileT', brow: 'flat' };
      case 'EG': return { under: [nemesBack(t)], over: [nemesCap(t)], mouth: 'tightT', brow: 'sly' };
      case 'IT': return { props: [FUA.handlebar(t)], mouth: 'tongueP', brow: 'up', mouthY: .1 };
      case 'CA': return { over: [ushankaCA(t)], mouth: 'hmP', brow: 'flat' };
      case 'AU': return { over: [corkHat(t)], mouth: 'dizzyP', brow: 'up' };
      case 'NG': return { over: [fila(t)], mouth: 'lickP', brow: 'sly' };
      case 'KR': return { under: [gatBeads(t)], over: [gat(t)], mouth: 'smirkT', brow: 'sly' };
      case 'NL': return { over: [oranjeCrown(t)], mouth: 'puffP', brow: 'worried' };
      case 'CH': return { over: [alpineHat(t)], mouth: 'flatP', brow: 'flat' };
      case 'VA': return { under: [mitreBack(t)], over: [mitre(t)], mouth: 'ohP', brow: 'worried' };
      case 'GR': return { over: [wreath(t)], mouth: 'chewT', brow: 'flat' };
      case 'JM': return { under: [dreads(t)], over: [rastaTam(t)], mouth: 'grinT', brow: 'up' };
    }
    return {};
  }

  // ======================= BACKGROUND: night arena show =======================
  // screen-space with a little parallax (px, py = camera offset in px)
  function background(c, t, W, H, px = 0, py = 0) {
    c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#060A2A'], [.45, '#0E1650'], [.8, '#1A0F48'], [1, '#14062E']]); c.fillRect(-W, -H, 3 * W, 3 * H);
    // far glow blobs (stage haze)
    for (const [x, y, R, col] of [[300, 220, 520, 'rgba(60,90,255,.22)'], [1500, 260, 560, 'rgba(160,60,255,.2)'], [900, 980, 700, 'rgba(120,30,200,.28)']]) {
      c.fillStyle = rgrad(c, x - px * .3, y - py * .3, 0, R, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(-W, -H, 3 * W, 3 * H); }
    // the audience: dark heads silhouettes along the bottom-left / right edges + phone lights
    c.save(); c.translate(-px * .5, -py * .5);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 34; i++) { const x = -80 + i * 62 + (row ? 31 : 0), y = 1040 + row * 50 + 10 * hash(i + row * 50), s = 34 + 10 * hash(i * 3 + row);
      if (x > 330 && x < 1260 && row === 0) continue;
      c.fillStyle = row ? '#05030F' : '#0A0620'; c.beginPath(); c.arc(x, y - s * .9 + 4 * sin(t * 3 + i), s * .5, 0, TAU); c.fill(); c.fillRect(x - s * .7, y - s * .5 + 4 * sin(t * 3 + i), s * 1.4, s * 1.5);
      if (hash(i * 7 + row) > .7) { const a = .5 + .5 * sin(t * 2 + i); c.fillStyle = `rgba(255,255,230,${.5 + .4 * a})`; c.fillRect(x + s * .3, y - s * 1.6 + 6 * sin(t * 2.5 + i), 7, 11); } }
    c.restore();
    // top truss with lamps
    c.save(); c.translate(-px * .4, -py * .4);
    c.strokeStyle = '#2A2F55'; c.lineWidth = 6; c.beginPath(); c.moveTo(-200, 40); c.lineTo(2200, 40); c.moveTo(-200, 70); c.lineTo(2200, 70); c.stroke();
    c.lineWidth = 3; for (let x = -200; x < 2200; x += 40) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 20, 70); c.lineTo(x + 40, 40); c.stroke(); }
    for (let i = 0; i < 9; i++) { const x = 80 + i * 225, on = .6 + .4 * sin(t * 4 + i * 1.7); c.fillStyle = '#14172E'; c.fillRect(x - 16, 66, 32, 26);
      c.fillStyle = rgrad(c, x, 96, 0, 60, [[0, `rgba(255,240,200,${.9 * on})`], [1, 'rgba(255,240,200,0)']]); c.fillRect(x - 60, 40, 120, 110); }
    c.restore();
    // crossing spotlight beams (additive), sweeping slowly
    c.save(); c.globalCompositeOperation = 'lighter';
    const beams = [[-60, 1100, '80,160,255', 0], [2000, 1100, '255,80,200', 1.3], [260, -40, '120,255,230', 2.1], [1700, -40, '255,210,90', 3.2]];
    for (const [bx, by, col, ph] of beams) { const a = (by > 0 ? -PI / 2 : PI / 2) + (bx < 960 ? 1 : -1) * (.45 + .28 * sin(t * .55 + ph)), L = 2100, wd = .075;
      const x0 = bx - px * .2, y0 = by - py * .2;
      c.fillStyle = grad(c, x0, y0, x0 + cos(a) * L, y0 + sin(a) * L, [[0, `rgba(${col},.30)`], [.6, `rgba(${col},.08)`], [1, `rgba(${col},0)`]]);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + cos(a - wd) * L, y0 + sin(a - wd) * L); c.lineTo(x0 + cos(a + wd) * L, y0 + sin(a + wd) * L); c.closePath(); c.fill(); }
    c.restore();
    // floating sparks + confetti (screen space, slow parallax)
    c.save(); c.translate(-px * .7, -py * .7);
    for (let i = 0; i < 70; i++) { const sp = 25 + 40 * hash(i * 1.3), x = ((hash(i) * 2300 + sin(t * .7 + i) * 30) % 2300) - 180, y = ((hash(i * 2.7) * 1300 + t * sp) % 1300) - 110;
      if (i % 2) { const s = 5 + 4 * hash(i * 9), a = t * (2 + 3 * hash(i)) + i; c.save(); c.translate(x, y); c.rotate(a); c.scale(1, Math.abs(sin(a * 1.3)) + .15);
        c.fillStyle = ['#FF4FA0', '#2EF2E0', '#FFD21A', '#7A7CFF', '#FF8A1E'][i % 5]; c.globalAlpha = .75; c.fillRect(-s, -s * .5, 2 * s, s); c.restore(); }
      else { const tw = .5 + .5 * sin(t * 5 + i * 2); c.fillStyle = `rgba(255,240,200,${.35 + .5 * tw})`; c.beginPath(); c.arc(x, y, 1.5 + 2.2 * tw, 0, TAU); c.fill(); } }
    c.restore();
  }

  // ======================= THE ABYSS (world space) =======================
  function abyss(c, t, cx, y, flash = 0) {
    c.save(); c.translate(cx, y);
    c.fillStyle = rgrad(c, 0, 40, 10, 760, [[0, 'rgba(10,0,25,.95)'], [.22, 'rgba(40,6,80,.85)'], [.5, 'rgba(110,30,190,.35)'], [1, 'rgba(110,30,190,0)']]);
    c.save(); c.scale(1, .42); c.beginPath(); c.arc(0, 90, 760, 0, TAU); c.fill(); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const a = t * (.4 + i * .15) + i * 2; c.strokeStyle = `rgba(170,80,255,${.22 - i * .05})`; c.lineWidth = 16 - i * 4;
      c.beginPath(); c.ellipse(0, 30, 330 + i * 120, (330 + i * 120) * .3, 0, a, a + 2.2); c.stroke(); }
    c.fillStyle = rgrad(c, 0, 20, 0, 420, [[0, `rgba(200,120,255,${.35 + .5 * flash})`], [1, 'rgba(200,120,255,0)']]); c.save(); c.scale(1, .4); c.beginPath(); c.arc(0, 50, 420, 0, TAU); c.fill(); c.restore();
    c.restore(); c.restore();
  }

  // ======================= RING (world space) =======================
  // rs = ARENA_CORE.ringAt(); warn = 0..1 extra red pulse at the gaps
  function ring(c, rs, t, o = {}) {
    const { cx, cy, R, wall } = rs, col = rs.color, gaps = rs.gaps.filter(g => g.half > .002);
    // the floor of the arena: a dark glass disc + rotating floor marks (show the spin)
    c.save(); c.fillStyle = rgrad(c, cx, cy - R * .3, R * .1, R * 1.05, [[0, 'rgba(40,60,140,.32)'], [.8, 'rgba(15,20,70,.38)'], [1, hexA(col, .16)]]);
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    c.strokeStyle = hexA(col, .1); c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = rs.a + i * TAU / 12; c.beginPath(); c.moveTo(cx + cos(a) * R * .2, cy + sin(a) * R * .2); c.lineTo(cx + cos(a) * R * .95, cy + sin(a) * R * .95); c.stroke(); }
    c.beginPath(); c.arc(cx, cy, R * .55, 0, TAU); c.stroke(); c.restore();
    // wall segments between gaps
    const segs = []; if (!gaps.length) segs.push([0, TAU]);
    else { const gs = gaps.map(g => ({ a0: g.a - g.half, a1: g.a + g.half })).sort((p, q) => (p.a0 % TAU + TAU) % TAU - (q.a0 % TAU + TAU) % TAU);
      for (let i = 0; i < gs.length; i++) { const a = gs[i].a1, b0 = gs[(i + 1) % gs.length].a0; let b = b0; while (b <= a) b += TAU; while (b - a > TAU) b -= TAU; segs.push([a, b]); } }
    const rr = R + wall / 2;
    const arcs = (w, style, comp) => { c.save(); if (comp) c.globalCompositeOperation = comp; c.strokeStyle = style; c.lineWidth = w; c.lineCap = 'round'; for (const [a, b] of segs) { c.beginPath(); c.arc(cx, cy, rr, a, b); c.stroke(); } c.restore(); };
    arcs(90, hexA(col, .06), 'lighter'); arcs(56, hexA(col, .12), 'lighter'); arcs(34, hexA(col, .2), 'lighter');
    arcs(wall + 8, '#06081A'); arcs(wall, '#1C2448');
    arcs(9, col); arcs(3.5, 'rgba(255,255,255,.85)');
    // lamps riding on the rim (they show the rotation)
    for (let i = 0; i < 40; i++) { const a = rs.a + PI + i * TAU / 40; if (gaps.some(g => Math.abs(ARENA_CORE.angDiff(a, g.a)) < g.half + .05)) continue;
      const on = .55 + .45 * sin(t * 6 - i * .9); c.fillStyle = `rgba(255,255,255,${.5 + .5 * on})`; c.beginPath(); c.arc(cx + cos(a) * (R + wall + 9), cy + sin(a) * (R + wall + 9), 3.2, 0, TAU); c.fill(); }
    // the gaps: red warning light, posts with red/white stripes and a red lamp
    for (const g of gaps) {
      const pulse = .6 + .4 * sin(t * 8), [gx, gy] = [cx + cos(g.a) * R, cy + sin(g.a) * R];
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = rgrad(c, gx, gy, 0, 150 + 40 * pulse, [[0, `rgba(255,40,40,${.45 * pulse * Math.min(1, g.half / .1)})`], [1, 'rgba(255,0,0,0)']]); c.beginPath(); c.arc(gx, gy, 200, 0, TAU); c.fill();
      c.fillStyle = grad(c, gx, gy, gx + cos(g.a) * 260, gy + sin(g.a) * 260, [[0, `rgba(255,50,50,${.32 * pulse})`], [1, 'rgba(255,50,50,0)']]);
      c.beginPath(); c.moveTo(cx + cos(g.a - g.half) * R, cy + sin(g.a - g.half) * R); c.lineTo(cx + cos(g.a - g.half * 1.8) * (R + 260), cy + sin(g.a - g.half * 1.8) * (R + 260)); c.lineTo(cx + cos(g.a + g.half * 1.8) * (R + 260), cy + sin(g.a + g.half * 1.8) * (R + 260)); c.lineTo(cx + cos(g.a + g.half) * R, cy + sin(g.a + g.half) * R); c.closePath(); c.fill();
      c.restore();
      for (const s of [-1, 1]) post(c, rs, g.a + s * g.half, t);
    }
  }
  // the red/white post at a gap end (angle a) — also drawn again on top of a ball that grips it
  function post(c, rs, a, t) {
    const { cx, cy, R, wall } = rs, rr = R + wall / 2, pulse = .6 + .4 * sin(t * 8);
    c.save(); c.translate(cx + cos(a) * rr, cy + sin(a) * rr); c.rotate(a);
    c.fillStyle = '#F2F2F2'; c.fillRect(-wall * .9, -9, wall * 1.8, 18); c.fillStyle = '#E0202A'; for (let k = 0; k < 3; k++) c.fillRect(-wall * .9 + k * wall * .6, -9, wall * .3, 18);
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-wall * .9, -9, wall * 1.8, 18);
    c.fillStyle = `rgba(255,${60 + 80 * pulse},${60 + 40 * pulse},1)`; c.beginPath(); c.arc(wall * 1.15, 0, 7, 0, TAU); c.fill(); c.restore();
  }

  // ======================= CAPTIONS & SCOREBOARD (screen space, 1920×1080 units) =======================
  function label(c, s, x, y, size, o = {}) {
    c.save(); c.font = `900 ${size}px "Arial Black"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const w = c.measureText(s).width, x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x0 + w / 2, y, 0, w * .6, [[0, o.glow], [1, 'rgba(0,0,0,0)']]); c.fillRect(x0 - 60, y - size * 1.5, w + 120, size * 3); c.restore(); }
    c.lineWidth = size * .2; c.strokeStyle = o.stroke || '#120A30'; c.strokeText(s, x, y + size * .04);
    c.fillStyle = o.fill || '#FFFFFF'; c.fillText(s, x, y + size * .04);
    if (window.TL) TL.text(c, s, x0, y - size * .55, x0 + w, y + size * .55);
    c.restore(); return w;
  }
  // scoreboard: order = ids, out[id] = time eliminated (or undefined), t = now, left = number shown, pop = 0..1 bump
  function scoreboard(c, ids, out, t, o = {}) {
    const X = 1548, Wd = 356, top = 28;
    c.save(); c.globalAlpha = o.alpha ?? 1;
    c.fillStyle = 'rgba(8,8,32,.72)'; FRA.rrect(c, X, top, Wd, 1024, 26); c.fill(); c.strokeStyle = 'rgba(46,242,224,.55)'; c.lineWidth = 3; FRA.rrect(c, X, top, Wd, 1024, 26); c.stroke();
    const left = ids.filter(id => !(out[id] != null && t >= out[id])).length, lastOut = Math.max(-1, ...ids.map(id => out[id] != null && t >= out[id] ? out[id] : -1));
    const pop = lastOut > 0 ? Math.max(0, 1 - (t - lastOut) / .5) : 0;
    c.save(); c.translate(X + Wd / 2, top + 66); c.scale(1 + .22 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1), 1 + .22 * ease.o(pop) * (pop > .7 ? (1 - pop) / .3 : 1));
    label(c, `LEFT: ${left}`, 0, 0, 62, { fill: pop > .3 ? '#FFD21A' : '#FFFFFF', glow: 'rgba(46,242,224,.35)' }); c.restore();
    const y0 = top + 136, dy = (1024 - 150) / ids.length;
    ids.forEach((id, i) => {
      const y = y0 + i * dy + dy / 2, te = out[id], u = te != null ? cl((t - te) / .8) : 0, fh = dy * .62, fw = fh * 1.5, fx = X + 22;
      c.save(); if (u > 0) c.globalAlpha *= 1 - .45 * u;
      c.save(); FRA.rrect(c, fx, y - fh / 2, fw, fh, 5); c.clip(); const aw = fh * FUA.ASP[id];
      FUA.FLAG[id](c, fx + fw / 2 - Math.max(aw, fw) / 2, y - fh / 2, Math.max(aw, fw), fh, {});
      if (u > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${u})`; c.fillRect(fx, y - fh / 2, fw, fh); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(20,20,30,${.35 * u})`; c.fillRect(fx, y - fh / 2, fw, fh); }
      c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; FRA.rrect(c, fx, y - fh / 2, fw, fh, 5); c.stroke();
      c.font = `900 ${Math.round(dy * .42)}px "Arial Black"`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = u > 0 ? `rgb(${lerp(255, 150, u)},${lerp(255, 150, u)},${lerp(255, 160, u)})` : '#FFFFFF';
      c.fillText(NAME[id], fx + fw + 16, y + 2); if (window.TL) TL.text(c, NAME[id], fx + fw + 16, y - dy * .25, fx + fw + 16 + c.measureText(NAME[id]).width, y + dy * .25);
      c.restore();
      if (u > 0) {   // the red X draws itself: first stroke .0–.4, second .4–.8 (of 0.8 s), over flag + name
        const x0 = fx - 6, x1 = X + Wd - 26, h = dy * .42, s1 = ease.o(cl(u / .5)), s2 = ease.o(cl((u - .5) / .5));
        c.save(); c.lineCap = 'round'; c.strokeStyle = '#FF2A2A'; c.lineWidth = 7; c.shadowColor = 'rgba(255,0,0,.6)'; c.shadowBlur = 8;
        c.beginPath(); c.moveTo(x0, y - h); c.lineTo(lerp(x0, x1, s1), lerp(y - h, y + h, s1)); c.stroke();
        if (s2 > 0) { c.beginPath(); c.moveTo(x0, y + h); c.lineTo(lerp(x0, x1, s2), lerp(y + h, y - h, s2)); c.stroke(); } c.restore();
      }
    });
    c.restore();
  }

  return { NEWF, NAME, outfit, sombrero, background, abyss, ring, post, label, scoreboard, grad, rgrad, hexA, mixHex, starN, unionJack };
})();
